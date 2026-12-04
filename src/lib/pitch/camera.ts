/** Comic camera: frames a rectangle of the pages inside the screen, around the captions. */
import type { PitchRect } from './pitch.ts';

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

/** CSS transform of the page strip: translate(x, y) then scale, origin at the top left. */
export interface CameraTransform {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

const MIN_SCALE = 0.01;

/** Room kept free around the panel; the captions take the bottom of the screen. */
export function pitchInsets(viewport: Viewport): Insets {
  const side = Math.max(12, viewport.width * 0.03);
  return {
    top: Math.max(12, viewport.height * 0.04),
    right: side,
    bottom: Math.max(110, viewport.height * 0.22),
    left: side,
  };
}

/** Largest scale that fits `target` in the free area, centred in it. */
export function frameCamera(
  target: PitchRect,
  viewport: Viewport,
  insets: Insets,
): CameraTransform {
  const freeWidth = viewport.width - insets.left - insets.right;
  const freeHeight = viewport.height - insets.top - insets.bottom;
  const scale = Math.max(
    MIN_SCALE,
    Math.min(freeWidth / Math.max(1, target.width), freeHeight / Math.max(1, target.height)),
  );
  const centreX = insets.left + freeWidth / 2;
  const centreY = insets.top + freeHeight / 2;
  return {
    x: centreX - (target.x + target.width / 2) * scale,
    y: centreY - (target.y + target.height / 2) * scale,
    scale,
  };
}

export function cameraCss({ x, y, scale }: CameraTransform): string {
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`;
}
