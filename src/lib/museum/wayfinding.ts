import { ROOMS } from '../../content/rooms.ts';
import type { Billboard } from '../engine/billboards.ts';
import type { ColoredArea, FloorDecal, WallSkin } from '../engine/decor.ts';
import { mixColor } from '../engine/renderer.ts';
import type { Zone } from '../game/types.ts';
import { disc, doorOf, rect } from './shapes.ts';

/** Plain floor of the hall (HALL_PALETTE.floor). */
export const HALL_FLOOR = '#181e28';
export const AUDITORIUM_COLOR = '#ff71ce';
export const CASINO_COLOR = '#3fbf7f';

/** Accent color of a place: the room's own color, pink for the auditorium, felt green for the casino. */
export function accentColor(id: string): string {
  if (id === 'auditorium') return AUDITORIUM_COLOR;
  if (id === 'casino') return CASINO_COLOR;
  return ROOMS.find((room) => room.id === id)?.color ?? '#ffd166';
}

const LINE_WIDTH = 0.05;
const LINE_PITCH = 0.09;

/**
 * Floor guide lines, one per gallery, side by side from the lobby rug down the west passage,
 * along row 9 and the connector, then each one to its door. The order (west to east in the
 * connector) and the corridor lanes are chosen so that no line ever crosses another.
 */
const BUNDLE = [
  { id: 'cosmos', lane: 16.12 },
  { id: 'planete', lane: 17.88 },
  { id: 'agora', lane: 17.88 },
  { id: 'auditorium', lane: 17.79 },
  { id: 'intelligences', lane: 16.21 },
  { id: 'vivant', lane: 16.12 },
] as const;

type Point = readonly [number, number];

function segment([ax, ay]: Point, [bx, by]: Point, color: string): FloorDecal {
  const half = LINE_WIDTH / 2;
  return rect(
    Math.min(ax, bx) - half,
    Math.min(ay, by) - half,
    Math.max(ax, bx) + half,
    Math.max(ay, by) + half,
    color,
  );
}

/** Colored lines leading from the lobby to every gallery door, like in a hospital. */
export function wayfindingLines(galleries: readonly Zone[]): FloorDecal[] {
  return BUNDLE.flatMap(({ id, lane }, index) => {
    const zone = galleries.find((candidate) => candidate.id === id);
    if (!zone) return [];
    const north = zone.y1 < lane;
    const doorX = doorOf(zone, north).x + 1;
    const threshold = north ? zone.y1 + 1 : zone.y0;
    const offset = (index - (BUNDLE.length - 1) / 2) * LINE_PITCH;
    // Lobby rug edge → west passage → row 9 → connector → corridor lane → door.
    const points: Point[] = [
      [7.2, 5.5 + offset],
      [4.95 + offset, 5.5 + offset],
      [4.95 + offset, 9.5 - offset],
      [8.5 + offset, 9.5 - offset],
      [8.5 + offset, lane],
      [doorX, lane],
      [doorX, threshold],
    ];
    return points.slice(1).map((point, i) => segment(points[i] ?? point, point, accentColor(id)));
  });
}

const SPOT_LIGHT = '#fff2c4';
const SPOT_RINGS = [
  [0.62, 0.1],
  [0.46, 0.2],
  [0.3, 0.3],
] as const;

/** Floors brighter than this need no pool of light (it would only wash out their pattern). */
const BRIGHT_FLOOR = 0.6;

/** Relative luminance of a #rrggbb color, between 0 and 1. */
export function luminance(hex: string): number {
  const value = Number.parseInt(hex.slice(1), 16);
  if (Number.isNaN(value)) return 0;
  const r = (value >> 16) & 0xff;
  const g = (value >> 8) & 0xff;
  const b = value & 0xff;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Pool of warm light under each inspectable object, blended into the carpet it stands on. */
export function spotlights(objects: readonly Billboard[], floor: readonly FloorDecal[]) {
  // Only large decals (carpets) give the base color: not a star speck or a checker tile.
  const carpets = floor.filter(({ x0, y0, x1, y1 }) => (x1 - x0) * (y1 - y0) >= 1);
  return objects
    .filter(({ action }) => action)
    .flatMap(({ x, y }) => {
      const under =
        carpets.findLast((d) => x >= d.x0 && x <= d.x1 && y >= d.y0 && y <= d.y1)?.color ??
        HALL_FLOOR;
      if (luminance(under) > BRIGHT_FLOOR) return [];
      return SPOT_RINGS.flatMap(([radius, light]) =>
        disc(x, y, radius, mixColor(under, SPOT_LIGHT, light)),
      );
    });
}

function cell(x: number, y: number, sources: readonly string[]): WallSkin {
  return { x0: x, y0: y, x1: x, y1: y, sources };
}

/** Light-box sign of each gallery, on both walls next to its door, seen from the corridor. */
export function doorSigns(zone: Zone, north: boolean, jambs: readonly string[]): WallSkin[] {
  const door = doorOf(zone, north);
  const front = north ? door.y + 1 : door.y - 1;
  const sign = [`/museum/textures/sign-${zone.id}.svg`];
  return [
    cell(door.x - 1, front, sign),
    cell(door.x + 2, front, sign),
    // The door's own jambs already wear the room's walls: a glimpse of what lies inside.
    { x0: door.x, y0: door.y, x1: door.x + 1, y1: door.y, sources: jambs },
  ];
}

/** Colored rooms of the mini-map. */
export function regions(zones: readonly Zone[]): ColoredArea[] {
  return zones.map(({ id, x0, y0, x1, y1 }) => ({ x0, y0, x1, y1, color: accentColor(id) }));
}

/** Dark tint the distance fades into, per place: each room keeps its mood far away. */
const FOG_TINTS: Readonly<Record<string, string>> = {
  cosmos: '#0a0f33',
  vivant: '#2a0f18',
  intelligences: '#03202a',
  planete: '#0c2412',
  agora: '#2b2416',
  auditorium: '#24060e',
  casino: '#1c0a2c',
};
const CORRIDOR_FOG = '#160d14';
const LOBBY_FOG = '#0b0e18';

/** Fog tints: the rooms first, then the gallery corridors (y ≥ 9), then the lobby. */
export function fogs(zones: readonly Zone[]): ColoredArea[] {
  return [
    ...zones.flatMap(({ id, x0, y0, x1, y1 }) => {
      const color = FOG_TINTS[id];
      return color ? [{ x0, y0, x1, y1, color }] : [];
    }),
    { x0: 0, y0: 9, x1: 24, y1: 24, color: CORRIDOR_FOG },
    { x0: 0, y0: 0, x1: 24, y1: 24, color: LOBBY_FOG },
  ];
}

const CARTEL_WIDTH = 20;
const CARTEL_TITLE_LINES = 2;

/** Lines of a museum label: the year, then the title wrapped on two lines at most. */
export function cartelLines(title: string, year: number, width = CARTEL_WIDTH): string[] {
  const lines: string[] = [];
  for (const word of title.split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= width) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word.length > width ? `${word.slice(0, width - 1)}…` : word);
  }
  if (lines.length > CARTEL_TITLE_LINES) {
    const kept = lines.slice(0, CARTEL_TITLE_LINES);
    const last = kept[CARTEL_TITLE_LINES - 1] ?? '';
    kept[CARTEL_TITLE_LINES - 1] = `${last.length < width ? last : last.slice(0, width - 1)}…`;
    return [String(year), ...kept];
  }
  return [String(year), ...lines];
}

/**
 * Label standing in front of a work, on the visitor's right as they come in from the door
 * (north galleries are entered facing north, south galleries facing south).
 */
export function cartel(
  work: Billboard,
  invention: { readonly id: string; readonly title: string; readonly year: number },
  north: boolean,
): Billboard {
  const side = north ? 1 : -1;
  return {
    x: work.x + 0.38 * side,
    y: work.y + 0.55 * side,
    src: `cartel:${invention.id}`,
    height: 0.34,
    radius: 0.12,
    text: cartelLines(invention.title, invention.year),
  };
}
