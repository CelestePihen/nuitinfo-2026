import { describe, expect, it } from 'vitest';
import { NEUTRAL_INPUT } from './input.ts';
import { headsetYaw, readVrInput, rigYaw, trackedStep } from './vrInput.ts';

const touch = (x: number, y: number, pressed = false) => ({
  axes: [0, 0, x, y],
  buttons: [{ pressed }],
});

describe('Quest controllers', () => {
  it('handles absent controllers and ignores small stick drift', () => {
    expect(readVrInput(null, null, false).input).toEqual(NEUTRAL_INPUT);
    expect(readVrInput(touch(0.1, 0.1), touch(0.2, 0), false).input).toEqual(NEUTRAL_INPUT);
  });

  it('maps locomotion and triggers by hand', () => {
    expect(readVrInput(touch(0.5, -0.75, true), touch(0, 0), false).input).toEqual({
      forward: 0.75,
      strafe: 0.5,
      turn: 0,
      action: true,
      shoot: false,
    });
    expect(readVrInput(null, touch(0, 0, true), false).input).toMatchObject({
      action: false,
      shoot: true,
    });
  });

  it('turns once per stick deflection and re-arms near center', () => {
    const first = readVrInput(null, touch(0.8, 0), false);
    expect(first.input.turn).toBe(1);
    const held = readVrInput(null, touch(0.4, 0), first.turnHeld);
    expect(held.input.turn).toBe(0);
    expect(held.turnHeld).toBe(true);
    const released = readVrInput(null, touch(0.1, 0), held.turnHeld);
    expect(released.turnHeld).toBe(false);
    expect(readVrInput(null, touch(-0.9, 0), released.turnHeld).input.turn).toBe(-1);
  });
});

describe('head tracking', () => {
  it('reads horizontal yaw and retains it when looking straight up or down', () => {
    const matrix = new Float32Array(16);
    matrix[8] = -1;
    expect(headsetYaw(matrix, 0)).toBeCloseTo(Math.PI / 2);
    expect(headsetYaw(new Float32Array(16), 0.42)).toBe(0.42);
  });

  it('maps a small step into the maze and ignores tracking jumps or initial poses', () => {
    const previous = { x: 1, z: 2 };
    const current = { x: 1, z: 1.9 };
    expect(trackedStep(null, current, 0)).toMatchObject({ x: 0, y: 0 });
    expect(trackedStep(previous, current, 0).x).toBeCloseTo(0.1);
    expect(trackedStep(previous, current, Math.PI / 2).y).toBeCloseTo(0.1);
    expect(trackedStep(previous, { x: 3, z: 3 }, 0)).toEqual({ x: 0, y: 0 });
    expect(rigYaw(0)).toBeCloseTo(-Math.PI / 2);
  });
});
