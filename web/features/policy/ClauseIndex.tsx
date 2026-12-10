'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/lib/ui';

/** Sticky list of clause codes that marks the clause currently in view. */
export function ClauseIndex({ codes }: { codes: string[] }) {
  const [current, setCurrent] = useState(codes[0]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setCurrent(hit.target.id.toUpperCase());
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    codes.forEach((c) => {
      const el = document.getElementById(c.toLowerCase());
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [codes]);

  return (
    <nav aria-label="Clauses" className="sticky top-[88px] hidden lg:block">
      <ol className="flex flex-col border-l border-rule">
        {codes.map((c) => (
          <li key={c}>
            <a
              href={`#${c.toLowerCase()}`}
              aria-current={current === c ? 'location' : undefined}
              className={cx(
                '-ml-px flex min-h-11 items-center border-l-2 pl-4 font-mono text-mono-sm transition-colors duration-150 ease-quiet',
                current === c ? 'border-accent text-accent' : 'border-transparent text-ink-3 hover:text-ink',
              )}
            >
              {c}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
