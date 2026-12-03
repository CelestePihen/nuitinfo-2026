import { describe, expect, it } from 'vitest';
import { parseLevel } from './map.ts';
import { castColumns } from './raycaster.ts';
import { DEFAULT_PALETTE, lightFactor, renderFrame, shade, type Ctx2D } from './renderer.ts';

function fakeContext() {
  const calls: { fill: string; rect: number[] }[] = [];
  const ctx: Ctx2D = {
    fillStyle: '',
    fillRect(x, y, w, h) {
      calls.push({ fill: String(this.fillStyle), rect: [x, y, w, h] });
    },
  };
  return { ctx, calls };
}

describe('shade', () => {
  it('assombrit une couleur', () => {
    expect(shade('#ff8000', 0.5)).toBe('#804000');
    expect(shade('#ffffff', 2)).toBe('#ffffff');
    expect(shade('rouge', 0.5)).toBe('rouge');
  });
});

describe('lightFactor', () => {
  it('diminue avec la distance et sur les faces y', () => {
    expect(lightFactor(0, 0)).toBe(1);
    expect(lightFactor(5, 0)).toBeLessThan(1);
    expect(lightFactor(0, 1)).toBe(0.75);
  });
});

describe('renderFrame', () => {
  it('dessine plafond, sol puis une colonne par impact', () => {
    const { map } = parseLevel(['#####', '#P..#', '#####']);
    const columns = castColumns(map, { x: 1.5, y: 1.5, angle: 0 }, Math.PI / 3, 4);
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 80, 60, columns);
    expect(calls[0]).toEqual({ fill: DEFAULT_PALETTE.ceiling, rect: [0, 0, 80, 30] });
    expect(calls[1]).toEqual({ fill: DEFAULT_PALETTE.floor, rect: [0, 30, 80, 30] });
    expect(calls).toHaveLength(6);
  });

  it('ignore les colonnes sans impact et les listes vides', () => {
    const { ctx, calls } = fakeContext();
    renderFrame(ctx, 10, 10, [{ hit: null, perpDistance: Infinity }]);
    renderFrame(ctx, 10, 10, []);
    expect(calls).toHaveLength(4);
  });
});
