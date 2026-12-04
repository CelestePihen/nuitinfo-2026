import { ROOMS } from '../../content/rooms.ts';
import { pick, type Rng } from '../random.ts';

/**
 * "Machine à souvenirs" — three reels of the museum's rooms plus the 2046 star.
 * Three 2046: jackpot x20 · three identical rooms: x8 · a pair: x1.5 · nothing: lost.
 * Pure luck: it is one game among four, never the only casino mechanic (CGI rules).
 */
export interface ReelSymbol {
  readonly id: string;
  readonly label: string;
  /** Short text shown on the reel (no emoji: the arcade font draws it). */
  readonly glyph: string;
  readonly color: string;
}

export const JACKPOT_ID = '2046';

export const SYMBOLS: readonly ReelSymbol[] = [
  ...ROOMS.map((room) => ({
    id: room.id,
    label: room.name,
    glyph: room.name
      .replace(/^L’|^Le /, '')
      .slice(0, 3)
      .toUpperCase(),
    color: room.color,
  })),
  { id: JACKPOT_ID, label: '2046', glyph: '2046', color: '#fffb96' },
];

export type Reels = readonly [ReelSymbol, ReelSymbol, ReelSymbol];

export const JACKPOT_MULTIPLIER = 20;
export const TRIPLE_MULTIPLIER = 8;
export const PAIR_MULTIPLIER = 1.5;

export function spinReels(rng: Rng): Reels {
  return [pick(rng, SYMBOLS), pick(rng, SYMBOLS), pick(rng, SYMBOLS)];
}

export type Combination = 'jackpot' | 'triple' | 'pair' | 'none';

export function combination(reels: Reels): Combination {
  const ids = new Set(reels.map((symbol) => symbol.id));
  if (ids.size === 1) return reels[0].id === JACKPOT_ID ? 'jackpot' : 'triple';
  return ids.size === 2 ? 'pair' : 'none';
}

const MULTIPLIER: Readonly<Record<Combination, number>> = {
  jackpot: JACKPOT_MULTIPLIER,
  triple: TRIPLE_MULTIPLIER,
  pair: PAIR_MULTIPLIER,
  none: 0,
};

/** Net result: the bet is paid back times the multiplier, minus the bet itself. */
export function slotNet(bet: number, reels: Reels): number {
  return Math.floor(bet * MULTIPLIER[combination(reels)]) - bet;
}

export const COMBINATION_LABEL: Readonly<Record<Combination, string>> = {
  jackpot: 'Jackpot 2046 !',
  triple: 'Trois identiques !',
  pair: 'Une paire.',
  none: 'Rien.',
};
