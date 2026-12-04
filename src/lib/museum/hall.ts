import { EXHIBITIONS } from '../../content/exhibitions.ts';
import { ROOMS } from '../../content/rooms.ts';
import type { Billboard } from '../engine/billboards.ts';
import type { Camera } from '../engine/camera.ts';
import { DEFAULT_PALETTE, type Palette } from '../engine/renderer.ts';
import type { LevelDef } from '../game/types.ts';
import { PANEL_PATHS } from './panels.ts';

/** Six galleries: three north, three south of the corridor. Slot 5 (south-east) is the auditorium. */
function gallery<Id extends string>(slot: number, id: Id, name: string) {
  const x = 2 + (slot % 3) * 8;
  const north = slot < 3;
  return { id, name, x0: x, y0: north ? 11 : 19, x1: x + 4, y1: north ? 14 : 23 };
}

const GALLERY_ZONES = ROOMS.map((room, slot) => gallery(slot, room.id, room.name));

const AUDITORIUM_ZONE = gallery(5, 'auditorium', 'Auditorium');

/** Works stand in a row in the middle of their gallery, 1.7 cells apart. */
const exhibits = GALLERY_ZONES.flatMap((room, slot) => {
  const works = EXHIBITIONS[room.id];
  const y = slot < 3 ? 12.5 : 21.5;
  return works.map(({ invention, src }, position): Billboard => ({
    x: room.x0 + 2.5 + 1.7 * (position - (works.length - 1) / 2),
    y,
    src,
    height: 0.88,
    radius: 0.34,
    action: { label: invention.title, path: `${PANEL_PATHS[room.id]}#${invention.id}` },
  }));
});

/**
 * The museum hall (Hall du Voyageur): the whole site, one untimed map.
 * Lobby: welcome desk, casino table, storeroom gate (timed maze), gallery directory.
 * South of the lobby: the five themed rooms of the gallery and the auditorium (pitch).
 */
export const HALL_LEVEL: LevelDef = {
  id: 'hall',
  name: 'Hall',
  intro: '',
  timeLimitMs: Number.POSITIVE_INFINITY,
  startAngle: -Math.PI / 2,
  rows: [
    '#########################',
    '#######...###############',
    '#######...###############',
    '##....#...#.....#########',
    '##........#.....#########',
    '##......P.......#########',
    '##....#...#.....#########',
    '####..#...###############',
    '####..#...###############',
    '####.....################',
    '########.################',
    '##.....#.#.....###.....##',
    '##.....#.#.....###.....##',
    '##.....#.#.....###.....##',
    '##.....#.#.....###.....##',
    '####..##.###..######..###',
    '##.....................##',
    '##.....................##',
    '####..######..######..###',
    '##.....###.....###.....##',
    '##.....###.....###.....##',
    '##.....###.....###.....##',
    '##.....###.....###.....##',
    '##.....###.....###.....##',
    '#########################',
  ],
  doors: {},
  sequences: [],
  objects: [
    {
      x: 8.5,
      y: 1.65,
      src: '/museum/objects/reception.svg',
      height: 0.93,
      radius: 0.35,
      action: { label: 'Accueil', path: PANEL_PATHS.accueil },
    },
    {
      x: 14.5,
      y: 4.5,
      src: '/museum/objects/casino.svg',
      height: 0.92,
      radius: 0.4,
      action: { label: 'Grand Casino du Temps', path: PANEL_PATHS.casino },
    },
    {
      x: 8.5,
      y: 8.5,
      src: '/museum/objects/reserves.svg',
      height: 0.93,
      radius: 0.34,
      action: { label: 'Réserves', path: PANEL_PATHS.dedale },
    },
    {
      x: 5.2,
      y: 4.5,
      src: '/museum/objects/directory.svg',
      height: 0.96,
      radius: 0.24,
      action: { label: 'Galeries', destination: { x: 4.5, y: 14.7, angle: -Math.PI / 2 } },
    },
    ...exhibits,
    {
      x: AUDITORIUM_ZONE.x0 + 2.5,
      y: 21.5,
      src: '/museum/objects/auditorium.svg',
      height: 0.93,
      radius: 0.34,
      action: { label: 'Auditorium', path: PANEL_PATHS.auditorium },
    },
  ],
  // First match wins. The whole-map fallback comes last.
  zones: [
    { id: 'accueil', name: 'Accueil', x0: 7, y0: 1, x1: 9, y1: 3 },
    { id: 'reserves', name: 'Réserves', x0: 7, y0: 7, x1: 9, y1: 8 },
    { id: 'casino', name: 'Grand Casino du Temps', x0: 11, y0: 3, x1: 15, y1: 6 },
    ...GALLERY_ZONES,
    AUDITORIUM_ZONE,
    { id: 'galerie', name: 'Galerie des salles', x0: 0, y0: 9, x1: 24, y1: 24 },
    { id: 'passage-galeries', name: 'Passage des galeries', x0: 2, y0: 3, x1: 6, y1: 8 },
    { id: 'hall', name: 'Hall du Voyageur', x0: 0, y0: 0, x1: 24, y1: 24 },
  ],
};

/** Back from the storerooms: in front of the gate, facing the hall. */
export const HALL_RETURN_SPAWN: Camera = { x: 8.5, y: 6.5, angle: -Math.PI / 2 };

export const HALL_PALETTE: Palette = {
  ...DEFAULT_PALETTE,
  ceiling: '#151923',
  floor: '#181e28',
  grid: '#566778',
  edge: '#65788b',
};
