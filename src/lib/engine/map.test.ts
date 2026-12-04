import { describe, expect, it } from 'vitest';
import { clearCell, findCells, getCell, isSolid, parseLevel, setCell } from './map.ts';

const ROWS = ['#####', '#P.a#', '#B.E#', '##3##'];

describe('parseLevel', () => {
  it('lit les cases et le départ', () => {
    const { map, start } = parseLevel(ROWS);
    expect(map.width).toBe(5);
    expect(map.height).toBe(4);
    expect(start).toEqual({ x: 1.5, y: 1.5 });
    expect(getCell(map, 3, 1)).toEqual({ kind: 'door', doorId: 'a' });
    expect(getCell(map, 1, 2).kind).toBe('breakable');
    expect(getCell(map, 3, 2).kind).toBe('exit');
    expect(getCell(map, 2, 3)).toEqual({ kind: 'kiosk', kioskId: '3' });
  });

  it('rejette les cartes invalides', () => {
    expect(() => parseLevel([])).toThrow('Carte vide');
    expect(() => parseLevel(['#P#', '##'])).toThrow('largeur');
    expect(() => parseLevel(['###'])).toThrow('départ');
    expect(() => parseLevel(['#P?'])).toThrow('inconnu');
  });
});

describe('cases', () => {
  const { map } = parseLevel(ROWS);

  it('considère l’extérieur comme un mur', () => {
    expect(getCell(map, -1, 0).kind).toBe('wall');
    expect(getCell(map, 99, 1).kind).toBe('wall');
  });

  it('modifie une case sans muter la carte', () => {
    const next = clearCell(map, 3, 1);
    expect(getCell(next, 3, 1).kind).toBe('empty');
    expect(getCell(map, 3, 1).kind).toBe('door');
    expect(setCell(map, -1, -1, { kind: 'exit' })).toBe(map);
  });

  it('détermine les cases solides', () => {
    expect(isSolid({ kind: 'wall' })).toBe(true);
    expect(isSolid({ kind: 'breakable' })).toBe(true);
    expect(isSolid({ kind: 'door', doorId: 'a' })).toBe(true);
    expect(isSolid({ kind: 'kiosk', kioskId: '1' })).toBe(true);
    expect(isSolid({ kind: 'empty' })).toBe(false);
    expect(isSolid({ kind: 'exit' })).toBe(false);
  });

  it('trouve les cases d’un type', () => {
    expect(findCells(map, 'exit')).toEqual([{ x: 3, y: 2 }]);
  });
});
