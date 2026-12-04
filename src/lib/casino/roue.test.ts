import { describe, expect, it } from 'vitest';
import { INVENTIONS, type Invention } from '../../content/inventions.ts';
import { createRng } from '../random.ts';
import {
  ERAS,
  describeBet,
  eraOf,
  sideOf,
  spinWheel,
  wheelGradient,
  wheelNet,
  wheelWins,
  type Spin,
} from './roue.ts';

const work = (id: string, year: number): Invention => ({
  id,
  year,
  roomId: 'cosmos',
  title: id,
  description: '',
  status: year > 2026 ? 'projection' : 'real',
});

describe('Roue du temps', () => {
  it('range chaque année du musée dans une époque', () => {
    for (const invention of INVENTIONS) expect(eraOf(invention.year)).toBeDefined();
    expect(eraOf(2050)).toBeUndefined();
    expect(sideOf(ERAS[1] as (typeof ERAS)[number])).toBe('hier');
    expect(sideOf(ERAS[2] as (typeof ERAS)[number])).toBe('demain');
  });

  it('s’arrête sur une œuvre de l’époque tirée, sous le pointeur', () => {
    const rng = createRng(11);
    const eras = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const spin = spinWheel(rng, INVENTIONS);
      eras.add(spin.era.id);
      expect(eraOf(spin.invention.year)).toBe(spin.era);
      expect(spin.angle % 90).toBe(45);
      expect(spin.angle).toBeGreaterThan(360 * 4);
    }
    expect(eras.size).toBe(ERAS.length);
    // A collection without works of the drawn era still returns a work.
    expect(spinWheel(createRng(1), [work('seul', 2045)]).invention.id).toBe('seul');
  });

  it('paie x4 sur l’époque et x2 sur hier ou demain', () => {
    const spin: Spin = { era: ERAS[0] as Spin['era'], invention: work('a', 2009), angle: 0 };
    expect(wheelWins({ kind: 'era', era: '2006-2015' }, spin)).toBe(true);
    expect(wheelNet({ kind: 'era', era: '2006-2015' }, 10, spin)).toBe(30);
    expect(wheelNet({ kind: 'era', era: '2036-2046' }, 10, spin)).toBe(-10);
    expect(wheelNet({ kind: 'side', side: 'hier' }, 10, spin)).toBe(10);
    expect(wheelNet({ kind: 'side', side: 'demain' }, 10, spin)).toBe(-10);
    expect(describeBet({ kind: 'side', side: 'demain' })).toContain('2026-2046');
    expect(describeBet({ kind: 'era', era: '2016-2025' })).toBe('2016-2025');
    expect(wheelGradient()).toMatch(/^conic-gradient\(#01cdfe 0deg 90deg, /);
  });
});
