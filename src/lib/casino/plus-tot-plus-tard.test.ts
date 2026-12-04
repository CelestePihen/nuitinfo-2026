import { describe, expect, it } from 'vitest';
import type { Invention } from '../../content/inventions.ts';
import { createRng } from '../random.ts';
import { createEarlierLater, isRightOrder, playEarlierLater } from './plus-tot-plus-tard.ts';

const work = (id: string, year: number): Invention => ({
  id,
  year,
  roomId: 'cosmos',
  title: id,
  description: '',
  status: year > 2026 ? 'projection' : 'real',
});

describe('Plus tôt ou plus tard ?', () => {
  it('compare les années, l’égalité fait gagner', () => {
    expect(isRightOrder(work('a', 2020), work('b', 2010), 'earlier')).toBe(true);
    expect(isRightOrder(work('a', 2020), work('b', 2030), 'earlier')).toBe(false);
    expect(isRightOrder(work('a', 2020), work('b', 2030), 'later')).toBe(true);
    expect(isRightOrder(work('a', 2020), work('b', 2020), 'later')).toBe(true);
  });

  it('révèle la carte suivante, qui devient la carte en jeu', () => {
    const rng = createRng(3);
    const start = createEarlierLater([work('a', 2010), work('b', 2030)], rng);
    const guess = start.current.year === 2010 ? 'later' : 'earlier';
    const win = playEarlierLater(start, guess, 10, rng);
    expect(win).toMatchObject({ won: true, net: 10 });
    expect(win.state.current).toBe(win.revealed);
    expect(win.state.streak).toBe(1);
    const lose = playEarlierLater(
      { ...win.state, current: work('c', 2046) },
      'later',
      10,
      createRng(9),
    );
    expect(lose).toMatchObject({ won: false, net: -10 });
    expect(lose.state.streak).toBe(0);
  });
});
