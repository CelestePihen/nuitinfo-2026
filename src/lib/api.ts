import type { ScoreSubmission } from './leaderboard/validation.ts';

export interface ScoreRow {
  readonly pseudo: string;
  readonly score: number;
  readonly durationMs: number;
  readonly doors: number;
  readonly createdAt: string;
}

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  fetchImpl: typeof fetch = fetch,
): Promise<T> {
  const response = await fetchImpl(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const data = (body ?? {}) as { error?: string; errors?: string[] };
    throw new ApiError(
      response.status,
      data.errors?.join(' ') ?? data.error ?? `Erreur ${response.status}`,
    );
  }
  return body as T;
}

export function fetchScores(
  level: string,
  fetchImpl?: typeof fetch,
): Promise<{ scores: ScoreRow[] }> {
  return request(`/api/scores?level=${encodeURIComponent(level)}`, {}, fetchImpl);
}

export function submitScore(
  submission: ScoreSubmission,
  fetchImpl?: typeof fetch,
): Promise<{ saved: boolean }> {
  return request('/api/scores', { method: 'POST', body: JSON.stringify(submission) }, fetchImpl);
}

export function askCroupier(
  inventionId: string,
  mode: 'hint' | 'bluff',
  fetchImpl?: typeof fetch,
): Promise<{ text: string }> {
  return request(
    '/api/ai/croupier',
    { method: 'POST', body: JSON.stringify({ inventionId, mode }) },
    fetchImpl,
  );
}
