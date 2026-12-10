"""Reproduce the demo checks and measure sequential in-process API latency."""

import argparse
import json
import platform
from pathlib import Path
from statistics import mean, quantiles
from time import perf_counter

from fastapi.testclient import TestClient

from vericlaim.api import app
from vericlaim.engine import DATA, analyze, read_json


def check_case(response, expected):
    if response.status_code != 200:
        return {"http_status": response.status_code}
    result = response.json()
    evidence = {item["evidence_id"]: item for item in result["evidence"]}
    ids = set(result["citations"])
    for signal in result["fraud_signals"]:
        ids.update(signal["evidence_ids"])
    clauses = {evidence[key]["label"].split()[0] for key in result["citations"]
               if key in evidence and evidence[key]["source_ref"].endswith(".md")}
    checks = {
        "identity": result["claim_id"] == expected["claim_id"],
        "decision": result["decision"] == expected["coverage_decision"],
        "route": result["route"] == expected["route"],
        "references": bool(result["citations"]) and ids <= evidence.keys()
                      and len(evidence) == len(result["evidence"]),
        "clauses": set(expected["required_citations"]) <= clauses,
    }
    if expected["claim_id"] == "CLM-SYN-001":
        checks["payout"] = result["eligible_amount_eur"] == 1550
    return checks


def perturbations():
    base = read_json(DATA / "claims.json")[0]
    cases = [
        ("no_attachments", {"attachments": []}, "human_review"),
        ("missing_file", {"attachments": ["missing.txt"]}, "human_review"),
        ("unknown_policy", {"policy_id": "missing"}, "human_review"),
        ("amount_conflict", {"estimated_amount_eur": 9800}, "fraud_review"),
        ("date_conflict", {"incident": {**base["incident"], "date": "2026-11-25"}}, "fraud_review"),
    ]
    results = {}
    for name, changes, route in cases:
        result = analyze({**base, **changes})
        results[name] = result["route"] == route and result["eligible_amount_eur"] is None
    return results


def benchmark(client, urls, rounds):
    for url in urls:
        client.post(url)
    timings = []
    failures = 0
    for _ in range(rounds):
        for url in urls:
            start = perf_counter()
            response = client.post(url)
            elapsed = (perf_counter() - start) * 1000
            if response.status_code == 200:
                timings.append(elapsed)
            else:
                failures += 1
    return {
        "requests": len(timings) + failures,
        "failures": failures,
        "mean_ms": round(mean(timings), 3) if timings else None,
        "p95_ms": round(quantiles(timings, n=100, method="inclusive")[94], 3)
                  if len(timings) >= 2 else None,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rounds", type=int, default=20)
    parser.add_argument("--photo", type=Path, help="Optional real Ollama request using a local JPEG or PNG")
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error("--rounds must be positive")
    with TestClient(app, raise_server_exceptions=False) as client:
        claims = client.get("/api/claims").json()["claims"]
        urls = {row["claim_id"]: f"/api/claims/{row['claim_id']}/analyze" for row in claims}
        cases = {}
        for expected in read_json(DATA / "expected-results.json"):
            key = expected["claim_id"]
            cases[key] = check_case(client.post(urls[key]), expected)
        extra = perturbations()
        latency = benchmark(client, urls.values(), args.rounds)
        report = {
            "python": platform.python_version(),
            "development_cases": cases,
            "decision_accuracy": mean(row.get("decision", False) for row in cases.values()),
            "routing_accuracy": mean(row.get("route", False) for row in cases.values()),
            "perturbations": extra,
            "sequential_in_process_api": latency,
            "vision": None,
        }
        passed = all(value is True for row in cases.values() for value in row.values())
        passed = passed and all(extra.values()) and latency["failures"] == 0
        if args.photo:
            photo = args.photo.read_bytes()
            start = perf_counter()
            response = client.post("/api/claims/CLM-SYN-001/photo-analysis", content=photo)
            elapsed = (perf_counter() - start) * 1000
            body = response.json()
            report["vision"] = {
                "status": response.status_code, "model": body.get("model"),
                "request_ms": round(elapsed, 2), "inference_ms": body.get("latency_ms"),
                "error": body.get("error"),
            }
            passed = passed and response.status_code == 200
    report["passed"] = passed
    print(json.dumps(report, indent=2))
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
