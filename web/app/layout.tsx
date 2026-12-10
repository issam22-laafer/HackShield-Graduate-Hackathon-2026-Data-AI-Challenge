import type { Metadata, Viewport } from 'next';
import { Geist_Mono, Inter, Unbounded } from 'next/font/google';
import { IconSprite } from '@/components/ui/Icon';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import './globals.css';

const sans = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const mono = Geist_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-geist-mono' });
const logo = Unbounded({ subsets: ['latin'], weight: ['600'], display: 'swap', variable: '--font-unbounded' });

export const metadata: Metadata = {
  title: { default: 'VeriClaim · Auto claim triage that cites every decision', template: '%s · VeriClaim' },
  description:
    'VeriClaim reads the claim form, the repair estimate and the policy, then pays, excludes or routes each auto claim to a reviewer, with every reason linked to its source.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'%3E%3Cpath fill='%238EAEE0' fill-rule='evenodd' d='M0 0h14v14H0zM3.2 7.4l1.1-1.1 1.8 1.8 3.6-3.6 1.1 1.1-4.7 4.7z'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = { themeColor: '#08090A', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${logo.variable}`}>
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
