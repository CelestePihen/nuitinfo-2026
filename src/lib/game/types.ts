import type { Camera } from '../engine/camera.ts';
import type { GridMap } from '../engine/map.ts';

export type DoorEffect =
  | { readonly type: 'points'; readonly amount: number }
  | { readonly type: 'invertControls'; readonly durationMs: number }
  | { readonly type: 'invertPoints'; readonly durationMs: number }
  | { readonly type: 'speed'; readonly factor: number; readonly durationMs: number }
  | { readonly type: 'teleport'; readonly x: number; readonly y: number };

export interface DoorDef {
  readonly id: string;
  /** Museum themed room behind the door (see src/content/rooms.ts). */
  readonly roomId: string;
  readonly effect: DoorEffect;
  /** Hidden effect: not announced before opening. */
  readonly hidden?: boolean;
}

/** Opening these doors in this order triggers a secret effect. */
export interface SecretSequence {
  readonly id: string;
  readonly doors: readonly string[];
  readonly effect: DoorEffect;
  readonly message: string;
}

export interface LevelDef {
  readonly id: string;
  readonly name: string;
  readonly rows: readonly string[];
  readonly doors: Readonly<Record<string, DoorDef>>;
  readonly sequences: readonly SecretSequence[];
  readonly timeLimitMs: number;
}

export type TimedEffectType = 'invertControls' | 'invertPoints' | 'speed';

export interface ActiveEffect {
  readonly type: TimedEffectType;
  readonly until: number;
  readonly factor: number;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  readonly levelId: string;
  readonly map: GridMap;
  readonly camera: Camera;
  readonly score: number;
  readonly doorsOpened: readonly string[];
  readonly wallsBroken: number;
  readonly triggeredSequences: readonly string[];
  readonly activeEffects: readonly ActiveEffect[];
  readonly startedAt: number;
  readonly endedAt: number | null;
  readonly status: GameStatus;
  /** Latest event, read by the aria-live region and the mascot. */
  readonly lastEvent: string;
}
