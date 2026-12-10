"""Extract synthetic claim evidence and route it through a deterministic graph."""

import json
import re
from datetime import date
from pathlib import Path
from typing import TypedDict

from jsonschema import Draft202012Validator
from langgraph.graph import END, START, StateGraph

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic-dataset"
SAMPLE = ROOT / "data" / "sample-claim"
AMOUNT = re.compile(r"^Montant total TTC: (\d+(?:[.,]\d{1,2})?) EUR$", re.M)
ESTIMATE_DATE = re.compile(r"^Date du devis: (\d{4}-\d{2}-\d{2})$", re.M)
CLAUSE = re.compile(r"^## Clause (C-\d+) - ([^\n]+)\n\n(.*?)(?=^## Clause |\Z)", re.M | re.S)


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


VALIDATOR = Draft202012Validator(read_json(ROOT / "contracts/evidence-store.schema.json"))


def bundled_claims() -> list[dict]:
    return [*read_json(DATA / "claims.json"), read_json(SAMPLE / "claim.json")]


def extract(claim: dict) -> dict:
    records = []
    embedded = "policy" in claim
    base = SAMPLE if embedded else DATA
    claim_ref = "claim.json" if embedded else f"claims.json#{claim['claim_id']}"

    def record(key, source_type, label, source, excerpt, **facts):
        records.append({
            "evidence_id": f"ev-{key}", "source_type": source_type,
            "source_ref": source, "claim": excerpt, "confidence": 1,
            "attributes": {"label": label, **facts},
        })

    incident = claim["incident"]
    incident_type = incident.get("type", "unknown")
    if "type" not in incident and re.search(r"\b(choc|collision)\b", incident["description"], re.I):
        incident_type = "collision"
    claimed = incident["estimated_amount_eur"] if embedded else claim["estimated_amount_eur"]
    record("incident", "form", "Declared incident", claim_ref,
           f"{incident['date']} — {incident['description']}",
           date=incident["date"], type=incident_type)
    record("claimed-amount", "form", "Declared estimate", claim_ref,
           f"estimated_amount_eur: {claimed}", amount=claimed)

    if embedded:
        policy = dict(claim["policy"])
        source = "claim.json#/policy"
        if policy["coverage"] == "dommages collision":
            policy["coverage"] = ["collision_damage"]
        elif isinstance(policy["coverage"], str):
            policy["coverage"] = [policy["coverage"]]
    else:
        policy = next((item for item in read_json(DATA / "policies.json")
                       if item["policy_id"] == claim["policy_id"]), None)
        source = f"policies.json#{claim['policy_id']}"
    if policy:
        period = "Effective dates unavailable."
        if policy.get("effective_from") and policy.get("effective_to"):
            period = f"Effective {policy['effective_from']} to {policy['effective_to']}."
        record("policy", "contract", "Policy terms", source,
               f"{period} Coverage: {', '.join(policy['coverage'])}. Deductible: €{policy['deductible_eur']}.",
               **policy)
    contract = (DATA / "contracts/auto-policy-synthetic.md").read_text(encoding="utf-8")
    for code, title, excerpt in CLAUSE.findall(contract):
        record(f"clause-{code.lower().replace('-', '')}", "contract", f"{code} · {title}",
               "auto-policy-synthetic.md", excerpt.strip())

    attachments = [item["path"] if isinstance(item, dict) else item
                   for item in claim.get("attachments", [])]
    estimates = [name for name in attachments if Path(name).suffix.lower() == ".txt"]
    record("attachments", "form", "Submitted attachments", claim_ref,
           ", ".join(attachments) or "No attachments submitted.")
    if incident_type == "collision" and len(estimates) == 1:
        path = (base / estimates[0]).resolve()
        if path.is_relative_to(ROOT / "data"):
            try:
                document = path.read_text(encoding="utf-8")
                amount = AMOUNT.findall(document)
                dates = ESTIMATE_DATE.findall(document)
                if len(amount) == len(dates) == 1:
                    date.fromisoformat(dates[0])
                    record("estimate", "pdf", "Repair estimate", path.name,
                           f"Montant total TTC: {amount[0]} EUR\nDate du devis: {dates[0]}",
                           amount=float(amount[0].replace(",", ".")), date=dates[0])
            except (OSError, ValueError):
                pass

    store = {
        "claim_id": claim["claim_id"], "domain": "auto", "evidences": records,
        "fraud": {"score": 0, "signals": []},
        "consistency": {"status": "ambiguous", "issues": []},
    }
    VALIDATOR.validate(store)
    return store


def decide(store: dict) -> dict:
    """Decide from validated evidence without access to the submitted attachments."""
    records = {record["evidence_id"]: record for record in store["evidences"]}
    if len(records) != len(store["evidences"]):
        raise ValueError("Duplicate evidence IDs")

    def result(decision, route, explanation, *citations, amount=None, score=None, signals=()):
        evidence_ids = dict.fromkeys(
            [*citations, *(key for signal in signals for key in signal["evidence_ids"])]
        )
        missing = evidence_ids.keys() - records.keys()
        if missing:
            raise ValueError(f"citation_invalid: {sorted(missing)}")
        return {
            "claim_id": store["claim_id"], "decision": decision, "route": route,
            "eligible_amount_eur": amount, "fraud_score": score, "fraud_signals": list(signals),
            "explanation": explanation, "citations": list(citations),
            "evidence": [
                {"evidence_id": key, "label": records[key]["attributes"]["label"],
                 "source_ref": records[key]["source_ref"], "excerpt": records[key]["claim"]}
                for key in evidence_ids
            ],
        }

    incident = records["ev-incident"]["attributes"]
    if "ev-policy" not in records:
        return result("undetermined", "human_review", "Policy terms are unavailable.", "ev-incident")
    if incident["type"] == "mechanical_failure":
        return result("not_covered", "automatic",
                      "Mechanical failure without a collision is excluded.",
                      "ev-incident", "ev-clause-c02", score=0)
    policy = records["ev-policy"]["attributes"]
    if incident["type"] != "collision" or "collision_damage" not in policy["coverage"]:
        return result("undetermined", "human_review", "Collision coverage could not be confirmed.",
                      "ev-incident", "ev-policy", "ev-clause-c01")
    if "ev-estimate" not in records:
        return result("undetermined", "human_review", "A usable repair estimate is required.",
                      "ev-attachments", "ev-clause-c03")

    estimate = records["ev-estimate"]["attributes"]
    if not policy.get("effective_from") or not policy.get("effective_to"):
        return result("undetermined", "human_review",
                      "The policy effective dates are missing. Verify coverage on the incident date.",
                      "ev-incident", "ev-policy", "ev-estimate", "ev-clause-c01")
    if not policy["effective_from"] <= incident["date"] <= policy["effective_to"]:
        return result("undetermined", "human_review", "The incident falls outside the policy period.",
                      "ev-incident", "ev-policy", "ev-clause-c01")
    claimed = records["ev-claimed-amount"]["attributes"]["amount"]
    signals = []
    if estimate["amount"] != claimed:
        signals.append({"label": "Amount discrepancy",
                        "detail": f"The form declares €{claimed:,} and the estimate states €{estimate['amount']:,.2f}.",
                        "evidence_ids": ["ev-claimed-amount", "ev-estimate"]})
    if estimate["date"] < incident["date"]:
        signals.append({"label": "Date discrepancy", "detail": "The estimate predates the incident.",
                        "evidence_ids": ["ev-incident", "ev-estimate"]})
    if signals:
        return result("undetermined", "fraud_review", "Material discrepancies require review.",
                      "ev-clause-c01", "ev-clause-c04", score=min(1, 0.5 * len(signals)), signals=signals)

    amount = round(max(0, estimate["amount"] - policy["deductible_eur"]), 2)
    return result("covered", "automatic",
                  f"The eligible estimate of €{estimate['amount']:,.2f} is reduced by a "
                  f"€{policy['deductible_eur']:,.2f} deductible.",
                  "ev-incident", "ev-estimate", "ev-policy", "ev-clause-c01", "ev-clause-c05",
                  amount=amount, score=0)


class AnalysisState(TypedDict):
    evidence_store: dict


class AnalysisOutput(TypedDict):
    result: dict


def decision_node(state: AnalysisState) -> AnalysisOutput:
    return {"result": decide(state["evidence_store"])}


builder = StateGraph(AnalysisState, output_schema=AnalysisOutput)
builder.add_node("decide", decision_node)
builder.add_edge(START, "decide")
builder.add_edge("decide", END)
graph = builder.compile()


def analyze(claim: dict) -> dict:
    return graph.invoke({"evidence_store": extract(claim)})["result"]
