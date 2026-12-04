import type { Invention } from '../../content/inventions.ts';
import type { Rng } from '../random.ts';
import { streakWinnings } from './bets.ts';
import { drawCard, newDeck, type Deck } from './deck.ts';
import type { RoundResult } from './vrai-ou-futur.ts';

/**
 * "Plus tôt ou plus tard ?" — higher or lower, on the years of the museum's works.
 * The current work shows its year: is the next one older or more recent? Same year: you win.
 */
export type Order = 'earlier' | 'later';

export const ORDER_LABEL: Readonly<Record<Order, string>> = {
  earlier: 'Plus tôt',
  later: 'Plus tard',
};

export interface EarlierLaterState {
  readonly deck: Deck<Invention>;
  readonly current: Invention;
  readonly streak: number;
  readonly round: number;
}

export interface EarlierLaterResult extends RoundResult<EarlierLaterState> {
  /** The work that was revealed (it becomes the current one). */
  readonly revealed: Invention;
}

export function createEarlierLater(inventions: readonly Invention[], rng: Rng): EarlierLaterState {
  const { card, deck } = drawCard(newDeck(inventions, rng), rng);
  return { deck, current: card, streak: 0, round: 0 };
}

export function isRightOrder(current: Invention, next: Invention, guess: Order): boolean {
  if (next.year === current.year) return true;
  return guess === (next.year < current.year ? 'earlier' : 'later');
}

export function playEarlierLater(
  state: EarlierLaterState,
  guess: Order,
  bet: number,
  rng: Rng,
): EarlierLaterResult {
  const { card, deck } = drawCard(state.deck, rng);
  const won = isRightOrder(state.current, card, guess);
  return {
    won,
    net: won ? streakWinnings(bet, state.streak) : -bet,
    revealed: card,
    state: { deck, current: card, streak: won ? state.streak + 1 : 0, round: state.round + 1 },
  };
}
