import { describe, expect, it } from 'vitest';
import { EXHIBITIONS } from '../../content/exhibitions.ts';
import { ROOMS } from '../../content/rooms.ts';
import { findCells, getCell, isSolid, parseLevel } from '../engine/map.ts';
import { findPath } from '../game/pathfinding.ts';
import { zoneAt } from '../game/places.ts';
import { HALL_LEVEL, HALL_RETURN_SPAWN } from './hall.ts';
import { PANEL_PATHS, panelForPath } from './panels.ts';

const { map, start } = parseLevel(HALL_LEVEL.rows);

describe('hall du musée', () => {
  it('n’a pas de chrono', () => {
    expect(Number.isFinite(HALL_LEVEL.timeLimitMs)).toBe(false);
  });

  it('permet d’entrer dans chaque galerie et d’approcher chaque objet', () => {
    expect(findCells(map, 'kiosk')).toHaveLength(0);
    const objects = HALL_LEVEL.objects ?? [];
    const works = ROOMS.reduce((total, room) => total + EXHIBITIONS[room.id].length, 0);
    // Welcome desk, casino, storerooms, gallery directory, the works and the auditorium.
    expect(objects.filter(({ action }) => action)).toHaveLength(4 + works + 1);
    for (const object of objects) {
      expect(isSolid(getCell(map, object.x, object.y))).toBe(false);
      expect(findPath(map, start, object)).not.toBeNull();
    }
    for (const action of objects
      .map((object) => object.action)
      .filter((candidate) => candidate !== undefined && 'path' in candidate)) {
      expect(panelForPath(action.path.split('#')[0] ?? '')).not.toBe('introuvable');
    }
    for (const room of ROOMS) {
      const roomObjects = objects.filter(({ x, y }) => zoneAt(HALL_LEVEL, x, y)?.id === room.id);
      expect(roomObjects).toHaveLength(EXHIBITIONS[room.id].length);
    }
  });

  it('expose les cinq salles du tableau et l’auditorium dans la galerie', () => {
    const paths = (HALL_LEVEL.objects ?? []).flatMap(({ action }) =>
      action && 'path' in action ? [action.path.split('#')[0]] : [],
    );
    for (const room of ROOMS) expect(paths).toContain(PANEL_PATHS[room.id]);
    expect(paths).toContain(PANEL_PATHS.auditorium);
    expect(zoneAt(HALL_LEVEL, 3.5, 4.5)?.id).toBe('passage-galeries');
    expect(zoneAt(HALL_LEVEL, 20.5, 21.5)?.id).toBe('auditorium');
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
