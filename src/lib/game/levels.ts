import { mazeDecor } from './dressing.ts';
import type { DoorDef, LevelDef } from './types.ts';

const RESERVES_ROWS = [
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
];

const RESERVES_DOORS: Readonly<Record<string, DoorDef>> = {
  a: {
    id: 'a',
    year: 2006,
    memory: 'Vaccin contre le HPV',
    effect: { type: 'points', amount: 20 },
  },
  b: {
    id: 'b',
    year: 2012,
    memory: 'Boson de Higgs (LHC)',
    effect: { type: 'invertControls', durationMs: 8000 },
    hidden: true,
  },
  c: {
    id: 'c',
    year: 2019,
    memory: "Image d'un trou noir",
    effect: { type: 'points', amount: 15 },
  },
  d: {
    id: 'd',
    year: 2026,
    memory: 'Artemis II',
    effect: { type: 'speed', factor: 1.6, durationMs: 6000 },
  },
  e: {
    id: 'e',
    year: 2035,
    memory: 'Base lunaire permanente',
    effect: { type: 'invertPoints', durationMs: 7000 },
    hidden: true,
  },
  f: {
    id: 'f',
    year: 2040,
    memory: 'Premiers humains sur Mars',
    effect: { type: 'teleport', x: 1, y: 1 },
    hidden: true,
  },
};

/**
 * Demo level: the museum storerooms ("Dédale").
 * Each door (a-f) is an era between 2006 and 2040; the exit is 2046.
 * Some doors hide their effect.
 */
export const RESERVES_LEVEL: LevelDef = {
  id: 'reserves',
  name: 'les réserves du musée',
  intro: 'Réserves. Chaque porte est une époque. Atteins 2046 avant la fin du chrono.',
  timeLimitMs: 3 * 60 * 1000,
  rows: RESERVES_ROWS,
  doors: RESERVES_DOORS,
  // Shelving walls, real doors with their year, safety stripes, stored objects, exit portal.
  decor: mazeDecor(RESERVES_ROWS, RESERVES_DOORS),
  sequences: [
    {
      id: 'voyage-temporel',
      doors: ['a', 'b', 'c'],
      effect: { type: 'points', amount: 150 },
      message: '2006, 2012, 2019. Le temps dans l’ordre : +150 points',
    },
    {
      id: 'souvenirs-du-futur',
      doors: ['d', 'e', 'f'],
      effect: { type: 'points', amount: 200 },
      message: '2026, 2035, 2040. Souvenirs du futur retrouvés : +200 points',
    },
  ],
};

/** Timed maze levels (the hall, untimed, lives in src/lib/museum/hall.ts). */
export const LEVELS: readonly LevelDef[] = [RESERVES_LEVEL];
