'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { button, cx } from '@/lib/ui';
import { Logo } from './Logo';
import { NAV } from './nav';


function Links({ path, sheet, onNavigate }: { path: string; sheet?: boolean; onNavigate?: () => void }) {
  return NAV.map((n) => {
    const active = path.startsWith(n.href);
    return (
      <Link
        key={n.href}
        href={n.href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cx(
          sheet
            ? 'border-b border-rule py-4 text-h2'
            : 'inline-flex h-9 items-center rounded-full px-4 text-[14px] font-[510] transition-colors duration-150 ease-quiet hover:text-ink',
          !sheet && (active ? 'bg-white/[0.08] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]' : 'text-ink-2')
        )}
      >
        {n.label}
      </Link>
    );
  });
}

// The URL is per-request on dynamic routes, so the active state lives behind Suspense; the fallback is the same links without it.
function ActiveLinks(props: { sheet?: boolean; onNavigate?: () => void }) {
  return <Links path={usePathname()} {...props} />;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile sheet: lock scroll, trap focus inside the header, close on Escape and give focus back to the trigger.
  useEffect(() => {
    if (!open) return;
    const header = headerRef.current!;
    const focusables = () => [...header.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);
    document.body.style.overflow = 'hidden';
    focusables().find((el) => el.closest('[data-sheet]'))?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      } else if (e.key === 'Tab') {
        const list = focusables();
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 h-[4.25rem] pt-3"
    >
      {/* a floating bar, inset from the top edge; it turns into dark glass once the page scrolls */}
      <div className="wrap h-full">
      <div
        className={cx(
          'relative flex h-full items-center gap-6 rounded-2xl border px-3 transition-[background-color,border-color,box-shadow] duration-200 md:px-4',
          scrolled || open ? 'border-rule-strong bg-paper/92 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.85)] backdrop-blur-xl' : 'border-transparent bg-transparent',
        )}
      >
        <Logo />
        <nav
          aria-label="Main"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full border border-rule-strong bg-white/[0.03] p-1 backdrop-blur-md md:flex"
        >
          <Suspense fallback={<Links path="" />}>
            <ActiveLinks />
          </Suspense>
        </nav>
        <div className="ml-auto hidden md:block">
          <Link href="/claims" className={button('primary', 'sm')}>
            Open the queue
          </Link>
        </div>
        <button
          ref={toggleRef}
          type="button"
          className={cx(button('icon'), 'ml-auto md:hidden')}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'close-square' : 'hamburger-menu'} />
        </button>
      </div>
      </div>

      <div
        id="mobile-menu"
        data-sheet=""
        hidden={!open}
        className="fixed inset-x-0 top-[4.25rem] bottom-0 flex flex-col bg-paper px-5 pt-4 pb-8 shadow-[0_1px_2px_rgb(0_0_0/.06)] motion-safe:animate-[fade-up_200ms_var(--ease-quiet)] md:hidden"
      >
        <nav aria-label="Main" className="flex flex-col">
          <Suspense fallback={<Links path="" sheet onNavigate={close} />}>
            <ActiveLinks sheet onNavigate={close} />
          </Suspense>
        </nav>
        <Link href="/claims" onClick={close} className={cx(button('primary'), 'mt-auto w-full')}>
          Open the queue
        </Link>
      </div>
    </header>
  );
}
