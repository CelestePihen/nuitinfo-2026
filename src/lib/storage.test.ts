import { afterEach, describe, expect, it, vi } from 'vitest';
import { brokenStorage, memoryStorage } from '../test/storage.ts';
import { browserStorage, readJson, writeJson } from './storage.ts';

describe('stockage navigateur', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('écrit puis relit un objet JSON', () => {
    const storage = memoryStorage();
    expect(writeJson(storage, 'k', { a: 1 })).toBe(true);
    expect(readJson(storage, 'k')).toEqual({ a: 1 });
  });

  it('ignore les données absentes, corrompues ou qui ne sont pas des objets', () => {
    expect(readJson(null, 'k')).toBeNull();
    expect(readJson(memoryStorage(), 'k')).toBeNull();
    expect(readJson(memoryStorage({ k: 'pas du json' }), 'k')).toBeNull();
    expect(readJson(memoryStorage({ k: '42' }), 'k')).toBeNull();
    expect(readJson(memoryStorage({ k: '[1]' }), 'k')).toBeNull();
  });

  it('survit à un stockage qui lève une exception', () => {
    expect(readJson(brokenStorage, 'k')).toBeNull();
    expect(writeJson(brokenStorage, 'k', 1)).toBe(false);
    expect(writeJson(null, 'k', 1)).toBe(false);
  });

  it('accède au localStorage du navigateur avec prudence', () => {
    const storage = memoryStorage();
    vi.stubGlobal('localStorage', storage);
    expect(browserStorage()).toBe(storage);
    vi.stubGlobal('localStorage', undefined);
    expect(browserStorage()).toBeNull();
  });
});
