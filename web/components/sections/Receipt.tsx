import { EvidenceChip } from '@/components/ui/EvidenceChip';
import { ClauseTag } from '@/components/ui/Pills';

// Static on purpose so the home page renders without the engine. The figures are the engine's result for
// CLM-SYN-001 (estimate 1,850, deductible 300, clauses C-01 and C-05). Update them if the rules change.
const LINES = [
  { label: 'Estimate', amount: '€1,850' },
  { label: 'Deductible', amount: '− €300' },
];
const EVIDENCE = ['ev-estimate', 'ev-policy', 'ev-incident'];

export function Receipt() {
  return (
    <figure
      aria-label="Example decision for claim CLM-SYN-001: covered, automatic, payout 1,550 euros"
      className="perforated relative rounded-lg border border-rule bg-surface p-6 fade-up [animation-delay:80ms]"
    >
      <figcaption className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-rule pb-4">
        <span className="font-mono text-mono-sm text-ink-3">CLM-SYN-001</span>
        <span className="text-h3">Parking collision</span>
      </figcaption>

      <dl className="mt-4 flex flex-col gap-3">
        {LINES.map((l) => (
          <div key={l.label} className="flex items-end">
            <dt className="text-ink-2">{l.label}</dt>
            <span className="leader" aria-hidden="true" />
            <dd className="font-mono">{l.amount}</dd>
          </div>
        ))}
        <div className="flex items-end border-t border-ink pt-3">
          <dt className="font-semibold">Payout</dt>
          <span className="leader" aria-hidden="true" />
          <dd className="font-mono text-[1.25rem] font-semibold">€1,550</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-small text-ink-3 sm:w-auto">Evidence</span>
            {EVIDENCE.map((id) => <EvidenceChip key={id} id={id} href={`/claims/CLM-SYN-001#${id}`} />)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-small text-ink-3 sm:w-auto">Clauses applied</span>
            <ClauseTag code="C-01" />
            <ClauseTag code="C-05" />
          </div>
        </div>
        {/* The one uppercase text on the site, because it is a stamp. */}
        <div
          aria-hidden="true"
          className="shrink-0 -rotate-6 rounded-md border-2 border-auto px-3 py-2 text-center font-mono text-[0.875rem] font-medium uppercase leading-tight tracking-[0.08em] text-auto opacity-90"
        >
          Covered
          <br />
          Automatic
        </div>
      </div>
    </figure>
  );
}
