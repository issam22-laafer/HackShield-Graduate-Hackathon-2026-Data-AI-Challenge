'use client';

import { useState } from 'react';
import { Icon } from './Icon';

export function Terminal({ commands }: { commands: { cmd: string; label: string }[] }) {
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(cmd: string) {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(cmd);
      setTimeout(() => setCopied((c) => (c === cmd ? null : c)), 1500);
    } catch {
      /* clipboard refused: the command stays selectable */
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-rule bg-surface font-mono text-[0.875rem]">
      <div className="flex items-center gap-2 border-b border-white/12 px-4 py-3">
        {[0, 1, 2].map((i) => <span key={i} aria-hidden="true" className="size-2 rounded-full bg-[#3a3e45]" />)}
        <span className="ml-2 text-mono-sm text-on-dark-2">Terminal</span>
      </div>
      <ul>
        {commands.map((c) => (
          <li key={c.cmd} className="flex items-center gap-3 border-b border-white/12 py-1 pr-2 pl-4 last:border-b-0">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-2">
              <span className="text-on-dark-2 select-none">$ </span>
              {c.cmd}
            </code>
            <button
              type="button"
              onClick={() => copy(c.cmd)}
              aria-label={c.label}
              className="grid size-11 shrink-0 place-items-center rounded-md text-on-dark-2 transition-colors duration-150 ease-quiet hover:text-on-dark"
            >
              <Icon name={copied === c.cmd ? 'check-circle' : 'copy'} />
            </button>
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</p>
    </div>
  );
}
