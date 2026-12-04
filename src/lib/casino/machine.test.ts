import { describe, expect, it } from 'vitest';
import { createRng } from '../random.ts';
import {
  COMBINATION_LABEL,
  JACKPOT_ID,
  SYMBOLS,
  combination,
  slotNet,
  spinReels,
  type Reels,
} from './machine.ts';

const symbol = (id: string) => SYMBOLS.find((candidate) => candidate.id === id) as Reels[0];

describe('Machine à souvenirs', () => {
  it('a un symbole par salle plus l’étoile 2046', () => {
    expect(SYMBOLS).toHaveLength(6);
    expect(SYMBOLS.map((candidate) => candidate.glyph)).toEqual([
      'COS',
      'VIV',
      'INT',
      'PLA',
      'AGO',
      '2046',
    ]);
    const reels = spinReels(createRng(5));
    expect(reels).toHaveLength(3);
  });

  it('paie le jackpot, le brelan et la paire', () => {
    const star = symbol(JACKPOT_ID);
    const cosmos = symbol('cosmos');
    const agora = symbol('agora');
    expect(combination([star, star, star])).toBe('jackpot');
    expect(slotNet(10, [star, star, star])).toBe(190);
    expect(combination([cosmos, cosmos, cosmos])).toBe('triple');
    expect(slotNet(10, [cosmos, cosmos, cosmos])).toBe(70);
    expect(combination([cosmos, agora, cosmos])).toBe('pair');
    expect(slotNet(10, [cosmos, agora, cosmos])).toBe(5);
    expect(slotNet(1, [cosmos, agora, cosmos])).toBe(0);
    expect(combination([cosmos, agora, star])).toBe('none');
    expect(slotNet(10, [cosmos, agora, star])).toBe(-10);
    expect(COMBINATION_LABEL.jackpot).toContain('2046');
  });

  it('garde un avantage léger à la maison sur la durée', () => {
    const rng = createRng(21);
    let total = 0;
    for (let i = 0; i < 4000; i++) total += slotNet(10, spinReels(rng));
    expect(total).toBeLessThan(0);
  });
});
