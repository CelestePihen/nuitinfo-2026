import type { RayHit, View } from './raycaster.ts';

/** Axis-aligned flat shape lying on the floor (rug, mosaic tile, painted line), in world units. */
export interface FloorDecal {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
  readonly color: string;
}

/**
 * Wall covering for every wall face seen from the floor cells of a rectangle (inclusive cell
 * bounds). Variants alternate from one cell to the next so long walls do not look repetitive.
 */
export interface WallSkin {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
  readonly sources: readonly string[];
}

export interface DecalRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly color: string;
}

export interface DecalRow {
  /** Distance of the floor seen on this screen row (for fog). */
  readonly distance: number;
  readonly rects: readonly DecalRect[];
}

/** Decals farther than this are smaller than a pixel: skipped. */
export const DECAL_MAX_DISTANCE = 14;

/** Interval of t in [0, 1] where p + t * d stays inside [lo, hi], or null. */
function clipAxis(p: number, d: number, lo: number, hi: number, t0: number, t1: number) {
  if (Math.abs(d) < 1e-12) return p >= lo && p <= hi ? [t0, t1] : null;
  const a = (lo - p) / d;
  const b = (hi - p) / d;
  const from = Math.max(t0, Math.min(a, b));
  const to = Math.min(t1, Math.max(a, b));
  return from < to ? [from, to] : null;
}

/**
 * Floor decals seen on each screen row below the horizon. A row looks at a straight floor
 * segment, so each decal is one clipped interval per row (no per-pixel floor casting).
 */
export function floorDecalRows(
  view: View,
  width: number,
  height: number,
  fov: number,
  decals: readonly FloorDecal[],
): DecalRow[] {
  if (decals.length === 0) return [];
  const half = height / 2;
  const plane = Math.tan(fov / 2);
  const dirX = Math.cos(view.angle);
  const dirY = Math.sin(view.angle);
  const rows: DecalRow[] = [];
  for (let y = Math.floor(half) + 1; y < height; y++) {
    const distance = half / (y + 0.5 - half);
    if (distance > DECAL_MAX_DISTANCE) continue;
    const leftX = view.x + distance * (dirX + dirY * plane);
    const leftY = view.y + distance * (dirY - dirX * plane);
    const spanX = -2 * distance * dirY * plane;
    const spanY = 2 * distance * dirX * plane;
    const minX = Math.min(leftX, leftX + spanX);
    const maxX = Math.max(leftX, leftX + spanX);
    const minY = Math.min(leftY, leftY + spanY);
    const maxY = Math.max(leftY, leftY + spanY);
    const rects: DecalRect[] = [];
    for (const decal of decals) {
      if (decal.x1 < minX || decal.x0 > maxX || decal.y1 < minY || decal.y0 > maxY) continue;
      const alongX = clipAxis(leftX, spanX, decal.x0, decal.x1, 0, 1);
      if (!alongX) continue;
      const along = clipAxis(leftY, spanY, decal.y0, decal.y1, alongX[0] ?? 0, alongX[1] ?? 1);
      if (!along) continue;
      const left = Math.floor((along[0] ?? 0) * width);
      const right = Math.ceil((along[1] ?? 1) * width);
      rects.push({ x: left, y, width: Math.max(1, right - left), color: decal.color });
    }
    if (rects.length) rows.push({ distance, rects });
  }
  return rows;
}

/** Floor cell in front of the wall face that a ray hit (the one the viewer stands on the side of). */
export function faceCell(hit: RayHit, view: View): { x: number; y: number } {
  if (hit.side === 0) return { x: hit.cellX + (view.x < hit.cellX ? -1 : 1), y: hit.cellY };
  return { x: hit.cellX, y: hit.cellY + (view.y < hit.cellY ? -1 : 1) };
}

/**
 * Horizontal texture coordinate of a hit, so that every face reads left to right as seen by the
 * viewer. Raw `wallX` runs along the world axis: it is mirrored on faces seen from the east
 * (looking west) or from the north (looking south).
 */
export function textureU(hit: RayHit, view?: View): number {
  if (!view) return hit.wallX;
  const mirrored = hit.side === 0 ? view.x > hit.cellX : view.y < hit.cellY;
  return mirrored ? 1 - hit.wallX : hit.wallX;
}

/** Texture covering the wall face seen from floor cell (x, y): first matching skin wins. */
export function wallSkinAt(skins: readonly WallSkin[], x: number, y: number): string | undefined {
  const skin = skins.find((s) => x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1);
  if (!skin || skin.sources.length === 0) return undefined;
  return skin.sources[Math.abs(x + y) % skin.sources.length];
}

/** Every texture used by the skins (to preload them with their mipmaps). */
export function skinSources(skins: readonly WallSkin[]): string[] {
  return [...new Set(skins.flatMap((skin) => skin.sources))];
}

/** Rectangle of cells (inclusive bounds) with a color: fog tint or mini-map region. */
export interface ColoredArea {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
  readonly color: string;
}

/** Color of the first area containing the position, or the fallback. */
export function areaColorAt(
  areas: readonly ColoredArea[],
  x: number,
  y: number,
  fallback: string,
): string {
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  return areas.find((a) => cx >= a.x0 && cx <= a.x1 && cy >= a.y0 && cy <= a.y1)?.color ?? fallback;
}
