import { Icon, type IconName } from './Icon';
import { cx } from '@/lib/ui';

export function Callout({ tone, icon, title, children }: { tone: 'human' | 'dark'; icon: IconName; title: string; children: React.ReactNode }) {
  return (
    <div
      role={tone === 'human' ? 'alert' : undefined}
      className={cx(
        'flex gap-3 border-l-[3px] p-4',
        tone === 'human' ? 'rounded-r-lg border-human bg-human-soft text-ink' : 'rounded-r-lg border-on-dark bg-white/5 text-on-dark',
      )}
    >
      <Icon name={icon} className={cx('mt-0.5 size-5', tone === 'human' ? 'text-human' : 'text-on-dark-2')} />
      <div>
        <p className="font-semibold">{title}</p>
        <div className={cx('mt-1 text-small', tone === 'human' ? 'text-ink-2' : 'text-on-dark-2')}>{children}</div>
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={cx('rounded-lg bg-surface-2 motion-safe:animate-pulse', className)} />;
}

export function StatTile({ label, value, hint, dark = false, children }: { label: React.ReactNode; value: React.ReactNode; hint?: string; dark?: boolean; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <dt className={cx('text-small', dark ? 'text-on-dark-2' : 'text-ink-2')}>{label}</dt>
      <dd className="font-mono text-[2.5rem] font-semibold leading-none">{value}</dd>
      {hint ? <p className={cx('text-small', dark ? 'text-on-dark-2' : 'text-ink-3')}>{hint}</p> : null}
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, lede }: { eyebrow?: React.ReactNode; title: string; lede?: React.ReactNode }) {
  return (
    <header className="wrap flex flex-col gap-4 pt-16 pb-12 md:pt-24">
      {eyebrow}
      <h1 className="text-h1">{title}</h1>
      {lede ? <p className="max-w-[60ch] text-lede text-ink-2">{lede}</p> : null}
    </header>
  );
}
