import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Schibsted_Grotesk } from 'next/font/google';
import { IconSprite } from '@/components/ui/Icon';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import './globals.css';

const sans = Schibsted_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-schibsted' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-plex-mono' });

export const metadata: Metadata = {
  title: { default: 'VeriClaim · Auto claim triage that cites every decision', template: '%s · VeriClaim' },
  description:
    'VeriClaim reads the claim form, the repair estimate and the policy, then pays, excludes or routes each auto claim to a reviewer, with every reason linked to its source.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'%3E%3Cpath fill='%2315171B' fill-rule='evenodd' d='M0 0h14v14H0zM3.2 7.4l1.1-1.1 1.8 1.8 3.6-3.6 1.1 1.1-4.7 4.7z'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = { themeColor: '#F6F4EF' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <IconSprite />
        <a
          href="#content"
          className="fixed top-3 left-3 z-50 -translate-y-24 rounded-md bg-ink px-4 py-3 font-medium text-paper focus:translate-y-0"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
