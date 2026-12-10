import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Callout } from '@/components/ui/Blocks';
import { EvidenceChip } from '@/components/ui/EvidenceChip';
import { FraudMeter } from '@/components/ui/FraudMeter';
import { DecisionPill, RoutePill } from '@/components/ui/Pills';
import { button, cx } from '@/lib/ui';
import { analyzeClaim, ApiError, getClaims } from '@/features/claims/api';
import { eur, ROUTE_META } from '@/features/claims/labels';
import { integrityProblems } from '@/features/claims/validate';
import { ClaimPager } from '@/features/claims/components/ClaimPager';
import { EvidenceCard } from '@/features/claims/components/EvidenceCard';
import { PhotoCheck } from '@/features/claims/components/PhotoCheck';

export const metadata: Metadata = { title: 'Claim analysis' };

// Uncached engine data: loading.tsx is the Suspense boundary, ../error.tsx shows the offline state.
export default async function ClaimPage({ params }: PageProps<'/claims/[id]'>) {
  const id = decodeURIComponent((await params).id);
  const [claims, a] = await Promise.all([
    getClaims(),
    analyzeClaim(id).catch((e) => {
      if (e instanceof ApiError && e.status === 404) notFound();
      throw e;
    }),
  ]);

  const i = claims.findIndex((c) => c.claim_id === id);
  const labels = new Map(a.evidence.map((e) => [e.evidence_id, e.label]));
  const cited = new Set(a.citations);
  const signalIds = new Set(a.fraud_signals.flatMap((s) => s.evidence_ids));
  const problems = integrityProblems(a);
  const chip = (eid: string) => <EvidenceChip key={eid} id={eid} label={labels.get(eid)} broken={!labels.has(eid)} />;

  const cells = [
    { k: 'Decision', v: <DecisionPill decision={a.decision} /> },
    { k: 'Route', v: <><RoutePill route={a.route} /><span className="text-small text-ink-2">{ROUTE_META[a.route].hint}</span></> },
    { k: 'Eligible amount', v: <span className="font-mono text-[1.5rem] font-semibold">{a.eligible_amount_eur === null ? <span className="text-ink-3">—</span> : eur(a.eligible_amount_eur)}</span> },
    { k: 'Fraud indicator', v: <FraudMeter score={a.fraud_score} fraud={a.route === 'fraud_review'} /> },
  ];

  return (
    <div className="wrap pt-8 pb-16 md:pb-24">
      <Link href="/claims" className={cx(button('ghost'), 'gap-1.5')}>
        <Icon name="alt-arrow-left" className="size-4" /> Claims queue
      </Link>

      <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="font-mono text-mono-sm text-ink-3">{id}</p>
          <h1 className="text-h1">{claims[i]?.title ?? id}</h1>
        </div>
        <ClaimPager prev={claims[i - 1]?.claim_id} next={claims[i + 1]?.claim_id} />
      </header>

      <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-rule bg-surface lg:grid-cols-4">
        {cells.map((c, n) => (
          <div key={c.k} className={cx('flex flex-col items-start gap-3 p-4 md:p-6', n % 2 === 1 && 'border-l border-rule', n > 1 && 'border-t border-rule lg:border-t-0', n === 2 && 'lg:border-l')}>
            <dt className="text-small text-ink-2">{c.k}</dt>
            <dd className="flex flex-col items-start gap-2">{c.v}</dd>
          </div>
        ))}
      </dl>

      {problems.length > 0 && (
        <div className="mt-6">
          <Callout tone="human" icon="danger-triangle" title="Integrity check">{problems.join('; ')}.</Callout>
        </div>
      )}

      <div className="mt-12 grid gap-x-6 gap-y-12 lg:grid-cols-12">
        <div className="flex flex-col gap-12 lg:col-span-7">
          <section aria-labelledby="why" className="flex flex-col gap-3">
            <h2 id="why" className="text-h2">Why</h2>
            <p className="max-w-[60ch] text-lede">{a.explanation}</p>
          </section>
          <section aria-labelledby="cites" className="flex flex-col gap-3">
            <h2 id="cites" className="text-h3">Decision cites</h2>
            <div className="flex flex-wrap gap-2">{a.citations.map(chip)}</div>
          </section>
          {a.fraud_signals.length > 0 && (
            <section aria-labelledby="signals" className="flex flex-col gap-3">
              <h2 id="signals" className="text-h3">Fraud signals</h2>
              <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface">
                {a.fraud_signals.map((s) => (
                  <li key={s.label} className="flex flex-col gap-2 p-4">
                    <p className="flex items-center gap-2 font-semibold"><Icon name="shield-warning" className="size-5 text-fraud" />{s.label}</p>
                    <p className="text-ink-2">{s.detail}</p>
                    <div className="flex flex-wrap gap-2">{s.evidence_ids.map(chip)}</div>
                  </li>
                ))}
              </ul>
              <p className="text-small text-ink-3">A signal asks for a review. It is not proof of fraud (clause C-04).</p>
            </section>
          )}
        </div>

        <aside aria-labelledby="evidence" className="flex flex-col gap-3 self-start lg:sticky lg:top-[88px] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100svh-104px)] lg:overflow-y-auto">
          <h2 id="evidence" className="text-h3">Evidence <span className="font-mono text-mono-sm font-normal text-ink-3">{a.evidence.length}</span></h2>
          <ol className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface">
            {a.evidence.map((e) => (
              <EvidenceCard key={e.evidence_id} e={e} decision={cited.has(e.evidence_id)} signal={signalIds.has(e.evidence_id)} />
            ))}
          </ol>
        </aside>

        <div className="lg:col-span-7">
          <PhotoCheck key={id} claimId={id} />
        </div>
      </div>

      <p className="sr-only">Use the left and right arrow keys to move between claims.</p>
    </div>
  );
}
