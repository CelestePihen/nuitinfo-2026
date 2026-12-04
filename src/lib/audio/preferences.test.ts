import { describe, expect, it } from 'vitest';
import { brokenStorage, memoryStorage } from '../../test/storage.ts';
import {
  DEFAULT_SOUND,
  SOUND_STORAGE_KEY,
  loadSoundPreferences,
  saveSoundPreferences,
} from './preferences.ts';

describe('réglages du son', () => {
  it('active musique et bruitages par défaut, et garde le choix fait', () => {
    const storage = memoryStorage();
    expect(loadSoundPreferences(storage)).toEqual(DEFAULT_SOUND);
    expect(saveSoundPreferences(storage, { music: false, effects: true })).toBe(true);
    expect(loadSoundPreferences(storage)).toEqual({ music: false, effects: true });
  });

  it('remplace une valeur abîmée par sa valeur par défaut', () => {
    const storage = memoryStorage({
      [SOUND_STORAGE_KEY]: JSON.stringify({ music: 'non', effects: false }),
    });
    expect(loadSoundPreferences(storage)).toEqual({ music: true, effects: false });
    expect(loadSoundPreferences(memoryStorage({ [SOUND_STORAGE_KEY]: '{' }))).toEqual(
      DEFAULT_SOUND,
    );
  });

  it('survit à un stockage indisponible', () => {
    expect(loadSoundPreferences(brokenStorage)).toEqual(DEFAULT_SOUND);
    expect(saveSoundPreferences(null, DEFAULT_SOUND)).toBe(false);
  });
});
