import Link from 'next/link';

/** The wordmark: the product name set in the display face, nothing else. */
export function Logo({ asLink = true }: { asLink?: boolean }) {
  const mark = <span className="font-logo text-[1.0625rem] font-semibold tracking-[-0.04em]">VeriClaim</span>;
  return asLink ? (
    <Link href="/" className="inline-flex min-h-11 items-center" aria-label="VeriClaim home">
      {mark}
    </Link>
  ) : (
    mark
  );
}
