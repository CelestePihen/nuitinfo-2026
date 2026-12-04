import { describe, expect, it } from 'vitest';
import { EXHIBITIONS } from './exhibitions.ts';
import { ROOMS } from './rooms.ts';

describe('collections des galeries', () => {
  it('associe deux pièces distinctes à chacune des six salles', () => {
    const sources = new Set<string>();
    for (const { id } of ROOMS) {
      expect(EXHIBITIONS[id]).toHaveLength(2);
      for (const work of EXHIBITIONS[id]) {
        expect(work.invention.roomId).toBe(id);
        expect(work.src).toMatch(/^\/museum\/objects\/.+\.svg$/);
        sources.add(work.src);
      }
    }
    expect(sources.size).toBe(12);
  });
});
