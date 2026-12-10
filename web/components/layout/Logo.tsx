import Link from 'next/link';

/** Wordmark: a 14px ink square with a check notch cut out of it. */
export function Logo({ asLink = true }: { asLink?: boolean }) {
  const mark = (
    <span className="inline-flex items-center gap-2 text-[1.0625rem] font-semibold">
      <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M0 0h14v14H0zM3.2 7.4l1.1-1.1 1.8 1.8 3.6-3.6 1.1 1.1-4.7 4.7z" />
      </svg>
      VeriClaim
    </span>
  );
  return asLink ? (
    <Link href="/" className="inline-flex min-h-11 items-center" aria-label="VeriClaim home">
      {mark}
    </Link>
  ) : (
    mark
  );
}
