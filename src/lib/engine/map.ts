/**
 * Maze grid (homemade pseudo-3D engine).
 * ASCII legend:
 *   #  wall         B  breakable wall       E  exit
 *   .  empty        P  player start         a-z  door (id = the letter)
 *   1-9  kiosk: solid booth the player faces and activates (id = the digit)
 */
export type CellKind = 'empty' | 'wall' | 'breakable' | 'door' | 'exit' | 'kiosk';

export interface Cell {
  readonly kind: CellKind;
  readonly doorId?: string;
  readonly kioskId?: string;
}

export interface GridMap {
  readonly width: number;
  readonly height: number;
  readonly cells: readonly Cell[];
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface ParsedLevel {
  readonly map: GridMap;
  readonly start: Point;
}

const EMPTY: Cell = { kind: 'empty' };
const WALL: Cell = { kind: 'wall' };
const BREAKABLE: Cell = { kind: 'breakable' };
const EXIT: Cell = { kind: 'exit' };

function parseCell(char: string): Cell {
  if (char === '#') return WALL;
  if (char === 'B') return BREAKABLE;
  if (char === 'E') return EXIT;
  if (char === '.' || char === 'P') return EMPTY;
  if (/^[a-z]$/.test(char)) return { kind: 'door', doorId: char };
  if (/^[1-9]$/.test(char)) return { kind: 'kiosk', kioskId: char };
  throw new Error(`Caractère de carte inconnu : « ${char} »`);
}

export function parseLevel(rows: readonly string[]): ParsedLevel {
  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  if (height === 0 || width === 0) throw new Error('Carte vide');

  const cells: Cell[] = [];
  let start: Point | null = null;
  rows.forEach((row, y) => {
    if (row.length !== width)
      throw new Error(`Ligne ${y} : largeur ${row.length} au lieu de ${width}`);
    [...row].forEach((char, x) => {
      if (char === 'P') start = { x: x + 0.5, y: y + 0.5 };
      cells.push(parseCell(char));
    });
  });
  if (start === null) throw new Error('Carte sans point de départ (P)');
  return { map: { width, height, cells }, start };
}

/** Outside the map everything is a wall: the player cannot leave the grid. */
export function getCell(map: GridMap, x: number, y: number): Cell {
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  if (cx < 0 || cy < 0 || cx >= map.width || cy >= map.height) return WALL;
  return map.cells[cy * map.width + cx] ?? WALL;
}

export function setCell(map: GridMap, x: number, y: number, cell: Cell): GridMap {
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  if (cx < 0 || cy < 0 || cx >= map.width || cy >= map.height) return map;
  const cells = [...map.cells];
  cells[cy * map.width + cx] = cell;
  return { ...map, cells };
}

export function clearCell(map: GridMap, x: number, y: number): GridMap {
  return setCell(map, x, y, EMPTY);
}

/** A door on the map is closed: once opened, its cell becomes empty. */
export function isSolid(cell: Cell): boolean {
  return cell.kind !== 'empty' && cell.kind !== 'exit';
}

export function findCells(map: GridMap, kind: CellKind): Point[] {
  const found: Point[] = [];
  map.cells.forEach((cell, index) => {
    if (cell.kind === kind) found.push({ x: index % map.width, y: Math.floor(index / map.width) });
  });
  return found;
}
