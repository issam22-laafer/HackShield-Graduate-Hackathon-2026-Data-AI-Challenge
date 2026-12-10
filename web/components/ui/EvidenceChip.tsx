'use client';

import Link from 'next/link';
import { Icon } from './Icon';

const chip =
  'inline-flex min-h-6 items-center rounded-sm border border-rule-strong px-2 py-0.5 font-mono text-mono-sm text-ink transition-colors duration-150 ease-quiet hover:border-accent hover:text-accent';

/** Jumps to the evidence card with the same id, focuses it and flashes it once. Without JS it is a plain anchor. */
function jump(e: React.MouseEvent, id: string) {
  const card = document.getElementById(id);
  if (!card) return;
  e.preventDefault();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  card.focus({ preventScroll: true });
  card.classList.remove('flash');
  void card.offsetWidth; // restart the animation on repeat clicks
  card.classList.add('flash');
  history.replaceState(null, '', `#${id}`);
}

export function EvidenceChip({ id, label, href, broken }: { id: string; label?: string; href?: string; broken?: boolean }) {
  if (broken) {
    return (
      <span className="inline-flex min-h-6 items-center gap-1 rounded-sm border border-dashed border-fraud px-2 py-0.5 font-mono text-mono-sm text-fraud" title="Missing from the response">
        <Icon name="danger-triangle" className="size-4" />
        {id}
      </span>
    );
  }
  if (href) {
    return <Link href={href} className={chip} title={label}>{id}</Link>;
  }
  return (
    <a href={`#${id}`} className={chip} title={label} onClick={(e) => jump(e, id)}>
      {id}
    </a>
  );
}
