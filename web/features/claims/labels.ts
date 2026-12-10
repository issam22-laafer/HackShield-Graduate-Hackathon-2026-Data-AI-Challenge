import type { Decision, Route } from './types';
import type { IconName } from '@/components/ui/Icon';

export const DECISION_META: Record<Decision, { label: string; icon: IconName }> = {
  covered: { label: 'Covered', icon: 'check-circle' },
  not_covered: { label: 'Not covered', icon: 'close-circle' },
  undetermined: { label: 'Under review', icon: 'document-text' },
};

export const ROUTE_META: Record<Route, { label: string; hint: string; icon: IconName }> = {
  automatic: { label: 'Automatic', hint: 'Settled by rule. No reviewer needed.', icon: 'bolt' },
  human_review: { label: 'Human review', hint: 'Sent to a claims handler: evidence is missing.', icon: 'user-check' },
  fraud_review: { label: 'Fraud review', hint: 'Sent to the fraud team: documents disagree.', icon: 'shield-warning' },
};

const eurFormat = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const eur = (n: number) => eurFormat.format(n);

/** Policy page anchor for a clause evidence ID, e.g. ev-clause-c05 → c-05. */
export const clauseAnchor = (evidenceId: string) => evidenceId.replace(/^ev-clause-c(\d+)$/, 'c-$1');
