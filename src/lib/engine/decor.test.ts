import { describe, expect, it } from 'vitest';
import {
  areaColorAt,
  DECAL_MAX_DISTANCE,
  faceCell,
  floorDecalRows,
  skinSources,
  textureU,
  wallSkinAt,
  type WallSkin,
} from './decor.ts';

const FOV = Math.PI / 3;
const view = { x: 0.5, y: 0.5, angle: 0 };

describe('floorDecalRows', () => {
  it('ne calcule rien sans décor au sol', () => {
    expect(floorDecalRows(view, 100, 60, FOV, [])).toEqual([]);
  });

  it('projette un tapis droit devant, centré et sous l’horizon', () => {
    const rug = { x0: 2, y0: 0, x1: 4, y1: 1, color: '#aa0000' };
    const rows = floorDecalRows(view, 100, 60, FOV, [rug]);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      // The eye stands at x 0.5: the rug spans depths 1.5 to 3.5.
      expect(row.distance).toBeGreaterThanOrEqual(1.5 - 0.1);
      expect(row.distance).toBeLessThanOrEqual(3.5 + 0.1);
      for (const rect of row.rects) {
        expect(rect.y).toBeGreaterThan(30);
        expect(rect.color).toBe('#aa0000');
        // The rug covers y 0..1 and the eye stands at y 0.5: it straddles the screen center.
        expect(rect.x).toBeLessThan(50);
        expect(rect.x + rect.width).toBeGreaterThan(50);
      }
    }
  });

  it('ignore les tapis derrière la caméra ou trop lointains', () => {
    const behind = { x0: -4, y0: 0, x1: -2, y1: 1, color: '#000000' };
    const far = {
      x0: DECAL_MAX_DISTANCE + 2,
      y0: 0,
      x1: DECAL_MAX_DISTANCE + 3,
      y1: 1,
      color: '#000000',
    };
    expect(floorDecalRows(view, 100, 60, FOV, [behind, far])).toEqual([]);
  });

  it('gère une vue alignée sur un axe (segment parallèle à x)', () => {
    const north = { x: 0.5, y: 5.5, angle: -Math.PI / 2 };
    const strip = { x0: 0.4, y0: 0, x1: 0.6, y1: 4, color: '#00ff00' };
    const rows = floorDecalRows(north, 100, 60, FOV, [strip]);
    expect(rows.length).toBeGreaterThan(0);
    // Narrow strip straight ahead: centered and much narrower than the screen.
    const nearest = rows.at(-1)?.rects[0];
    expect(nearest?.width).toBeLessThan(100);
  });
});

describe('faceCell', () => {
  const hit = { distance: 1, cellX: 3, cellY: 2, wallX: 0.5, cell: { kind: 'wall' } } as const;

  it('donne la case libre devant une face verticale', () => {
    expect(faceCell({ ...hit, side: 0 }, { x: 1.5, y: 2.5, angle: 0 })).toEqual({ x: 2, y: 2 });
    expect(faceCell({ ...hit, side: 0 }, { x: 5.5, y: 2.5, angle: 0 })).toEqual({ x: 4, y: 2 });
  });

  it('donne la case libre devant une face horizontale', () => {
    expect(faceCell({ ...hit, side: 1 }, { x: 3.5, y: 0.5, angle: 0 })).toEqual({ x: 3, y: 1 });
    expect(faceCell({ ...hit, side: 1 }, { x: 3.5, y: 4.5, angle: 0 })).toEqual({ x: 3, y: 3 });
  });
});

describe('revêtements muraux', () => {
  const skins: WallSkin[] = [
    { x0: 0, y0: 0, x1: 2, y1: 2, sources: ['a.svg', 'b.svg'] },
    { x0: 0, y0: 0, x1: 9, y1: 9, sources: ['c.svg'] },
    { x0: 20, y0: 20, x1: 21, y1: 21, sources: [] },
  ];

  it('prend le premier revêtement qui contient la case et alterne les variantes', () => {
    expect(wallSkinAt(skins, 0, 0)).toBe('a.svg');
    expect(wallSkinAt(skins, 1, 0)).toBe('b.svg');
    expect(wallSkinAt(skins, 5, 5)).toBe('c.svg');
  });

  it('ne renvoie rien hors des revêtements ou sans texture', () => {
    expect(wallSkinAt(skins, 15, 15)).toBeUndefined();
    expect(wallSkinAt(skins, 20, 20)).toBeUndefined();
  });

  it('liste chaque texture une seule fois', () => {
    expect(skinSources([...skins, skins[0] as WallSkin])).toEqual(['a.svg', 'b.svg', 'c.svg']);
  });
});

describe('areaColorAt', () => {
  it('prend la première zone qui contient la case, sinon la couleur par défaut', () => {
    const areas = [
      { x0: 0, y0: 0, x1: 1, y1: 1, color: '#111111' },
      { x0: 0, y0: 0, x1: 9, y1: 9, color: '#222222' },
    ];
    expect(areaColorAt(areas, 1.9, 0.2, '#000000')).toBe('#111111');
    expect(areaColorAt(areas, 5, 5, '#000000')).toBe('#222222');
    expect(areaColorAt(areas, 12, 5, '#000000')).toBe('#000000');
  });
});

describe('textureU', () => {
  const hit = { distance: 1, cellX: 3, cellY: 2, wallX: 0.25, cell: { kind: 'wall' } } as const;

  it('lit chaque face de gauche à droite, quel que soit le côté d’où on la regarde', () => {
    // Looking east (from the west) or north (from the south): the world axis runs left to right.
    expect(textureU({ ...hit, side: 0 }, { x: 1.5, y: 2.5, angle: 0 })).toBe(0.25);
    expect(textureU({ ...hit, side: 1 }, { x: 3.5, y: 4.5, angle: 0 })).toBe(0.25);
    // Looking west or south: mirrored.
    expect(textureU({ ...hit, side: 0 }, { x: 5.5, y: 2.5, angle: 0 })).toBe(0.75);
    expect(textureU({ ...hit, side: 1 }, { x: 3.5, y: 0.5, angle: 0 })).toBe(0.75);
    expect(textureU({ ...hit, side: 0 })).toBe(0.25);
  });
});
