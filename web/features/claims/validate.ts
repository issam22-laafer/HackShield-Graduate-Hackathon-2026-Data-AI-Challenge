// Trust boundary: the UI renders nothing it cannot trace back to the contract.
// Relative imports with .ts extensions so `node --test` can run validate.test.ts directly.
import type { Analysis } from './types.ts';

const DECISIONS = ['covered', 'not_covered', 'undetermined'];
const ROUTES = ['automatic', 'human_review', 'fraud_review'];

const isStr = (v: unknown): v is string => typeof v === 'string';
const isNumOrNull = (v: unknown) => v === null || (typeof v === 'number' && Number.isFinite(v));

/** Throws when the payload does not match the analysis contract. */
export function parseAnalysis(raw: unknown): Analysis {
  const r = raw as Record<string, unknown> | null;
  const ok =
    !!r &&
    isStr(r.claim_id) &&
    isStr(r.decision) && DECISIONS.includes(r.decision) &&
    isStr(r.route) && ROUTES.includes(r.route) &&
    isNumOrNull(r.eligible_amount_eur) &&
    isNumOrNull(r.fraud_score) &&
    (r.fraud_score === null || ((r.fraud_score as number) >= 0 && (r.fraud_score as number) <= 1)) &&
    isStr(r.explanation) &&
    Array.isArray(r.citations) && r.citations.every(isStr) &&
    Array.isArray(r.fraud_signals) &&
    r.fraud_signals.every((s) => !!s && isStr(s.label) && Array.isArray(s.evidence_ids) && s.evidence_ids.every(isStr)) &&
    Array.isArray(r.evidence) && r.evidence.every((e) => !!e && isStr(e.evidence_id));
  if (!ok) throw new Error('The API returned a result that does not match the contract.');
  return r as unknown as Analysis;
}

/** Citations that do not resolve to evidence, and duplicated evidence IDs. Empty when the result is traceable. */
export function integrityProblems(a: Analysis): string[] {
  const ids = new Set(a.evidence.map((e) => e.evidence_id));
  const problems: string[] = [];
  if (ids.size !== a.evidence.length) problems.push('the evidence list repeats an ID');
  for (const id of a.citations) if (!ids.has(id)) problems.push(`citation ${id} has no evidence`);
  for (const s of a.fraud_signals) for (const id of s.evidence_ids) if (!ids.has(id)) problems.push(`signal evidence ${id} is missing`);
  return problems;
}
