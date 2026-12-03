import type { CellKind } from './map.ts';
import type { ColumnHit } from './raycaster.ts';

/** Subset of CanvasRenderingContext2D in use: makes testing possible without a real canvas. */
export interface Ctx2D {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, width: number, height: number): void;
}

export type Palette = Record<CellKind | 'ceiling' | 'floor', string>;

export const DEFAULT_PALETTE: Palette = {
  ceiling: '#1b1440',
  floor: '#2b2b33',
  empty: '#000000',
  wall: '#6c7bd9',
  breakable: '#c98a3c',
  door: '#38c6a5',
  exit: '#f2d14c',
};

const toHex = (n: number) => n.toString(16).padStart(2, '0');

/** Darkens a #rrggbb color by a factor between 0 (black) and 1 (unchanged). */
export function shade(hex: string, factor: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) return hex;
  const value = Number.parseInt(match[1], 16);
  const f = Math.max(0, Math.min(1, factor));
  const channel = (shift: number) => Math.round(((value >> shift) & 0xff) * f);
  return `#${toHex(channel(16))}${toHex(channel(8))}${toHex(channel(0))}`;
}

/** Lighting factor: distance fog, darker "y" faces. */
export function lightFactor(distance: number, side: 0 | 1): number {
  const fog = 1 / (1 + distance * distance * 0.04);
  return fog * (side === 1 ? 0.75 : 1);
}

export function renderFrame(
  ctx: Ctx2D,
  width: number,
  height: number,
  columns: readonly ColumnHit[],
  palette: Palette = DEFAULT_PALETTE,
): void {
  const half = height / 2;
  ctx.fillStyle = palette.ceiling;
  ctx.fillRect(0, 0, width, half);
  ctx.fillStyle = palette.floor;
  ctx.fillRect(0, half, width, half);

  if (columns.length === 0) return;
  const columnWidth = width / columns.length;
  columns.forEach((column, i) => {
    if (!column.hit) return;
    const lineHeight = Math.min(height * 4, height / Math.max(column.perpDistance, 0.0001));
    const top = half - lineHeight / 2;
    ctx.fillStyle = shade(
      palette[column.hit.cell.kind],
      lightFactor(column.perpDistance, column.hit.side),
    );
    ctx.fillRect(Math.floor(i * columnWidth), top, Math.ceil(columnWidth), lineHeight);
  });
}
