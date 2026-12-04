import type { GamepadSnapshot, InputState } from './input.ts';

export const SNAP_ANGLE = Math.PI / 6;
export const VR_MOVE_SCALE = 0.5;

const STICK_DEADZONE = 0.2;
const SNAP_THRESHOLD = 0.65;
const SNAP_RELEASE = 0.25;
const MAX_TRACKED_STEP = 0.15;

/** Quest Touch controllers expose thumbsticks at axes 2/3 and triggers at button 0. */
export function readVrInput(
  left: GamepadSnapshot | null,
  right: GamepadSnapshot | null,
  turnHeld: boolean,
): { input: InputState; turnHeld: boolean } {
  const strafe = left?.axes[2] ?? 0;
  const forward = -(left?.axes[3] ?? 0);
  const turn = right?.axes[2] ?? 0;
  const moving = Math.hypot(strafe, forward) >= STICK_DEADZONE;
  return {
    input: {
      forward: moving ? forward : 0,
      strafe: moving ? strafe : 0,
      turn: !turnHeld && Math.abs(turn) >= SNAP_THRESHOLD ? Math.sign(turn) : 0,
      action: left?.buttons[0]?.pressed ?? false,
      shoot: right?.buttons[0]?.pressed ?? false,
    },
    turnHeld: Math.abs(turn) >= (turnHeld ? SNAP_RELEASE : SNAP_THRESHOLD),
  };
}

/** Converts the headset's local forward direction into a maze yaw, ignoring pitch. */
export function headsetYaw(matrix: Float32Array, previousYaw: number): number {
  const x = -(matrix[8] ?? 0);
  const z = matrix[10] ?? 0;
  return Math.hypot(x, z) > 0.01 ? Math.atan2(x, z) : previousYaw;
}

/** XR uses -Z forward. In the maze, angle zero points along +X. */
export function rigYaw(angle: number): number {
  return -angle - Math.PI / 2;
}

interface HeadPosition {
  readonly x: number;
  readonly z: number;
}

/** Maps small tracking deltas into the maze. Tracking jumps are treated as recentering. */
export function trackedStep(previous: HeadPosition | null, current: HeadPosition, angle: number) {
  const x = current.x - (previous?.x ?? current.x);
  const z = current.z - (previous?.z ?? current.z);
  if (Math.hypot(x, z) > MAX_TRACKED_STEP) return { x: 0, y: 0 };
  const facing = rigYaw(angle);
  const cos = Math.cos(facing);
  const sin = Math.sin(facing);
  return { x: cos * x + sin * z, y: -sin * x + cos * z };
}
