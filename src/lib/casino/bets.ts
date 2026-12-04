/**
 * Bets of the Grand Time Casino, shared by every game. Play tokens only: no real money.
 */
export const MIN_BET = 1;

/** Chips the player clicks to build a bet. */
export const BET_CHIPS = [1, 5, 10, 25] as const;

/** Chip values used to draw a pile of tokens, biggest first. */
export const CHIP_VALUES = [100, 25, 5, 1] as const;

export type ChipValue = (typeof CHIP_VALUES)[number];

export function isValidBet(tokens: number, bet: number): boolean {
  return Number.isInteger(bet) && bet >= MIN_BET && bet <= tokens;
}

/** Adds a chip to the bet, never beyond what the player owns. */
export function addChip(bet: number, chip: number, tokens: number): number {
  return Math.max(0, Math.min(tokens, bet + chip));
}

/** Bet to propose by default: 10, or everything left when poorer. */
export function defaultBet(tokens: number): number {
  return Math.max(0, Math.min(10, tokens));
}

/** +50 % per correct answer in a row, capped at x3. */
export function streakMultiplier(streak: number): number {
  return Math.min(3, 1 + Math.max(0, streak) * 0.5);
}

/** Tokens won on a correct answer (the bet itself is kept). */
export function streakWinnings(bet: number, streak: number): number {
  return Math.floor(bet * streakMultiplier(streak));
}

export interface ChipPile {
  readonly value: ChipValue;
  readonly count: number;
  /** Chips actually drawn (a pile never grows taller than `maxShown`). */
  readonly shown: number;
}

/** Splits tokens into piles of chips, biggest value first (to draw the wallet). */
export function chipPiles(tokens: number, maxShown = 8): ChipPile[] {
  let rest = Math.max(0, Math.floor(tokens));
  const piles: ChipPile[] = [];
  for (const value of CHIP_VALUES) {
    const count = Math.floor(rest / value);
    rest -= count * value;
    if (count > 0) piles.push({ value, count, shown: Math.min(count, maxShown) });
  }
  return piles;
}

/** "+12 jetons", "-5 jetons", "0 jeton". */
export function formatNet(net: number): string {
  const sign = net > 0 ? '+' : '';
  return `${sign}${net} ${Math.abs(net) > 1 ? 'jetons' : 'jeton'}`;
}
