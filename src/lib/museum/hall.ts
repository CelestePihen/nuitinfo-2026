import { EXHIBITIONS } from '../../content/exhibitions.ts';
import { ROOMS } from '../../content/rooms.ts';
import type { Billboard } from '../engine/billboards.ts';
import type { Camera } from '../engine/camera.ts';
import { DEFAULT_PALETTE, type Palette } from '../engine/renderer.ts';
import type { LevelDef, Zone } from '../game/types.ts';
import { hallDecor } from './decor.ts';
import { PANEL_PATHS } from './panels.ts';
import { cartel, HALL_FLOOR } from './wayfinding.ts';

/** Six galleries: three north, three south of the corridor. Slot 5 (south-east) is the auditorium. */
function gallery<Id extends string>(slot: number, id: Id, name: string) {
  const x = 2 + (slot % 3) * 8;
  const north = slot < 3;
  return { id, name, x0: x, y0: north ? 11 : 19, x1: x + 4, y1: north ? 14 : 23 };
}

const GALLERY_ZONES = ROOMS.map((room, slot) => gallery(slot, room.id, room.name));

const AUDITORIUM_ZONE = gallery(5, 'auditorium', 'Auditorium');

const CASINO_ZONE = { id: 'casino', name: 'Grand Casino du Temps', x0: 11, y0: 3, x1: 15, y1: 6 };

/**
 * Stand spots of a gallery, in visiting order: left wall, three along the back wall, right wall
 * (a U facing the door). `across` runs from the visitor's left as they come in, `deep` from the
 * door into the room. North galleries are entered facing north, south galleries facing south.
 */
export const STAND_SPOTS = [
  { across: 0.7, deep: 0.45 },
  { across: 1.3, deep: 1 },
  { across: 2.5, deep: 1 },
  { across: 3.7, deep: 1 },
  { across: 4.3, deep: 0.45 },
] as const;
/** The back row stands this far from the back wall, in front of the room's corner models. */
const BACK_ROW = 0.85;

export function standSpots(zone: Zone, north: boolean, count: number): { x: number; y: number }[] {
  const width = zone.x1 + 1 - zone.x0;
  const depth = zone.y1 + 1 - zone.y0;
  return STAND_SPOTS.slice(0, count).map(({ across, deep }) => {
    const into = deep === 1 ? depth - BACK_ROW : depth * deep;
    return north
      ? { x: zone.x0 + across, y: zone.y1 + 1 - into }
      : { x: zone.x0 + width - across, y: zone.y0 + into };
  });
}

/** Five works per gallery, oldest on the left, a label standing in front of each one. */
const works = GALLERY_ZONES.flatMap((room, slot) => {
  const shown = EXHIBITIONS[room.id];
  const north = slot < 3;
  const spots = standSpots(room, north, shown.length);
  return shown.map(({ invention, src }, position) => {
    // A gallery never shows more works than it has spots (checked by the tests).
    const { x, y } = spots[position] as { x: number; y: number };
    const work: Billboard = {
      x,
      y,
      src,
      height: 0.88,
      radius: 0.34,
      action: { label: invention.title, path: `${PANEL_PATHS[room.id]}#${invention.id}` },
    };
    return { work, cartel: cartel(work, invention, north) };
  });
});
const exhibits = works.map(({ work }) => work);

const OBJECTS: readonly Billboard[] = [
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
];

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
  objects: OBJECTS,
  // Room themes on walls and floors, runner carpets, plants and benches in the corridors.
  decor: hallDecor({
    rooms: GALLERY_ZONES,
    auditorium: AUDITORIUM_ZONE,
    casino: CASINO_ZONE,
    objects: OBJECTS,
    cartels: works.map((entry) => entry.cartel),
  }),
  // First match wins. The whole-map fallback comes last.
  zones: [
    { id: 'accueil', name: 'Accueil', x0: 7, y0: 1, x1: 9, y1: 3 },
    { id: 'reserves', name: 'Réserves', x0: 7, y0: 7, x1: 9, y1: 8 },
    CASINO_ZONE,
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
  floor: HALL_FLOOR,
  grid: '#566778',
  edge: '#65788b',
};
