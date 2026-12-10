import { EvidenceChip } from '@/components/ui/EvidenceChip';
import { FraudMeter } from '@/components/ui/FraudMeter';
import { Kbd } from '@/components/ui/Kbd';
import { ClauseTag, DecisionPill, RoutePill } from '@/components/ui/Pills';
import { cx } from '@/lib/ui';
import type { Route } from '@/features/claims/types';

// The hero shows the product itself. Static on purpose so the home page renders without the engine; every value is the
// engine's live result (queue titles and routes, CLM-SYN-001: estimate 1,850, deductible 300, C-01 and C-05). Update if the rules change.
const QUEUE: { id: string; title: string; route: Route }[] = [
  { id: 'CLM-SYN-001', title: 'Parking collision', route: 'automatic' },
  { id: 'CLM-SYN-002', title: 'Missing repair estimate', route: 'human_review' },
  { id: 'CLM-SYN-003', title: 'Conflicting repair estimate', route: 'fraud_review' },
  { id: 'CLM-SYN-004', title: 'Mechanical failure', route: 'automatic' },
  { id: 'CLM-DEMO-001', title: "Choc lateral gauche lors d'une manoeuvre de stationnement.", route: 'human_review' },
];
const DOT: Record<Route, string> = { automatic: 'bg-auto', human_review: 'bg-human', fraud_review: 'bg-fraud' };
const LINES = [
  { label: 'Estimate', amount: '€1,850' },
  { label: 'Deductible', amount: '− €300' },
];

export function ProductFrame() {
  return (
    <figure
      aria-label="The VeriClaim claims queue with CLM-SYN-001 open: covered, automatic, payout 1,550 euros"
      className="fade-bottom overflow-hidden rounded-xl border border-rule-strong bg-surface shadow-[0_24px_80px_-24px_rgb(0_0_0/0.8)]"
    >
      <div className="flex h-11 items-center gap-3 border-b border-rule px-4 text-small">
        <span className="text-ink-3">Claims queue</span>
        <span className="text-ink-3" aria-hidden="true">/</span>
        <span className="font-mono text-mono-sm text-ink">CLM-SYN-001</span>
        <span className="ml-auto hidden items-center gap-1.5 text-ink-3 sm:flex">
          <Kbd label="Left arrow">←</Kbd>
          <Kbd label="Right arrow">→</Kbd>
          switch claims
        </span>
      </div>

      <div className="grid md:grid-cols-[248px_1fr]">
        <ul className="hidden border-r border-rule p-2 md:block" aria-label="Queue">
          {QUEUE.map((c, i) => (
            <li
              key={c.id}
              className={cx('flex flex-col gap-0.5 rounded-md px-3 py-2', i === 0 && 'bg-surface-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]')}
            >
              <span className="flex items-center gap-2 font-mono text-mono-sm font-normal text-ink-3">
                <span aria-hidden="true" className={cx('size-1.5 rounded-full', DOT[c.route])} />
                {c.id}
              </span>
              <span className={cx('truncate text-small', i === 0 ? 'text-ink' : 'text-ink-2')}>{c.title}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-6 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-h3">Parking collision</p>
            <div className="flex flex-wrap gap-2">
              <DecisionPill decision="covered" />
              <RoutePill route="automatic" />
            </div>
          </div>

          <dl className="flex max-w-md flex-col gap-3">
            {LINES.map((l) => (
              <div key={l.label} className="flex items-end">
                <dt className="text-ink-2">{l.label}</dt>
                <span className="leader" aria-hidden="true" />
                <dd className="font-mono text-ink-2">{l.amount}</dd>
              </div>
            ))}
            <div className="flex items-end border-t border-rule-strong pt-3">
              <dt className="font-medium">Payout</dt>
              <span className="leader" aria-hidden="true" />
              <dd className="font-mono text-[1.5rem] font-semibold text-auto">€1,550</dd>
            </div>
          </dl>

          <div className="grid gap-4 border-t border-rule pt-5 sm:grid-cols-[1fr_auto]">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-24 text-small text-ink-3">Evidence</span>
                {['ev-estimate', 'ev-policy', 'ev-incident'].map((id) => (
                  <EvidenceChip key={id} id={id} href={`/claims/CLM-SYN-001#${id}`} />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-24 text-small text-ink-3">Clauses</span>
                <ClauseTag code="C-01" />
                <ClauseTag code="C-05" />
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:items-end">
              <span className="text-small text-ink-3">Fraud indicator</span>
              <FraudMeter score={0} />
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
