import type { Billboard, LabelledTexture } from '../engine/billboards.ts';
import type { FloorDecal } from '../engine/decor.ts';
import { getCell, parseLevel, type GridMap, type Point } from '../engine/map.ts';
import { DEFAULT_PALETTE, doorTextureKey, mixColor, WALL_TEXTURES } from '../engine/renderer.ts';
import { disc, rect } from '../museum/shapes.ts';
import type { DoorDef, LevelDecor } from './types.ts';

/** Storeroom shelving: archive boxes alternating with crates and wrapped paintings. */
export const SHELVES = [
  '/museum/textures/shelves-boxes.svg',
  '/museum/textures/shelves-crates.svg',
] as const;

/** Things stored in the storerooms, left at the end of the blind alleys. */
export const STORED = [
  { src: '/museum/decor/crate.svg', height: 0.5 },
  { src: '/museum/decor/boxes.svg', height: 0.72 },
  { src: '/museum/decor/statue.svg', height: 0.86 },
] as const;

export const EXIT_PORTAL = '/museum/decor/exit-portal.svg';

/** Year plaque above the door in door.svg: [x, y, width, height] as fractions of the image. */
export const DOOR_PLAQUE = [50 / 192, 6 / 192, 92 / 192, 24 / 192] as const;

/** Purple haze: the far end of the maze melts into the vaporwave sky. */
export const MAZE_FOG = '#2a0f45';

const STEPS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const HAZARD = ['#ffd166', '#1a0b33'] as const;
const HAZARD_STRIPES = 6;
const STORED_RADIUS = 0.26;
/** Objects in corridor corners stay small and tucked in, so the way through stays free. */
const CORNER_RADIUS = 0.16;
const CORNER_OFFSET = 0.3;
const CORNER_SCALE = 0.8;

function isOpen(map: GridMap, x: number, y: number): boolean {
  return getCell(map, x, y).kind !== 'wall';
}

/** Empty cells with a single way in (doors and cracked walls count as ways). */
export function deadEnds(map: GridMap, start: Point): (Point & { from: Point })[] {
  const found: (Point & { from: Point })[] = [];
  map.cells.forEach((cell, index) => {
    const x = index % map.width;
    const y = Math.floor(index / map.width);
    if (cell.kind !== 'empty' || (x === Math.floor(start.x) && y === Math.floor(start.y))) return;
    const ways = STEPS.filter(([dx, dy]) => isOpen(map, x + dx, y + dy));
    const [way] = ways;
    if (ways.length === 1 && way) found.push({ x, y, from: { x: way[0], y: way[1] } });
  });
  return found;
}

/**
 * Bends of the corridors (two perpendicular ways), away from the start, the doors and the exit.
 * Every other one is kept, so the storerooms look filled without being cluttered.
 */
export function corners(map: GridMap, start: Point): (Point & { toward: Point })[] {
  const found: (Point & { toward: Point })[] = [];
  map.cells.forEach((cell, index) => {
    const x = index % map.width;
    const y = Math.floor(index / map.width);
    if (cell.kind !== 'empty' || (x === Math.floor(start.x) && y === Math.floor(start.y))) return;
    const near = STEPS.map(([dx, dy]) => getCell(map, x + dx, y + dy).kind);
    if (near.some((kind) => kind === 'door' || kind === 'exit')) return;
    const ways = STEPS.filter(([dx, dy]) => isOpen(map, x + dx, y + dy));
    const [a, b] = ways;
    // Two opposite ways is a straight corridor, not a bend.
    if (ways.length !== 2 || !a || !b || (a[0] + b[0] === 0 && a[1] + b[1] === 0)) return;
    // `toward` points into the outer angle of the bend.
    found.push({ x, y, toward: { x: -(a[0] + b[0]), y: -(a[1] + b[1]) } });
  });
  return found.filter((_, index) => index % 2 === 0);
}

/** Yellow and black safety stripes painted on the floor on each side of a door. */
export function hazardStripes(map: GridMap, door: Point): FloorDecal[] {
  return STEPS.flatMap(([dx, dy]) => {
    const kind = getCell(map, door.x + dx, door.y + dy).kind;
    if (kind !== 'empty' && kind !== 'exit') return [];
    // Band 0.2 deep, along the door face, on the neighbor's side.
    const near = dx + dy > 0 ? 1.03 : -0.23;
    return Array.from({ length: HAZARD_STRIPES }, (_, i) => {
      const from = 0.06 + (0.88 * i) / HAZARD_STRIPES;
      const to = 0.06 + (0.88 * (i + 1)) / HAZARD_STRIPES;
      const color = HAZARD[i % 2] ?? HAZARD[0];
      return dx === 0
        ? rect(door.x + from, door.y + near, door.x + to, door.y + near + 0.2, color)
        : rect(door.x + near, door.y + from, door.x + near + 0.2, door.y + to, color);
    });
  });
}

/** Painted square marking the starting bay. */
function startBay({ x, y }: Point): FloorDecal[] {
  const [x0, y0] = [Math.floor(x) + 0.1, Math.floor(y) + 0.1];
  const [x1, y1] = [x0 + 0.8, y0 + 0.8];
  const w = 0.06;
  const color = '#01cdfe';
  return [
    rect(x0, y0, x1, y0 + w, color),
    rect(x0, y1 - w, x1, y1, color),
    rect(x0, y0, x0 + w, y1, color),
    rect(x1 - w, y0, x1, y1, color),
  ];
}

/** Glow of the 2046 exit, fading into the floor. */
function exitGlow(exit: Point): FloorDecal[] {
  const cx = exit.x + 0.5;
  const cy = exit.y + 0.5;
  return [
    [0.48, 0.25],
    [0.36, 0.5],
    [0.22, 0.8],
  ].flatMap(([radius = 0, light = 0]) =>
    disc(cx, cy, radius, mixColor(DEFAULT_PALETTE.floor, '#05ffa1', light)),
  );
}

/**
 * Dressing of a timed maze, derived from its map: shelving walls, real doors labelled with
 * their year, safety stripes at the doors, the starting bay, stored objects in the blind alleys
 * and a portal on the exit.
 */
export function mazeDecor(
  rows: readonly string[],
  doors: Readonly<Record<string, DoorDef>>,
): LevelDecor {
  const { map, start } = parseLevel(rows);
  const cells = map.cells.map((cell, index) => ({
    cell,
    x: index % map.width,
    y: Math.floor(index / map.width),
  }));
  const exits = cells.filter(({ cell }) => cell.kind === 'exit');
  const doorCells = cells.filter(({ cell }) => cell.kind === 'door');
  const stored = deadEnds(map, start).map(({ x, y, from }, index): Billboard => {
    const { src, height } = STORED[index % STORED.length] ?? STORED[0];
    // Pushed against the back wall, away from the way in.
    return {
      x: x + 0.5 - from.x * 0.18,
      y: y + 0.5 - from.y * 0.18,
      src,
      height,
      radius: STORED_RADIUS,
    };
  });
  const tucked = corners(map, start).map(({ x, y, toward }, index): Billboard => {
    const { src, height } = STORED[(index + 1) % STORED.length] ?? STORED[0];
    return {
      x: x + 0.5 + toward.x * CORNER_OFFSET,
      y: y + 0.5 + toward.y * CORNER_OFFSET,
      src,
      height: height * CORNER_SCALE,
      radius: CORNER_RADIUS,
    };
  });
  const portals = exits.map(({ x, y }): Billboard => ({
    x: x + 0.5,
    y: y + 0.5,
    src: EXIT_PORTAL,
    height: 0.95,
  }));
  const labels = Object.values(doors).map((door): LabelledTexture => ({
    key: doorTextureKey(door.id),
    base: WALL_TEXTURES.door,
    text: String(door.year),
    box: DOOR_PLAQUE,
  }));
  return {
    walls: [{ x0: 0, y0: 0, x1: map.width - 1, y1: map.height - 1, sources: SHELVES }],
    floor: [
      ...startBay(start),
      ...doorCells.flatMap((door) => hazardStripes(map, door)),
      ...exits.flatMap(exitGlow),
    ],
    props: [...stored, ...tucked, ...portals],
    fogs: [{ x0: 0, y0: 0, x1: map.width - 1, y1: map.height - 1, color: MAZE_FOG }],
    labels,
  };
}
