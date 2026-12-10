// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { integrityProblems, parseAnalysis } from './validate.ts';

const ok = {
  claim_id: 'CLM-SYN-001', decision: 'covered', route: 'automatic',
  eligible_amount_eur: 1550, fraud_score: 0, fraud_signals: [],
  explanation: 'x', citations: ['ev-estimate'],
  evidence: [{ evidence_id: 'ev-estimate', label: 'Repair estimate', source_ref: 'repair-estimate.txt', excerpt: '1850' }],
};

test('accepts a contract-shaped analysis', () => {
  assert.equal(parseAnalysis(ok).claim_id, 'CLM-SYN-001');
});

test('rejects an unknown decision and an out-of-range score', () => {
  assert.throws(() => parseAnalysis({ ...ok, decision: 'toString' }));
  assert.throws(() => parseAnalysis({ ...ok, fraud_score: 1.5 }));
});

test('reports citations and signal evidence that do not resolve', () => {
  const broken = parseAnalysis({
    ...ok,
    citations: ['ev-estimate', 'ev-ghost'],
    fraud_signals: [{ label: 'Date', detail: '', evidence_ids: ['ev-missing'] }],
  });
  assert.deepEqual(integrityProblems(broken), ['citation ev-ghost has no evidence', 'signal evidence ev-missing is missing']);
  assert.deepEqual(integrityProblems(parseAnalysis(ok)), []);
});
