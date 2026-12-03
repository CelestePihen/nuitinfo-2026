/** Mnémo mascot settings (CESI challenge), persisted in localStorage. */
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

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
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

/** Reads and validates settings; any corrupted value falls back to its default. */
export function loadPreferences(storage: KeyValueStorage | null): MascotPreferences {
  if (!storage) return DEFAULT_PREFERENCES;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_PREFERENCES;
    const value = parsed as Record<string, unknown>;
    return {
      enabled: typeof value.enabled === 'boolean' ? value.enabled : DEFAULT_PREFERENCES.enabled,
      minimized:
        typeof value.minimized === 'boolean' ? value.minimized : DEFAULT_PREFERENCES.minimized,
      verbosity: isVerbosity(value.verbosity) ? value.verbosity : DEFAULT_PREFERENCES.verbosity,
      clippyMode:
        typeof value.clippyMode === 'boolean' ? value.clippyMode : DEFAULT_PREFERENCES.clippyMode,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/** Returns false when storage is unavailable (private browsing, quota…). */
export function savePreferences(
  storage: KeyValueStorage | null,
  preferences: MascotPreferences,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

/** localStorage may throw (blocked cookies): wrap the access. */
export function browserStorage(): KeyValueStorage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
