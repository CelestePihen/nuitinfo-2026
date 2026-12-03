import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  STORAGE_KEY,
  browserStorage,
  loadPreferences,
  savePreferences,
  type KeyValueStorage,
} from './preferences.ts';

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe('préférences de la mascotte', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renvoie les valeurs par défaut sans stockage ou sans donnée', () => {
    expect(loadPreferences(null)).toBe(DEFAULT_PREFERENCES);
    expect(loadPreferences(memoryStorage())).toBe(DEFAULT_PREFERENCES);
  });

  it('sauvegarde puis relit les réglages', () => {
    const storage = memoryStorage();
    const prefs = { enabled: false, minimized: true, verbosity: 2 as const, clippyMode: true };
    expect(savePreferences(storage, prefs)).toBe(true);
    expect(loadPreferences(storage)).toEqual(prefs);
  });

  it('corrige les valeurs corrompues', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: '{"enabled":"oui","verbosity":7,"minimized":true}',
    });
    expect(loadPreferences(storage)).toEqual({ ...DEFAULT_PREFERENCES, minimized: true });
    expect(loadPreferences(memoryStorage({ [STORAGE_KEY]: 'pas du json' }))).toBe(
      DEFAULT_PREFERENCES,
    );
    expect(loadPreferences(memoryStorage({ [STORAGE_KEY]: '42' }))).toBe(DEFAULT_PREFERENCES);
  });

  it('survit à un stockage qui lève une exception', () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error('bloqué');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(loadPreferences(broken)).toBe(DEFAULT_PREFERENCES);
    expect(savePreferences(broken, DEFAULT_PREFERENCES)).toBe(false);
    expect(savePreferences(null, DEFAULT_PREFERENCES)).toBe(false);
  });

  it('accède au localStorage du navigateur avec prudence', () => {
    const storage = memoryStorage();
    vi.stubGlobal('localStorage', storage);
    expect(browserStorage()).toBe(storage);
    vi.stubGlobal('localStorage', undefined);
    expect(browserStorage()).toBeNull();
  });
});
