import { DEFAULT_SPEEDS, normalizeAngle, stepCamera, type Camera } from '../engine/camera.ts';
import { invertControls, type InputState } from '../engine/input.ts';
import { clearCell, getCell, parseLevel } from '../engine/map.ts';
import { facingCell } from '../engine/raycaster.ts';
import { kioskTarget, sceneObjects } from './places.ts';
import type { ActiveEffect, DoorEffect, GameState, LevelDef, TimedEffectType } from './types.ts';

export const BREAK_WALL_COST = 5;
export const EXIT_BONUS = 100;
/** The visit starts in 2006; the storerooms' exit opens onto 2046. */
export const START_YEAR = 2006;
export const END_YEAR = 2046;
const REACH = 1.2;
const SCANNER_RANGE = 3;

export interface PlayerView {
  readonly lookOffset: number;
  readonly turnStep: number;
  readonly moveScale: number;
}

interface GameFrame {
  readonly now: number;
  readonly dt: number;
  readonly input: InputState;
  readonly previousInput: InputState;
  readonly view?: PlayerView;
}

/** `spawn` overrides the map start (e.g. back in the hall, in front of the storerooms). */
export function createGame(level: LevelDef, now: number, spawn?: Camera): GameState {
  const { map, start } = parseLevel(level.rows);
  return {
    levelId: level.id,
    map,
    camera: spawn ?? { x: start.x, y: start.y, angle: level.startAngle ?? 0 },
    score: 0,
    doorsOpened: [],
    wallsBroken: 0,
    triggeredSequences: [],
    activeEffects: [],
    startedAt: now,
    endedAt: null,
    status: 'playing',
    lastEvent: level.intro ?? level.name,
  };
}

export function isTimed(level: LevelDef): boolean {
  return Number.isFinite(level.timeLimitMs);
}

export function remainingSeconds(state: GameState, level: LevelDef, now: number): number {
  return Math.max(0, Math.ceil((level.timeLimitMs - elapsedMs(state, now)) / 1000));
}

/** Moves the clock forward by `ms` (time spent paused does not count). */
export function shiftTime(state: GameState, ms: number): GameState {
  if (ms <= 0) return state;
  return {
    ...state,
    startedAt: state.startedAt + ms,
    activeEffects: state.activeEffects.map((effect) => ({ ...effect, until: effect.until + ms })),
  };
}

export function isEffectActive(state: GameState, type: TimedEffectType, now: number): boolean {
  return state.activeEffects.some((effect) => effect.type === type && effect.until > now);
}

export function speedFactor(state: GameState, now: number): number {
  return state.activeEffects
    .filter((effect) => effect.type === 'speed' && effect.until > now)
    .reduce((factor, effect) => factor * effect.factor, 1);
}

/** Adds points, honoring the "inverted points" effect. */
export function addPoints(state: GameState, amount: number, now: number): GameState {
  const sign = isEffectActive(state, 'invertPoints', now) ? -1 : 1;
  return { ...state, score: state.score + sign * amount };
}

function withTimedEffect(state: GameState, effect: ActiveEffect): GameState {
  const others = state.activeEffects.filter((active) => active.type !== effect.type);
  return { ...state, activeEffects: [...others, effect] };
}

export function describeEffect(effect: DoorEffect): string {
  switch (effect.type) {
    case 'points':
      return effect.amount >= 0 ? `+${effect.amount} points` : `${effect.amount} points`;
    case 'invertControls':
      return `Commandes inversées ${effect.durationMs / 1000} s`;
    case 'invertPoints':
      return `Points inversés ${effect.durationMs / 1000} s`;
    case 'speed':
      return effect.factor >= 1 ? 'Accélération' : 'Ralentissement';
    case 'teleport':
      return 'Téléportation';
  }
}

export function applyEffect(state: GameState, effect: DoorEffect, now: number): GameState {
  switch (effect.type) {
    case 'points':
      return addPoints(state, effect.amount, now);
    case 'invertControls':
    case 'invertPoints':
      return withTimedEffect(state, {
        type: effect.type,
        until: now + effect.durationMs,
        factor: 1,
      });
    case 'speed':
      return withTimedEffect(state, {
        type: 'speed',
        until: now + effect.durationMs,
        factor: effect.factor,
      });
    case 'teleport':
      return { ...state, camera: { ...state.camera, x: effect.x + 0.5, y: effect.y + 0.5 } };
  }
}

function endsWith(list: readonly string[], suffix: readonly string[]): boolean {
  if (suffix.length === 0 || suffix.length > list.length) return false;
  const offset = list.length - suffix.length;
  return suffix.every((item, i) => list[offset + i] === item);
}

function checkSequences(state: GameState, level: LevelDef, now: number): GameState {
  return level.sequences.reduce((current, sequence) => {
    if (current.triggeredSequences.includes(sequence.id)) return current;
    if (!endsWith(current.doorsOpened, sequence.doors)) return current;
    const next = applyEffect(current, sequence.effect, now);
    return {
      ...next,
      triggeredSequences: [...next.triggeredSequences, sequence.id],
      lastEvent: `Séquence secrète : ${sequence.message}`,
    };
  }, state);
}

/** Opens the door at (x, y): the cell becomes empty, its effect applies and sequences are checked. */
export function openDoor(
  state: GameState,
  level: LevelDef,
  x: number,
  y: number,
  now: number,
): GameState {
  if (state.status !== 'playing') return state;
  const cell = getCell(state.map, x, y);
  if (cell.kind !== 'door' || cell.doorId === undefined) return state;
  const door = level.doors[cell.doorId];
  const opened: GameState = {
    ...state,
    map: clearCell(state.map, x, y),
    doorsOpened: [...state.doorsOpened, cell.doorId],
  };
  if (!door) return { ...opened, lastEvent: 'Porte ouverte.' };
  const affected = applyEffect(opened, door.effect, now);
  return checkSequences(
    {
      ...affected,
      lastEvent: `Porte ${door.year}, ${door.memory}. ${describeEffect(door.effect)}`,
    },
    level,
    now,
  );
}

/** Scanner shot on a breakable wall: opens a shortcut, costs points. */
export function breakWall(state: GameState, x: number, y: number, now: number): GameState {
  if (state.status !== 'playing') return state;
  if (getCell(state.map, x, y).kind !== 'breakable') return state;
  const cleared = { ...state, map: clearCell(state.map, x, y), wallsBroken: state.wallsBroken + 1 };
  return {
    ...addPoints(cleared, -BREAK_WALL_COST, now),
    lastEvent: 'Mur pulvérisé. Raccourci ouvert.',
  };
}

/** Advances time: effect expiry, timer, reaching the exit. */
export function tick(state: GameState, level: LevelDef, now: number): GameState {
  if (state.status !== 'playing') return state;
  const activeEffects = state.activeEffects.filter((effect) => effect.until > now);
  const next =
    activeEffects.length === state.activeEffects.length ? state : { ...state, activeEffects };

  if (getCell(next.map, next.camera.x, next.camera.y).kind === 'exit') {
    const won = addPoints(next, EXIT_BONUS, now);
    return {
      ...won,
      status: 'won',
      endedAt: now,
      lastEvent: `Sortie trouvée : ${END_YEAR}. Souvenirs sauvés.`,
    };
  }
  if (now - next.startedAt >= level.timeLimitMs) {
    return {
      ...next,
      status: 'lost',
      endedAt: now,
      lastEvent: 'Temps écoulé. Souvenirs effacés.',
    };
  }
  return next;
}

/** Advances a frame. A tracked view can look independently from the player's body heading. */
export function stepGame(state: GameState, level: LevelDef, frame: GameFrame) {
  if (state.status !== 'playing') return { state, kiosk: null };
  const { now, dt, previousInput, view } = frame;
  const input = isEffectActive(state, 'invertControls', now)
    ? invertControls(frame.input)
    : frame.input;
  const lookOffset = view?.lookOffset ?? 0;
  const snap = input.turn * (view?.turnStep ?? 0);
  const camera = stepCamera(
    state.map,
    { ...state.camera, angle: state.camera.angle + snap + lookOffset },
    view ? { ...input, turn: 0 } : input,
    dt,
    {
      ...DEFAULT_SPEEDS,
      move: DEFAULT_SPEEDS.move * speedFactor(state, now) * (view?.moveScale ?? 1),
    },
    sceneObjects(level),
  );
  let next = { ...state, camera: { ...camera, angle: normalizeAngle(camera.angle - lookOffset) } };
  let kiosk: string | null = null;
  if (input.action && !previousInput.action) {
    const target = facingCell(next.map, camera, REACH);
    if (target) {
      kiosk = kioskTarget(level, target.cell);
      if (!kiosk) next = openDoor(next, level, target.cellX, target.cellY, now);
    }
  }
  if (input.shoot && !previousInput.shoot) {
    const target = facingCell(next.map, { ...next.camera, angle: camera.angle }, SCANNER_RANGE);
    if (target) next = breakWall(next, target.cellX, target.cellY, now);
  }
  return { state: tick(next, level, now), kiosk };
}

export function elapsedMs(state: GameState, now: number): number {
  return (state.endedAt ?? now) - state.startedAt;
}

/** Final score: points + remaining-time bonus (1 point per remaining second). */
export function finalScore(state: GameState, level: LevelDef): number {
  if (state.status !== 'won' || state.endedAt === null) return state.score;
  const remaining = Math.max(0, level.timeLimitMs - (state.endedAt - state.startedAt));
  return state.score + Math.floor(remaining / 1000);
}

/** Era the player is in: the year of the last door opened, END_YEAR once out. */
export function currentEra(state: GameState, level: LevelDef): number {
  if (state.status === 'won') return END_YEAR;
  const last = state.doorsOpened.at(-1) ?? '';
  return level.doors[last]?.year ?? START_YEAR;
}
