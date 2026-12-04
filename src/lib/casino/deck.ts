import { shuffle, type Rng } from '../random.ts';

/** A shuffled deck that reshuffles its pool when it runs out: games never end for lack of cards. */
export interface Deck<T> {
  readonly pool: readonly T[];
  readonly cards: readonly T[];
}

export function newDeck<T>(pool: readonly T[], rng: Rng): Deck<T> {
  if (pool.length === 0) throw new Error('Paquet vide');
  return { pool, cards: shuffle(rng, pool) };
}

export function drawCard<T>(deck: Deck<T>, rng: Rng): { card: T; deck: Deck<T> } {
  const cards = deck.cards.length > 0 ? deck.cards : shuffle(rng, deck.pool);
  const [card, ...rest] = cards;
  return { card: card as T, deck: { pool: deck.pool, cards: rest } };
}
