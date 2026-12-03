import { getCell, isSolid, type Cell, type GridMap, type Point } from './map.ts';

export interface RayHit {
  /** Euclidean distance along the ray. */
  readonly distance: number;
  readonly cellX: number;
  readonly cellY: number;
  /** 0: vertical face (x), 1: horizontal face (y). Used for shading. */
  readonly side: 0 | 1;
  readonly cell: Cell;
  /** Hit position on the wall, between 0 and 1 (for textures). */
  readonly wallX: number;
}

export interface ColumnHit {
  readonly hit: RayHit | null;
  /** Corrected distance (prevents the fish-eye effect). */
  readonly perpDistance: number;
}

export interface View extends Point {
  readonly angle: number;
}

/** Casts a ray through the grid using the DDA algorithm. */
export function castRay(
  map: GridMap,
  origin: Point,
  angle: number,
  maxDistance = 32,
): RayHit | null {
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  let mapX = Math.floor(origin.x);
  let mapY = Math.floor(origin.y);
  const deltaX = dirX === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / dirX);
  const deltaY = dirY === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / dirY);
  const stepX = dirX < 0 ? -1 : 1;
  const stepY = dirY < 0 ? -1 : 1;
  let sideDistX = dirX < 0 ? (origin.x - mapX) * deltaX : (mapX + 1 - origin.x) * deltaX;
  let sideDistY = dirY < 0 ? (origin.y - mapY) * deltaY : (mapY + 1 - origin.y) * deltaY;

  for (;;) {
    let distance: number;
    let side: 0 | 1;
    if (sideDistX < sideDistY) {
      distance = sideDistX;
      sideDistX += deltaX;
      mapX += stepX;
      side = 0;
    } else {
      distance = sideDistY;
      sideDistY += deltaY;
      mapY += stepY;
      side = 1;
    }
    if (distance > maxDistance) return null;
    const cell = getCell(map, mapX, mapY);
    if (isSolid(cell)) {
      const raw = side === 0 ? origin.y + distance * dirY : origin.x + distance * dirX;
      return { distance, cellX: mapX, cellY: mapY, side, cell, wallX: raw - Math.floor(raw) };
    }
  }
}

/** One ray per screen column, spread across the field of view. */
export function castColumns(map: GridMap, view: View, fov: number, columns: number): ColumnHit[] {
  const plane = Math.tan(fov / 2);
  const result: ColumnHit[] = [];
  for (let i = 0; i < columns; i++) {
    const screenX = columns === 1 ? 0 : (2 * i) / (columns - 1) - 1;
    const offset = Math.atan(screenX * plane);
    const hit = castRay(map, view, view.angle + offset);
    const perpDistance = hit ? hit.distance * Math.cos(offset) : Number.POSITIVE_INFINITY;
    result.push({ hit, perpDistance });
  }
  return result;
}

/** Solid cell right in front of the view, within `reach` (to open a door or shoot). */
export function facingCell(map: GridMap, view: View, reach: number): RayHit | null {
  return castRay(map, view, view.angle, reach);
}
