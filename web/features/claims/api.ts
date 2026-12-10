// Server-side client for the FastAPI engine. Import only from Server Components.
import { cache } from 'react';
import { API_URL } from '@/lib/config';
import type { ClaimSummary, QueueItem } from './types';
import { parseAnalysis } from './validate';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, cache: 'no-store' });
  } catch {
    throw new ApiError(0, 'network', 'The VeriClaim API is not reachable.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || body === null) {
    throw new ApiError(res.status, body?.error?.code ?? 'bad_response', body?.error?.message ?? `Unexpected response (HTTP ${res.status}).`);
  }
  return body as T;
}

export const getClaims = cache(async (): Promise<ClaimSummary[]> => {
  const body = await call<{ claims: ClaimSummary[] }>('/api/claims');
  if (!Array.isArray(body.claims)) throw new ApiError(0, 'invalid_response', 'The claim list does not match the contract.');
  return body.claims;
});

export const analyzeClaim = cache(async (id: string) =>
  parseAnalysis(await call(`/api/claims/${encodeURIComponent(id)}/analyze`, { method: 'POST' })),
);

/** Every claim with its analysis. Deduplicated per request, so several components can ask for it. */
export const getQueue = cache(async (): Promise<QueueItem[]> => {
  const claims = await getClaims();
  return Promise.all(claims.map(async (c) => ({ ...c, analysis: await analyzeClaim(c.claim_id) })));
});
