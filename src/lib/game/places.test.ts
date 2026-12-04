import { describe, expect, it } from 'vitest';
import { kioskTarget, sceneObjects, zoneAt } from './places.ts';
import type { LevelDef } from './types.ts';

const BARE: LevelDef = {
  id: 'test',
  name: 'test',
  timeLimitMs: Number.POSITIVE_INFINITY,
  rows: ['#####', '#P.1#', '#####'],
  doors: {},
  sequences: [],
};

const LEVEL: LevelDef = {
  ...BARE,
  kiosks: { '1': 'casino' },
  zones: [{ id: 'bar', name: 'Le bar', x0: 2, y0: 1, x1: 3, y1: 1 }],
};

describe('zoneAt', () => {
  it('trouve la zone qui contient une position', () => {
    expect(zoneAt(LEVEL, 2.7, 1.2)?.id).toBe('bar');
    expect(zoneAt(LEVEL, 1.5, 1.5)).toBeNull();
    expect(zoneAt(BARE, 2.5, 1.5)).toBeNull();
  });
});

describe('kioskTarget', () => {
  it('indique ce qu’ouvre une borne', () => {
    expect(kioskTarget(LEVEL, { kind: 'kiosk', kioskId: '1' })).toBe('casino');
    expect(kioskTarget(LEVEL, { kind: 'kiosk', kioskId: '2' })).toBeNull();
    expect(kioskTarget(LEVEL, { kind: 'kiosk' })).toBeNull();
    expect(kioskTarget(LEVEL, { kind: 'wall' })).toBeNull();
    expect(kioskTarget(BARE, { kind: 'kiosk', kioskId: '1' })).toBeNull();
  });
});

describe('sceneObjects', () => {
  it('ajoute les objets décoratifs après les objets à examiner, une seule fois', () => {
    const work = { x: 2.5, y: 1.5, src: 'work.svg', height: 1, action: { label: 'A', path: '/a' } };
    const plant = { x: 3.5, y: 1.5, src: 'plant.svg', height: 0.5, radius: 0.2 };
    const level: LevelDef = { ...BARE, objects: [work], decor: { props: [plant] } };
    expect(sceneObjects(level)).toEqual([work, plant]);
    expect(sceneObjects(level)).toBe(sceneObjects(level));
    expect(sceneObjects(BARE)).toEqual([]);
  });
});
