import { describe, expect, it } from 'vitest';
import { getCell, isSolid, parseLevel } from '../engine/map.ts';
import { HALL_LEVEL } from './hall.ts';
import {
  accentColor,
  AUDITORIUM_COLOR,
  CASINO_COLOR,
  cartel,
  cartelLines,
  doorSigns,
  fogs,
  HALL_FLOOR,
  luminance,
  regions,
  spotlights,
  wayfindingLines,
} from './wayfinding.ts';

const { map } = parseLevel(HALL_LEVEL.rows);
const galleries = (HALL_LEVEL.zones ?? []).filter(({ id }) =>
  ['cosmos', 'vivant', 'intelligences', 'planete', 'agora', 'auditorium'].includes(id),
);

describe('couleurs des lieux', () => {
  it('donne la couleur de chaque salle, de l’auditorium et du casino', () => {
    expect(accentColor('cosmos')).toBe('#8fa8ff');
    expect(accentColor('auditorium')).toBe(AUDITORIUM_COLOR);
    expect(accentColor('casino')).toBe(CASINO_COLOR);
    expect(accentColor('inconnu')).toBe('#ffd166');
  });
});

describe('lignes de guidage', () => {
  const lines = wayfindingLines(galleries);

  it('trace une ligne de couleur par galerie, uniquement sur des cases libres', () => {
    expect(new Set(lines.map(({ color }) => color)).size).toBe(6);
    for (const { x0, y0, x1, y1 } of lines) {
      for (const [x, y] of [
        [x0, y0],
        [x1, y1],
      ] as const) {
        expect(isSolid(getCell(map, x, y))).toBe(false);
      }
    }
  });

  it('ne croise jamais deux lignes de couleurs différentes', () => {
    const horizontal = lines.filter(({ x0, x1, y0, y1 }) => x1 - x0 > y1 - y0);
    const vertical = lines.filter(({ x0, x1, y0, y1 }) => x1 - x0 <= y1 - y0);
    for (const h of horizontal) {
      for (const v of vertical) {
        if (h.color === v.color) continue;
        const crosses = v.x0 > h.x0 && v.x1 < h.x1 && h.y0 > v.y0 && h.y1 < v.y1;
        expect(crosses).toBe(false);
      }
    }
  });

  it('ignore une galerie absente', () => {
    expect(wayfindingLines([])).toEqual([]);
  });
});

describe('halos', () => {
  const work = { x: 2, y: 2, src: 'a.svg', height: 1, action: { label: 'A', path: '/a' } };

  it('éclaire le tapis sous un objet à examiner, pas les objets décoratifs', () => {
    const carpet = { x0: 0, y0: 0, x1: 4, y1: 4, color: '#000000' };
    const speck = { x0: 1.9, y0: 1.9, x1: 2.1, y1: 2.1, color: '#ffffff' };
    const pools = spotlights([work, { x: 1, y: 1, src: 'plant.svg', height: 1 }], [carpet, speck]);
    expect(pools.length).toBeGreaterThan(10);
    // Built on the black carpet, not on the white speck: a dark warm tint.
    expect(pools.every(({ color }) => color < '#808080')).toBe(true);
    expect(spotlights([work], [])[0]?.color).not.toBe(HALL_FLOOR);
  });

  it('laisse les sols déjà clairs sans halo', () => {
    const marble = { x0: 0, y0: 0, x1: 4, y1: 4, color: '#e9dfc8' };
    expect(spotlights([work], [marble])).toEqual([]);
    expect(luminance('#ffffff')).toBeCloseTo(1);
    expect(luminance('#000000')).toBe(0);
    expect(luminance('rouge')).toBe(0);
  });
});

describe('enseignes', () => {
  it('pose une enseigne de chaque côté de la porte et le décor de la salle sur l’encadrement', () => {
    const zone = { id: 'cosmos', name: 'Cosmos', x0: 2, y0: 11, x1: 6, y1: 14 };
    const [left, right, jambs] = doorSigns(zone, true, ['salle.svg']);
    expect([left?.x0, left?.y0, right?.x0, right?.y0]).toEqual([3, 16, 6, 16]);
    expect(jambs).toEqual({ x0: 4, y0: 15, x1: 5, y1: 15, sources: ['salle.svg'] });
    const south = doorSigns({ ...zone, y0: 19, y1: 23 }, false, []);
    expect(south[0]?.y0).toBe(17);
  });
});

describe('teintes', () => {
  it('teinte les salles, puis les couloirs, puis le hall', () => {
    const zones = [{ id: 'cosmos', name: 'Cosmos', x0: 2, y0: 11, x1: 6, y1: 14 }];
    const tints = fogs([...zones, { id: 'galerie', name: 'Galerie', x0: 0, y0: 0, x1: 1, y1: 1 }]);
    expect(tints).toHaveLength(3);
    expect(regions(zones)).toEqual([{ x0: 2, y0: 11, x1: 6, y1: 14, color: '#8fa8ff' }]);
  });
});

describe('cartels', () => {
  it('affiche l’année puis le titre sur deux lignes au plus', () => {
    expect(cartelLines('Télescope James Webb', 2021)).toEqual(['2021', 'Télescope James Webb']);
    expect(cartelLines('Vaccins à ARN messager contre la Covid', 2020, 13)).toEqual([
      '2020',
      'Vaccins à ARN',
      'messager…',
    ]);
    expect(cartelLines('Vaccins à ARN messager contre la Covid', 2020, 12)).toEqual([
      '2020',
      'Vaccins à',
      'ARN message…',
    ]);
    expect(cartelLines('Anticonstitutionnellement', 2030, 10)).toEqual(['2030', 'Anticonst…']);
  });

  it('se place à droite de l’œuvre en entrant, côté porte', () => {
    const work = { x: 5, y: 12.5, src: 'w.svg', height: 1 };
    const invention = { id: 'x', title: 'Titre', year: 2024 };
    const north = cartel(work, invention, true);
    expect([north.x, north.y]).toEqual([5.38, 13.05]);
    expect(north.src).toBe('cartel:x');
    const south = cartel(work, invention, false);
    expect(south.x).toBeLessThan(5);
    expect(south.y).toBeLessThan(12.5);
  });
});
