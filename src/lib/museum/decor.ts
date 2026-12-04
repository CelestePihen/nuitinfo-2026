import { ROOMS, type RoomId } from '../../content/rooms.ts';
import type { Billboard } from '../engine/billboards.ts';
import type { FloorDecal, WallSkin } from '../engine/decor.ts';
import type { LevelDecor, Zone } from '../game/types.ts';
import { createRng } from '../random.ts';
import { disc, DOOR_OFFSET, doorOf, inset, rect, roomArea, rug, type Area } from './shapes.ts';
import { doorSigns, fogs, regions, spotlights, wayfindingLines } from './wayfinding.ts';

const TEXTURES = '/museum/textures';
const PROPS = '/museum/decor';

/** Cosmos: night-blue carpet, scattered stars and a small solar system. */
function cosmosFloor(area: Area): FloorDecal[] {
  const inner = inset(area, 0.35);
  const rng = createRng(2006);
  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = inner.x0 + rng() * (inner.x1 - inner.x0);
    const y = inner.y0 + rng() * (inner.y1 - inner.y0);
    const size = 0.05 + rng() * 0.05;
    return rect(x, y, x + size, y + size, ['#fffbe0', '#c8d4ff', '#ffd166'][i % 3] ?? '#fffbe0');
  });
  const cx = (area.x0 + area.x1) / 2;
  const cy = (area.y0 + area.y1) / 2 + 0.3;
  return [
    ...rug(inset(area, 0.25), '#3d4fa6', '#0d1440'),
    ...stars,
    ...disc(cx, cy, 1.25, '#3d4fa6'),
    ...disc(cx, cy, 1.19, '#0d1440'),
    ...disc(cx, cy, 0.7, '#3d4fa6'),
    ...disc(cx, cy, 0.65, '#0d1440'),
    ...disc(cx, cy, 0.28, '#ffd166'),
    ...disc(cx + 0.68, cy - 0.12, 0.1, '#6fc3ff'),
    ...disc(cx - 0.9, cy + 0.85, 0.14, '#ff9f80'),
  ];
}

/** Le Vivant: warm carpet crossed by a DNA double helix. */
function vivantFloor(area: Area): FloorDecal[] {
  const cy = area.y1 - 1.35;
  const helix: FloorDecal[] = [];
  for (let x = area.x0 + 0.6; x < area.x1 - 0.6; x += 0.12) {
    const wave = Math.sin((x - area.x0) * 2.2) * 0.38;
    helix.push(rect(x, cy + wave - 0.05, x + 0.1, cy + wave + 0.05, '#ff9f80'));
    helix.push(rect(x, cy - wave - 0.05, x + 0.1, cy - wave + 0.05, '#7ee0d0'));
  }
  const rungs: FloorDecal[] = [];
  for (let x = area.x0 + 0.75; x < area.x1 - 0.6; x += 0.36) {
    const wave = Math.abs(Math.sin((x - area.x0) * 2.2) * 0.38);
    rungs.push(rect(x, cy - wave, x + 0.04, cy + wave, '#ffd0bf'));
  }
  return [...rug(inset(area, 0.25), '#ff9f80', '#4a1f2c'), ...rungs, ...helix];
}

/** Intelligences: printed circuit board, traces leading to a central chip. */
function intelligencesFloor(area: Area): FloorDecal[] {
  const { x0, x1, y1 } = area;
  const cx = (x0 + x1) / 2;
  const cy = y1 - 1.4;
  const trace = '#01cdfe';
  const w = 0.05;
  const traces = [
    rect(x0 + 0.5, cy - w / 2, cx - 0.45, cy + w / 2, trace),
    rect(cx + 0.45, cy - w / 2, x1 - 0.5, cy + w / 2, trace),
    rect(cx - w / 2, cy + 0.45, cx + w / 2, y1 - 0.4, trace),
    rect(x0 + 0.9, cy - 0.9, x0 + 0.9 + w, cy, trace),
    rect(x0 + 0.9, cy - 0.9, cx - 0.2, cy - 0.9 + w, trace),
    rect(cx - 0.2, cy - 0.9, cx - 0.2 + w, cy - 0.45, trace),
    rect(x1 - 0.9 - w, cy, x1 - 0.9, cy + 0.9, trace),
    rect(cx + 0.2, cy + 0.9 - w, x1 - 0.9, cy + 0.9, trace),
    rect(cx + 0.2, cy + 0.45, cx + 0.2 + w, cy + 0.9, trace),
  ];
  const pads = [
    [x0 + 0.5, cy],
    [x1 - 0.5, cy],
    [cx, y1 - 0.4],
    [x0 + 0.92, cy - 0.9],
    [x1 - 0.92, cy + 0.9],
  ].map(([x = 0, y = 0]) => rect(x - 0.08, y - 0.08, x + 0.08, y + 0.08, '#7af6ff'));
  return [
    ...rug(inset(area, 0.25), '#01cdfe', '#0b2a32', 0.05),
    ...traces,
    ...pads,
    ...rug({ x0: cx - 0.45, y0: cy - 0.45, x1: cx + 0.45, y1: cy + 0.45 }, '#5ae4ff', '#101820'),
    rect(cx - 0.2, cy - 0.03, cx + 0.2, cy + 0.03, trace),
    rect(cx - 0.03, cy - 0.2, cx + 0.03, cy + 0.2, trace),
  ];
}

/** Planète: meadow carpet with a winding river near the door and flowers beyond it. */
function planeteFloor(area: Area): FloorDecal[] {
  const { x0, y0, x1 } = area;
  const river: FloorDecal[] = [];
  for (let x = x0 + 0.33; x < x1 - 0.33; x += 0.1) {
    const y = y0 + 1.2 + Math.sin((x - x0) * 1.6) * 0.35;
    river.push(rect(x, y - 0.2, x + 0.11, y + 0.2, '#2f7fd0'));
    river.push(rect(x, y - 0.04, x + 0.11, y + 0.04, '#6fc3ff'));
  }
  const rng = createRng(2046);
  const inner = inset(area, 0.45);
  const flowers = Array.from({ length: 18 }, (_, i) => {
    const x = inner.x0 + rng() * (inner.x1 - inner.x0);
    const y = inner.y0 + 1.4 + rng() * (inner.y1 - inner.y0 - 1.4);
    return rect(x, y, x + 0.08, y + 0.08, ['#ffd166', '#ff9fd0', '#fff8e6'][i % 3] ?? '#ffd166');
  });
  return [...rug(inset(area, 0.25), '#8a5a34', '#2f6b33', 0.1), ...river, ...flowers];
}

/** L'Agora: marble checkerboard around a golden rose, like a forum floor. */
function agoraFloor(area: Area): FloorDecal[] {
  const inner = inset(area, 0.35);
  const tiles = 8;
  const sizeX = (inner.x1 - inner.x0) / tiles;
  const sizeY = (inner.y1 - inner.y0) / tiles;
  const dark: FloorDecal[] = [];
  for (let i = 0; i < tiles; i++) {
    for (let j = i % 2; j < tiles; j += 2) {
      const x = inner.x0 + j * sizeX;
      const y = inner.y0 + i * sizeY;
      dark.push(rect(x, y, x + sizeX, y + sizeY, '#bfae8c'));
    }
  }
  const cx = (area.x0 + area.x1) / 2;
  const cy = (area.y0 + area.y1) / 2;
  return [
    ...rug(inset(area, 0.25), '#d9a520', '#e9dfc8', 0.1),
    ...dark,
    ...disc(cx, cy, 0.6, '#d9a520'),
    ...disc(cx, cy, 0.48, '#fff8e6'),
    ...disc(cx, cy, 0.2, '#d9a520'),
  ];
}

/** Auditorium: red carpet aisle from the door to the stage, seat rows on both sides. */
function auditoriumFloor(area: Area): FloorDecal[] {
  const { x0, y0, x1, y1 } = area;
  const cx = x0 + DOOR_OFFSET + 1;
  const seats: FloorDecal[] = [];
  for (let y = y0 + 0.6; y < y1 - 1.2; y += 0.9) {
    seats.push(rect(x0 + 0.3, y, cx - 0.95, y + 0.35, '#6a1a2c'));
    seats.push(rect(cx + 0.95, y, x1 - 0.3, y + 0.35, '#6a1a2c'));
  }
  return [
    ...seats,
    rect(x0 + 0.25, y1 - 0.8, x1 - 0.25, y1 - 0.05, '#5c3a20'),
    rect(x0 + 0.25, y1 - 0.85, x1 - 0.25, y1 - 0.8, '#ffd166'),
    ...rug({ x0: cx - 0.8, y0: y0 - 0.9, x1: cx + 0.8, y1: y1 - 0.85 }, '#ffd166', '#8a1a2e', 0.06),
  ];
}

interface RoomTheme {
  readonly walls: readonly string[];
  readonly prop: { readonly src: string; readonly height: number };
  readonly floor: (area: Area) => FloorDecal[];
}

/** Each room's identity: wall coverings, a pair of floor-standing models and a floor pattern. */
export const ROOM_THEMES: Readonly<Record<RoomId, RoomTheme>> = {
  cosmos: {
    walls: [`${TEXTURES}/cosmos-porthole.svg`, `${TEXTURES}/cosmos-chart.svg`],
    prop: { src: `${PROPS}/orrery.svg`, height: 0.78 },
    floor: cosmosFloor,
  },
  vivant: {
    walls: [`${TEXTURES}/vivant-helix.svg`, `${TEXTURES}/vivant-cells.svg`],
    prop: { src: `${PROPS}/dna.svg`, height: 0.85 },
    floor: vivantFloor,
  },
  intelligences: {
    walls: [`${TEXTURES}/intelligences-circuit.svg`, `${TEXTURES}/intelligences-network.svg`],
    prop: { src: `${PROPS}/robot.svg`, height: 0.62 },
    floor: intelligencesFloor,
  },
  planete: {
    walls: [`${TEXTURES}/planete-leaves.svg`, `${TEXTURES}/planete-earth.svg`],
    prop: { src: `${PROPS}/tree.svg`, height: 0.88 },
    floor: planeteFloor,
  },
  agora: {
    walls: [`${TEXTURES}/agora-column.svg`, `${TEXTURES}/agora-laurel.svg`],
    prop: { src: `${PROPS}/column.svg`, height: 0.92 },
    floor: agoraFloor,
  },
};

const CORRIDOR_WALLS = [`${TEXTURES}/gallery-frame.svg`, `${TEXTURES}/gallery-wainscot.svg`];
const CURTAIN = `${TEXTURES}/auditorium-curtain.svg`;

/** Grand Casino du Temps (cells x 11..15, y 3..6): tufted green velvet alternating with neon dice. */
export const CASINO_WALLS: WallSkin = {
  x0: 11,
  y0: 3,
  x1: 15,
  y1: 6,
  sources: [`${TEXTURES}/casino-velvet.svg`, `${TEXTURES}/casino-neon.svg`],
};
const PROP_RADIUS = 0.22;
const RUNNER_BORDER = '#b08a3e';
const RUNNER_FILL = '#6b2232';

function prop(x: number, y: number, src: string, height: number, radius = PROP_RADIUS): Billboard {
  return { x, y, src, height, radius };
}

const plant = (x: number, y: number) => prop(x, y, `${PROPS}/plant.svg`, 0.55);
const bench = (x: number, y: number) => prop(x, y, `${PROPS}/bench.svg`, 0.32);

/**
 * Gaming tables of the casino, a full cell away from the walls so they stand in the room,
 * on each side of the path from the entrance to the croupier's table.
 */
export const CASINO_TABLES: readonly Billboard[] = [
  prop(12.4, 4.1, `${PROPS}/roulette.svg`, 0.5, 0.35),
  prop(13.6, 5.95, `${PROPS}/poker.svg`, 0.48, 0.35),
];

/** Back corners of a room, away from its door (north rooms open south, south rooms north). */
function backCorners(zone: Zone, north: boolean): [number, number][] {
  const y = north ? zone.y0 + 0.45 : zone.y1 + 0.55;
  return [
    [zone.x0 + 0.45, y],
    [zone.x1 + 0.55, y],
  ];
}

/** Runner carpets of the circulation areas: lobby → west passage → connector → corridor. */
function runners(): FloorDecal[] {
  const motifs = Array.from({ length: 20 }, (_, i) => disc(3 + i, 17, 0.1, RUNNER_BORDER)).flat();
  return [
    // Lobby: compass rose rug in front of the welcome desk, green felt under the casino.
    ...rug({ x0: 7.2, y0: 3.2, x1: 9.8, y1: 6.8 }, '#d9a520', '#1d2540', 0.1),
    rect(8.47, 3.45, 8.53, 6.55, '#d9a520'),
    rect(7.45, 4.97, 9.55, 5.03, '#d9a520'),
    ...disc(8.5, 5, 0.35, '#d9a520'),
    ...disc(8.5, 5, 0.27, '#1d2540'),
    ...rug({ x0: 11.2, y0: 3.2, x1: 15.8, y1: 6.8 }, '#d9a520', '#0f5a3a', 0.08),
    // West passage down to the galleries.
    ...rug({ x0: 4.2, y0: 6.3, x1: 5.8, y1: 9.8 }, RUNNER_BORDER, RUNNER_FILL, 0.06),
    ...rug({ x0: 4.2, y0: 9.2, x1: 8.8, y1: 9.8 }, RUNNER_BORDER, RUNNER_FILL, 0.06),
    // Connector from the storeroom gate down to the corridor.
    ...rug({ x0: 8.2, y0: 9.2, x1: 8.8, y1: 16.4 }, RUNNER_BORDER, RUNNER_FILL, 0.06),
    // Main corridor runner with its row of gold medallions.
    ...rug({ x0: 2.3, y0: 16.3, x1: 22.7, y1: 17.7 }, RUNNER_BORDER, RUNNER_FILL, 0.08),
    rect(2.5, 16.48, 22.5, 16.52, RUNNER_BORDER),
    rect(2.5, 17.48, 22.5, 17.52, RUNNER_BORDER),
    ...motifs,
  ];
}

/** Door mat in front of each gallery door, edged with the room's accent color. */
function doorMats(rooms: readonly Zone[]) {
  return rooms.flatMap((zone, slot) => {
    const { x, y } = doorOf(zone, slot < 3);
    const color = ROOMS.find((room) => room.id === zone.id)?.color ?? '#ffd166';
    return rug({ x0: x + 0.12, y0: y + 0.12, x1: x + 1.88, y1: y + 0.88 }, color, '#151923', 0.1);
  });
}

export interface HallLayout {
  /** The five galleries, in slot order (three north, then two south). */
  readonly rooms: readonly (Zone & { readonly id: RoomId })[];
  readonly auditorium: Zone;
  readonly casino: Zone;
  /** Inspectable objects: each one gets a pool of light. */
  readonly objects: readonly Billboard[];
  /** Labels standing in front of the works. */
  readonly cartels: readonly Billboard[];
}

/**
 * Dressing of the museum hall: each gallery wears its theme on walls and floor, the corridors
 * get runner carpets, plants and benches, and orientation aids lead to every door.
 */
export function hallDecor({ rooms, auditorium, casino, objects, cartels }: HallLayout): LevelDecor {
  const walls: WallSkin[] = [
    ...rooms.flatMap((zone, slot) => doorSigns(zone, slot < 3, ROOM_THEMES[zone.id].walls)),
    ...doorSigns(auditorium, false, [CURTAIN]),
    ...rooms.map((zone) => ({ ...zone, sources: ROOM_THEMES[zone.id].walls })),
    { ...auditorium, sources: [CURTAIN] },
    CASINO_WALLS,
    { x0: 0, y0: 9, x1: 24, y1: 24, sources: CORRIDOR_WALLS },
  ];
  const carpets = [
    ...runners(),
    ...doorMats(rooms),
    ...rooms.flatMap((zone) => ROOM_THEMES[zone.id].floor(roomArea(zone))),
    ...auditoriumFloor(roomArea(auditorium)),
  ];
  const galleries = [...rooms, auditorium];
  const floor = [...carpets, ...spotlights(objects, carpets), ...wayfindingLines(galleries)];
  const props = [
    ...rooms.flatMap((zone, slot) => {
      const { src, height } = ROOM_THEMES[zone.id].prop;
      return backCorners(zone, slot < 3).map(([x, y]) => prop(x, y, src, height));
    }),
    ...backCorners(auditorium, false).map(([x, y]) => plant(x, y)),
    // Corridor: plants against the walls between the doors, benches facing them.
    ...[2.4, 6.9, 10.8, 15.2, 18.8, 22.6].map((x) => plant(x, 16.3)),
    ...[2.4, 11.4, 19.2, 22.6].map((x) => plant(x, 17.7)),
    bench(8.4, 17.75),
    bench(16.6, 17.75),
    // Lobby: plants flanking the welcome desk, in the west passage and by the casino.
    plant(7.3, 1.35),
    plant(9.7, 1.35),
    plant(2.35, 3.35),
    plant(2.35, 6.65),
    plant(11.35, 3.35),
    ...CASINO_TABLES,
    ...cartels,
  ];
  return {
    walls,
    floor,
    props,
    fogs: fogs([...galleries, casino]),
    regions: regions([...galleries, casino]),
  };
}
