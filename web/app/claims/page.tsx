import type { Metadata } from 'next';
import { Eyebrow, RoutePill } from '@/components/ui/Pills';
import { PageHeader } from '@/components/ui/Blocks';
import { cx } from '@/lib/ui';
import { getQueue } from '@/features/claims/api';
import { ClaimsTable } from '@/features/claims/components/ClaimsTable';
import type { Route } from '@/features/claims/types';

export const metadata: Metadata = { title: 'Claims queue' };

const ROUTES: { route: Route; border: string }[] = [
  { route: 'automatic', border: 'border-t-auto' },
  { route: 'human_review', border: 'border-t-human' },
  { route: 'fraud_review', border: 'border-t-fraud' },
];

// Uncached engine data: loading.tsx is the Suspense boundary, error.tsx shows the offline state.
export default async function ClaimsPage() {
  const queue = await getQueue();
  return (
    <>
      <PageHeader
        eyebrow={<Eyebrow dot="auto">Live from the engine</Eyebrow>}
        title="Claims queue"
        lede="Each bundled claim, analysed on load. Open one to read the reasons and the evidence behind them."
      />
      <div className="wrap flex flex-col gap-8 pb-16 md:pb-24">
        <dl className="grid gap-4 sm:grid-cols-3">
          {ROUTES.map(({ route, border }) => (
            <div key={route} className={cx('flex flex-col gap-3 rounded-lg border border-t-4 border-rule bg-surface p-6', border)}>
              <dt><RoutePill route={route} /></dt>
              <dd className="font-mono text-[2.5rem] font-semibold leading-none">{queue.filter((q) => q.analysis.route === route).length}</dd>
            </div>
          ))}
        </dl>
        <ClaimsTable queue={queue} />
      </div>
    </>
  );
}
