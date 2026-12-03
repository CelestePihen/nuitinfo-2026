import { describe, expect, it } from 'vitest';
import { parseLevel } from '../engine/map.ts';
import { findPath } from './pathfinding.ts';

const { map } = parseLevel(['#####', '#PaB#', '#####']);

describe('findPath', () => {
  it('trouve un chemin à travers les portes', () => {
    expect(findPath(map, { x: 1.5, y: 1.5 }, { x: 2, y: 1 })).toEqual([
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]);
  });

  it('respecte les options', () => {
    expect(findPath(map, { x: 1, y: 1 }, { x: 2, y: 1 }, { throughDoors: false })).toBeNull();
    expect(findPath(map, { x: 1, y: 1 }, { x: 3, y: 1 })).toBeNull();
    expect(findPath(map, { x: 1, y: 1 }, { x: 3, y: 1 }, { throughBreakables: true })).toHaveLength(
      3,
    );
  });
});
