import { Icon, type IconName } from './Icon';
import { cx } from '@/lib/ui';

export function Callout({ tone, icon, title, children }: { tone: 'human' | 'dark'; icon: IconName; title: string; children: React.ReactNode }) {
  return (
    <div
      role={tone === 'human' ? 'alert' : undefined}
      className={cx(
        'flex gap-3 rounded-xl border p-4',
        tone === 'human' ? 'border-rule-strong bg-surface text-ink' : 'border-white/10 bg-white/[0.03] text-on-dark',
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

export function PageHeader({ eyebrow, title, lede }: { eyebrow?: React.ReactNode; title: string; lede?: React.ReactNode }) {
  return (
    <header className="wrap flex flex-col gap-5 pt-20 pb-12 md:pt-32 md:pb-16">
      {eyebrow}
      <h1 className="text-h1">{title}</h1>
      {lede ? <p className="max-w-[60ch] text-[1.0625rem] leading-relaxed text-ink-2 text-pretty">{lede}</p> : null}
    </header>
  );
}
