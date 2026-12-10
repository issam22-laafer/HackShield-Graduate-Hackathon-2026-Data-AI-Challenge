import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Callout, PageHeader } from '@/components/ui/Blocks';
import { SectionHeading } from '@/components/landing/Blocks';
import { PassPill } from '@/components/ui/Pills';
import { getEvaluation } from '@/features/results/evaluation';

export const metadata: Metadata = { title: 'Results' };

const CHECKS = ['identity', 'decision', 'route', 'references', 'clauses', 'payout'] as const;

// Mirrors `perturbations()` in vericlaim/evaluate.py: each case changes one thing about CLM-SYN-001 and expects a route
// with no payout. The report stores only pass or fail, so a pass means the actual route equals the expected one.
const PERTURBATIONS: Record<string, { text: string; expected: string }> = {
  no_attachments: { text: 'All attachments removed', expected: 'human_review' },
  missing_file: { text: 'The estimate points to a file that does not exist', expected: 'human_review' },
  unknown_policy: { text: 'The policy ID matches no policy', expected: 'human_review' },
  amount_conflict: { text: 'The claimed amount is raised to €9,800', expected: 'fraud_review' },
  date_conflict: { text: 'The incident is moved after the estimate date', expected: 'fraud_review' },
};

function Check({ v }: { v: boolean | undefined }) {
  if (v === undefined) return <span className="text-ink-3"><span aria-hidden="true">—</span><span className="sr-only">not checked</span></span>;
  return (
    <span className={v ? 'text-auto' : 'text-fraud'}>
      <Icon name={v ? 'check-circle' : 'close-circle'} />
      <span className="sr-only">{v ? 'pass' : 'fail'}</span>
    </span>
  );
}

export default async function ResultsPage() {
  const ev = await getEvaluation();
  const cases = Object.entries(ev.development_cases);
  const perturbations = Object.entries(ev.perturbations);
  const api = ev.sequential_in_process_api;
  const casesOk = cases.filter(([, c]) => c.decision && c.route).length;
  const pertOk = perturbations.filter(([, v]) => v).length;

  return (
    <>
      <PageHeader
        title="Measured, limits included"
        lede="The regression run behind the numbers on the home page, read straight from results/evaluation.json."
      />

      <section aria-label="Headline figures" className="wrap pb-24 md:pb-32">
        <dl className="grid grid-cols-2 gap-y-10 border-t border-rule pt-10 md:grid-cols-4">
          {[
            { label: 'Cases with the expected decision and route', value: `${casesOk}/${cases.length}` },
            { label: 'Edge cases handled', value: `${pertOk}/${perturbations.length}` },
            { label: `Mean time per analysis, ${api.requests} in-process requests`, value: `${api.mean_ms.toFixed(1)} ms` },
            { label: `95th percentile, ${api.failures} failures`, value: `${api.p95_ms.toFixed(1)} ms` },
          ].map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end gap-2 pr-6">
              <dt className="text-small text-ink-3">{f.label}</dt>
              <dd className="text-[2.5rem] leading-none font-[590] tracking-[-0.02em]">{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-12 max-w-3xl">
          <Callout tone="dark" icon="danger-triangle" title="What these numbers do not show">
            They are regression checks on the bundled synthetic cases, not accuracy on independent claims. Timing excludes the network and the
            photo model{ev.vision === null ? ', which was not timed in this run' : ''}. Damage detection on VehiDE photos is not measured yet.
          </Callout>
        </div>
      </section>

      <section aria-labelledby="cases-title" className="wrap border-t border-rule py-24 md:py-32">
        <SectionHeading id="cases-title" title="Each case, each check." sub={`Under Python ${ev.python}.`} />
        <p className="mt-4 mb-10 text-ink-2">Payout is checked only where a payout is expected.</p>
        <div className="relative overflow-x-auto rounded-xl border border-rule bg-surface">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="bg-surface-2 text-small text-ink-2">
              <tr>
                <th scope="col" className="sticky left-0 bg-surface-2 px-4 py-3 font-medium">Claim</th>
                {CHECKS.map((c) => <th key={c} scope="col" className="px-4 py-3 font-medium capitalize">{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {cases.map(([id, c]) => (
                <tr key={id} className="h-14 border-t border-rule">
                  <th scope="row" className="sticky left-0 bg-surface px-4 font-normal">
                    <Link href={`/claims/${id}`} className="inline-flex min-h-11 items-center font-mono text-mono-sm text-accent underline-offset-4 hover:underline">{id}</Link>
                  </th>
                  {CHECKS.map((k) => <td key={k} className="px-4"><Check v={c[k]} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="pert-title" className="wrap border-t border-rule py-24 md:py-32">
        <SectionHeading id="pert-title" title="Edge cases from the first claim." sub="One change each, no payout expected." />
        <p className="mt-4 mb-10 max-w-[68ch] text-ink-2">Each case changes one thing about CLM-SYN-001 and checks the arbiter routes it with no payout.</p>
        <div className="relative overflow-x-auto rounded-xl border border-rule bg-surface">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="bg-surface-2 text-small text-ink-2">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Change</th>
                <th scope="col" className="px-4 py-3 font-medium">Expected route</th>
                <th scope="col" className="px-4 py-3 font-medium">Actual route</th>
                <th scope="col" className="px-4 py-3 font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {perturbations.map(([k, pass]) => {
                const p = PERTURBATIONS[k] ?? { text: k, expected: '?' };
                return (
                  <tr key={k} className="h-14 border-t border-rule">
                    <td className="px-4">{p.text}</td>
                    <td className="px-4 font-mono text-mono-sm font-normal">{p.expected}</td>
                    <td className="px-4 font-mono text-mono-sm font-normal">{pass ? p.expected : 'different'}</td>
                    <td className="px-4"><PassPill pass={pass} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
