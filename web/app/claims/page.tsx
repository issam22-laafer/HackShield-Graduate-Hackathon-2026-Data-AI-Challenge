import type { Metadata } from 'next';
import { Eyebrow, RoutePill } from '@/components/ui/Pills';
import { PageHeader } from '@/components/ui/Blocks';
import { getQueue } from '@/features/claims/api';
import { ClaimsTable } from '@/features/claims/components/ClaimsTable';
import type { Route } from '@/features/claims/types';

export const metadata: Metadata = { title: 'Claims queue' };

const ROUTES: Route[] = ['automatic', 'human_review', 'fraud_review'];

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
        <dl className="grid divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {ROUTES.map((route) => (
            <div key={route} className="flex flex-col gap-4 p-6">
              <dt><RoutePill route={route} /></dt>
              <dd className="text-[2.5rem] leading-none font-[590] tracking-[-0.02em]">{queue.filter((q) => q.analysis.route === route).length}</dd>
            </div>
          ))}
        </dl>
        <ClaimsTable queue={queue} />
      </div>
    </>
  );
}
