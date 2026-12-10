import type { Metadata } from 'next';
import { Fragment } from 'react';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/ui/Blocks';
import { RoutePill } from '@/components/ui/Pills';
import { RouteLanes } from '@/components/sections/RouteLanes';
import { Statement } from '@/components/sections/Statement';
import type { Route } from '@/features/claims/types';

export const metadata: Metadata = { title: 'How it decides' };

const STEPS = [
  { n: '01', title: 'Claim file', body: 'The claim form, the repair estimate, the policy terms and clauses C-01 to C-05.' },
  { n: '02', title: 'EvidenceStore', body: 'One record per fact with an ID, a source and an excerpt. A record that fails the schema is rejected.' },
  { n: '03', title: 'Arbiter', body: 'A LangGraph node that reads only the evidence and runs the checks below. Every citation must resolve.' },
];

// The checks in vericlaim/engine.py `decide()`, in the order they run. The first one that applies ends the analysis.
const RULES: { text: string; route: Route }[] = [
  { text: 'No policy matches the claim, so its terms are unavailable.', route: 'human_review' },
  { text: 'A mechanical failure with no collision is excluded under C-02, so the claim is not covered.', route: 'automatic' },
  { text: 'The incident is not a collision, or the policy lacks collision damage cover.', route: 'human_review' },
  { text: 'There is no single repair estimate with an amount and a date (C-03).', route: 'human_review' },
  { text: 'The policy effective dates are missing, so cover on the incident date cannot be confirmed (C-01).', route: 'human_review' },
  { text: 'The incident date falls outside the policy period.', route: 'human_review' },
  { text: 'The claimed amount differs from the estimate, or the estimate predates the incident. Each adds 0.5 to the indicator.', route: 'fraud_review' },
  { text: 'Everything checks out: the payout is the estimate minus the policy deductible (C-05), and the claim is covered.', route: 'automatic' },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        title="How a claim gets its route"
        lede="Documents never reach the decision. Extraction turns each one into numbered evidence, the schema validates it, and a deterministic arbiter reads only that evidence."
      />

      <section aria-label="Pipeline" className="wrap pb-16 md:pb-24">
        <ol className="flex flex-col items-stretch lg:flex-row lg:items-center">
          {STEPS.map((s, i) => (
            <Fragment key={s.n}>
              {i > 0 && (
                <li aria-hidden="true" className="flex items-center justify-center py-2 text-ink-3 lg:flex-1 lg:px-2 lg:py-0">
                  <span className="hidden h-px flex-1 bg-rule lg:block" />
                  <Icon name="arrow-right" className="size-5 rotate-90 lg:rotate-0" />
                  <span className="hidden h-px flex-1 bg-rule lg:block" />
                </li>
              )}
              <li className="flex flex-col gap-2 rounded-lg border border-rule bg-surface p-6 lg:w-[30%] lg:shrink-0">
                <span className="font-mono text-mono-sm text-ink-3">{s.n}</span>
                <h2 className="text-h3">{s.title}</h2>
                <p className="text-small text-ink-2">{s.body}</p>
              </li>
            </Fragment>
          ))}
        </ol>
      </section>

      <section aria-labelledby="rules-title" className="wrap pb-16 md:pb-24">
        <h2 id="rules-title" className="text-h2">Eight checks, first match wins</h2>
        <p className="mt-3 mb-8 max-w-[68ch] text-ink-2">
          The arbiter runs these in order. The fraud indicator is a heuristic: it can flag a simple typing mistake, which is why it routes to a person.
        </p>
        <ol className="border-t border-rule">
          {RULES.map((r, i) => (
            <li key={r.text} className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-3 border-b border-rule py-4 md:grid-cols-[2.5rem_1fr_auto]">
              <span className="font-mono text-mono-sm text-ink-3">{String(i + 1).padStart(2, '0')}</span>
              <p>{r.text}</p>
              <span className="col-start-2 md:col-start-3"><RoutePill route={r.route} /></span>
            </li>
          ))}
        </ol>
      </section>

      <Statement />

      <section aria-labelledby="lanes-title" className="wrap py-16 md:py-24">
        <h2 id="lanes-title" className="text-h2">Where the bundled claims land</h2>
        <p className="mt-3 mb-8 max-w-[68ch] text-ink-2">Open any claim to see its decision with the evidence behind it.</p>
        <RouteLanes />
      </section>
    </>
  );
}
