# VeriClaim demo API

The frontend can start with the JSON files in [demo](demo/). Use one API client with a mock mode that returns these files and a live mode that requests the endpoints below. The mocks contain illustrative risk scores for UI development.

| Method | Path | Success response |
| --- | --- | --- |
| GET | `/api/claims` | HTTP 200 with a `claims` array of `{claim_id, title}` objects. The live list adds the original sample to the [four mock cases](demo/claims.json). |
| POST | `/api/claims/{claim_id}/analyze` | HTTP 200 with the analysis result. No request body. |

An unknown claim returns HTTP 404. An unexpected failure returns HTTP 500. Both use `{"error":{"code":"claim_not_found","message":"Claim not found."}}` with the appropriate code and message. Completed automatic decisions, exclusions, and review outcomes all return 200.

## Analysis result

| Field | Contract |
| --- | --- |
| `claim_id` | String from the claim list |
| `decision` | `covered`, `not_covered`, or `undetermined` |
| `route` | `automatic`, `human_review`, or `fraud_review` |
| `eligible_amount_eur` | Number when a payout is determined, otherwise null |
| `fraud_score` | Risk indicator from 0 to 1, or null if unassessed |
| `fraud_signals` | Array of objects with `label`, `detail`, and `evidence_ids` |
| `explanation` | Short user-facing reason |
| `citations` | Array of evidence IDs supporting the decision |
| `evidence` | Array of objects with `evidence_id`, `label`, `source_ref`, and `excerpt` |

Decision citations and fraud signal citations resolve to unique items in the response's evidence array. Display each excerpt as text. Use the evidence label and source reference to identify the source.

## Parallel work and integration

- Frontend builds the claim selector, analyze action, result, and evidence panel using all four mocks.
- Engine exposes the same response shape. LangGraph handles orchestration and routing. The arbiter receives validated EvidenceStore records.
- Integrate [001](demo/CLM-SYN-001.json) first. Check that the UI displays €1,550 and opens the estimate and policy citations.
- Verify [002](demo/CLM-SYN-002.json) for human review, [003](demo/CLM-SYN-003.json) for fraud review, and [004](demo/CLM-SYN-004.json) for the policy exclusion. When connecting the live endpoint, also exercise loading, unknown claim, and server failure states.

## Original sample

The live selector includes `CLM-DEMO-001`. Its policy omits effective dates.
Show the estimate and deductible from the evidence panel and display the request
to verify policy dates. The eligible amount and risk score are null.
Render the claim list dynamically so the four offline mocks also work.

## Supplemental photo analysis

`POST /api/claims/{claim_id}/photo-analysis` accepts a single JPEG or PNG as the
raw request body, up to 8 MiB. With Fetch, pass the File directly as `body`.
The photo is processed locally by Ollama.

HTTP 200 returns `claim_id`, `model`, `latency_ms`, `image` (width and
height), and a `findings` array of EvidenceStore image records. Each finding
includes `evidence_id`, `claim` (display text), `confidence` (model-reported),
and `attributes` with `damage_type`, `vehicle_part`, and `box`.
Boxes are `[left, top, right, bottom]` in 0–1000 coordinates relative to the
upright photo. Divide each coordinate by 10 for an overlay in CSS percent.
An empty findings array means the model reported no visible finding. Show
these observations separately from the coverage decision.

HTTP 404 means the claim is unknown, 413 means the upload exceeds 8 MiB, 422
means the photo is invalid, and 503 means local inference failed or was unavailable.
