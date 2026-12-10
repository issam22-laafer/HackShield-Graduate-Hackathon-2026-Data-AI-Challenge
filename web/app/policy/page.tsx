import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PageHeader } from '@/components/ui/Blocks';
import { getClauses } from '@/features/policy/clauses';
import { ClauseIndex } from '@/features/policy/ClauseIndex';
import { getQueue } from '@/features/claims/api';

export const metadata: Metadata = { title: 'Policy' };

/** Claims whose live analysis uses this clause as evidence. */
async function CitedBy({ evidenceId }: { evidenceId: string }) {
  let ids: string[];
  try {
    const queue = await getQueue();
    ids = queue.filter((q) => q.analysis.evidence.some((e) => e.evidence_id === evidenceId)).map((q) => q.claim_id);
  } catch {
    return <span className="text-small text-ink-3">Start the engine to see which claims cite it</span>;
  }
  if (!ids.length) return <span className="text-small text-ink-3">No bundled claim cites it</span>;
  return ids.map((id) => (
    <Link
      key={id}
      href={`/claims/${encodeURIComponent(id)}`}
      className="inline-flex min-h-11 items-center font-mono text-mono-sm text-accent underline-offset-4 hover:underline"
    >
      {id}
    </Link>
  ));
}

export default async function PolicyPage() {
  const clauses = await getClauses();
  return (
    <>
      <PageHeader
        title="Five clauses, each one citable"
        lede="The engine reads these clauses from the policy document and gives each an evidence ID. A decision that names a clause links to its text."
      />
      <div className="wrap grid gap-6 pb-16 md:pb-24 lg:grid-cols-12">
        <div className="lg:col-span-2">
          <ClauseIndex codes={clauses.map((c) => c.code)} />
        </div>
        <ol className="max-w-[760px] divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface lg:col-span-10">
          {clauses.map((c) => (
            <li key={c.code} id={c.code.toLowerCase()} className="flex scroll-mt-24 flex-col gap-3 p-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-mono-sm text-ink-3">{c.code}</span>
                <h2 className="text-h3">{c.title}</h2>
              </div>
              <p className="text-ink-2">{c.text}</p>
              <div className="flex flex-wrap items-center gap-x-4 border-t border-rule pt-3">
                <span className="text-small text-ink-3">Cited by</span>
                <Suspense fallback={<span className="text-small text-ink-3">Checking the queue…</span>}>
                  <CitedBy evidenceId={c.evidenceId} />
                </Suspense>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
