import type { LevelDef } from './types.ts';

/**
 * Demo level: the museum storerooms.
 * Each door (a-f) leads to a themed room; some of them hide an effect.
 */
export const RESERVES_LEVEL: LevelDef = {
  id: 'reserves',
  name: 'les réserves du musée',
  intro: 'Réserves. Trouve la sortie avant la fin du chrono.',
  timeLimitMs: 3 * 60 * 1000,
  rows: [
    '################',
    '#P..#....a.....#',
    '#.#.#.##.#####.#',
    '#.#...#..b...#.#',
    '#.####B.##.#.#.#',
    '#......#...#c..#',
    '##d###.#.###.#.#',
    '#...#..e...#.#.#',
    '#.#.####.#.#.B.#',
    '#.#....#.#.f...#',
    '#...##...#...#E#',
    '################',
  ],
  doors: {
    a: { id: 'a', roomId: 'espace', effect: { type: 'points', amount: 20 } },
    b: {
      id: 'b',
      roomId: 'ia',
      effect: { type: 'invertControls', durationMs: 8000 },
      hidden: true,
    },
    c: { id: 'c', roomId: 'climat', effect: { type: 'points', amount: 15 } },
    d: { id: 'd', roomId: 'sante', effect: { type: 'speed', factor: 1.6, durationMs: 6000 } },
    e: {
      id: 'e',
      roomId: 'science',
      effect: { type: 'invertPoints', durationMs: 7000 },
      hidden: true,
    },
    f: { id: 'f', roomId: 'societe', effect: { type: 'teleport', x: 1, y: 1 }, hidden: true },
  },
  sequences: [
    {
      id: 'voyage-temporel',
      doors: ['a', 'b', 'c'],
      effect: { type: 'points', amount: 150 },
      message: 'Espace, IA, Climat. Souvenir du futur retrouvé : +150 points',
    },
  ],
};

/** Timed maze levels (the hall, untimed, lives in src/lib/museum/hall.ts). */
export const LEVELS: readonly LevelDef[] = [RESERVES_LEVEL];
