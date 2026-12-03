import { describe, expect, it } from 'vitest';
import { createRng, pick, randomInt, randomSeed, shuffle } from './random.ts';

describe('random', () => {
  it('est déterministe pour une même graine', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('produit des valeurs dans [0, 1[', () => {
    const rng = createRng(7);
    for (let i = 0; i < 1000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('randomInt reste dans les bornes incluses', () => {
    const rng = createRng(1);
    const values = new Set(Array.from({ length: 500 }, () => randomInt(rng, 1, 3)));
    expect([...values].toSorted()).toEqual([1, 2, 3]);
  });

  it('pick choisit un élément et refuse une liste vide', () => {
    const rng = createRng(3);
    expect(['a', 'b']).toContain(pick(rng, ['a', 'b']));
    expect(() => pick(rng, [])).toThrow('liste vide');
  });

  it('shuffle garde les mêmes éléments sans modifier la source', () => {
    const source = [1, 2, 3, 4, 5];
    const mixed = shuffle(createRng(9), source);
    expect(mixed).toHaveLength(5);
    expect(mixed.toSorted()).toEqual(source);
    expect(source).toEqual([1, 2, 3, 4, 5]);
  });

  it('randomSeed renvoie un entier 32 bits', () => {
    const seed = randomSeed();
    expect(Number.isInteger(seed)).toBe(true);
    expect(seed).toBeGreaterThanOrEqual(0);
  });
});
