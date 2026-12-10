import Link from 'next/link';
import { button } from '@/lib/ui';

export default function ClaimNotFound() {
  return (
    <div className="wrap flex flex-col items-start gap-6 py-16 md:py-24">
      <h1 className="text-h1">No claim with this ID</h1>
      <p className="text-ink-2">The engine does not list it. The queue shows every claim it knows.</p>
      <Link href="/claims" className={button('primary')}>Open the claims queue</Link>
    </div>
  );
}
