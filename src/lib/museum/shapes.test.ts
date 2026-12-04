import { describe, expect, it } from 'vitest';
import { disc, doorOf, inset, roomArea, rug } from './shapes.ts';

describe('formes au sol', () => {
  it('pose la bordure puis le fond d’un tapis', () => {
    const [border, fill] = rug({ x0: 0, y0: 0, x1: 2, y1: 1 }, '#111111', '#222222', 0.1);
    expect(border).toEqual({ x0: 0, y0: 0, x1: 2, y1: 1, color: '#111111' });
    expect(fill).toEqual({ x0: 0.1, y0: 0.1, x1: 1.9, y1: 0.9, color: '#222222' });
  });

  it('approche un disque par des tranches qui restent dans le cercle', () => {
    const slices = disc(5, 5, 1, '#ffffff');
    expect(slices.length).toBeGreaterThanOrEqual(20);
    expect(disc(0, 0, 0.05, '#ffffff')).toHaveLength(4);
    for (const { x0, x1, y0, y1 } of slices) {
      expect(y0).toBeGreaterThanOrEqual(4 - 1e-9);
      expect(y1).toBeLessThanOrEqual(6 + 1e-9);
      expect(x1 - x0).toBeLessThanOrEqual(2);
    }
  });
});

describe('géométrie des salles', () => {
  const zone = { id: 'cosmos', name: 'Cosmos', x0: 2, y0: 11, x1: 6, y1: 14 };

  it('couvre les cases d’une salle et la réduit d’une marge', () => {
    expect(roomArea(zone)).toEqual({ x0: 2, y0: 11, x1: 7, y1: 15 });
    expect(inset(roomArea(zone), 0.5)).toEqual({ x0: 2.5, y0: 11.5, x1: 6.5, y1: 14.5 });
  });

  it('place la porte côté couloir', () => {
    expect(doorOf(zone, true)).toEqual({ x: 4, y: 15 });
    expect(doorOf({ ...zone, y0: 19, y1: 23 }, false)).toEqual({ x: 4, y: 18 });
  });
});
