import { describe, expect, it, vi } from 'vitest';
import { ApiError, askCroupier, fetchScores, submitScore } from './api.ts';

function jsonResponse(status: number, body: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );
}

describe('client API', () => {
  it('récupère le classement', async () => {
    const fetchImpl = vi.fn(() => jsonResponse(200, { scores: [] }));
    await expect(fetchScores('reserves', fetchImpl)).resolves.toEqual({ scores: [] });
    expect(fetchImpl).toHaveBeenCalledWith('/api/scores?level=reserves', expect.any(Object));
  });

  it('envoie un score et remonte les erreurs de validation', async () => {
    const submission = { pseudo: 'Zoé', levelId: 'reserves', score: 1, durationMs: 2000, doors: 0 };
    await expect(
      submitScore(submission, () => jsonResponse(201, { saved: true })),
    ).resolves.toEqual({ saved: true });
    await expect(
      submitScore(submission, () => jsonResponse(400, { errors: ['Pseudo invalide'] })),
    ).rejects.toThrow('Pseudo invalide');
  });

  it('interroge le croupier et gère les erreurs sans corps JSON', async () => {
    await expect(
      askCroupier('id', 'hint', () => jsonResponse(200, { text: 'Indice' })),
    ).resolves.toEqual({
      text: 'Indice',
    });
    const failure = askCroupier('id', 'bluff', () =>
      Promise.resolve(new Response('oups', { status: 503 })),
    );
    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({ status: 503, message: 'Erreur 503' });
  });

  it('utilise le message d’erreur simple du serveur', async () => {
    await expect(
      askCroupier('id', 'hint', () => jsonResponse(404, { error: 'Invention inconnue' })),
    ).rejects.toThrow('Invention inconnue');
  });
});
