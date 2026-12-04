import data from './editions.json' with { type: 'json' };
import type { RoomId } from './rooms.ts';

/**
 * Unusual collection: every Nuit de l'Info subject since the first edition (2007),
 * each one exhibited in the room it belongs to. Source: nuitdelinfo.com archives.
 */
export interface Edition {
  readonly year: number;
  /** Edition number (1 = 2007). */
  readonly edition: number;
  readonly title: string;
  readonly roomId: RoomId;
}

export const EDITIONS = data as readonly Edition[];

/** This year's edition: the one the visitor is taking part in. */
export const CURRENT_EDITION = { year: 2026, edition: 20 } as const;

export function editionsByRoom(roomId: RoomId): Edition[] {
  return EDITIONS.filter((edition) => edition.roomId === roomId).toSorted(
    (a, b) => a.year - b.year,
  );
}

/** "1re", "2e", "20e": French ordinal of an edition number. */
export function ordinal(edition: number): string {
  return edition === 1 ? '1re' : `${edition}e`;
}
