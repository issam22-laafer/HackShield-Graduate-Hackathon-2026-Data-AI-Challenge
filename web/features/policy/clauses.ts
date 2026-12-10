import { repoFile } from '@/lib/repo';

export interface Clause {
  code: string; // "C-01"
  evidenceId: string; // "ev-clause-c01", as vericlaim/engine.py names it
  title: string;
  text: string;
}

// Same pattern as CLAUSE in vericlaim/engine.py.
const CLAUSE = /^## Clause (C-\d+) - ([^\n]+)\n\n([\s\S]*?)(?=^## Clause |(?![\s\S]))/gm;

export async function getClauses(): Promise<Clause[]> {
  'use cache';
  const md = await repoFile('data', 'synthetic-dataset', 'contracts', 'auto-policy-synthetic.md');
  return [...md.matchAll(CLAUSE)].map(([, code, title, text]) => ({
    code,
    evidenceId: `ev-clause-${code.toLowerCase().replace('-', '')}`,
    title: title.trim(),
    text: text.trim().replace(/`/g, ''),
  }));
}
