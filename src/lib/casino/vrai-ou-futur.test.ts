import { describe, expect, it } from 'vitest';
import type { Invention } from '../../content/inventions.ts';
import { createRng } from '../random.ts';
import {
  STARTING_TOKENS,
  correctGuess,
  createCasino,
  drawCard,
  isBankrupt,
  isValidBet,
  payoutFor,
  placeBet,
} from './vrai-ou-futur.ts';

const PAST: Invention = {
  id: 'p',
  year: 2012,
  roomId: 'espace',
  title: 'Passé',
  description: '',
  status: 'real',
};
const FUTURE: Invention = {
  id: 'f',
  year: 2040,
  roomId: 'espace',
  title: 'Futur',
  description: '',
  status: 'projection',
};

describe('Vrai ou Futur', () => {
  it('démarre avec des jetons et un paquet mélangé', () => {
    const casino = createCasino([PAST, FUTURE], createRng(1));
    expect(casino.tokens).toBe(STARTING_TOKENS);
    expect(casino.deck).toHaveLength(2);
    expect(casino.current).toBeNull();
  });

  it('tire les cartes jusqu’à épuisement', () => {
    let casino = drawCard(createCasino([PAST], createRng(1)));
    expect(casino.current).toBe(PAST);
    casino = drawCard(casino);
    expect(casino.current).toBeNull();
  });

  it('connaît la bonne réponse', () => {
    expect(correctGuess(PAST)).toBe('past');
    expect(correctGuess(FUTURE)).toBe('future');
  });

  it('valide les mises', () => {
    const casino = createCasino([PAST], createRng(1));
    expect(isValidBet(casino, 10)).toBe(true);
    expect(isValidBet(casino, 0)).toBe(false);
    expect(isValidBet(casino, 1.5)).toBe(false);
    expect(isValidBet(casino, STARTING_TOKENS + 1)).toBe(false);
  });

  it('augmente le gain avec la série, plafonné à x3', () => {
    expect(payoutFor(10, 0)).toBe(10);
    expect(payoutFor(10, 1)).toBe(15);
    expect(payoutFor(10, 10)).toBe(30);
  });

  it('gagne puis perd', () => {
    const start = { ...createCasino([], createRng(1)), current: PAST };
    const win = placeBet(start, 'past', 10);
    expect(win.won).toBe(true);
    expect(win.state.tokens).toBe(110);
    expect(win.state.streak).toBe(1);
    const lose = placeBet({ ...win.state, current: FUTURE }, 'past', 110);
    expect(lose.won).toBe(false);
    expect(lose.state.tokens).toBe(0);
    expect(lose.state.streak).toBe(0);
    expect(isBankrupt(lose.state)).toBe(true);
  });

  it('refuse de miser sans carte ou avec une mise invalide', () => {
    const casino = createCasino([], createRng(1));
    expect(() => placeBet(casino, 'past', 10)).toThrow('Aucune carte');
    expect(() => placeBet({ ...casino, current: PAST }, 'past', 0)).toThrow('Mise invalide');
  });
});
