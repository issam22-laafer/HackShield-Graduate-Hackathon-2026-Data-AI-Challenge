import Link from 'next/link';
import { Icon } from './Icon';
import { cx } from '@/lib/ui';
import { DECISION_META, ROUTE_META } from '@/features/claims/labels';
import type { Decision, Route } from '@/features/claims/types';

const ROUTE_TONE: Record<Route, string> = {
  automatic: 'bg-auto-soft text-auto',
  human_review: 'bg-human-soft text-human',
  fraud_review: 'bg-fraud-soft text-fraud',
};

const pill = 'inline-flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-mono text-mono-sm';

export function RoutePill({ route }: { route: Route }) {
  const m = ROUTE_META[route];
  return (
    <span className={cx(pill, ROUTE_TONE[route])}>
      <Icon name={m.icon} className="size-4" />
      {m.label}
    </span>
  );
}

/** Neutral on purpose, so it never competes with the route colour. */
export function DecisionPill({ decision }: { decision: Decision }) {
  const m = DECISION_META[decision];
  return (
    <span className={cx(pill, 'border border-rule-strong bg-surface text-ink')}>
      <Icon name={m.icon} className="size-4" />
      {m.label}
    </span>
  );
}

export function PassPill({ pass }: { pass: boolean }) {
  return (
    <span className={cx(pill, pass ? 'bg-auto-soft text-auto' : 'bg-fraud-soft text-fraud')}>
      <Icon name={pass ? 'check-circle' : 'close-circle'} className="size-4" />
      {pass ? 'Pass' : 'Fail'}
    </span>
  );
}

/** Clause code with a dashed border, linking to its card on the policy page. */
export function ClauseTag({ code }: { code: string }) {
  return (
    <Link
      href={`/policy#${code.toLowerCase()}`}
      className="inline-flex min-h-6 items-center rounded-sm border border-dashed border-rule-strong px-2 py-0.5 font-mono text-mono-sm text-ink transition-colors duration-150 ease-quiet hover:border-accent hover:text-accent"
    >
      {code}
    </Link>
  );
}

export function Eyebrow({ children, dot = 'muted' }: { children: React.ReactNode; dot?: 'muted' | 'auto' | 'human' }) {
  return (
    <p className="flex items-center gap-2 font-mono text-mono-sm text-ink-3">
      <span aria-hidden="true" className={cx('size-1.5', dot === 'auto' ? 'bg-auto' : dot === 'human' ? 'bg-human' : 'bg-ink-3')} />
      {children}
    </p>
  );
}
