import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROOMS } from '../../content/rooms.ts';
import { areaColorAt, skinSources, wallSkinAt } from '../engine/decor.ts';
import { getCell, isSolid, parseLevel } from '../engine/map.ts';
import { findPath } from '../game/pathfinding.ts';
import { zoneAt } from '../game/places.ts';
import { CASINO_TABLES, CASINO_WALLS, ROOM_THEMES } from './decor.ts';
import { HALL_LEVEL } from './hall.ts';

const { map, start } = parseLevel(HALL_LEVEL.rows);
const decor = HALL_LEVEL.decor ?? {};
const allProps = decor.props ?? [];
// Labels are drawn at load time (text plaques), the other props are SVG files.
const props = allProps.filter(({ text }) => !text);
const cartels = allProps.filter(({ text }) => text);
const floor = decor.floor ?? [];
const walls = decor.walls ?? [];
const asset = (src: string) => existsSync(new URL(`../../../public${src}`, import.meta.url));

describe('décor du hall', () => {
  it('donne à chaque salle ses propres murs, et un rideau à l’auditorium', () => {
    for (const room of ROOMS) {
      const zone = HALL_LEVEL.zones?.find(({ id }) => id === room.id);
      expect(zone).toBeDefined();
      if (!zone) continue;
      const seen = new Set([0, 1].map((dx) => wallSkinAt(walls, zone.x0 + dx, zone.y0)));
      expect([...seen].toSorted()).toEqual(ROOM_THEMES[room.id].walls.toSorted());
    }
    expect(wallSkinAt(walls, 20, 21)).toContain('curtain');
    expect([12, 13].map((x) => wallSkinAt(walls, x, 4))).toEqual(CASINO_WALLS.sources);
    expect(wallSkinAt(walls, 10, 16)).toContain('gallery');
    // The lobby keeps its stone.
    expect(wallSkinAt(walls, Math.floor(start.x), Math.floor(start.y))).toBeUndefined();
  });

  it('ne référence que des fichiers présents dans public/', () => {
    for (const src of [...skinSources(walls), ...new Set(props.map((prop) => prop.src))]) {
      expect({ src, present: asset(src) }).toEqual({ src, present: true });
    }
  });

  it('pose des objets accessibles qui ne bloquent aucune porte', () => {
    const doors = [4, 12, 20].flatMap((x) =>
      [15, 18].flatMap((y) => [
        { x: x + 0.5, y: y + 0.5 },
        { x: x + 1.5, y: y + 0.5 },
      ]),
    );
    for (const prop of allProps) {
      expect(isSolid(getCell(map, prop.x, prop.y))).toBe(false);
      expect(findPath(map, start, prop)).not.toBeNull();
      expect(prop.radius).toBeLessThan(0.4);
      for (const door of doors) {
        expect(Math.hypot(prop.x - door.x, prop.y - door.y)).toBeGreaterThan(0.9);
      }
      for (const object of HALL_LEVEL.objects ?? []) {
        expect(Math.hypot(prop.x - object.x, prop.y - object.y)).toBeGreaterThan(0.5);
      }
    }
  });

  it('meuble chaque salle de deux maquettes à son thème', () => {
    for (const room of ROOMS) {
      const inRoom = props.filter(({ x, y }) => zoneAt(HALL_LEVEL, x, y)?.id === room.id);
      expect(inRoom.map(({ src }) => src)).toEqual([
        ROOM_THEMES[room.id].prop.src,
        ROOM_THEMES[room.id].prop.src,
      ]);
    }
  });

  it('laisse le couloir praticable entre plantes et bancs', () => {
    const corridor = props.filter(({ y }) => y > 16 && y < 18);
    for (const a of corridor) {
      for (const b of corridor) {
        if (a === b || Math.abs(a.x - b.x) > 0.9) continue;
        // Two props facing each other across the corridor leave room for the player (0.4 wide).
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(
          (a.radius ?? 0) + (b.radius ?? 0) + 0.45,
        );
      }
    }
  });

  it('installe une roulette et une table de poker au casino sans gêner le croupier', () => {
    expect(CASINO_TABLES.map(({ src }) => src)).toEqual([
      '/museum/decor/roulette.svg',
      '/museum/decor/poker.svg',
    ]);
    const croupier = (HALL_LEVEL.objects ?? []).find(({ src }) => src.includes('casino'));
    expect(croupier).toBeDefined();
    const [roulette, poker] = CASINO_TABLES;
    for (const table of CASINO_TABLES) {
      expect(props).toContain(table);
      expect(zoneAt(HALL_LEVEL, table.x, table.y)?.id).toBe('casino');
      // A full cell of floor between the table and any wall: it stands in the room.
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        expect(isSolid(getCell(map, table.x + dx, table.y + dy))).toBe(false);
      }
    }
    // The player (0.4 wide) walks between the two tables, then up to the croupier.
    const gap = (a = roulette, b = poker) =>
      Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0)) -
      (a?.radius ?? 0) -
      (b?.radius ?? 0);
    expect(gap()).toBeGreaterThan(0.45);
    expect(gap(roulette, croupier)).toBeGreaterThan(0.45);
    expect(gap(poker, croupier)).toBeGreaterThan(0.45);
  });

  it('pose un cartel devant chaque œuvre, du côté droit en entrant', () => {
    const works = (HALL_LEVEL.objects ?? []).filter(
      ({ action }) => action && 'path' in action && action.path.includes('#'),
    );
    expect(cartels).toHaveLength(works.length);
    works.forEach((work, index) => {
      const label = cartels[index];
      expect(label?.text?.[0]).toMatch(/^20\d\d$/);
      expect(zoneAt(HALL_LEVEL, label?.x ?? 0, label?.y ?? 0)?.id).toBe(
        zoneAt(HALL_LEVEL, work.x, work.y)?.id,
      );
      // Between the work and the door: south of it in north rooms, north of it in south rooms.
      const north = work.y < 16;
      expect(((label?.y ?? 0) - work.y) * (north ? 1 : -1)).toBeGreaterThan(0);
    });
  });

  it('teinte le brouillard et la mini-carte selon le lieu', () => {
    const fogs = decor.fogs ?? [];
    const tint = (x: number, y: number) => areaColorAt(fogs, x, y, '#000000');
    const tints = new Set([4.5, 12.5, 20.5].flatMap((x) => [tint(x, 12.5), tint(x, 21.5)]));
    expect(tints.size).toBe(6);
    expect(tint(13.5, 4.5)).not.toBe(tint(start.x, start.y));
    expect(tint(10.5, 16.5)).not.toBe(tint(start.x, start.y));
    expect(decor.regions?.map(({ color }) => color)).toEqual(
      expect.arrayContaining(ROOMS.map(({ color }) => color)),
    );
  });

  it('signale chaque porte de galerie par une enseigne de chaque côté', () => {
    expect(wallSkinAt(walls, 3, 16)).toBe('/museum/textures/sign-cosmos.svg');
    expect(wallSkinAt(walls, 6, 16)).toBe('/museum/textures/sign-cosmos.svg');
    expect(wallSkinAt(walls, 19, 17)).toBe('/museum/textures/sign-auditorium.svg');
    // The door jambs show the room's own walls.
    expect(ROOM_THEMES.vivant.walls).toContain(wallSkinAt(walls, 12, 15));
  });

  it('garde les tapis dans les limites du musée', () => {
    expect(floor.length).toBeGreaterThan(100);
    for (const decal of floor) {
      expect(decal.x0).toBeLessThan(decal.x1);
      expect(decal.y0).toBeLessThan(decal.y1);
      expect(decal.x0).toBeGreaterThanOrEqual(0);
      expect(decal.y0).toBeGreaterThanOrEqual(0);
      expect(decal.x1).toBeLessThanOrEqual(map.width);
      expect(decal.y1).toBeLessThanOrEqual(map.height);
      expect(decal.color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
