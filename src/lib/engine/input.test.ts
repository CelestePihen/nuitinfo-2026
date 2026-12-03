import { describe, expect, it } from 'vitest';
import {
  GAME_KEYS,
  NEUTRAL_INPUT,
  invertControls,
  mergeInputs,
  readGamepad,
  readKeyboard,
} from './input.ts';

describe('clavier', () => {
  it('lit ZQSD/WASD et les flèches', () => {
    expect(readKeyboard(new Set(['KeyW', 'KeyD', 'ArrowLeft', 'Space']))).toEqual({
      forward: 1,
      strafe: 1,
      turn: -1,
      action: true,
      shoot: false,
    });
    expect(readKeyboard(new Set(['ArrowDown', 'KeyF'])).forward).toBe(-1);
    expect(readKeyboard(new Set(['KeyW', 'KeyS'])).forward).toBe(0);
  });

  it('connaît les touches du jeu', () => {
    expect(GAME_KEYS.has('KeyF')).toBe(true);
    expect(GAME_KEYS.has('Tab')).toBe(false);
  });
});

const button = (pressed: boolean) => ({ pressed });

describe('manette', () => {
  it('retourne une entrée neutre sans manette', () => {
    expect(readGamepad(null)).toBe(NEUTRAL_INPUT);
  });

  it('applique la zone morte et lit les boutons', () => {
    const pad = {
      axes: [0.1, -0.9, 0.5],
      buttons: [
        button(true),
        button(false),
        button(false),
        button(false),
        button(false),
        button(false),
        button(false),
        button(true),
      ],
    };
    expect(readGamepad(pad)).toEqual({
      forward: 0.9,
      strafe: 0,
      turn: 0.5,
      action: true,
      shoot: true,
    });
  });

  it('tolère une manette incomplète', () => {
    expect(readGamepad({ axes: [], buttons: [] })).toEqual({ ...NEUTRAL_INPUT, forward: -0 });
  });
});

describe('combinaisons', () => {
  it('fusionne et borne les entrées', () => {
    const a = { forward: 1, strafe: 0, turn: -1, action: false, shoot: true };
    const b = { forward: 1, strafe: 0.5, turn: 0, action: true, shoot: false };
    expect(mergeInputs(a, b)).toEqual({
      forward: 1,
      strafe: 0.5,
      turn: -1,
      action: true,
      shoot: true,
    });
  });

  it('inverse les commandes', () => {
    expect(
      invertControls({ forward: 1, strafe: -1, turn: 0.5, action: true, shoot: false }),
    ).toEqual({
      forward: -1,
      strafe: 1,
      turn: -0.5,
      action: true,
      shoot: false,
    });
  });
});
