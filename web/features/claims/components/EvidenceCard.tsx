import { Icon } from '@/components/ui/Icon';
import type { Evidence } from '../types';

/** Anchor target for evidence chips: id is the evidence ID, focusable so a chip can move focus here. */
export function EvidenceCard({ e, decision, signal }: { e: Evidence; decision: boolean; signal: boolean }) {
  return (
    <li id={e.evidence_id} tabIndex={-1} className="flex scroll-mt-24 flex-col gap-2 bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-mono-sm">{e.evidence_id}</span>
        {decision && <span className="inline-flex items-center gap-1.5 text-small text-ink-2"><span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />Decision</span>}
        {signal && <span className="inline-flex items-center gap-1.5 text-small text-ink-2"><span aria-hidden="true" className="size-1.5 rounded-full bg-fraud" />Signal</span>}
      </div>
      <h3 className="text-h3">{e.label || e.evidence_id}</h3>
      <p className="flex items-center gap-1.5 font-mono text-mono-sm font-normal text-ink-3">
        <Icon name="document-text" className="size-4" />
        <span className="break-all">{e.source_ref}</span>
      </p>
      <p className="border-l-2 border-rule-strong pl-3 text-small whitespace-pre-line break-words text-ink-2">{e.excerpt}</p>
    </li>
  );
}
