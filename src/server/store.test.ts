import { afterEach, describe, expect, it } from 'vitest';
import { createSqliteStore, type ScoreStore } from './store.ts';

const base = { levelId: 'reserves', durationMs: 30_000, doors: 2 };
let store: ScoreStore;

afterEach(() => store.close());

describe('stockage SQLite du classement', () => {
  it('classe par score puis par temps', () => {
    store = createSqliteStore(':memory:');
    const now = new Date('2026-12-04T00:00:00Z');
    store.insert({ ...base, pseudo: 'Lent', score: 100, durationMs: 60_000 }, now);
    store.insert({ ...base, pseudo: 'Rapide', score: 100 }, now);
    store.insert({ ...base, pseudo: 'Champion', score: 300 }, now);
    store.insert({ ...base, pseudo: 'Ailleurs', score: 999, levelId: 'autre' }, now);
    expect(store.top('reserves', 10).map((row) => row.pseudo)).toEqual([
      'Champion',
      'Rapide',
      'Lent',
    ]);
    expect(store.top('reserves', 1)[0]).toMatchObject({
      pseudo: 'Champion',
      createdAt: now.toISOString(),
    });
  });

  it('purge les vieux scores et efface un pseudo (RGPD)', () => {
    store = createSqliteStore(':memory:');
    store.insert({ ...base, pseudo: 'Ancien', score: 1 }, new Date('2026-10-01T00:00:00Z'));
    store.insert({ ...base, pseudo: 'Récent', score: 2 }, new Date('2026-12-03T00:00:00Z'));
    expect(store.purgeOlderThan(new Date('2026-11-03T00:00:00Z'))).toBe(1);
    expect(store.deleteByPseudo('Récent')).toBe(1);
    expect(store.top('reserves', 10)).toEqual([]);
  });
});
