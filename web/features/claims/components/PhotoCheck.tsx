'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/ui';
import type { PhotoAnalysis } from '../types';

const MAX_BYTES = 8 * 1024 * 1024; // the engine's limit (vericlaim/vision.py)
const LOW_CONFIDENCE = 0.5;

type State =
  | { kind: 'idle' }
  | { kind: 'busy'; name: string }
  | { kind: 'error'; message: string }
  | { kind: 'done'; result: PhotoAnalysis; url: string };

const validBox = (b: unknown): b is [number, number, number, number] =>
  Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) &&
  b[0] >= 0 && b[1] >= 0 && b[0] < b[2] && b[1] < b[3] && b[2] <= 1000 && b[3] <= 1000;

function errorText(status: number, message?: string) {
  if (status === 413) return 'This photo is larger than 8 MiB. Use a smaller file.';
  if (status === 422) return message || 'The photo is not a readable JPEG or PNG.';
  if (status === 503) return 'The local vision model is not running. Start Ollama, run ollama pull gemma4:e4b, then try again.';
  if (status === 404) return 'The engine no longer lists this claim.';
  return message || 'The engine could not be reached.';
}

/** Supplemental evidence from a local vision model. It never changes the coverage decision. */
export function PhotoCheck({ claimId }: { claimId: string }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [over, setOver] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const run = useRef(0);

  useEffect(() => () => { if (state.kind === 'done') URL.revokeObjectURL(state.url); }, [state]);

  async function inspect(file: File | undefined) {
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setState({ kind: 'error', message: 'Use a JPG or PNG photo.' });
    if (file.size > MAX_BYTES) return setState({ kind: 'error', message: errorText(413) });
    const id = ++run.current;
    setState({ kind: 'busy', name: file.name });
    try {
      const res = await fetch(`/api/claims/${encodeURIComponent(claimId)}/photo-analysis`, {
        method: 'POST', body: file, headers: { 'Content-Type': file.type },
      });
      const body = await res.json().catch(() => null);
      if (id !== run.current) return;
      if (!res.ok || !body || !Array.isArray(body.findings)) {
        return setState({ kind: 'error', message: errorText(res.status, body?.error?.message) });
      }
      setState({ kind: 'done', result: body, url: URL.createObjectURL(file) });
    } catch {
      if (id === run.current) setState({ kind: 'error', message: errorText(0) });
    }
  }

  const findings = state.kind === 'done' ? state.result.findings : [];

  return (
    <section aria-labelledby="photo-title" className="flex flex-col gap-4">
      <div>
        <h2 id="photo-title" className="text-h2">Photo check</h2>
        <p className="mt-2 max-w-[60ch] text-ink-2">Supplemental. A local vision model lists visible damage; the decision above does not change.</p>
      </div>

      <label
        className={cx(
          'flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-center transition-colors duration-150 ease-quiet focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent',
          over ? 'border-accent bg-accent-soft shadow-[0_1px_2px_rgb(0_0_0/.06)]' : 'border-rule-strong bg-surface hover:border-ink-3',
        )}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); inspect(e.dataTransfer.files[0]); }}
      >
        <input
          type="file"
          accept="image/jpeg,image/png"
          className="sr-only"
          disabled={state.kind === 'busy'}
          onChange={(e) => { inspect(e.target.files?.[0]); e.target.value = ''; }}
        />
        <Icon name="gallery-add" className="size-6 text-ink-2" />
        <span className="font-medium">Drop a damage photo or <span className="underline underline-offset-4">browse</span></span>
        <span className="text-small text-ink-3">JPG or PNG, up to 8 MiB</span>
      </label>

      <p aria-live="polite" className={cx('text-small', state.kind === 'busy' ? 'text-ink-2' : 'sr-only')}>
        {state.kind === 'busy' ? `Uploading ${state.name} and inspecting it with the local model…` : state.kind === 'done' ? `${findings.length} findings` : ''}
      </p>

      {state.kind === 'error' && (
        <p role="alert" className="flex items-start gap-2 text-fraud">
          <Icon name="danger-triangle" className="mt-0.5 size-5" />
          {state.message}
        </p>
      )}

      {state.kind === 'done' && (
        <div className="flex flex-col gap-4">
          <div
            className="relative w-full overflow-hidden rounded-xl border border-rule bg-surface-2"
            style={{ aspectRatio: `${state.result.image.width} / ${state.result.image.height}` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a local blob URL, nothing for next/image to optimise */}
            <img src={state.url} alt="Uploaded damage photo with the model's findings outlined" className="size-full object-contain" />
            {findings.map((f, n) => {
              const b = f.attributes?.box;
              if (!validBox(b)) return null;
              const low = f.confidence < LOW_CONFIDENCE;
              return (
                <div
                  key={f.evidence_id}
                  onMouseEnter={() => setActive(f.evidence_id)}
                  onMouseLeave={() => setActive(null)}
                  className={cx('absolute border-solid', low ? 'border-human' : 'border-fraud', active === f.evidence_id ? 'border-4' : 'border-2')}
                  style={{ left: `${b[0] / 10}%`, top: `${b[1] / 10}%`, width: `${(b[2] - b[0]) / 10}%`, height: `${(b[3] - b[1]) / 10}%` }}
                >
                  <span className={cx('absolute -top-px -left-px -translate-y-full px-1.5 font-mono text-mono-sm text-paper', low ? 'bg-human' : 'bg-fraud')}>
                    #{n + 1} {f.attributes.damage_type} {f.confidence.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="font-mono text-mono-sm font-normal text-ink-3">
            {state.result.model} · {state.result.latency_ms} ms · confidence is model-reported
          </p>
          <ol className="flex flex-col gap-2">
            {findings.length === 0 && <li className="text-ink-2">The model reported no visible damage.</li>}
            {findings.map((f, n) => (
              <li
                key={f.evidence_id}
                tabIndex={0}
                onMouseEnter={() => setActive(f.evidence_id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(f.evidence_id)}
                onBlur={() => setActive(null)}
                className={cx('flex items-baseline gap-3 rounded-lg border bg-surface p-3 transition-colors duration-150 ease-quiet', active === f.evidence_id ? 'border-ink' : 'border-rule')}
              >
                <span className="font-mono text-mono-sm text-ink-3">#{n + 1}</span>
                <span className="flex-1">{f.claim}</span>
                <span className="font-mono text-mono-sm text-ink-2">{Number.isFinite(f.confidence) ? f.confidence.toFixed(2) : '—'}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
