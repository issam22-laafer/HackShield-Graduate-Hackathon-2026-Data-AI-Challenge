import { cx } from '@/lib/ui';

/** Five segments plus the number; the number is always visible so colour never carries the value alone. */
export function FraudMeter({ score, fraud = false }: { score: number | null; fraud?: boolean }) {
  const filled = score === null ? 0 : Math.round(score * 5);
  const meter = score === null ? {} : { role: 'meter', 'aria-valuenow': score, 'aria-valuemin': 0, 'aria-valuemax': 1, 'aria-label': 'Fraud indicator' };
  return (
    <span className="inline-flex items-center gap-2" {...meter}>
      <span className="flex gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={cx('h-1.5 w-3', i < filled ? (fraud ? 'bg-fraud' : 'bg-ink') : 'bg-rule')} />
        ))}
      </span>
      <span className="whitespace-nowrap font-mono text-mono-sm text-ink-2">{score === null ? 'Not assessed' : score.toFixed(2)}</span>
    </span>
  );
}
