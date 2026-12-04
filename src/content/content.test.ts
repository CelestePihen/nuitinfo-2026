import { describe, expect, it } from 'vitest';
import { CURRENT_EDITION, EDITIONS, editionsByRoom, ordinal } from './editions.ts';
import { INVENTIONS, getInvention, inventionsByRoom, isFromTheFuture } from './inventions.ts';
import { ROOMS, getRoom } from './rooms.ts';

describe('contenu du musée', () => {
  it('reprend les 53 réussites du tableau, de 2006 à 2046, avec des identifiants uniques', () => {
    expect(INVENTIONS).toHaveLength(53);
    const years = INVENTIONS.map((invention) => invention.year);
    expect(Math.min(...years)).toBe(2006);
    expect(Math.max(...years)).toBe(2046);
    expect(new Set(INVENTIONS.map((invention) => invention.id)).size).toBe(INVENTIONS.length);
  });

  it('a cinq salles et range chaque invention dans une salle existante', () => {
    expect(ROOMS.map((room) => room.id)).toEqual([
      'cosmos',
      'vivant',
      'intelligences',
      'planete',
      'agora',
    ]);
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
    for (const invention of INVENTIONS)
      expect(isFromTheFuture(invention)).toBe(invention.year > 2026);
  });
});

describe('collection insolite : les sujets de la Nuit de l’Info', () => {
  it('couvre chaque édition de 2007 à 2025, sans trou', () => {
    expect(EDITIONS).toHaveLength(19);
    EDITIONS.forEach((edition, index) => {
      expect(edition.edition).toBe(index + 1);
      expect(edition.year).toBe(2007 + index);
      expect(getRoom(edition.roomId)).toBeDefined();
    });
    expect(CURRENT_EDITION.edition).toBe(EDITIONS.length + 1);
  });

  it('expose chaque salle avec ses éditions dans l’ordre', () => {
    const total = ROOMS.reduce((sum, room) => sum + editionsByRoom(room.id).length, 0);
    expect(total).toBe(EDITIONS.length);
    for (const room of ROOMS) expect(editionsByRoom(room.id).length).toBeGreaterThan(0);
    expect(editionsByRoom('cosmos').map((edition) => edition.year)).toEqual([2018]);
  });

  it('écrit les ordinaux à la française', () => {
    expect(ordinal(1)).toBe('1re');
    expect(ordinal(20)).toBe('20e');
  });
});
