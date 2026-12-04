import { describe, expect, it } from 'vitest';
import { EXHIBITIONS, artworkOf } from './exhibitions.ts';
import { ROOMS } from './rooms.ts';

describe('collections des galeries', () => {
  it('expose au moins une pièce de la salle dans chacune des cinq galeries', () => {
    const sources = new Set<string>();
    let count = 0;
    for (const { id } of ROOMS) {
      expect(EXHIBITIONS[id].length).toBeGreaterThan(0);
      for (const work of EXHIBITIONS[id]) {
        expect(work.invention.roomId).toBe(id);
        expect(work.src).toMatch(/^\/museum\/objects\/.+\.svg$/);
        sources.add(work.src);
        count++;
      }
    }
    expect(sources.size).toBe(count);
  });

  it('retrouve l’illustration d’une œuvre exposée', () => {
    expect(artworkOf('2019-image-d-un-trou-noir')).toBe('/museum/objects/black-hole.svg');
    expect(artworkOf('2018-rgpd')).toBe('/museum/objects/data-shield.svg');
    expect(artworkOf('2006-vaccin-contre-le-hpv')).toBeUndefined();
  });
});
