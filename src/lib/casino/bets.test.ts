import { describe, expect, it } from 'vitest';
import {
  addChip,
  chipPiles,
  defaultBet,
  formatNet,
  isValidBet,
  streakMultiplier,
  streakWinnings,
} from './bets.ts';

describe('mises', () => {
  it('valide une mise entière, positive et couverte par les jetons', () => {
    expect(isValidBet(10, 10)).toBe(true);
    expect(isValidBet(10, 0)).toBe(false);
    expect(isValidBet(10, 11)).toBe(false);
    expect(isValidBet(10, 1.5)).toBe(false);
  });

  it('empile les jetons sans dépasser la bourse', () => {
    expect(addChip(0, 5, 100)).toBe(5);
    expect(addChip(20, 25, 30)).toBe(30);
    expect(addChip(3, -10, 30)).toBe(0);
    expect(defaultBet(100)).toBe(10);
    expect(defaultBet(4)).toBe(4);
    expect(defaultBet(-1)).toBe(0);
  });

  it('multiplie les gains d’une série, plafonnés à x3', () => {
    expect(streakMultiplier(0)).toBe(1);
    expect(streakMultiplier(2)).toBe(2);
    expect(streakMultiplier(10)).toBe(3);
    expect(streakMultiplier(-3)).toBe(1);
    expect(streakWinnings(10, 1)).toBe(15);
  });

  it('répartit les jetons en piles pour les dessiner', () => {
    expect(chipPiles(137)).toEqual([
      { value: 100, count: 1, shown: 1 },
      { value: 25, count: 1, shown: 1 },
      { value: 5, count: 2, shown: 2 },
      { value: 1, count: 2, shown: 2 },
    ]);
    expect(chipPiles(1000, 4)).toEqual([{ value: 100, count: 10, shown: 4 }]);
    expect(chipPiles(0)).toEqual([]);
  });

  it('écrit un gain ou une perte', () => {
    expect(formatNet(12)).toBe('+12 jetons');
    expect(formatNet(-5)).toBe('-5 jetons');
    expect(formatNet(1)).toBe('+1 jeton');
    expect(formatNet(0)).toBe('0 jeton');
  });
});
