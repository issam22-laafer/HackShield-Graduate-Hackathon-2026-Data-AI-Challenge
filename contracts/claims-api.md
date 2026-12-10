# VeriClaim demo API

The frontend can start with the JSON files in [demo](demo/). Use one API client with a mock mode that returns these files and a live mode that requests the endpoints below. The mocks contain illustrative risk scores for UI development.

| Method | Path | Success response |
| --- | --- | --- |
| GET | `/api/claims` | HTTP 200 with [claims.json](demo/claims.json) |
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
