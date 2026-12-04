import { describe, expect, it } from 'vitest';
import { EXHIBITIONS } from '../../content/exhibitions.ts';
import { ROOMS } from '../../content/rooms.ts';
import { findCells, getCell, isSolid, parseLevel } from '../engine/map.ts';
import { findPath } from '../game/pathfinding.ts';
import { zoneAt } from '../game/places.ts';
import { HALL_LEVEL, HALL_RETURN_SPAWN, STAND_SPOTS, standSpots } from './hall.ts';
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

  describe('stands des galeries', () => {
    const objects = HALL_LEVEL.objects ?? [];
    const props = HALL_LEVEL.decor?.props ?? [];
    const PLAYER = 0.2;
    /** Nothing in the way: a visitor can stand there. */
    const free = (spot: { x: number; y: number }) =>
      !isSolid(getCell(map, spot.x, spot.y)) &&
      [...objects, ...props].every(
        (thing) => Math.hypot(thing.x - spot.x, thing.y - spot.y) > (thing.radius ?? 0) + PLAYER,
      );
    const worksIn = (roomId: string) =>
      objects.filter(({ x, y, action }) => action && zoneAt(HALL_LEVEL, x, y)?.id === roomId);

    it('expose cinq œuvres par salle, de 2006-2015 jusqu’aux souvenirs du futur', () => {
      for (const room of ROOMS) {
        const shown = EXHIBITIONS[room.id];
        expect(shown).toHaveLength(5);
        expect(shown.length).toBeLessThanOrEqual(STAND_SPOTS.length);
        const years = shown.map(({ invention }) => invention.year);
        expect(years).toEqual(years.toSorted((a, b) => a - b));
        expect((years.at(-1) ?? 0) - (years[0] ?? 0)).toBeGreaterThanOrEqual(20);
        expect(new Set(shown.map(({ invention }) => invention.status))).toEqual(
          new Set(['real', 'projection']),
        );
      }
    });

    it('range les œuvres de gauche à droite en entrant, de la plus ancienne à la plus récente', () => {
      ROOMS.forEach((room, slot) => {
        const xs = worksIn(room.id).map(({ x }) => x);
        // North galleries are entered facing north (left = west), south ones facing south.
        const sorted = xs.toSorted((a, b) => (slot < 3 ? a - b : b - a));
        expect(xs).toEqual(sorted);
        expect(new Set(xs).size).toBe(xs.length);
      });
    });

    it('laisse chaque stand visible et approchable, sans chevauchement', () => {
      ROOMS.forEach((room, slot) => {
        const works = worksIn(room.id);
        const zone = HALL_LEVEL.zones?.find((candidate) => candidate.id === room.id);
        const cx = ((zone?.x0 ?? 0) + (zone?.x1 ?? 0) + 1) / 2;
        const cy = ((zone?.y0 ?? 0) + (zone?.y1 ?? 0) + 1) / 2;
        const towardsDoor = slot < 3 ? 1 : -1;
        for (const [i, work] of works.entries()) {
          for (const other of works.slice(i + 1)) {
            expect(Math.hypot(work.x - other.x, work.y - other.y)).toBeGreaterThan(0.9);
          }
          // One step in front of the work (towards the door) or towards the middle of the room.
          const length = Math.hypot(cx - work.x, cy - work.y);
          const spots = [
            { x: work.x, y: work.y + towardsDoor },
            { x: work.x + (cx - work.x) / length, y: work.y + (cy - work.y) / length },
          ];
          expect(spots.some(free)).toBe(true);
        }
      });
    });

    it('calcule les emplacements dans le sens de la visite', () => {
      const zone = { id: 'test', name: 'test', x0: 2, y0: 11, x1: 6, y1: 14 };
      expect(standSpots(zone, true, 2)).toEqual([
        { x: 2.7, y: 13.2 },
        { x: 3.3, y: 11.85 },
      ]);
      expect(standSpots({ ...zone, y0: 19, y1: 23 }, false, 1)).toEqual([{ x: 6.3, y: 21.25 }]);
    });
  });
});
