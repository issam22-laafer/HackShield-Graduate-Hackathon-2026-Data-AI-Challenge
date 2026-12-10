import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/Blocks';
import { RoutePill } from '@/components/ui/Pills';
import { RouteLanes } from '@/components/sections/RouteLanes';
import { ClauseQuotes, FlowSteps, SectionHeading } from '@/components/landing/Blocks';
import type { Route } from '@/features/claims/types';

export const metadata: Metadata = { title: 'How it decides' };

const STEPS = [
  { n: '1.0', label: 'Claim file', note: 'The claim form, the repair estimate, the policy terms and clauses C-01 to C-05.' },
  { n: '2.0', label: 'EvidenceStore', note: 'One record per fact with an ID, a source and an excerpt. A record that fails the schema is rejected.' },
  { n: '3.0', label: 'Arbiter', note: 'A LangGraph node that reads only the evidence and runs the checks below. Every citation must resolve.' },
  { n: '4.0', label: 'Route', note: 'Automatic, human review or fraud review, with the reason and its evidence attached.' },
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

      <section aria-label="Pipeline" className="wrap pb-24 md:pb-32">
        <FlowSteps steps={STEPS} />
      </section>

      <section aria-labelledby="rules-title" className="border-t border-rule">
        <div className="wrap flex flex-col gap-10 py-24 md:py-32">
          <div className="flex flex-col gap-4">
            <SectionHeading id="rules-title" title="Eight checks, first match wins." sub="The arbiter runs them in order." />
            <p className="max-w-[68ch] text-ink-2">The fraud indicator is a heuristic: it can flag a simple typing mistake, which is why it routes to a person.</p>
          </div>
          <ol className="divide-y divide-rule overflow-hidden rounded-xl border border-rule">
            {RULES.map((r, i) => (
              <li key={r.text} className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-3 px-5 py-4 md:grid-cols-[2.5rem_1fr_auto]">
                <span className="font-mono text-mono-sm text-ink-3">{String(i + 1).padStart(2, '0')}</span>
                <p>{r.text}</p>
                <span className="col-start-2 md:col-start-3"><RoutePill route={r.route} /></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Policy clauses" className="wrap pb-24 md:pb-32">
        <ClauseQuotes
          quotes={[
            { code: 'C-03', title: 'Evidence requirement', text: 'Missing evidence does not prove fraud; it requires human review.', tone: 'white' },
            { code: 'C-04', title: 'Fraud review', text: 'A fraud signal is not, by itself, proof of fraud.', tone: 'blue' },
          ]}
        />
      </section>

      <section aria-labelledby="lanes-title" className="border-t border-rule">
        <div className="wrap flex flex-col gap-10 py-24 md:py-32">
          <SectionHeading id="lanes-title" title="Where the bundled claims land." sub="Open any claim to see its evidence." />
          <RouteLanes />
        </div>
      </section>
    </>
  );
}
