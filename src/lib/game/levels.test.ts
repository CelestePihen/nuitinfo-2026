import { describe, expect, it } from 'vitest';
import { INVENTIONS } from '../../content/inventions.ts';
import { findCells, parseLevel } from '../engine/map.ts';
import { END_YEAR, START_YEAR } from './game.ts';
import { LEVELS } from './levels.ts';
import { findPath } from './pathfinding.ts';

describe.each(LEVELS)('niveau $id', (level) => {
  const { map, start } = parseLevel(level.rows);

  it('a une sortie atteignable', () => {
    const [exit] = findCells(map, 'exit');
    expect(exit).toBeDefined();
    expect(findPath(map, start, exit ?? start, { throughBreakables: true })).not.toBeNull();
  });

  it('fait de chaque porte une époque distincte, rappelée par une œuvre du musée', () => {
    const doors = findCells(map, 'door');
    const years = new Set<number>();
    for (const door of doors) {
      const id = level.rows[door.y]?.[door.x] ?? '';
      const def = level.doors[id];
      expect(def, `porte ${id}`).toBeDefined();
      if (!def) continue;
      expect(def.year).toBeGreaterThanOrEqual(START_YEAR);
      expect(def.year).toBeLessThan(END_YEAR);
      years.add(def.year);
      expect(
        INVENTIONS.some((item) => item.year === def.year && item.title === def.memory),
        `${def.year} : ${def.memory}`,
      ).toBe(true);
    }
    expect(years.size).toBe(doors.length);
  });

  it('a des séquences composées de portes connues, dans l’ordre chronologique', () => {
    for (const sequence of level.sequences) {
      const years = sequence.doors.map((id) => level.doors[id]?.year ?? 0);
      expect(years.every((year) => year > 0)).toBe(true);
      expect(years).toEqual(years.toSorted((a, b) => a - b));
    }
  });
});
