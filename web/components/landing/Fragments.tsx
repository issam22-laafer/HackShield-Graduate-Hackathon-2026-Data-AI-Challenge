// Product fragments for the landing page. Static so the home page renders without the engine; every value is the engine's
// live output for the bundled claims (vericlaim/engine.py) or the policy file. Update them if the rules change.
import { Icon } from '@/components/ui/Icon';
import { DecisionPill, RoutePill } from '@/components/ui/Pills';
import { cx } from '@/lib/ui';
import type { Decision, Route } from '@/features/claims/types';

export const QUEUE: { id: string; title: string; decision: Decision; route: Route; payout: string }[] = [
  { id: 'CLM-SYN-001', title: 'Parking collision', decision: 'covered', route: 'automatic', payout: '€1,550' },
  { id: 'CLM-SYN-002', title: 'Missing repair estimate', decision: 'undetermined', route: 'human_review', payout: '—' },
  { id: 'CLM-SYN-003', title: 'Conflicting repair estimate', decision: 'undetermined', route: 'fraud_review', payout: '—' },
  { id: 'CLM-SYN-004', title: 'Mechanical failure', decision: 'not_covered', route: 'automatic', payout: '—' },
  { id: 'CLM-DEMO-001', title: "Choc lateral gauche lors d'une manoeuvre de stationnement.", decision: 'undetermined', route: 'human_review', payout: '—' },
];
export const DOT: Record<Route, string> = { automatic: 'bg-auto', human_review: 'bg-human', fraud_review: 'bg-fraud' };

const frame = 'rounded-lg border border-rule-strong bg-surface shadow-[0_16px_48px_-16px_rgb(0_0_0/0.7)]';
const chip = 'rounded-sm border border-rule-strong px-1.5 py-0.5 font-mono text-[11px] text-ink-2';

/** CLM-SYN-001's evidence, as the arbiter receives it. */
export function EvidenceFragment() {
  const rows = [
    ['ev-incident', 'Declared incident'],
    ['ev-estimate', 'Repair estimate'],
    ['ev-policy', 'Policy terms'],
    ['ev-clause-c01', 'C-01 · Collision damage'],
    ['ev-clause-c05', 'C-05 · Deductible'],
  ];
  return (
    <div className={cx(frame, 'mx-auto max-w-sm')}>
      <div className="flex items-center gap-2 border-b border-rule px-4 py-3 text-small">
        <Icon name="document-text" className="size-4 text-ink-3" />
        EvidenceStore <span className="ml-auto font-mono text-[11px] text-ink-3">CLM-SYN-001</span>
      </div>
      <ul className="divide-y divide-rule">
        {rows.map(([id, label]) => (
          <li key={id} className="flex items-center gap-3 px-4 py-2.5 text-small">
            <span className="w-28 font-mono text-[11px] text-ink-3">{id}</span>
            <span className="text-ink-2">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The five clauses with which claims cite them. */
export function ClauseFragment() {
  const rows = [
    ['C-01', 'Collision damage', '3 claims'],
    ['C-02', 'Mechanical failure', '1 claim'],
    ['C-03', 'Evidence requirement', '1 claim'],
    ['C-04', 'Fraud review', '1 claim'],
    ['C-05', 'Deductible', '1 claim'],
  ];
  return (
    <ul className="mx-auto flex max-w-sm flex-col gap-1.5">
      {rows.map(([code, title, cited], i) => (
        <li key={code} className={cx('flex items-center gap-3 rounded-md px-3 py-2 text-small', i === 4 ? 'bg-surface-3 text-ink' : 'text-ink-2')}>
          <span className="font-mono text-[11px] text-ink-3">{code}</span>
          {title}
          <span className="ml-auto font-mono text-[11px] text-ink-3">{cited}</span>
        </li>
      ))}
    </ul>
  );
}

/** How the bundled claims split across the three routes. */
export function RoutesFragment() {
  const routes: Route[] = ['automatic', 'human_review', 'fraud_review'];
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4">
      {routes.map((r) => {
        const claims = QUEUE.filter((q) => q.route === r);
        return (
          <div key={r} className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <RoutePill route={r} />
              <span className="font-mono text-[11px] text-ink-3">{claims.length}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {claims.map((c) => <span key={c.id} className={chip}>{c.id}</span>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The queue as a compact table. */
export function QueueFragment() {
  return (
    <div className={frame}>
      <div className="flex items-center gap-2 border-b border-rule px-4 py-3 text-small">
        Claims queue <span className="ml-auto font-mono text-[11px] text-ink-3">5 claims</span>
      </div>
      <ul className="divide-y divide-rule">
        {QUEUE.map((c) => (
          <li key={c.id} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-4 px-4 py-3 text-small sm:grid-cols-[6.5rem_1fr_9rem_5rem]">
            <span className="font-mono text-[11px] text-ink-3">{c.id}</span>
            <span className="truncate text-ink-2">{c.title}</span>
            <span className="hidden sm:block"><RoutePill route={c.route} /></span>
            <span className="text-right font-mono text-ink-2">{c.payout}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** CLM-SYN-003's two fraud signals, each with its evidence. */
export function SignalsFragment() {
  const signals = [
    { label: 'Amount discrepancy', detail: 'The form declares €9,800 and the estimate states €1,850.00.', ids: ['ev-claimed-amount', 'ev-estimate'] },
    { label: 'Date discrepancy', detail: 'The estimate predates the incident.', ids: ['ev-incident', 'ev-estimate'] },
  ];
  return (
    <div className={cx(frame, 'mx-auto max-w-md')}>
      <div className="flex items-center gap-3 border-b border-rule px-4 py-3 text-small">
        <span className="font-mono text-[11px] text-ink-3">CLM-SYN-003</span>
        <span className="ml-auto"><RoutePill route="fraud_review" /></span>
      </div>
      <ul className="divide-y divide-rule">
        {signals.map((s) => (
          <li key={s.label} className="flex flex-col gap-2 px-4 py-3">
            <span className="flex items-center gap-2 text-small font-[590]">
              <Icon name="shield-warning" className="size-4 text-fraud" />
              {s.label}
            </span>
            <span className="text-small text-ink-2">{s.detail}</span>
            <span className="flex gap-1.5">{s.ids.map((id) => <span key={id} className={chip}>{id}</span>)}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 border-t border-rule px-4 py-3 text-small text-ink-3">
        <DecisionPill decision="undetermined" /> <span className="ml-auto font-mono text-[11px]">fraud indicator 1.00</span>
      </div>
    </div>
  );
}
