import { describe, expect, it } from 'vitest';
import { parseLevel } from './map.ts';
import { castColumns, castRay, facingCell } from './raycaster.ts';

const { map } = parseLevel(['#######', '#P....#', '#.....#', '#######']);

describe('castRay', () => {
  it('touche le mur de droite', () => {
    const hit = castRay(map, { x: 1.5, y: 1.5 }, 0);
    expect(hit?.cellX).toBe(6);
    expect(hit?.distance).toBeCloseTo(4.5);
    expect(hit?.side).toBe(0);
    expect(hit?.wallX).toBeCloseTo(0.5);
  });

  it('touche le mur du haut (face horizontale)', () => {
    const hit = castRay(map, { x: 2.5, y: 1.5 }, -Math.PI / 2);
    expect(hit?.cellY).toBe(0);
    expect(hit?.side).toBe(1);
    expect(hit?.distance).toBeCloseTo(0.5);
  });

  it('touche le mur de gauche et du bas', () => {
    expect(castRay(map, { x: 3.5, y: 1.5 }, Math.PI)?.cellX).toBe(0);
    expect(castRay(map, { x: 3.5, y: 1.5 }, Math.PI / 2)?.cellY).toBe(3);
  });

  it('renvoie null au-delà de la portée', () => {
    expect(castRay(map, { x: 1.5, y: 1.5 }, 0, 2)).toBeNull();
  });
});

describe('castColumns', () => {
  it('lance un rayon par colonne avec correction fish-eye', () => {
    const columns = castColumns(map, { x: 1.5, y: 1.5, angle: 0 }, Math.PI / 3, 5);
    expect(columns).toHaveLength(5);
    expect(columns[2]?.perpDistance).toBeCloseTo(4.5);
  });

  it('gère une seule colonne', () => {
    expect(castColumns(map, { x: 1.5, y: 1.5, angle: 0 }, 1, 1)[0]?.hit?.cellX).toBe(6);
  });

  it('considère le bord de carte comme un mur', () => {
    const open = parseLevel(['P']).map;
    expect(castColumns(open, { x: 0.5, y: 0.5, angle: 0 }, 1, 1)[0]?.hit?.cell.kind).toBe('wall');
  });
});

describe('facingCell', () => {
  it('ne voit que les murs à portée', () => {
    expect(facingCell(map, { x: 4.5, y: 1.5, angle: 0 }, 2)?.cellX).toBe(6);
    expect(facingCell(map, { x: 1.5, y: 1.5, angle: 0 }, 2)).toBeNull();
  });
});
