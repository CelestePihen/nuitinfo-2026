import type { Billboard, LabelledTexture } from '../engine/billboards.ts';
import type { Camera } from '../engine/camera.ts';
import type { ColoredArea, FloorDecal, WallSkin } from '../engine/decor.ts';
import type { GridMap } from '../engine/map.ts';

export type DoorEffect =
  | { readonly type: 'points'; readonly amount: number }
  | { readonly type: 'invertControls'; readonly durationMs: number }
  | { readonly type: 'invertPoints'; readonly durationMs: number }
  | { readonly type: 'speed'; readonly factor: number; readonly durationMs: number }
  | { readonly type: 'teleport'; readonly x: number; readonly y: number };

export interface DoorDef {
  readonly id: string;
  /** Era behind the door: every door of the storerooms is a year, the exit is 2046. */
  readonly year: number;
  /** Museum exhibit from that year, recalled when the door opens (see src/content). */
  readonly memory: string;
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

/** Named area of a level (inclusive cell bounds), shown in the HUD and announced by the mascot. */
export interface Zone {
  readonly id: string;
  readonly name: string;
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

/** Purely decorative dressing of a level: nothing here can be inspected. */
export interface LevelDecor {
  /** Props standing on the floor (plants, models); a radius makes them solid. */
  readonly props?: readonly Billboard[];
  readonly floor?: readonly FloorDecal[];
  readonly walls?: readonly WallSkin[];
  /** Fog tint by area (first match), where the player stands. */
  readonly fogs?: readonly ColoredArea[];
  /** Colored areas of the mini-map (one per room). */
  readonly regions?: readonly ColoredArea[];
  /** Textures with painted text, e.g. each door with its year (see doorTextureKey). */
  readonly labels?: readonly LabelledTexture[];
}

export interface LevelDef {
  readonly id: string;
  readonly name: string;
  readonly rows: readonly string[];
  readonly doors: Readonly<Record<string, DoorDef>>;
  readonly sequences: readonly SecretSequence[];
  /** Number.POSITIVE_INFINITY = untimed level (the museum hall). */
  readonly timeLimitMs: number;
  /** First message of the game (defaults to the level name). */
  readonly intro?: string;
  /** Initial view direction, in radians (0 = east, -π/2 = north). */
  readonly startAngle?: number;
  /** What each kiosk (map digit) opens, e.g. { '1': 'accueil' }. */
  readonly kiosks?: Readonly<Record<string, string>>;
  readonly zones?: readonly Zone[];
  readonly objects?: readonly Billboard[];
  readonly decor?: LevelDecor;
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
