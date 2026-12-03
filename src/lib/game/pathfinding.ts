import { getCell, type GridMap, type Point } from '../engine/map.ts';

export interface PathOptions {
  /** Treat closed doors as passable (they can be opened). */
  readonly throughDoors?: boolean;
  /** Treat breakable walls as passable. */
  readonly throughBreakables?: boolean;
}

const DIRECTIONS: readonly Point[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

function passable(map: GridMap, x: number, y: number, options: PathOptions): boolean {
  const { kind } = getCell(map, x, y);
  if (kind === 'empty' || kind === 'exit') return true;
  if (kind === 'door') return options.throughDoors ?? true;
  if (kind === 'breakable') return options.throughBreakables ?? false;
  return false;
}

/** Shortest path (BFS, 4 directions) between two cells. Used by bots and level validation. */
export function findPath(
  map: GridMap,
  from: Point,
  to: Point,
  options: PathOptions = {},
): Point[] | null {
  const start = { x: Math.floor(from.x), y: Math.floor(from.y) };
  const goal = { x: Math.floor(to.x), y: Math.floor(to.y) };
  const key = (p: Point) => p.y * map.width + p.x;
  const previous = new Map<number, Point | null>([[key(start), null]]);
  const queue: Point[] = [start];

  while (queue.length > 0) {
    const current = queue.shift() as Point;
    if (current.x === goal.x && current.y === goal.y) {
      const path: Point[] = [];
      for (let p: Point | null | undefined = current; p; p = previous.get(key(p))) path.unshift(p);
      return path;
    }
    for (const dir of DIRECTIONS) {
      const next = { x: current.x + dir.x, y: current.y + dir.y };
      if (!previous.has(key(next)) && passable(map, next.x, next.y, options)) {
        previous.set(key(next), current);
        queue.push(next);
      }
    }
  }
  return null;
}
