import type { FloorDecal } from '../engine/decor.ts';
import type { Zone } from '../game/types.ts';

/** Floor rectangle in world units (a room's cells x0..x1 cover x0 to x1 + 1). */
export interface Area {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

export function rect(x0: number, y0: number, x1: number, y1: number, color: string): FloorDecal {
  return { x0, y0, x1, y1, color };
}

export function inset({ x0, y0, x1, y1 }: Area, margin: number): Area {
  return { x0: x0 + margin, y0: y0 + margin, x1: x1 - margin, y1: y1 - margin };
}

/** Rug: a border color with the fill laid inside it. */
export function rug(area: Area, border: string, fill: string, edge = 0.08): FloorDecal[] {
  const inner = inset(area, edge);
  return [
    rect(area.x0, area.y0, area.x1, area.y1, border),
    rect(inner.x0, inner.y0, inner.x1, inner.y1, fill),
  ];
}

/** Height of the slices approximating a disc: smooth edges up close. */
const DISC_STEP = 0.05;

/** Disc approximated by horizontal slices (decals are axis-aligned rectangles). */
export function disc(cx: number, cy: number, radius: number, color: string) {
  const slices = Math.max(4, Math.ceil((2 * radius) / DISC_STEP));
  const decals: FloorDecal[] = [];
  const step = (2 * radius) / slices;
  for (let i = 0; i < slices; i++) {
    const mid = -radius + (i + 0.5) * step;
    const half = Math.sqrt(radius * radius - mid * mid);
    decals.push(
      rect(cx - half, cy - radius + i * step, cx + half, cy - radius + (i + 1) * step, color),
    );
  }
  return decals;
}

export function roomArea(zone: Zone): Area {
  return { x0: zone.x0, y0: zone.y0, x1: zone.x1 + 1, y1: zone.y1 + 1 };
}

/** Gallery doors are two cells wide, starting two cells into the room. */
export const DOOR_OFFSET = 2;

/** First cell of a gallery's door (north galleries open south, south galleries open north). */
export function doorOf(zone: Zone, north: boolean): { x: number; y: number } {
  return { x: zone.x0 + DOOR_OFFSET, y: north ? zone.y1 + 1 : zone.y0 - 1 };
}
