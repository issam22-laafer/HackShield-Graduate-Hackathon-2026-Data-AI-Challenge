export function Kbd({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <kbd
      aria-label={label}
      className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-rule-strong bg-surface-2 px-1 font-mono text-[0.6875rem] leading-none text-ink-2 shadow-[inset_0_-1px_0_rgb(255_255_255/0.06)]"
    >
      {children}
    </kbd>
  );
}
