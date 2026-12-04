import type { GridMap, Point } from './map.ts';
import { castRay, type ColumnHit, type View } from './raycaster.ts';

export interface Billboard extends Point {
  readonly src: string;
  readonly height: number;
  readonly radius?: number;
  readonly action?:
    | { readonly label: string; readonly path: string }
    | { readonly label: string; readonly destination: View };
}

export interface ImageContext {
  drawImage(
    image: CanvasImageSource,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;
}

export type SceneImages = ReadonlyMap<string, readonly HTMLCanvasElement[]>;

const INSPECT_REACH = 1.65;
const INSPECT_ANGLE = Math.PI / 10;
const NEAR_PLANE = 0.1;

/** Rasterize the local artwork once. Smaller wall tiles filter detail at a distance. */
export function loadSceneImages(
  sources: readonly string[],
  wallSources: readonly string[] = [],
): SceneImages {
  const images = new Map<string, HTMLCanvasElement[]>();
  for (const src of new Set([...sources, ...wallSources])) {
    const image = new Image();
    image.addEventListener(
      'load',
      () => {
        let source: HTMLImageElement | HTMLCanvasElement = image;
        let width = image.naturalWidth;
        let height = image.naturalHeight;
        const levels: HTMLCanvasElement[] = [];
        while (width >= 1 && height >= 1) {
          const tile = document.createElement('canvas');
          tile.width = width;
          tile.height = height;
          const ctx = tile.getContext('2d');
          if (!ctx) break;
          ctx.drawImage(source, 0, 0, width, height);
          levels.push(tile);
          if (!wallSources.includes(src)) break;
          source = tile;
          width = Math.floor(width / 2);
          height = Math.floor(height / 2);
        }
        if (levels.length) images.set(src, levels);
      },
      { once: true },
    );
    image.src = src;
  }
  return images;
}

export function inspectableBillboard(
  map: GridMap,
  view: View,
  objects: readonly Billboard[],
): Billboard['action'] {
  let nearest: Billboard['action'];
  let reach = INSPECT_REACH;
  const dirX = Math.cos(view.angle);
  const dirY = Math.sin(view.angle);
  for (const { x, y, action } of objects) {
    if (!action) continue;
    const dx = x - view.x;
    const dy = y - view.y;
    const distance = Math.hypot(dx, dy);
    if (distance > reach || dx * dirX + dy * dirY < distance * Math.cos(INSPECT_ANGLE)) {
      continue;
    }
    if (castRay(map, view, Math.atan2(dy, dx), distance)) continue;
    nearest = action;
    reach = distance;
  }
  return nearest;
}

interface Projection {
  readonly image: HTMLCanvasElement;
  readonly depth: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

function projectBillboards(
  objects: readonly Billboard[],
  images: SceneImages,
  view: View,
  width: number,
  height: number,
  fov: number,
): Projection[] {
  const dirX = Math.cos(view.angle);
  const dirY = Math.sin(view.angle);
  const focalX = width / (2 * Math.tan(fov / 2));
  return objects
    .flatMap((object) => {
      const image = images.get(object.src)?.[0];
      if (!image) return [];
      const dx = object.x - view.x;
      const dy = object.y - view.y;
      const depth = dx * dirX + dy * dirY;
      if (depth <= NEAR_PLANE) return [];
      const scale = height / depth;
      const spriteHeight = scale * object.height;
      const spriteWidth = spriteHeight * (image.width / image.height);
      const center = width / 2 + ((dy * dirX - dx * dirY) * focalX) / depth;
      return [
        {
          image,
          depth,
          x: center - spriteWidth / 2,
          y: (height + scale) / 2 - spriteHeight,
          width: spriteWidth,
          height: spriteHeight,
        },
      ];
    })
    .toSorted((a, b) => b.depth - a.depth);
}

/** Draw visible strips of each camera-facing sprite, from farthest to nearest. */
export function drawBillboards(
  ctx: ImageContext,
  width: number,
  height: number,
  columns: readonly ColumnHit[],
  view: View,
  fov: number,
  objects: readonly Billboard[],
  images: SceneImages,
): void {
  if (!columns.length) return;
  const columnWidth = width / columns.length;
  for (const sprite of projectBillboards(objects, images, view, width, height, fov)) {
    const start = Math.max(0, Math.floor(sprite.x / columnWidth));
    const end = Math.min(columns.length, Math.ceil((sprite.x + sprite.width) / columnWidth));
    let visibleFrom = -1;
    for (let column = start; column <= end; column++) {
      const wallDepth = columns[column]?.perpDistance ?? Infinity;
      if (column < end && sprite.depth < wallDepth) {
        if (visibleFrom < 0) visibleFrom = column;
      } else if (visibleFrom >= 0) {
        const left = Math.max(sprite.x, Math.floor(visibleFrom * columnWidth));
        const right = Math.min(sprite.x + sprite.width, Math.floor(column * columnWidth));
        const scale = sprite.image.width / sprite.width;
        if (right <= left) {
          visibleFrom = -1;
          continue;
        }
        ctx.drawImage(
          sprite.image,
          (left - sprite.x) * scale,
          0,
          (right - left) * scale,
          sprite.image.height,
          left,
          sprite.y,
          right - left,
          sprite.height,
        );
        visibleFrom = -1;
      }
    }
  }
}
