import { describe, expect, it } from 'vitest';
import { ROOMS } from '../../content/rooms.ts';
import { findCells, parseLevel } from '../engine/map.ts';
import { LEVELS } from './levels.ts';
import { findPath } from './pathfinding.ts';

describe.each(LEVELS)('niveau $id', (level) => {
  const { map, start } = parseLevel(level.rows);

  it('a une sortie atteignable', () => {
    const [exit] = findCells(map, 'exit');
    expect(exit).toBeDefined();
    expect(findPath(map, start, exit ?? start, { throughBreakables: true })).not.toBeNull();
  });

  it('définit chaque porte avec une salle existante', () => {
    for (const door of findCells(map, 'door')) {
      const id = level.rows[door.y]?.[door.x] ?? '';
      const def = level.doors[id];
      expect(def, `porte ${id}`).toBeDefined();
      expect(ROOMS.some((room) => room.id === def?.roomId)).toBe(true);
    }
  });

  it('a des séquences composées de portes connues', () => {
    for (const sequence of level.sequences) {
      for (const id of sequence.doors) expect(level.doors[id]).toBeDefined();
    }
  });
});
