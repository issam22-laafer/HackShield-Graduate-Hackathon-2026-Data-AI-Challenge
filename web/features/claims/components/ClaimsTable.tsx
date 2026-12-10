import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { FraudMeter } from '@/components/ui/FraudMeter';
import { DecisionPill, RoutePill } from '@/components/ui/Pills';
import { arrowNudge, cx } from '@/lib/ui';
import { eur } from '../labels';
import type { QueueItem } from '../types';

const href = (id: string) => `/claims/${encodeURIComponent(id)}`;
const payout = (n: number | null) => (n === null ? <span className="text-ink-3">—</span> : eur(n));

export function ClaimsTable({ queue }: { queue: QueueItem[] }) {
  if (!queue.length) return <p className="rounded-xl border border-rule bg-surface p-6 text-ink-2">No claims returned by the engine.</p>;

  return (
    <>
      {/* md and up: a real table; the ID cell holds the one link per row, stretched over the whole row */}
      <div className="relative hidden overflow-x-auto rounded-xl border border-rule bg-surface md:block">
        <table className="w-full border-collapse text-left">
          <thead className="bg-surface-2 text-small font-medium text-ink-2">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">ID</th>
              <th scope="col" className="px-4 py-3 font-medium">Title</th>
              <th scope="col" className="px-4 py-3 font-medium">Decision</th>
              <th scope="col" className="px-4 py-3 font-medium">Route</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Payout</th>
              <th scope="col" className="px-4 py-3 font-medium">Fraud indicator</th>
              <th scope="col" className="w-12 px-4 py-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {queue.map(({ claim_id, title, analysis: a }) => (
              <tr key={claim_id} className="group relative h-14 border-t border-rule transition-colors duration-150 ease-quiet hover:bg-surface-2">
                <td className="px-4">
                  <Link href={href(claim_id)} className="font-mono text-mono-sm after:absolute after:inset-0">
                    {claim_id}
                  </Link>
                </td>
                <td className="max-w-[18rem] truncate px-4">{title}</td>
                <td className="px-4"><DecisionPill decision={a.decision} /></td>
                <td className="px-4"><RoutePill route={a.route} /></td>
                <td className="px-4 text-right font-mono">{payout(a.eligible_amount_eur)}</td>
                <td className="px-4"><FraudMeter score={a.fraud_score} fraud={a.route === 'fraud_review'} /></td>
                <td className="px-4"><Icon name="arrow-right" className={cx('size-5 text-ink-3', arrowNudge)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* below md: one stacked card per claim */}
      <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface md:hidden">
        {queue.map(({ claim_id, title, analysis: a }) => (
          <li key={claim_id} className="group relative flex flex-col gap-3 p-4 transition-colors duration-150 ease-quiet hover:bg-surface-2">
            <div className="flex items-center justify-between">
              <Link href={href(claim_id)} className="font-mono text-mono-sm after:absolute after:inset-0">{claim_id}</Link>
              <Icon name="arrow-right" className={cx('size-5 text-ink-3', arrowNudge)} />
            </div>
            <p className="font-medium">{title}</p>
            <div className="flex flex-wrap gap-2">
              <DecisionPill decision={a.decision} />
              <RoutePill route={a.route} />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-rule pt-3">
              <span className="font-mono">{payout(a.eligible_amount_eur)}</span>
              <FraudMeter score={a.fraud_score} fraud={a.route === 'fraud_review'} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
