import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { RoutePill } from '@/components/ui/Pills';
import { arrowNudge, cx } from '@/lib/ui';
import type { Route } from '@/features/claims/types';

// Where the bundled claims land (ARCHITECTURE.md, "Parcours de démonstration"; titles from contracts/demo/claims.json).
const LANES: { route: Route; border: string; body: string; claims: { id: string; title: string }[] }[] = [
  {
    route: 'automatic', border: 'border-t-auto', body: 'Pay or exclude by rule.',
    claims: [{ id: 'CLM-SYN-001', title: 'Parking collision' }, { id: 'CLM-SYN-004', title: 'Mechanical failure' }],
  },
  {
    route: 'human_review', border: 'border-t-human', body: 'Evidence is missing, so a handler decides.',
    claims: [{ id: 'CLM-SYN-002', title: 'Missing repair estimate' }, { id: 'CLM-DEMO-001', title: "Choc lateral gauche lors d'une manoeuvre de stationnement." }],
  },
  {
    route: 'fraud_review', border: 'border-t-fraud', body: 'The documents contradict each other.',
    claims: [{ id: 'CLM-SYN-003', title: 'Conflicting repair estimate' }],
  },
];

export function RouteLanes() {
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {LANES.map((l) => (
        <li key={l.route} className={cx('flex min-w-0 flex-col gap-3 rounded-lg border border-t-4 border-rule bg-surface p-6', l.border)}>
          <div className="flex items-center justify-between gap-3">
            <RoutePill route={l.route} />
            <span className="font-mono text-mono-sm text-ink-3">{l.claims.length} {l.claims.length === 1 ? 'claim' : 'claims'}</span>
          </div>
          <p className="text-ink-2">{l.body}</p>
          <ul className="-mx-3 mt-1 flex flex-col">
            {l.claims.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/claims/${c.id}`}
                  className="group flex min-h-11 items-center gap-3 rounded-md px-3 py-2 transition-colors duration-150 ease-quiet hover:bg-surface-2"
                >
                  <span className="font-mono text-mono-sm text-ink-3">{c.id}</span>
                  <span className="min-w-0 flex-1 truncate">{c.title}</span>
                  <Icon name="arrow-right" className={cx('size-4 text-ink-3', arrowNudge)} />
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
