import { isFromTheFuture, type Invention } from '../../content/inventions.ts';
import { shuffle, type Rng } from '../random.ts';

/**
 * "Past or Future?" — the museum casino mechanic (CGI challenge).
 * The player bets play tokens (no real money): did the drawn invention
 * already happen ("past") or is it a memory from the future ("future")?
 */
export type Guess = 'past' | 'future';

export interface CasinoState {
  readonly tokens: number;
  readonly deck: readonly Invention[];
  readonly current: Invention | null;
  readonly streak: number;
  readonly round: number;
}

export interface BetResult {
  readonly state: CasinoState;
  readonly won: boolean;
  readonly payout: number;
}

export const STARTING_TOKENS = 100;
export const MIN_BET = 1;

export function createCasino(inventions: readonly Invention[], rng: Rng): CasinoState {
  return {
    tokens: STARTING_TOKENS,
    deck: shuffle(rng, inventions),
    current: null,
    streak: 0,
    round: 0,
  };
}

export function drawCard(state: CasinoState): CasinoState {
  const [current, ...deck] = state.deck;
  return { ...state, current: current ?? null, deck };
}

export function isValidBet(state: CasinoState, bet: number): boolean {
  return Number.isInteger(bet) && bet >= MIN_BET && bet <= state.tokens;
}

/** Payout: the bet, +50% per consecutive correct answer (streak capped at x3). */
export function payoutFor(bet: number, streak: number): number {
  const multiplier = Math.min(3, 1 + streak * 0.5);
  return Math.floor(bet * multiplier);
}

export function correctGuess(invention: Invention): Guess {
  return isFromTheFuture(invention) ? 'future' : 'past';
}

export function placeBet(state: CasinoState, guess: Guess, bet: number): BetResult {
  if (!state.current) throw new Error('Aucune carte tirée');
  if (!isValidBet(state, bet)) throw new Error('Mise invalide');
  const won = correctGuess(state.current) === guess;
  const payout = won ? payoutFor(bet, state.streak) : -bet;
  return {
    won,
    payout,
    state: {
      ...state,
      tokens: state.tokens + payout,
      streak: won ? state.streak + 1 : 0,
      round: state.round + 1,
      current: null,
    },
  };
}

export function isBankrupt(state: CasinoState): boolean {
  return state.tokens < MIN_BET;
}
