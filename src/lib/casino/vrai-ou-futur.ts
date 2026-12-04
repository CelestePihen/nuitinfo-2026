import { isFromTheFuture, type Invention } from '../../content/inventions.ts';
import type { Rng } from '../random.ts';
import { streakWinnings } from './bets.ts';
import { drawCard, newDeck, type Deck } from './deck.ts';

/**
 * "Réel ou futur ?" — the museum's signature game (CGI challenge).
 * A work is drawn: did it already happen ("past") or is it a memory from the future ("future")?
 * The AI dealer can whisper an answer for a few tokens… and bluffs one time in three.
 */
export type Guess = 'past' | 'future';

export const GUESS_LABEL: Readonly<Record<Guess, string>> = {
  past: 'Déjà arrivé',
  future: 'Pas encore',
};

export interface RealOrFutureState {
  readonly deck: Deck<Invention>;
  readonly current: Invention;
  readonly streak: number;
  readonly round: number;
}

export interface RoundResult<State> {
  readonly state: State;
  readonly won: boolean;
  /** Tokens won (> 0) or lost (< 0). */
  readonly net: number;
}

export function createRealOrFuture(inventions: readonly Invention[], rng: Rng): RealOrFutureState {
  const { card, deck } = drawCard(newDeck(inventions, rng), rng);
  return { deck, current: card, streak: 0, round: 0 };
}

export function correctGuess(invention: Invention): Guess {
  return isFromTheFuture(invention) ? 'future' : 'past';
}

/** Resolves the bet on the current card, then draws the next one. */
export function playRealOrFuture(
  state: RealOrFutureState,
  guess: Guess,
  bet: number,
  rng: Rng,
): RoundResult<RealOrFutureState> {
  const won = correctGuess(state.current) === guess;
  const net = won ? streakWinnings(bet, state.streak) : -bet;
  const { card, deck } = drawCard(state.deck, rng);
  return {
    won,
    net,
    state: { deck, current: card, streak: won ? state.streak + 1 : 0, round: state.round + 1 },
  };
}

/** The dealer's whisper costs a few tokens. */
export const WHISPER_COST = 2;
export const BLUFF_CHANCE = 1 / 3;

export type CroupierMode = 'hint' | 'bluff';

/** The dealer decides alone whether to bluff: the player never knows. */
export function croupierMode(rng: Rng): CroupierMode {
  return rng() < BLUFF_CHANCE ? 'bluff' : 'hint';
}

/** The answer the dealer pushes towards: the right one, or the wrong one when bluffing. */
export function whisperedGuess(invention: Invention, mode: CroupierMode): Guess {
  const right = correctGuess(invention);
  if (mode === 'hint') return right;
  return right === 'past' ? 'future' : 'past';
}

/** Offline whisper, when the AI dealer is unavailable: the game stays playable. */
export function localWhisper(invention: Invention, mode: CroupierMode): string {
  return `Entre nous… je miserais sur « ${GUESS_LABEL[whisperedGuess(invention, mode)]} ».`;
}
