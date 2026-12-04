import type { Billboard } from '../engine/billboards.ts';
import type { Cell } from '../engine/map.ts';
import type { LevelDef, Zone } from './types.ts';

/** First zone containing the position, or null outside every zone. */
export function zoneAt(level: LevelDef, x: number, y: number): Zone | null {
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  return (
    level.zones?.find((zone) => cx >= zone.x0 && cx <= zone.x1 && cy >= zone.y0 && cy <= zone.y1) ??
    null
  );
}

/** What a kiosk cell opens in this level, or null for any other cell. */
export function kioskTarget(level: LevelDef, cell: Cell): string | null {
  if (cell.kind !== 'kiosk' || cell.kioskId === undefined) return null;
  return level.kiosks?.[cell.kioskId] ?? null;
}

const sceneCache = new WeakMap<LevelDef, readonly Billboard[]>();

/** Everything standing in the level: inspectable objects, then decorative props (also obstacles). */
export function sceneObjects(level: LevelDef): readonly Billboard[] {
  let scene = sceneCache.get(level);
  if (!scene) {
    scene = [...(level.objects ?? []), ...(level.decor?.props ?? [])];
    sceneCache.set(level, scene);
  }
  return scene;
}
