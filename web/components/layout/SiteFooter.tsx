import Link from 'next/link';
import { Logo } from './Logo';
import { NAV } from './nav';

export function SiteFooter() {
  return (
    <footer className="border-t border-rule py-16">
      <div className="wrap flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Logo asLink={false} />
          <p className="text-small text-ink-2">Team Golden-T · HackShield Graduate Hackathon 2026 · synthetic data</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="inline-flex min-h-11 items-center text-small text-ink-2 underline-offset-4 hover:text-ink hover:underline">
              {n.label}
            </Link>
          ))}
        </nav>
        <p className="text-small text-ink-3">Type: Schibsted Grotesk, IBM Plex Mono · Icons: Solar via Iconify (CC BY 4.0)</p>
      </div>
    </footer>
  );
}
