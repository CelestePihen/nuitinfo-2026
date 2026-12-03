import { describe, expect, it } from 'vitest';
import { readConfig, retentionCutoff } from './config.ts';

describe('configuration serveur', () => {
  it('applique les valeurs par défaut', () => {
    const config = readConfig({}, '/app');
    expect(config).toEqual({
      port: 3000,
      dataDir: '/app/data',
      retentionDays: 30,
      geminiApiKey: null,
      geminiModel: 'gemini-flash-latest',
      staticDir: '/app/dist',
    });
  });

  it('lit l’environnement et ignore les valeurs invalides', () => {
    const config = readConfig(
      {
        PORT: '8080',
        DATA_DIR: '/data',
        SCORE_RETENTION_DAYS: '-4',
        GEMINI_API_KEY: ' k ',
        GEMINI_MODEL: 'm',
      },
      '/app',
    );
    expect(config).toMatchObject({
      port: 8080,
      dataDir: '/data',
      retentionDays: 30,
      geminiApiKey: 'k',
      geminiModel: 'm',
    });
    expect(readConfig({ PORT: 'abc' }, '/app').port).toBe(3000);
  });

  it('calcule la date limite de conservation', () => {
    expect(retentionCutoff(new Date('2026-12-31T00:00:00Z'), 30).toISOString()).toBe(
      '2026-12-01T00:00:00.000Z',
    );
  });
});
