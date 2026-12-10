export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Variant = 'primary' | 'secondary' | 'ghost' | 'icon';

/** Button classes, shared by <button> and <Link> so both look and behave the same. */
export function button(variant: Variant = 'primary', size: 'md' | 'sm' = 'md') {
  const base =
    'group inline-flex items-center justify-center gap-2 rounded-md text-[0.9375rem] font-medium transition-[color,background-color,border-color,transform] duration-150 ease-quiet active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45';
  const height = size === 'sm' ? 'h-10' : 'h-11';
  return cx(
    base,
    variant === 'primary' && `${height} bg-ink px-4 text-paper hover:bg-white`,
    variant === 'secondary' && `${height} border border-rule-strong bg-surface px-4 text-ink hover:border-ink-3 hover:bg-surface-2`,
    variant === 'ghost' && 'min-h-11 text-ink underline-offset-4 hover:underline',
    variant === 'icon' && 'size-11 border border-rule-strong bg-surface text-ink hover:border-ink-3 hover:bg-surface-2',
  );
}

/** Trailing arrow that nudges right on hover of its button or link (needs `group`). */
export const arrowNudge = 'transition-transform duration-150 ease-quiet group-hover:translate-x-0.5';
