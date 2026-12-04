import { ROOMS } from '../../content/rooms.ts';
import type { Camera } from '../engine/camera.ts';
import { DEFAULT_PALETTE, type Palette } from '../engine/renderer.ts';
import type { LevelDef } from '../game/types.ts';

/** Kiosks 4 to 8 of the gallery, in the order of the rooms. */
const ROOM_KIOSKS = ['4', '5', '6', '7', '8'] as const;

/**
 * The museum hall (Hall du Voyageur): the whole site. No timer.
 * Kiosks: 1 welcome desk, 2 casino table, 3 storeroom gate (timed maze),
 * 4-8 the five themed rooms of the west gallery, 9 the auditorium (pitch).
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
    '##4#5##...#######',
    '##....#...#.....#',
    '#6........#..2..#',
    '##....#.P.......#',
    '##....#...#.....#',
    '##7#8##.....9####',
    '#######.3.#######',
    '#################',
  ],
  doors: {},
  sequences: [],
  kiosks: {
    '1': 'accueil',
    '2': 'casino',
    '3': 'dedale',
    ...Object.fromEntries(ROOMS.map((room, index) => [ROOM_KIOSKS[index], room.id])),
    '9': 'auditorium',
  },
  // First match wins: the whole-map "hall" zone comes last.
  zones: [
    { id: 'accueil', name: 'Accueil', x0: 7, y0: 1, x1: 9, y1: 3 },
    { id: 'reserves', name: 'Réserves', x0: 7, y0: 7, x1: 9, y1: 8 },
    { id: 'auditorium', name: 'Auditorium', x0: 10, y0: 7, x1: 11, y1: 7 },
    { id: 'casino', name: 'Grand Casino du Temps', x0: 11, y0: 3, x1: 15, y1: 6 },
    { id: 'galerie', name: 'Galerie des salles', x0: 1, y0: 2, x1: 5, y1: 7 },
    { id: 'hall', name: 'Hall du Voyageur', x0: 0, y0: 0, x1: 16, y1: 9 },
  ],
};

/** Back from the storerooms: in front of the gate, facing the hall. */
export const HALL_RETURN_SPAWN: Camera = { x: 8.5, y: 6.5, angle: -Math.PI / 2 };

/** Each room kiosk glows in its room color. */
export const HALL_PALETTE: Palette = {
  ...DEFAULT_PALETTE,
  kiosks: {
    '1': '#fffb96',
    '2': '#ff71ce',
    '3': '#05ffa1',
    ...Object.fromEntries(ROOMS.map((room, index) => [ROOM_KIOSKS[index], room.color])),
    '9': '#c0c0c0',
  },
};
