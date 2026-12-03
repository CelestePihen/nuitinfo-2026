import type { Camera } from '../engine/camera.ts';
import { DEFAULT_PALETTE, type Palette } from '../engine/renderer.ts';
import type { LevelDef } from '../game/types.ts';

/**
 * The museum hall: the whole site. No timer.
 * Kiosks: 1 welcome desk (info + leaderboard), 2 casino table, 3 storeroom gate (timed maze).
 * West wing: future themed rooms (under construction).
 */
export const HALL_LEVEL: LevelDef = {
  id: 'hall',
  name: 'Hall',
  // No toast in the hall: the HUD already shows where you are.
  intro: '',
  timeLimitMs: Number.POSITIVE_INFINITY,
  startAngle: -Math.PI / 2,
  rows: [
    '#################',
    '#######.1.#######',
    '#######...#######',
    '##....#...#.....#',
    '##........#..2..#',
    '##....#.P.......#',
    '##....#...#.....#',
    '#######...#######',
    '#######.3.#######',
    '#################',
  ],
  doors: {},
  sequences: [],
  kiosks: { '1': 'accueil', '2': 'casino', '3': 'dedale' },
  // First match wins: the whole-map "hall" zone comes last.
  zones: [
    { id: 'accueil', name: 'Accueil', x0: 7, y0: 1, x1: 9, y1: 3 },
    { id: 'reserves', name: 'Réserves', x0: 7, y0: 7, x1: 9, y1: 8 },
    { id: 'casino', name: 'Casino du Temps', x0: 11, y0: 3, x1: 15, y1: 6 },
    { id: 'galerie', name: 'Galerie (en travaux)', x0: 2, y0: 3, x1: 5, y1: 6 },
    { id: 'hall', name: 'Hall', x0: 0, y0: 0, x1: 16, y1: 9 },
  ],
};

/** Back from the storerooms: in front of the gate, facing the hall. */
export const HALL_RETURN_SPAWN: Camera = { x: 8.5, y: 6.5, angle: -Math.PI / 2 };

export const HALL_PALETTE: Palette = {
  ...DEFAULT_PALETTE,
  kiosks: { '1': '#fffb96', '2': '#ff71ce', '3': '#05ffa1' },
};
