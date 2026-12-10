import { repoFile } from '@/lib/repo';

export interface Evaluation {
  python: string;
  development_cases: Record<string, Record<string, boolean>>;
  decision_accuracy: number;
  routing_accuracy: number;
  perturbations: Record<string, boolean>;
  sequential_in_process_api: { requests: number; failures: number; mean_ms: number; p95_ms: number };
  vision: unknown;
  passed: boolean;
}

/** results/evaluation.json, written by `python -m vericlaim.evaluate`. */
export async function getEvaluation(): Promise<Evaluation> {
  'use cache';
  return JSON.parse(await repoFile('results', 'evaluation.json'));
}
