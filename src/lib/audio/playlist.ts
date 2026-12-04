import { randomInt, shuffle, type Rng } from '../random.ts';

export interface Track {
  readonly id: string;
  readonly title: string;
  readonly album: string;
  /** Served path, under public/. */
  readonly src: string;
}

/** Tracks still to play in the current round, the next one first. */
export interface Playlist {
  readonly queue: readonly Track[];
  readonly current: Track | null;
}

/**
 * One round: every track once, in a random order that never starts with `last`
 * (so the same track never plays twice in a row, even across rounds).
 */
export function shuffleRound(rng: Rng, tracks: readonly Track[], last: Track | null): Track[] {
  const round = shuffle(rng, tracks);
  if (round.length > 1 && last && round[0]?.id === last.id) {
    const swap = randomInt(rng, 1, round.length - 1);
    [round[0], round[swap]] = [round[swap] as Track, round[0]];
  }
  return round;
}

export const EMPTY_PLAYLIST: Playlist = { queue: [], current: null };

/** Moves to the next track; a new shuffled round starts when every track has played. */
export function nextTrack(rng: Rng, tracks: readonly Track[], playlist: Playlist): Playlist {
  const queue =
    playlist.queue.length > 0 ? playlist.queue : shuffleRound(rng, tracks, playlist.current);
  const [current = null, ...rest] = queue;
  return { queue: rest, current };
}
