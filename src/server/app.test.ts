import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { INVENTIONS } from '../content/inventions.ts';
import { buildApp } from './app.ts';
import type { AiClient } from './gemini.ts';
import { buildPrompt } from './routes/ai.ts';
import { createSqliteStore } from './store.ts';

const VALID = { pseudo: 'Zoé', levelId: 'reserves', score: 120, durationMs: 45_000, doors: 3 };
const inventionId = INVENTIONS[0]?.id ?? '';

async function setup(ai: AiClient | null = null, staticDir: string | null = null) {
  const store = createSqliteStore(':memory:');
  const app = await buildApp({ store, ai, staticDir });
  return { app, store };
}

describe('API', () => {
  it('répond au health check avec des en-têtes de sécurité', async () => {
    const { app } = await setup();
    const response = await app.inject({ method: 'GET', url: '/api/health' });
    expect(response.json()).toEqual({ status: 'ok' });
    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
    // The site is also served over plain http: assets must not be rewritten to https.
    expect(response.headers['content-security-policy']).not.toContain('upgrade-insecure-requests');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect((await app.inject({ method: 'GET', url: '/api/rien' })).statusCode).toBe(404);
  });

  it('enregistre et liste les scores', async () => {
    const { app } = await setup();
    expect(
      (await app.inject({ method: 'POST', url: '/api/scores', payload: VALID })).statusCode,
    ).toBe(201);
    const list = await app.inject({ method: 'GET', url: '/api/scores?level=reserves&limit=5' });
    expect(list.json()).toMatchObject({
      level: 'reserves',
      scores: [{ pseudo: 'Zoé', score: 120 }],
    });
    const fallback = await app.inject({ method: 'GET', url: '/api/scores?limit=abc' });
    expect(fallback.json()).toMatchObject({ level: 'reserves' });
  });

  it('rejette les scores et niveaux invalides', async () => {
    const { app } = await setup();
    const bad = await app.inject({
      method: 'POST',
      url: '/api/scores',
      payload: { ...VALID, pseudo: '<b>' },
    });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().errors).toHaveLength(1);
    expect((await app.inject({ method: 'GET', url: '/api/scores?level=../etc' })).statusCode).toBe(
      400,
    );
  });

  it('limite le débit des envois de score', async () => {
    const { app } = await setup();
    const codes: number[] = [];
    for (let i = 0; i < 11; i++) {
      codes.push(
        (await app.inject({ method: 'POST', url: '/api/scores', payload: VALID })).statusCode,
      );
    }
    expect(codes.at(-1)).toBe(429);
  });
});

describe('croupier IA', () => {
  it('construit un prompt sans donnée utilisateur', () => {
    expect(buildPrompt('Titre', 'Desc', true, 'hint')).toContain('souvenir du futur');
    expect(buildPrompt('Titre', 'Desc', false, 'bluff')).toContain('Bluffe');
  });

  it('valide la requête', async () => {
    const { app } = await setup();
    const post = (payload: object) =>
      app.inject({ method: 'POST', url: '/api/ai/croupier', payload });
    expect((await post({ mode: 'hint' })).statusCode).toBe(400);
    expect((await post({ inventionId, mode: 'triche' })).statusCode).toBe(400);
    expect((await post({ inventionId: 'inconnue', mode: 'hint' })).statusCode).toBe(404);
    expect((await post({ inventionId, mode: 'hint' })).statusCode).toBe(503);
  });

  it('renvoie le texte de l’IA ou 503 si elle échoue', async () => {
    const ai: AiClient = {
      generate: vi.fn().mockResolvedValueOnce('Indice !').mockRejectedValueOnce(new Error('panne')),
    };
    const { app } = await setup(ai);
    const ok = await app.inject({
      method: 'POST',
      url: '/api/ai/croupier',
      payload: { inventionId, mode: 'hint' },
    });
    expect(ok.json()).toEqual({ mode: 'hint', text: 'Indice !' });
    const ko = await app.inject({
      method: 'POST',
      url: '/api/ai/croupier',
      payload: { inventionId, mode: 'bluff' },
    });
    expect(ko.statusCode).toBe(503);
  });
});

describe('fichiers statiques', () => {
  const dir = mkdtempSync(join(tmpdir(), 'musee-'));
  writeFileSync(join(dir, 'index.html'), '<!doctype html><title>Musée</title>');
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('sert l’application monopage pour les routes inconnues', async () => {
    const { app } = await setup(null, dir);
    const page = await app.inject({ method: 'GET', url: '/salles' });
    expect(page.statusCode).toBe(200);
    expect(page.body).toContain('Musée');
    expect((await app.inject({ method: 'GET', url: '/api/inconnu' })).statusCode).toBe(404);
    expect((await app.inject({ method: 'POST', url: '/salles' })).statusCode).toBe(404);
  });
});
