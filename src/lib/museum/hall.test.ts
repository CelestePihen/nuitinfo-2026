import { describe, expect, it } from 'vitest';
import { findCells, getCell, isSolid, parseLevel } from '../engine/map.ts';
import { findPath } from '../game/pathfinding.ts';
import { zoneAt } from '../game/places.ts';
import { ROOMS } from '../../content/rooms.ts';
import { HALL_LEVEL, HALL_PALETTE, HALL_RETURN_SPAWN } from './hall.ts';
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
    expect(kiosks).toHaveLength(9);
    for (const kiosk of kiosks) {
      const id = getCell(map, kiosk.x, kiosk.y).kioskId ?? '';
      expect(isPanelId(HALL_LEVEL.kiosks?.[id] ?? '')).toBe(true);
      const reachable = NEIGHBORS.some(
        ([dx, dy]) => findPath(map, start, { x: kiosk.x + dx, y: kiosk.y + dy }) !== null,
      );
      expect(reachable, `borne ${id}`).toBe(true);
    }
  });

  it('expose les cinq salles du tableau dans la galerie, chacune à sa couleur', () => {
    const targets = Object.values(HALL_LEVEL.kiosks ?? {});
    for (const room of ROOMS) expect(targets).toContain(room.id);
    expect(targets).toContain('auditorium');
    const kiosks = Object.entries(HALL_LEVEL.kiosks ?? {});
    const roomColors = kiosks.flatMap(([id, target]) => {
      const room = ROOMS.find((candidate) => candidate.id === target);
      return room ? [[HALL_PALETTE.kiosks?.[id], room.color]] : [];
    });
    expect(roomColors).toHaveLength(ROOMS.length);
    for (const [actual, expected] of roomColors) expect(actual).toBe(expected);
    expect(kiosks.every(([id]) => HALL_PALETTE.kiosks?.[id] !== undefined)).toBe(true);
    expect(zoneAt(HALL_LEVEL, 3.5, 4.5)?.id).toBe('galerie');
    expect(zoneAt(HALL_LEVEL, 10.5, 7.5)?.id).toBe('auditorium');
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
