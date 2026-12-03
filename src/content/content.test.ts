import { describe, expect, it } from 'vitest';
import { INVENTIONS, getInvention, inventionsByRoom, isFromTheFuture } from './inventions.ts';
import { ROOMS, getRoom } from './rooms.ts';

describe('contenu du musée', () => {
  it('couvre 2006 à 2046 avec des identifiants uniques', () => {
    const years = INVENTIONS.map((invention) => invention.year);
    expect(Math.min(...years)).toBe(2006);
    expect(Math.max(...years)).toBe(2046);
    expect(new Set(INVENTIONS.map((invention) => invention.id)).size).toBe(INVENTIONS.length);
  });

  it('range chaque invention dans une salle existante', () => {
    for (const invention of INVENTIONS) expect(getRoom(invention.roomId)).toBeDefined();
    expect(getRoom('cave')).toBeUndefined();
  });

  it('trie les salles chronologiquement', () => {
    for (const room of ROOMS) {
      const years = inventionsByRoom(room.id).map((invention) => invention.year);
      expect(years).toEqual(years.toSorted((a, b) => a - b));
      expect(years.length).toBeGreaterThan(0);
    }
  });

  it('distingue le passé du futur', () => {
    const first = INVENTIONS[0];
    expect(first && getInvention(first.id)).toBe(first);
    expect(getInvention('inconnue')).toBeUndefined();
    expect(INVENTIONS.filter(isFromTheFuture).every((invention) => invention.year > 2026)).toBe(
      true,
    );
  });
});
