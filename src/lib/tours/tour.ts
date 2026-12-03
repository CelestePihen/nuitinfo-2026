import { getInvention, INVENTIONS, type Invention } from '../../content/inventions.ts';
import { ROOMS, type Room } from '../../content/rooms.ts';
import type { Tour, TourStep } from '../../content/tours.ts';
import { createRng, shuffle } from '../random.ts';

/**
 * A tour is played step by step: step 0 is the guide's introduction,
 * steps 1..n are the exhibits and step n + 1 is the closing text.
 */
export type TourScreen =
  | { readonly kind: 'intro' }
  | {
      readonly kind: 'exhibit';
      readonly number: number;
      readonly step: TourStep;
      readonly invention: Invention;
    }
  | { readonly kind: 'outro' };

export function lastStep(tour: Tour): number {
  return tour.steps.length + 1;
}

/** Parses the `etape` URL parameter; anything invalid falls back to the introduction. */
export function parseStep(raw: string | null, tour: Tour): number {
  if (raw === null || !/^\d+$/.test(raw)) return 0;
  return Math.min(Number.parseInt(raw, 10), lastStep(tour));
}

export function screenAt(tour: Tour, stepNumber: number): TourScreen {
  if (stepNumber <= 0) return { kind: 'intro' };
  if (stepNumber > tour.steps.length) return { kind: 'outro' };
  const step = tour.steps[stepNumber - 1] as TourStep;
  const invention = getInvention(step.inventionId);
  if (!invention)
    throw new Error(`Invention inconnue dans la visite ${tour.id} : ${step.inventionId}`);
  return { kind: 'exhibit', number: stepNumber, step, invention };
}

/** About 45 seconds per exhibit, at least one minute. */
export function estimatedMinutes(tour: Tour): number {
  return Math.max(1, Math.ceil(tour.steps.length * 0.75));
}

export function progressLabel(stepNumber: number, tour: Tour): string {
  if (stepNumber <= 0) return 'Introduction';
  if (stepNumber > tour.steps.length) return 'Fin de la visite';
  return `Œuvre ${stepNumber} sur ${tour.steps.length}`;
}

export interface DailyExhibition {
  readonly room: Room;
  readonly title: string;
  readonly inventions: readonly Invention[];
}

/** Calendar day as a number (YYYYMMDD, UTC): same exhibition for everyone on a given day. */
export function daySeed(date: Date): number {
  return date.getUTCFullYear() * 10_000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

/**
 * Temporary exhibition of the day: a room, with up to 3 past achievements
 * and 3 memories from the future, picked deterministically from the date.
 */
export function dailyExhibition(
  date: Date,
  inventions: readonly Invention[] = INVENTIONS,
): DailyExhibition {
  const rng = createRng(daySeed(date));
  const room = shuffle(rng, ROOMS)[0] as Room;
  const inRoom = inventions.filter((invention) => invention.roomId === room.id);
  const past = shuffle(
    rng,
    inRoom.filter((invention) => invention.status !== 'projection'),
  ).slice(0, 3);
  const future = shuffle(
    rng,
    inRoom.filter((invention) => invention.status === 'projection'),
  ).slice(0, 3);
  return {
    room,
    title: `${room.name} : hier et demain`,
    inventions: [...past, ...future].toSorted((a, b) => a.year - b.year),
  };
}
