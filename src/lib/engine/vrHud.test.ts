import { describe, expect, it } from 'vitest';
import { createGame } from '../game/game.ts';
import type { LevelDef } from '../game/types.ts';
import { inspectionHint, vrHudLines } from './vrHud.ts';

const LEVEL: LevelDef = {
  id: 'hud',
  name: 'HUD',
  rows: ['###', '#P#', '###'],
  doors: {},
  sequences: [],
  timeLimitMs: 60_000,
};

const WORK = { label: 'Webb', path: '/salles/cosmos#webb' };
const GATE = { label: 'Galeries', destination: { x: 1, y: 1, angle: 0 } };

describe('inspectionHint', () => {
  it('names the control and what it does', () => {
    expect(inspectionHint(WORK, 'Espace')).toBe('Webb · Espace pour examiner');
    expect(inspectionHint(GATE, 'Gâchette gauche')).toBe('Galeries · Gâchette gauche pour entrer');
  });
});

describe('vrHudLines', () => {
  const state = { ...createGame(LEVEL, 0), score: 12, lastEvent: 'Porte ouverte' };

  it('shows the run stats in the maze', () => {
    expect(
      vrHudLines({ state, remaining: 42, timed: true, place: 'HUD', inspection: undefined }),
    ).toEqual(['42 s   •   Score 12   •   Portes 0', 'Porte ouverte']);
  });

  it('shows the place in the museum, and the aimed work first', () => {
    const museum = { state, remaining: 0, timed: false, place: 'Cosmos' };
    expect(vrHudLines({ ...museum, inspection: WORK })).toEqual([
      'Cosmos',
      'Webb · Gâchette gauche pour examiner',
    ]);
    expect(
      vrHudLines({ ...museum, state: { ...state, lastEvent: '' }, inspection: undefined })[1],
    ).toMatch(/gâchette gauche/);
  });
});
