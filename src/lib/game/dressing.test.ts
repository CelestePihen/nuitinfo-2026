import { describe, expect, it } from 'vitest';
import { getCell, isSolid, parseLevel } from '../engine/map.ts';
import { doorTextureKey, WALL_TEXTURES } from '../engine/renderer.ts';
import { stepCamera } from '../engine/camera.ts';
import { findPath } from './pathfinding.ts';
import {
  corners,
  deadEnds,
  DOOR_PLAQUE,
  EXIT_PORTAL,
  hazardStripes,
  MAZE_FOG,
  mazeDecor,
  SHELVES,
} from './dressing.ts';
import { RESERVES_LEVEL } from './levels.ts';
import { sceneObjects } from './places.ts';

const { map, start } = parseLevel(RESERVES_LEVEL.rows);
const decor = RESERVES_LEVEL.decor ?? {};

describe('repérage dans le labyrinthe', () => {
  it('trouve les culs-de-sac (une seule issue, portes et murs fissurés compris)', () => {
    const { map: small, start: from } = parseLevel(['#####', '#P..#', '###.#', '#B..#', '#####']);
    expect(deadEnds(small, from)).toEqual([]);
    const { map: blind, start: entry } = parseLevel(['#####', '#P..#', '#####']);
    expect(deadEnds(blind, entry)).toEqual([{ x: 3, y: 1, from: { x: -1, y: 0 } }]);
  });

  it('trouve un coude sur deux, loin des portes, et pointe vers l’angle extérieur', () => {
    const { map: bends, start: from } = parseLevel([
      '######',
      '#P..##',
      '###.##',
      '#...a#',
      '######',
    ]);
    // (3, 1) bends south-west, (3, 3) touches the door: skipped.
    expect(corners(bends, from)).toEqual([{ x: 3, y: 1, toward: { x: 1, y: -1 } }]);
  });

  it('peint des bandes de sécurité des deux côtés d’une porte', () => {
    const { map: corridor } = parseLevel(['#####', '#PaE#', '#####']);
    const stripes = hazardStripes(corridor, { x: 2, y: 1 });
    expect(stripes).toHaveLength(12);
    expect(new Set(stripes.map(({ color }) => color)).size).toBe(2);
    expect(stripes.every(({ x0, x1 }) => x1 <= 2 || x0 >= 3)).toBe(true);
    const { map: vertical } = parseLevel(['###', '#P#', '#a#', '#.#', '###']);
    expect(hazardStripes(vertical, { x: 1, y: 2 }).every(({ y0, y1 }) => y1 <= 2 || y0 >= 3)).toBe(
      true,
    );
  });
});

describe('décor des réserves', () => {
  it('habille les murs d’étagères et teinte le lointain en violet', () => {
    expect(decor.walls?.[0]?.sources).toEqual(SHELVES);
    expect(decor.fogs?.[0]?.color).toBe(MAZE_FOG);
  });

  it('donne à chaque porte une vraie porte portant son année', () => {
    const labels = decor.labels ?? [];
    expect(labels).toHaveLength(Object.keys(RESERVES_LEVEL.doors).length);
    for (const door of Object.values(RESERVES_LEVEL.doors)) {
      expect(labels).toContainEqual({
        key: doorTextureKey(door.id),
        base: WALL_TEXTURES.door,
        text: String(door.year),
        box: DOOR_PLAQUE,
      });
    }
  });

  it('pose un portail sur la sortie et des objets qui ne bloquent pas le chemin', () => {
    const props = decor.props ?? [];
    expect(props.filter(({ src }) => src === EXIT_PORTAL)).toEqual([
      { x: 14.5, y: 10.5, src: EXIT_PORTAL, height: 0.95 },
    ]);
    const stored = props.filter(({ radius }) => radius !== undefined);
    expect(stored.length).toBeGreaterThan(4);
    const blind = new Set(deadEnds(map, start).map(({ x, y }) => `${x} ${y}`));
    for (const prop of stored) {
      expect(isSolid(getCell(map, prop.x, prop.y))).toBe(false);
    }
    // Outside blind alleys, the middle of the cell stays free for the player (radius 0.2).
    const tucked = stored.filter(({ x, y }) => !blind.has(`${Math.floor(x)} ${Math.floor(y)}`));
    expect(tucked.length).toBeGreaterThan(0);
    for (const prop of tucked) {
      const gap = Math.hypot(prop.x - Math.floor(prop.x) - 0.5, prop.y - Math.floor(prop.y) - 0.5);
      expect(gap).toBeGreaterThan(0.2 + (prop.radius ?? 0));
    }
    expect(findPath(map, start, { x: 14.5, y: 10.5 })).not.toBeNull();
  });

  it('laisse le joueur traverser un coude meublé', () => {
    const bend = corners(map, start)[0];
    expect(bend).toBeDefined();
    if (!bend) return;
    // Walk from the middle of the bend toward one of its ways: never stuck on the prop.
    const camera = { x: bend.x + 0.5, y: bend.y + 0.5, angle: Math.atan2(-bend.toward.y, 0) };
    const moved = stepCamera(map, camera, { forward: 1, strafe: 0, turn: 0 }, 0.1, undefined, [
      ...sceneObjects(RESERVES_LEVEL),
    ]);
    expect(Math.hypot(moved.x - camera.x, moved.y - camera.y)).toBeGreaterThan(0.1);
  });

  it('se calcule pour n’importe quelle carte, même sans porte ni sortie', () => {
    const plain = mazeDecor(['####', '#P.#', '####'], {});
    expect(plain.labels).toEqual([]);
    // The only other cell is a blind alley: one stored object, pushed against its back wall.
    expect(plain.props?.map(({ x, y }) => [x, y])).toEqual([[2.68, 1.5]]);
    expect(plain.floor).toHaveLength(4);
  });
});
