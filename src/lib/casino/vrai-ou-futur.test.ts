import { describe, expect, it } from 'vitest';
import type { Invention } from '../../content/inventions.ts';
import { createRng } from '../random.ts';
import {
  BLUFF_CHANCE,
  correctGuess,
  createRealOrFuture,
  croupierMode,
  localWhisper,
  playRealOrFuture,
  whisperedGuess,
} from './vrai-ou-futur.ts';

const PAST: Invention = {
  id: 'p',
  year: 2012,
  roomId: 'cosmos',
  title: 'Passé',
  description: '',
  status: 'real',
};
const FUTURE: Invention = {
  id: 'f',
  year: 2040,
  roomId: 'cosmos',
  title: 'Futur',
  description: '',
  status: 'projection',
};

describe('Réel ou futur ?', () => {
  it('tire une première carte du paquet', () => {
    const game = createRealOrFuture([PAST, FUTURE], createRng(1));
    expect([PAST, FUTURE]).toContain(game.current);
    expect(game.deck.cards).toHaveLength(1);
    expect(game.streak).toBe(0);
  });

  it('connaît la bonne réponse', () => {
    expect(correctGuess(PAST)).toBe('past');
    expect(correctGuess(FUTURE)).toBe('future');
  });

  it('gagne avec une série, perd la mise sinon, et ne manque jamais de cartes', () => {
    const rng = createRng(4);
    const game = { ...createRealOrFuture([PAST], rng), current: PAST };
    const win = playRealOrFuture(game, 'past', 10, rng);
    expect(win).toMatchObject({ won: true, net: 10 });
    expect(win.state.streak).toBe(1);
    expect(win.state.current).toBe(PAST);
    const second = playRealOrFuture(win.state, 'past', 10, rng);
    expect(second.net).toBe(15);
    const lose = playRealOrFuture(second.state, 'future', 10, rng);
    expect(lose).toMatchObject({ won: false, net: -10 });
    expect(lose.state).toMatchObject({ streak: 0, round: 3 });
  });

  it('fait bluffer le croupier une fois sur trois environ', () => {
    const rng = createRng(7);
    const modes = Array.from({ length: 600 }, () => croupierMode(rng));
    const bluffs = modes.filter((mode) => mode === 'bluff').length / modes.length;
    expect(bluffs).toBeGreaterThan(BLUFF_CHANCE - 0.08);
    expect(bluffs).toBeLessThan(BLUFF_CHANCE + 0.08);
  });

  it('souffle la bonne réponse, ou la mauvaise quand il bluffe', () => {
    expect(whisperedGuess(PAST, 'hint')).toBe('past');
    expect(whisperedGuess(PAST, 'bluff')).toBe('future');
    expect(whisperedGuess(FUTURE, 'bluff')).toBe('past');
    expect(localWhisper(FUTURE, 'hint')).toContain('Pas encore');
    expect(localWhisper(FUTURE, 'bluff')).toContain('Déjà arrivé');
  });
});
