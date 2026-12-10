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
            : 'inline-flex min-h-11 items-center px-3 font-medium underline-offset-[6px] transition-colors duration-150 ease-quiet hover:text-ink',
          !sheet && (active ? 'text-ink underline decoration-2' : 'text-ink-2'),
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
    <header ref={headerRef} className={cx('sticky top-0 z-40 h-16 border-b bg-paper/80 backdrop-blur-md transition-colors duration-150', scrolled || open ? 'border-rule' : 'border-transparent')}>
      <div className="wrap flex h-full items-center gap-6">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden md:flex">
          <Suspense fallback={<Links path="" />}>
            <ActiveLinks />
          </Suspense>
        </nav>
        <div className="hidden md:block">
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

      <div
        id="mobile-menu"
        data-sheet=""
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 flex flex-col bg-paper px-5 pt-4 pb-8 shadow-[0_1px_2px_rgb(0_0_0/.06)] motion-safe:animate-[fade-up_200ms_var(--ease-quiet)] md:hidden"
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
