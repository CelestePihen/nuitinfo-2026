import { describe, expect, it } from 'vitest';
import type { Invention } from '../../content/inventions.ts';
import { createRng } from '../random.ts';
import { drawCard, newDeck } from './deck.ts';

const work = (id: string, year: number): Invention => ({
  id,
  year,
  roomId: 'cosmos',
  title: id,
  description: '',
  status: year > 2026 ? 'projection' : 'real',
});

describe('paquet de cartes', () => {
  it('se remélange quand il est vide', () => {
    const rng = createRng(1);
    let deck = newDeck([work('a', 2010)], rng);
    const first = drawCard(deck, rng);
    deck = first.deck;
    expect(deck.cards).toHaveLength(0);
    expect(drawCard(deck, rng).card.id).toBe('a');
    expect(() => newDeck([], rng)).toThrow('vide');
  });
});
