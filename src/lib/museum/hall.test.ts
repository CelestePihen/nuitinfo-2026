import { describe, expect, it } from 'vitest';
import { findCells, getCell, isSolid, parseLevel } from '../engine/map.ts';
import { findPath } from '../game/pathfinding.ts';
import { zoneAt } from '../game/places.ts';
import { HALL_LEVEL, HALL_RETURN_SPAWN } from './hall.ts';
import { isPanelId } from './panels.ts';

const { map, start } = parseLevel(HALL_LEVEL.rows);
const NEIGHBORS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

describe('hall du musée', () => {
  it('n’a pas de chrono', () => {
    expect(Number.isFinite(HALL_LEVEL.timeLimitMs)).toBe(false);
  });

  it('rend chaque borne atteignable et reliée à un panneau', () => {
    const kiosks = findCells(map, 'kiosk');
    expect(kiosks).toHaveLength(3);
    for (const kiosk of kiosks) {
      const id = getCell(map, kiosk.x, kiosk.y).kioskId ?? '';
      expect(isPanelId(HALL_LEVEL.kiosks?.[id] ?? '')).toBe(true);
      const reachable = NEIGHBORS.some(
        ([dx, dy]) => findPath(map, start, { x: kiosk.x + dx, y: kiosk.y + dy }) !== null,
      );
      expect(reachable, `borne ${id}`).toBe(true);
    }
  });

  it('place le retour des réserves sur une case libre du hall', () => {
    expect(isSolid(getCell(map, HALL_RETURN_SPAWN.x, HALL_RETURN_SPAWN.y))).toBe(false);
    expect(findPath(map, start, HALL_RETURN_SPAWN)).not.toBeNull();
  });

  it('nomme chaque case libre', () => {
    for (const cell of findCells(map, 'empty')) {
      expect(zoneAt(HALL_LEVEL, cell.x + 0.5, cell.y + 0.5)).not.toBeNull();
    }
    expect(zoneAt(HALL_LEVEL, start.x, start.y)?.id).toBe('hall');
    expect(zoneAt(HALL_LEVEL, 13.5, 3.5)?.id).toBe('casino');
  });
});
