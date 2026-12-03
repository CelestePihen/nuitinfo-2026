/**
 * Browser storage for explicit user choices only (GDPR: exempt from consent, see docs/RGPD.md).
 * Every access is wrapped: localStorage throws when cookies are blocked or the quota is full.
 */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** localStorage may throw (blocked cookies): wrap the access. */
export function browserStorage(): KeyValueStorage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Parsed JSON object stored under `key`, or null when missing or corrupted. */
export function readJson(
  storage: KeyValueStorage | null,
  key: string,
): Record<string, unknown> | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Returns false when storage is unavailable (private browsing, quota…). */
export function writeJson(storage: KeyValueStorage | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
