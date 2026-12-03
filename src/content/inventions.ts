import data from './inventions.json' with { type: 'json' };
import type { RoomId } from './rooms.ts';

/** real: happened; real-to-check: recent, verify before use; projection: memory from the future (2027+). */
export type InventionStatus = 'real' | 'real-to-check' | 'projection';

export interface Invention {
  readonly id: string;
  readonly year: number;
  readonly roomId: RoomId;
  readonly title: string;
  readonly description: string;
  readonly status: InventionStatus;
}

export const INVENTIONS = data as readonly Invention[];

export function getInvention(id: string): Invention | undefined {
  return INVENTIONS.find((invention) => invention.id === id);
}

export function inventionsByRoom(roomId: RoomId): Invention[] {
  return INVENTIONS.filter((invention) => invention.roomId === roomId).toSorted(
    (a, b) => a.year - b.year,
  );
}

export function isFromTheFuture(invention: Invention): boolean {
  return invention.status === 'projection';
}
