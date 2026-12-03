/** Mnémo mascot settings (CESI challenge), persisted in localStorage. */
import { readJson, writeJson, type KeyValueStorage } from '../storage.ts';

export { browserStorage, type KeyValueStorage } from '../storage.ts';

export type Verbosity = 0 | 1 | 2;

export interface MascotPreferences {
  /** false = mascot turned off (can be brought back with the "Rappeler Mnémo" button). */
  readonly enabled: boolean;
  readonly minimized: boolean;
  /** 0 = quiet, 1 = normal, 2 = chatty. */
  readonly verbosity: Verbosity;
  /** Deliberately pushy "Clippy" mode, for comparison. */
  readonly clippyMode: boolean;
}

export const STORAGE_KEY = 'musee2046.mascot.v1';

export const DEFAULT_PREFERENCES: MascotPreferences = {
  enabled: true,
  minimized: false,
  verbosity: 1,
  clippyMode: false,
};

function isVerbosity(value: unknown): value is Verbosity {
  return value === 0 || value === 1 || value === 2;
}

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

/** Reads and validates settings; any corrupted value falls back to its default. */
export function loadPreferences(storage: KeyValueStorage | null): MascotPreferences {
  const value = readJson(storage, STORAGE_KEY);
  if (!value) return DEFAULT_PREFERENCES;
  return {
    enabled: booleanOr(value.enabled, DEFAULT_PREFERENCES.enabled),
    minimized: booleanOr(value.minimized, DEFAULT_PREFERENCES.minimized),
    verbosity: isVerbosity(value.verbosity) ? value.verbosity : DEFAULT_PREFERENCES.verbosity,
    clippyMode: booleanOr(value.clippyMode, DEFAULT_PREFERENCES.clippyMode),
  };
}

/** Returns false when storage is unavailable (private browsing, quota…). */
export function savePreferences(
  storage: KeyValueStorage | null,
  preferences: MascotPreferences,
): boolean {
  return writeJson(storage, STORAGE_KEY, preferences);
}
