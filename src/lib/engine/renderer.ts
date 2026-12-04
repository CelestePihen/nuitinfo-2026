import {
  drawBillboards,
  drawHighlight,
  type Billboard,
  type HighlightContext,
  type SceneImages,
} from './billboards.ts';
import {
  faceCell,
  floorDecalRows,
  textureU,
  wallSkinAt,
  type FloorDecal,
  type WallSkin,
} from './decor.ts';
import type { Cell, CellKind } from './map.ts';
import type { ColumnHit, View } from './raycaster.ts';

/** Subset of CanvasRenderingContext2D in use: makes testing possible without a real canvas. */
export type Ctx2D = HighlightContext;

/** Distance fog fades to black unless a room tints it. */
export const DEFAULT_FOG = '#000000';
/** Corner brackets around the aimed object (same yellow as the player arrow). */
export const HIGHLIGHT_COLOR = '#fffb96';

/** Vaporwave look: banded sunset sky, striped sun, neon floor grid, glowing wall edges. */
export interface Palette {
  readonly skyTop: string;
  readonly skyHorizon: string;
  readonly sunTop: string;
  readonly sunBottom: string;
  readonly ceiling?: string;
  readonly floor: string;
  readonly grid: string;
  readonly edge: string;
  readonly cells: Readonly<Record<CellKind, string>>;
  /** Kiosk colors by kiosk id (digit); falls back to `cells.kiosk`. */
  readonly kiosks?: Readonly<Record<string, string>>;
}

export const DEFAULT_PALETTE: Palette = {
  skyTop: '#1a0b33',
  skyHorizon: '#ff71ce',
  sunTop: '#fffb96',
  sunBottom: '#ff71ce',
  floor: '#12062a',
  grid: '#ff71ce',
  edge: '#01cdfe',
  cells: {
    empty: '#000000',
    wall: '#364354',
    breakable: '#9b563f',
    door: '#0fa37a',
    exit: '#fffb96',
    kiosk: '#b967ff',
  },
};

/** World direction of the sun (north: the hall's welcome desk). */
export const SUN_ANGLE = -Math.PI / 2;
export const WALL_TEXTURES = {
  wall: '/museum/textures/stone.svg',
  breakable: '/museum/textures/fracture.svg',
  door: '/museum/textures/door.svg',
} as const;

/** Image key of a given door's own texture (the door with its label), if the level made one. */
export function doorTextureKey(doorId: string): string {
  return `door:${doorId}`;
}

const SKY_BANDS = 12;
const GRID_MAX_DISTANCE = 10;
/** Grid lines per cell (2 = a line every half cell). */
const GRID_DENSITY = 2;
/** Kiosks glow: distance fog never darkens them below this light level. */
const KIOSK_MIN_LIGHT = 0.85;

const toHex = (n: number) => n.toString(16).padStart(2, '0');

function parseHex(hex: string): number | null {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  return match?.[1] ? Number.parseInt(match[1], 16) : null;
}

function channels(value: number): [number, number, number] {
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

function toColor([r, g, b]: readonly number[]): string {
  return `#${[r, g, b].map((c) => toHex(Math.round(c ?? 0))).join('')}`;
}

/** Darkens a #rrggbb color by a factor between 0 (black) and 1 (unchanged). */
export function shade(hex: string, factor: number): string {
  const value = parseHex(hex);
  if (value === null) return hex;
  const f = Math.max(0, Math.min(1, factor));
  return toColor(channels(value).map((c) => c * f));
}

/** Linear blend of two #rrggbb colors (t = 0: a, t = 1: b). */
export function mixColor(a: string, b: string, t: number): string {
  const from = parseHex(a);
  const to = parseHex(b);
  if (from === null || to === null) return a;
  const k = Math.max(0, Math.min(1, t));
  const end = channels(to);
  return toColor(channels(from).map((c, i) => c + ((end[i] ?? c) - c) * k));
}

/** Lighting factor: distance fog, darker "y" faces. */
export function lightFactor(distance: number, side: 0 | 1): number {
  const fog = 1 / (1 + distance * distance * 0.04);
  return fog * (side === 1 ? 0.75 : 1);
}

/** Horizontal screen position of a world direction, or null when it is behind the camera. */
export function directionScreenX(
  viewAngle: number,
  targetAngle: number,
  fov: number,
  width: number,
): number | null {
  const twoPi = Math.PI * 2;
  const relative = ((((targetAngle - viewAngle) % twoPi) + twoPi * 1.5) % twoPi) - Math.PI;
  if (Math.abs(relative) >= fov / 2 + 0.6) return null;
  return width / 2 + (Math.tan(relative) / Math.tan(fov / 2)) * (width / 2);
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface GridRow {
  /** Distance of the floor seen on this screen row (for fog). */
  readonly distance: number;
  readonly rects: readonly Rect[];
}

function crossingX(k: number, a: number, b: number, width: number): number {
  const span = b - a;
  if (Math.abs(span) < 1e-9) return k < a ? -Infinity : Infinity;
  return ((k - a) / span) * width;
}

/** Floor points seen at the left and right edges of the screen, `distance` cells away. */
function floorEdges(view: View, distance: number, plane: number) {
  const dirX = Math.cos(view.angle);
  const dirY = Math.sin(view.angle);
  return {
    left: {
      x: view.x + distance * (dirX + dirY * plane),
      y: view.y + distance * (dirY - dirX * plane),
    },
    right: {
      x: view.x + distance * (dirX - dirY * plane),
      y: view.y + distance * (dirY + dirX * plane),
    },
  };
}

/**
 * Neon grid on the floor: segments where the world lines x = k / GRID_DENSITY and
 * y = k / GRID_DENSITY cross each screen row.
 * Floor casting is linear along a row, so each crossing is solved exactly (no per-pixel loop).
 */
export function floorGrid(view: View, width: number, height: number, fov: number): GridRow[] {
  const half = height / 2;
  const plane = Math.tan(fov / 2);
  const rows: GridRow[] = [];
  for (let y = Math.floor(half) + 1; y < height; y++) {
    const near = half / (y + 1 - half);
    const far = half / (y - half);
    if (far > GRID_MAX_DISTANCE) continue;
    const top = floorEdges(view, far, plane);
    const bottom = floorEdges(view, near, plane);
    const rects: Rect[] = [];
    for (const axis of ['x', 'y'] as const) {
      const [a0, b0, a1, b1] = [
        top.left[axis],
        top.right[axis],
        bottom.left[axis],
        bottom.right[axis],
      ].map((value) => value * GRID_DENSITY) as [number, number, number, number];
      const lo = Math.ceil(Math.min(a0, b0, a1, b1));
      const hi = Math.floor(Math.max(a0, b0, a1, b1));
      for (let k = lo; k <= hi; k++) {
        const x0 = crossingX(k, a0, b0, width);
        const x1 = crossingX(k, a1, b1, width);
        const left = Math.max(0, Math.min(x0, x1));
        const right = Math.min(width, Math.max(x0, x1));
        if (right < left) continue;
        rects.push({
          x: Math.floor(left),
          y,
          width: Math.max(1, Math.ceil(right - left)),
          height: 1,
        });
      }
    }
    rows.push({ distance: far, rects });
  }
  return rows;
}

function drawSky(ctx: Ctx2D, width: number, half: number, palette: Palette) {
  const band = half / SKY_BANDS;
  for (let i = 0; i < SKY_BANDS; i++) {
    ctx.fillStyle = mixColor(palette.skyTop, palette.skyHorizon, i / (SKY_BANDS - 1));
    ctx.fillRect(0, Math.floor(i * band), width, Math.ceil(band) + 1);
  }
}

/** Striped retro sun: the gaps widen towards the horizon. */
function drawSun(ctx: Ctx2D, centerX: number, half: number, height: number, palette: Palette) {
  const radius = Math.round(height * 0.18);
  const centerY = Math.round(half - radius * 0.3);
  for (let dy = -radius; dy < radius; dy++) {
    const y = centerY + dy;
    if (y >= half) return;
    if (dy > 0 && dy % 8 < (dy / radius) * 6) continue;
    const halfWidth = Math.sqrt(radius * radius - dy * dy);
    ctx.fillStyle = mixColor(palette.sunTop, palette.sunBottom, (dy + radius) / (2 * radius));
    ctx.fillRect(Math.round(centerX - halfWidth), y, Math.round(halfWidth * 2), 1);
  }
}

function cellColor(palette: Palette, cell: Cell): string {
  if (cell.kind === 'kiosk') return palette.kiosks?.[cell.kioskId ?? ''] ?? palette.cells.kiosk;
  return palette.cells[cell.kind];
}

/** Color seen through the fog: `light` 1 keeps it, 0 turns it into the fog color. */
export function fade(color: string, light: number, fog = DEFAULT_FOG): string {
  return mixColor(fog, color, light);
}

/** Fog levels cached per color: rugs are shaded on every row of every frame. */
const FOG_STEPS = 64;
const FOG_CACHE_LIMIT = 4096;
const fogCache = new Map<string, string>();

/** Same as `fade`, quantized and cached (floor decals). */
export function fogged(color: string, light: number, fog = DEFAULT_FOG): string {
  const step = Math.round(Math.max(0, Math.min(1, light)) * FOG_STEPS);
  const key = `${color}|${fog}|${step}`;
  let value = fogCache.get(key);
  if (value === undefined) {
    if (fogCache.size > FOG_CACHE_LIMIT) fogCache.clear();
    value = mixColor(fog, color, step / FOG_STEPS);
    fogCache.set(key, value);
  }
  return value;
}

/** Fog color as a translucent overlay, for textured walls. */
function fogOverlay(fog: string, light: number): string {
  const value = Number.parseInt(fog.slice(1), 16);
  const [r, g, b] = Number.isNaN(value) ? [0, 0, 0] : channels(value);
  return `rgba(${r}, ${g}, ${b}, ${1 - light})`;
}

function drawFloorDecals(
  ctx: Ctx2D,
  width: number,
  height: number,
  view: View,
  fov: number,
  decals: readonly FloorDecal[],
  fog: string,
) {
  for (const row of floorDecalRows(view, width, height, fov, decals)) {
    const light = lightFactor(row.distance, 0);
    for (const rect of row.rects) {
      ctx.fillStyle = fogged(rect.color, light, fog);
      ctx.fillRect(rect.x, rect.y, rect.width, 1);
    }
  }
}

interface WallDecor {
  readonly fog: string;
  readonly images?: SceneImages | undefined;
  readonly view?: View | undefined;
  readonly skins?: readonly WallSkin[] | undefined;
}

/** Texture of a hit wall: the room's covering for plain walls, when one is loaded. */
function wallTexture(hit: NonNullable<ColumnHit['hit']>, { images, view, skins }: WallDecor) {
  const { kind } = hit.cell;
  if (kind === 'door') {
    return images?.get(doorTextureKey(hit.cell.doorId ?? '')) ?? images?.get(WALL_TEXTURES.door);
  }
  if (kind !== 'wall' && kind !== 'breakable') return undefined;
  if (kind === 'wall' && view && skins?.length) {
    const front = faceCell(hit, view);
    const skin = wallSkinAt(skins, front.x, front.y);
    const levels = skin ? images?.get(skin) : undefined;
    if (levels) return levels;
  }
  return images?.get(WALL_TEXTURES[kind]);
}

function drawWalls(
  ctx: Ctx2D,
  width: number,
  height: number,
  columns: readonly ColumnHit[],
  palette: Palette,
  decor: WallDecor,
) {
  if (columns.length === 0) return;
  const half = height / 2;
  const columnWidth = width / columns.length;
  columns.forEach((column, i) => {
    if (!column.hit) return;
    const distance = column.perpDistance;
    const lineHeight = height / Math.max(distance, 0.0001);
    const top = half - lineHeight / 2;
    const x = Math.floor(i * columnWidth);
    const w = Math.floor((i + 1) * columnWidth) - x;
    const fog = lightFactor(distance, column.hit.side);
    const light = column.hit.cell.kind === 'kiosk' ? Math.max(KIOSK_MIN_LIGHT, fog) : fog;
    // Cell corners glow: at least one column wide, whatever the distance.
    const edgeSize = Math.max(0.02, 0.004 * distance);
    const onEdge = column.hit.wallX < edgeSize || column.hit.wallX > 1 - edgeSize;
    const edge = fade(palette.edge, light, decor.fog);
    const levels = wallTexture(column.hit, decor);
    const base = levels?.[0];
    if (levels && base) {
      // Use the footprint on this wall face to choose a prefiltered tile at grazing angles.
      const adjacent = columns[i + 1]?.hit;
      let footprint = base.height / lineHeight;
      if (
        adjacent &&
        adjacent.side === column.hit.side &&
        adjacent.cellX === column.hit.cellX &&
        adjacent.cellY === column.hit.cellY
      ) {
        footprint = Math.max(footprint, Math.abs(adjacent.wallX - column.hit.wallX) * base.width);
      }
      const lod = Math.max(0, Math.min(levels.length - 1, Math.floor(Math.log2(footprint))));
      const texture = levels[lod] ?? base;
      const texel = Math.min(
        texture.width - 1,
        Math.floor(textureU(column.hit, decor.view) * texture.width),
      );
      const visibleTop = Math.max(0, top);
      const visibleHeight = Math.min(height, lineHeight);
      const texelsPerPixel = texture.height / lineHeight;
      ctx.drawImage(
        texture,
        texel,
        (visibleTop - top) * texelsPerPixel,
        1,
        visibleHeight * texelsPerPixel,
        x,
        visibleTop,
        w,
        visibleHeight,
      );
      ctx.fillStyle = fogOverlay(decor.fog, light);
      ctx.fillRect(x, visibleTop, w, visibleHeight);
    } else {
      ctx.fillStyle = onEdge ? edge : fade(cellColor(palette, column.hit.cell), light, decor.fog);
      ctx.fillRect(x, top, w, lineHeight);
      if (onEdge) return;
    }
    const rim = Math.max(1, Math.round(lineHeight * 0.02));
    ctx.fillStyle = edge;
    ctx.fillRect(x, top, w, rim);
    ctx.fillRect(x, top + lineHeight - rim, w, rim);
  });
}

export interface FrameOptions {
  readonly palette?: Palette;
  /** Camera: needed for the sun and the floor grid (both follow the player). */
  readonly view?: View;
  readonly fov?: number;
  readonly images?: SceneImages;
  readonly objects?: readonly Billboard[] | undefined;
  /** Rugs and floor patterns, drawn over the grid. */
  readonly decals?: readonly FloorDecal[] | undefined;
  /** Per-room wall coverings (plain walls only). */
  readonly wallSkins?: readonly WallSkin[] | undefined;
  /** Color the distance fades into (defaults to black). */
  readonly fog?: string | undefined;
  /** Aimed object: brightened and framed. */
  readonly highlight?: Billboard | undefined;
}

export function renderFrame(
  ctx: Ctx2D,
  width: number,
  height: number,
  columns: readonly ColumnHit[],
  {
    palette = DEFAULT_PALETTE,
    view,
    fov = Math.PI / 3,
    images,
    objects,
    decals,
    wallSkins,
    fog = DEFAULT_FOG,
    highlight,
  }: FrameOptions = {},
): void {
  const half = height / 2;
  if (palette.ceiling) {
    ctx.fillStyle = palette.ceiling;
    ctx.fillRect(0, 0, width, half);
  } else {
    drawSky(ctx, width, half, palette);
    const sunX = view ? directionScreenX(view.angle, SUN_ANGLE, fov, width) : null;
    if (sunX !== null) drawSun(ctx, sunX, half, height, palette);
  }
  ctx.fillStyle = palette.floor;
  ctx.fillRect(0, half, width, half);
  if (view) {
    for (const row of floorGrid(view, width, height, fov)) {
      ctx.fillStyle = fade(palette.grid, lightFactor(row.distance, 0), fog);
      for (const rect of row.rects) ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    }
    if (decals?.length) drawFloorDecals(ctx, width, height, view, fov, decals, fog);
  }
  drawWalls(ctx, width, height, columns, palette, { fog, images, view, skins: wallSkins });
  if (view && objects && images)
    drawBillboards(ctx, width, height, columns, view, fov, objects, images);
  if (view && highlight && images) {
    drawHighlight(ctx, { view, width, height, fov }, columns, highlight, images, HIGHLIGHT_COLOR);
  }
}
