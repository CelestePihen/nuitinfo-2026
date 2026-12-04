import { describe, expect, it } from 'vitest';
import { cameraCss, frameCamera, pitchInsets } from './camera.ts';

const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

describe('caméra du pitch', () => {
  it('cadre une case au centre de l’écran, au plus grand possible', () => {
    const camera = frameCamera(
      { x: 100, y: 50, width: 400, height: 200 },
      { width: 800, height: 800 },
      NO_INSETS,
    );
    expect(camera.scale).toBe(2);
    // The centre of the panel (300, 150) lands on the centre of the screen (400, 400).
    expect(camera.x + 300 * camera.scale).toBe(400);
    expect(camera.y + 150 * camera.scale).toBe(400);
  });

  it('laisse la place aux sous-titres et aux commandes', () => {
    const insets = { top: 100, right: 0, bottom: 300, left: 0 };
    const camera = frameCamera(
      { x: 0, y: 0, width: 100, height: 100 },
      { width: 1000, height: 600 },
      insets,
    );
    expect(camera.scale).toBe(2);
    // Centred in the free band (100 to 400), not in the whole screen.
    expect(camera.y + 50 * camera.scale).toBe(200);
  });

  it('ne s’effondre pas sur un écran nul ou une case vide', () => {
    const camera = frameCamera(
      { x: 0, y: 0, width: 0, height: 0 },
      { width: 0, height: 0 },
      NO_INSETS,
    );
    expect(camera.scale).toBeGreaterThan(0);
    expect(Number.isFinite(camera.x)).toBe(true);
  });

  it('réserve plus de place en bas qu’en haut, même sur petit écran', () => {
    const phone = pitchInsets({ width: 400, height: 800 });
    expect(phone.bottom).toBeGreaterThan(phone.top);
    expect(phone.left).toBe(12);
    const desktop = pitchInsets({ width: 2000, height: 1000 });
    expect(desktop).toEqual({ top: 40, right: 60, bottom: 220, left: 60 });
  });

  it('écrit la transformation CSS', () => {
    expect(cameraCss({ x: 12.345, y: -3, scale: 1.5 })).toBe(
      'translate(12.3px, -3.0px) scale(1.5000)',
    );
  });
});
