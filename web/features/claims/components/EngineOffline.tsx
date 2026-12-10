'use client';

import { Callout } from '@/components/ui/Blocks';
import { Eyebrow } from '@/components/ui/Pills';
import { button } from '@/lib/ui';

/** Error boundary body for engine-backed routes. Production hides server error details, so the message stays generic. */
export function EngineOffline({ retry }: { retry: () => void }) {
  return (
    <div className="wrap flex flex-col items-start gap-6 py-16 md:py-24">
      <Eyebrow dot="human">Engine offline</Eyebrow>
      <Callout tone="human" icon="danger-triangle" title="The VeriClaim engine did not answer">
        Start it from the repository root with <code className="font-mono">python -m uvicorn vericlaim.api:app --reload</code>, then try again.
      </Callout>
      <button type="button" className={button('secondary')} onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
