import type { GridMap, Point } from './map.ts';
import { castRay, type ColumnHit, type View } from './raycaster.ts';

export interface Billboard extends Point {
  readonly src: string;
  readonly height: number;
  readonly radius?: number;
  readonly action?:
    | { readonly label: string; readonly path: string }
    | { readonly label: string; readonly destination: View };
  /** Text plaque drawn at load time instead of an image file (first line highlighted). */
  readonly text?: readonly string[];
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

/** Context used to underline the aimed object (subset of CanvasRenderingContext2D). */
export interface HighlightContext extends ImageContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  globalAlpha: number;
  globalCompositeOperation: GlobalCompositeOperation;
  fillRect(x: number, y: number, width: number, height: number): void;
}

/** Plaque: a gold-framed plate on a small stand, text centered on the plate. */
const PLAQUE = { width: 240, height: 150, plate: 96 } as const;
const PLAQUE_FONT = '"VT323", ui-monospace, monospace';

/** Draws a museum label: first line in gold (the year), the others in cream. */
export function drawPlaque(lines: readonly string[]): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas');
  canvas.width = PLAQUE.width;
  canvas.height = PLAQUE.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#0c121d';
  ctx.fillRect(84, PLAQUE.height - 8, 72, 8);
  ctx.fillStyle = '#3a4356';
  ctx.fillRect(112, PLAQUE.plate, 16, PLAQUE.height - PLAQUE.plate - 8);
  ctx.fillStyle = '#d9a520';
  ctx.fillRect(0, 0, PLAQUE.width, PLAQUE.plate);
  ctx.fillStyle = '#151923';
  ctx.fillRect(5, 5, PLAQUE.width - 10, PLAQUE.plate - 10);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  let y = 10;
  lines.forEach((line, index) => {
    const size = index === 0 ? 30 : 24;
    ctx.font = `${size}px ${PLAQUE_FONT}`;
    ctx.fillStyle = index === 0 ? '#ffd166' : '#fff8e6';
    ctx.fillText(line, PLAQUE.width / 2, y, PLAQUE.width - 20);
    y += size;
  });
  return canvas;
}

const INSPECT_REACH = 1.65;
const INSPECT_ANGLE = Math.PI / 10;
const NEAR_PLANE = 0.1;

/**
 * Texture made of a base image with a line of text painted in a box (e.g. a door and its year).
 * `box` is [x, y, width, height] as fractions of the base image.
 */
export interface LabelledTexture {
  readonly key: string;
  readonly base: string;
  readonly text: string;
  readonly box: readonly [number, number, number, number];
}

/** Runs once the page fonts are loaded, so text is not drawn with the fallback font. */
function whenFontsReady(callback: () => void) {
  void (document.fonts?.ready.then(callback) ?? callback());
}

/** Copies an image into canvases: one level, or halved levels down to 1 px (mipmaps). */
function rasterize(
  source: CanvasImageSource,
  fullWidth: number,
  fullHeight: number,
  mipmaps: boolean,
): HTMLCanvasElement[] {
  const levels: HTMLCanvasElement[] = [];
  let from = source;
  let width = fullWidth;
  let height = fullHeight;
  while (width >= 1 && height >= 1) {
    const tile = document.createElement('canvas');
    tile.width = width;
    tile.height = height;
    const ctx = tile.getContext('2d');
    if (!ctx) break;
    ctx.drawImage(from, 0, 0, width, height);
    levels.push(tile);
    if (!mipmaps) break;
    from = tile;
    width = Math.floor(width / 2);
    height = Math.floor(height / 2);
  }
  return levels;
}

/** Paints the label text, gold and centered, over a copy of its base image. */
export function drawLabelled(
  image: HTMLImageElement,
  { text, box: [x, y, w, h] }: LabelledTexture,
): HTMLCanvasElement | null {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, width, height);
  ctx.font = `${Math.round(h * height * 0.95)}px ${PLAQUE_FONT}`;
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, (x + w / 2) * width, (y + h / 2) * height, w * width * 0.92);
  return canvas;
}

/** Rasterize the local artwork once. Smaller wall tiles filter detail at a distance. */
export function loadSceneImages(
  sources: readonly string[],
  wallSources: readonly string[] = [],
  plaques: readonly Billboard[] = [],
  labels: readonly LabelledTexture[] = [],
): SceneImages {
  const images = new Map<string, HTMLCanvasElement[]>();
  if (plaques.length) {
    whenFontsReady(() => {
      for (const { src, text } of plaques) {
        const plaque = text ? drawPlaque(text) : null;
        if (plaque) images.set(src, [plaque]);
      }
    });
  }
  const textured = new Set([...wallSources, ...labels.map(({ base }) => base)]);
  for (const src of new Set([...sources, ...textured])) {
    const image = new Image();
    image.addEventListener(
      'load',
      () => {
        const { naturalWidth: width, naturalHeight: height } = image;
        const levels = rasterize(image, width, height, textured.has(src));
        if (levels.length) images.set(src, levels);
        const own = labels.filter(({ base }) => base === src);
        if (!own.length) return;
        whenFontsReady(() => {
          for (const label of own) {
            const canvas = drawLabelled(image, label);
            if (canvas) images.set(label.key, rasterize(canvas, width, height, true));
          }
        });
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
  readonly object: Billboard;
  readonly image: HTMLCanvasElement;
  readonly depth: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Screen {
  readonly view: View;
  readonly width: number;
  readonly height: number;
  readonly fov: number;
}

function project(object: Billboard, images: SceneImages, screen: Screen): Projection | null {
  const { view, width, height, fov } = screen;
  const image = images.get(object.src)?.[0];
  if (!image) return null;
  const dirX = Math.cos(view.angle);
  const dirY = Math.sin(view.angle);
  const focalX = width / (2 * Math.tan(fov / 2));
  const dx = object.x - view.x;
  const dy = object.y - view.y;
  const depth = dx * dirX + dy * dirY;
  if (depth <= NEAR_PLANE) return null;
  const scale = height / depth;
  const spriteHeight = scale * object.height;
  const spriteWidth = spriteHeight * (image.width / image.height);
  const center = width / 2 + ((dy * dirX - dx * dirY) * focalX) / depth;
  return {
    object,
    image,
    depth,
    x: center - spriteWidth / 2,
    y: (height + scale) / 2 - spriteHeight,
    width: spriteWidth,
    height: spriteHeight,
  };
}

/** Draws the parts of a sprite that stand in front of the walls. */
function drawVisibleStrips(
  ctx: ImageContext,
  sprite: Projection,
  columns: readonly ColumnHit[],
  columnWidth: number,
) {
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
      visibleFrom = -1;
      if (right <= left) continue;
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
    }
  }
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
  const screen = { view, width, height, fov };
  const sprites = objects
    .flatMap((object) => project(object, images, screen) ?? [])
    .toSorted((a, b) => b.depth - a.depth);
  for (const sprite of sprites) drawVisibleStrips(ctx, sprite, columns, columnWidth);
}

/** Brightens the aimed object and frames it with four corner brackets. */
export function drawHighlight(
  ctx: HighlightContext,
  screen: Screen,
  columns: readonly ColumnHit[],
  target: Billboard,
  images: SceneImages,
  color: string,
): void {
  const sprite = columns.length ? project(target, images, screen) : null;
  if (!sprite) return;
  const { globalAlpha, globalCompositeOperation } = ctx;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.28;
  drawVisibleStrips(ctx, sprite, columns, screen.width / columns.length);
  ctx.globalCompositeOperation = globalCompositeOperation;
  ctx.globalAlpha = globalAlpha;
  const pad = Math.max(2, sprite.height * 0.04);
  const arm = Math.max(4, Math.min(sprite.width, sprite.height) * 0.2);
  const thick = Math.max(1, Math.round(sprite.height * 0.02));
  const left = sprite.x - pad;
  const right = sprite.x + sprite.width + pad;
  const top = sprite.y - pad;
  const bottom = sprite.y + sprite.height + pad;
  ctx.fillStyle = color;
  for (const [x, dx] of [
    [left, 1],
    [right, -1],
  ] as const) {
    for (const [y, dy] of [
      [top, 1],
      [bottom, -1],
    ] as const) {
      ctx.fillRect(dx > 0 ? x : x - arm, dy > 0 ? y : y - thick, arm, thick);
      ctx.fillRect(dx > 0 ? x : x - thick, dy > 0 ? y : y - arm, thick, arm);
    }
  }
}
