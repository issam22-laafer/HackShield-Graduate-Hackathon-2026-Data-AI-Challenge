'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Kbd } from '@/components/ui/Kbd';
import { button } from '@/lib/ui';

const href = (id: string) => `/claims/${encodeURIComponent(id)}`;

/** Previous and next claim, also on the ← and → keys while focus is not in a form field. */
export function ClaimPager({ prev, next }: { prev?: string; next?: string }) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.altKey || e.ctrlKey || e.metaKey || t.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'ArrowLeft' && prev) router.push(href(prev));
      if (e.key === 'ArrowRight' && next) router.push(href(next));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [prev, next, router]);

  return (
    <nav aria-label="Other claims" className="flex items-center gap-2">
      <span aria-hidden="true" className="mr-2 hidden items-center gap-1.5 text-small text-ink-3 lg:flex">
        <Kbd>←</Kbd>
        <Kbd>→</Kbd>
      </span>
      {prev ? (
        <Link href={href(prev)} className={button('icon')} aria-label={`Previous claim, ${prev}`} title={`${prev} (←)`}>
          <Icon name="alt-arrow-left" />
        </Link>
      ) : null}
      {next ? (
        <Link href={href(next)} className={button('icon')} aria-label={`Next claim, ${next}`} title={`${next} (→)`}>
          <Icon name="alt-arrow-right" />
        </Link>
      ) : null}
    </nav>
  );
}
