import { getCell, isSolid, type GridMap, type Point } from './map.ts';
import type { View } from './raycaster.ts';

export type Camera = View;

/** Movement intent, each axis between -1 and 1. */
export interface MoveIntent {
  readonly forward: number;
  readonly strafe: number;
  readonly turn: number;
}

export interface Speeds {
  /** Cells per second. */
  readonly move: number;
  /** Radians per second. */
  readonly turn: number;
}

export const DEFAULT_SPEEDS: Speeds = { move: 3, turn: 2.6 };
const PLAYER_RADIUS = 0.2;
const TWO_PI = Math.PI * 2;

export function normalizeAngle(angle: number): number {
  return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

export interface Obstacle extends Point {
  readonly radius?: number;
}

function blocked(map: GridMap, x: number, y: number, obstacles: readonly Obstacle[]): boolean {
  return (
    isSolid(getCell(map, x - PLAYER_RADIUS, y - PLAYER_RADIUS)) ||
    isSolid(getCell(map, x + PLAYER_RADIUS, y - PLAYER_RADIUS)) ||
    isSolid(getCell(map, x - PLAYER_RADIUS, y + PLAYER_RADIUS)) ||
    isSolid(getCell(map, x + PLAYER_RADIUS, y + PLAYER_RADIUS)) ||
    obstacles.some(
      (obstacle) =>
        obstacle.radius !== undefined &&
        Math.hypot(x - obstacle.x, y - obstacle.y) < PLAYER_RADIUS + obstacle.radius,
    )
  );
}

/** Applies a small world-space displacement with the same wall sliding as joystick movement. */
export function moveCamera(
  map: GridMap,
  camera: Camera,
  dx: number,
  dy: number,
  obstacles: readonly Obstacle[] = [],
): Camera {
  let { x, y } = camera;
  if (!blocked(map, x + dx, y, obstacles)) x += dx;
  if (!blocked(map, x, y + dy, obstacles)) y += dy;
  return { ...camera, x, y };
}

/** Moves the camera by `dt` seconds; slides along walls (each axis is checked separately). */
export function stepCamera(
  map: GridMap,
  camera: Camera,
  intent: MoveIntent,
  dt: number,
  speeds: Speeds = DEFAULT_SPEEDS,
  obstacles: readonly Obstacle[] = [],
): Camera {
  const angle = normalizeAngle(camera.angle + clamp(intent.turn) * speeds.turn * dt);
  const forward = clamp(intent.forward) * speeds.move * dt;
  const strafe = clamp(intent.strafe) * speeds.move * dt;
  const dx = Math.cos(angle) * forward - Math.sin(angle) * strafe;
  const dy = Math.sin(angle) * forward + Math.cos(angle) * strafe;

  return moveCamera(map, { ...camera, angle }, dx, dy, obstacles);
}
