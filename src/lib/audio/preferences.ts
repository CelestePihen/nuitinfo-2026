/** Sound settings (music, 8-bit sound effects), persisted in localStorage like Mnémo's. */
import { readJson, writeJson, type KeyValueStorage } from '../storage.ts';

export interface SoundPreferences {
  readonly music: boolean;
  readonly effects: boolean;
}

export const SOUND_STORAGE_KEY = 'musee2046.sound.v1';

export const DEFAULT_SOUND: SoundPreferences = { music: true, effects: true };

/** Reads the settings; a missing or corrupted value falls back to its default. */
export function loadSoundPreferences(storage: KeyValueStorage | null): SoundPreferences {
  const value = readJson(storage, SOUND_STORAGE_KEY);
  return {
    music: typeof value?.music === 'boolean' ? value.music : DEFAULT_SOUND.music,
    effects: typeof value?.effects === 'boolean' ? value.effects : DEFAULT_SOUND.effects,
  };
}

/** Returns false when storage is unavailable (private browsing, quota…). */
export function saveSoundPreferences(
  storage: KeyValueStorage | null,
  preferences: SoundPreferences,
): boolean {
  return writeJson(storage, SOUND_STORAGE_KEY, preferences);
}
