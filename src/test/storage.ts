import type { KeyValueStorage } from '../lib/storage.ts';

/** In-memory storage for tests (same contract as localStorage). */
export function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

/** Storage that throws on every access (blocked cookies, full quota). */
export const brokenStorage: KeyValueStorage = {
  getItem: () => {
    throw new Error('bloqué');
  },
  setItem: () => {
    throw new Error('quota');
  },
};
