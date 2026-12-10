import Link from 'next/link';
import { button } from '@/lib/ui';

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70svh] flex-col items-center justify-center gap-4 text-center">
      <p className="font-mono text-mono-sm text-ink-3">404</p>
      <h1 className="text-h1">This page is not in the file</h1>
      <p className="text-ink-3">The link may be old, or the page never existed.</p>
      <Link href="/claims" className={`${button('primary')} mt-4`}>Open the claims queue</Link>
    </div>
  );
}
