import { describe, expect, it } from 'vitest';
import { TRACKS } from '../../content/music.ts';
import { createRng } from '../random.ts';
import { EMPTY_PLAYLIST, nextTrack, shuffleRound, type Playlist, type Track } from './playlist.ts';

const ids = (tracks: readonly Track[]) => tracks.map((track) => track.id);

describe('playlist', () => {
  it('joue chaque morceau une fois par tour, sans jamais le même deux fois de suite', () => {
    const rng = createRng(7);
    let playlist: Playlist = EMPTY_PLAYLIST;
    const played: string[] = [];
    for (let i = 0; i < TRACKS.length * 40; i++) {
      playlist = nextTrack(rng, TRACKS, playlist);
      played.push(playlist.current?.id ?? '');
    }
    for (let round = 0; round < 40; round++) {
      const slice = played.slice(round * TRACKS.length, (round + 1) * TRACKS.length);
      expect(slice.toSorted()).toEqual(ids(TRACKS).toSorted());
    }
    played.slice(1).forEach((id, i) => expect(id).not.toBe(played[i]));
  });

  it('ne commence jamais un tour par le dernier morceau joué', () => {
    const last = TRACKS[2] as Track;
    for (let seed = 0; seed < 200; seed++) {
      const round = shuffleRound(createRng(seed), TRACKS, last);
      expect(round).toHaveLength(TRACKS.length);
      expect(round[0]?.id).not.toBe(last.id);
    }
  });

  it('se contente d’un seul morceau, ou d’aucun', () => {
    const one = [TRACKS[0] as Track];
    const first = nextTrack(createRng(1), one, EMPTY_PLAYLIST);
    expect(nextTrack(createRng(1), one, first).current).toBe(one[0]);
    expect(nextTrack(createRng(1), [], EMPTY_PLAYLIST)).toEqual(EMPTY_PLAYLIST);
  });
});
