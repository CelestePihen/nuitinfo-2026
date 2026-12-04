import { describe, expect, it } from 'vitest';
import { normalizeAngle, stepCamera } from './camera.ts';
import { parseLevel } from './map.ts';

const { map } = parseLevel(['#####', '#P..#', '#...#', '#####']);
const still = { forward: 0, strafe: 0, turn: 0 };

describe('normalizeAngle', () => {
  it('ramène l’angle dans [0, 2π[', () => {
    expect(normalizeAngle(-Math.PI / 2)).toBeCloseTo((3 * Math.PI) / 2);
    expect(normalizeAngle(5 * Math.PI)).toBeCloseTo(Math.PI);
  });
});

describe('stepCamera', () => {
  const start = { x: 1.5, y: 1.5, angle: 0 };

  it('avance dans la direction regardée', () => {
    const next = stepCamera(map, start, { ...still, forward: 1 }, 0.1);
    expect(next.x).toBeCloseTo(1.8);
    expect(next.y).toBeCloseTo(1.5);
  });

  it('se décale latéralement et tourne', () => {
    const strafed = stepCamera(map, start, { ...still, strafe: 1 }, 0.1);
    expect(strafed.y).toBeCloseTo(1.8);
    const turned = stepCamera(map, start, { ...still, turn: 1 }, 0.5);
    expect(turned.angle).toBeCloseTo(1.3);
  });

  it('bloque contre les murs', () => {
    const next = stepCamera(map, start, { ...still, forward: -1 }, 1);
    expect(next.x).toBe(1.5);
  });

  it('borne les intentions à [-1, 1]', () => {
    const next = stepCamera(map, start, { ...still, forward: 10 }, 0.1);
    expect(next.x).toBeCloseTo(1.8);
  });
});

it('bloque la traversée du socle tout en laissant contourner l’objet', () => {
  const { map: gallery, start } = parseLevel(['#####', '#...#', '#P..#', '#...#', '#####']);
  const camera = { ...start, angle: 0 };
  const nav = { forward: 1, strafe: 0, turn: 0 };
  const obstacles = [
    { x: 2.5, y: 2.5, radius: 0.34 },
    { x: 2.5, y: 1.5 },
  ];
  expect(stepCamera(gallery, camera, nav, 0.2, undefined, obstacles).x).toBe(1.5);
  expect(stepCamera(gallery, { ...camera, y: 1.5 }, nav, 0.2, undefined, obstacles).x).toBeCloseTo(
    2.1,
  );
});
