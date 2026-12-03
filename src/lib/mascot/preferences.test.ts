import { describe, expect, it } from 'vitest';
import { brokenStorage, memoryStorage } from '../../test/storage.ts';
import {
  DEFAULT_PREFERENCES,
  STORAGE_KEY,
  loadPreferences,
  savePreferences,
} from './preferences.ts';

describe('préférences de la mascotte', () => {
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
  });

  it('survit à un stockage qui lève une exception', () => {
    expect(loadPreferences(brokenStorage)).toBe(DEFAULT_PREFERENCES);
    expect(savePreferences(brokenStorage, DEFAULT_PREFERENCES)).toBe(false);
  });
});
