import { describe, expect, it } from 'vitest';
import { NEUTRAL_INPUT } from '../engine/input.ts';
import { getCell } from '../engine/map.ts';
import {
  BREAK_WALL_COST,
  END_YEAR,
  EXIT_BONUS,
  START_YEAR,
  addPoints,
  applyEffect,
  breakWall,
  createGame,
  currentEra,
  describeEffect,
  elapsedMs,
  finalScore,
  isEffectActive,
  isTimed,
  openDoor,
  remainingSeconds,
  shiftTime,
  speedFactor,
  stepGame,
  tick,
} from './game.ts';
import type { LevelDef } from './types.ts';

const LEVEL: LevelDef = {
  id: 'test',
  name: 'le niveau de test',
  timeLimitMs: 60_000,
  rows: ['#######', '#PabB.#', '#c...E#', '#######'],
  doors: {
    a: { id: 'a', year: 2012, memory: 'Higgs', effect: { type: 'points', amount: 10 } },
    b: {
      id: 'b',
      year: 2030,
      memory: 'Cancer',
      effect: { type: 'invertPoints', durationMs: 1000 },
    },
  },
  sequences: [
    { id: 'ab', doors: ['a', 'b'], effect: { type: 'points', amount: 50 }, message: 'bravo' },
  ],
};

describe('createGame', () => {
  it('place le joueur au départ', () => {
    const game = createGame(LEVEL, 0);
    expect(game.camera).toEqual({ x: 1.5, y: 1.5, angle: 0 });
    expect(game.status).toBe('playing');
    expect(game.lastEvent).toContain('le niveau de test');
  });

  it('respecte l’orientation, le message d’accueil et un point d’apparition imposé', () => {
    const level = { ...LEVEL, startAngle: 1, intro: 'Salut' };
    expect(createGame(level, 0).camera.angle).toBe(1);
    expect(createGame(level, 0).lastEvent).toBe('Salut');
    expect(createGame(level, 0, { x: 4.5, y: 2.5, angle: 2 }).camera).toEqual({
      x: 4.5,
      y: 2.5,
      angle: 2,
    });
  });
});

describe('chrono', () => {
  it('distingue les niveaux chronométrés et calcule le temps restant', () => {
    expect(isTimed(LEVEL)).toBe(true);
    expect(isTimed({ ...LEVEL, timeLimitMs: Number.POSITIVE_INFINITY })).toBe(false);
    expect(remainingSeconds(createGame(LEVEL, 0), LEVEL, 1500)).toBe(59);
    expect(remainingSeconds(createGame(LEVEL, 0), LEVEL, 90_000)).toBe(0);
  });

  it('décale le chrono et les effets pendant une pause', () => {
    const game = applyEffect(createGame(LEVEL, 0), { type: 'invertPoints', durationMs: 1000 }, 0);
    const shifted = shiftTime(game, 500);
    expect(shifted.startedAt).toBe(500);
    expect(shifted.activeEffects[0]?.until).toBe(1500);
    expect(shiftTime(game, 0)).toBe(game);
  });
});

describe('stepGame with an independently oriented view', () => {
  const view = { lookOffset: Math.PI / 2, turnStep: Math.PI / 6, moveScale: 0.5 };
  const frame = { now: 50, dt: 0.05, previousInput: NEUTRAL_INPUT, view };

  it('uses the head direction for moving and opening a door without storing it as body yaw', () => {
    const state = createGame(LEVEL, 0);
    const { state: next } = stepGame(state, LEVEL, {
      ...frame,
      input: { ...NEUTRAL_INPUT, forward: 1, action: true },
    });
    expect(next.camera).toEqual({ x: 1.5, y: 1.575, angle: 0 });
    expect(next.doorsOpened).toEqual(['c']);
  });

  it('inverts the snap turn when the inverted-controls effect is active', () => {
    const state = applyEffect(createGame(LEVEL, 0), { type: 'invertControls', durationMs: 100 }, 0);
    const { state: next } = stepGame(state, LEVEL, {
      ...frame,
      input: { ...NEUTRAL_INPUT, turn: 1 },
    });
    expect(next.camera.angle).toBeCloseTo(2 * Math.PI - view.turnStep);
  });
});

describe('effets', () => {
  const game = createGame(LEVEL, 0);

  it('décrit chaque effet', () => {
    expect(describeEffect({ type: 'points', amount: 5 })).toBe('+5 points');
    expect(describeEffect({ type: 'points', amount: -5 })).toBe('-5 points');
    expect(describeEffect({ type: 'invertControls', durationMs: 3000 })).toContain('3 s');
    expect(describeEffect({ type: 'invertPoints', durationMs: 2000 })).toContain('2 s');
    expect(describeEffect({ type: 'speed', factor: 2, durationMs: 1 })).toContain('Accélération');
    expect(describeEffect({ type: 'speed', factor: 0.5, durationMs: 1 })).toContain(
      'Ralentissement',
    );
    expect(describeEffect({ type: 'teleport', x: 1, y: 1 })).toContain('Téléportation');
  });

  it('applique les effets temporisés puis les fait expirer', () => {
    const inverted = applyEffect(game, { type: 'invertControls', durationMs: 1000 }, 0);
    expect(isEffectActive(inverted, 'invertControls', 500)).toBe(true);
    expect(isEffectActive(inverted, 'invertControls', 1500)).toBe(false);
    expect(tick(inverted, LEVEL, 1500).activeEffects).toHaveLength(0);
  });

  it('cumule les facteurs de vitesse actifs', () => {
    const fast = applyEffect(game, { type: 'speed', factor: 2, durationMs: 1000 }, 0);
    expect(speedFactor(fast, 10)).toBe(2);
    expect(speedFactor(fast, 2000)).toBe(1);
  });

  it('inverse les points', () => {
    const inverted = applyEffect(game, { type: 'invertPoints', durationMs: 1000 }, 0);
    expect(addPoints(inverted, 10, 10).score).toBe(-10);
  });

  it('téléporte', () => {
    expect(applyEffect(game, { type: 'teleport', x: 4, y: 2 }, 0).camera).toMatchObject({
      x: 4.5,
      y: 2.5,
    });
  });
});

describe('portes et séquences', () => {
  it('ouvre une porte, applique son effet et la séquence secrète', () => {
    let game = createGame(LEVEL, 0);
    expect(currentEra(game, LEVEL)).toBe(START_YEAR);
    game = openDoor(game, LEVEL, 2, 1, 0);
    expect(game.score).toBe(10);
    expect(game.lastEvent).toBe('Porte 2012, Higgs. +10 points');
    expect(currentEra(game, LEVEL)).toBe(2012);
    expect(getCell(game.map, 2, 1).kind).toBe('empty');
    game = openDoor(game, LEVEL, 3, 1, 0);
    expect(game.doorsOpened).toEqual(['a', 'b']);
    expect(game.triggeredSequences).toEqual(['ab']);
    expect(game.lastEvent).toContain('bravo');
    // Sequence already triggered: no double bonus.
    expect(openDoor(game, LEVEL, 3, 1, 0)).toBe(game);
  });

  it('ouvre une porte sans définition', () => {
    const game = openDoor(createGame(LEVEL, 0), LEVEL, 1, 2, 0);
    expect(game.lastEvent).toBe('Porte ouverte.');
    expect(currentEra(game, LEVEL)).toBe(START_YEAR);
  });

  it('ignore ce qui n’est pas une porte et les parties terminées', () => {
    const game = createGame(LEVEL, 0);
    expect(openDoor(game, LEVEL, 0, 0, 0)).toBe(game);
    const over = { ...game, status: 'lost' as const };
    expect(openDoor(over, LEVEL, 2, 1, 0)).toBe(over);
  });
});

describe('murs destructibles', () => {
  it('pulvérise un mur contre des points', () => {
    const game = breakWall(createGame(LEVEL, 0), 4, 1, 0);
    expect(getCell(game.map, 4, 1).kind).toBe('empty');
    expect(game.score).toBe(-BREAK_WALL_COST);
    expect(game.wallsBroken).toBe(1);
  });

  it('ignore les murs normaux et les parties finies', () => {
    const game = createGame(LEVEL, 0);
    expect(breakWall(game, 0, 0, 0)).toBe(game);
    const won = { ...game, status: 'won' as const };
    expect(breakWall(won, 4, 1, 0)).toBe(won);
  });
});

describe('fin de partie', () => {
  it('gagne en atteignant la sortie, avec bonus de temps', () => {
    const game = { ...createGame(LEVEL, 0), camera: { x: 5.5, y: 2.5, angle: 0 } };
    const won = tick(game, LEVEL, 10_000);
    expect(won.status).toBe('won');
    expect(won.lastEvent).toContain('2046');
    expect(currentEra(won, LEVEL)).toBe(END_YEAR);
    expect(won.score).toBe(EXIT_BONUS);
    expect(finalScore(won, LEVEL)).toBe(EXIT_BONUS + 50);
    expect(elapsedMs(won, 99_999)).toBe(10_000);
    expect(tick(won, LEVEL, 20_000)).toBe(won);
  });

  it('perd quand le chrono est écoulé', () => {
    const lost = tick(createGame(LEVEL, 0), LEVEL, 60_000);
    expect(lost.status).toBe('lost');
    expect(finalScore(lost, LEVEL)).toBe(0);
  });

  it('continue sinon', () => {
    const game = createGame(LEVEL, 0);
    expect(tick(game, LEVEL, 1000)).toBe(game);
    expect(elapsedMs(game, 1234)).toBe(1234);
  });
});
