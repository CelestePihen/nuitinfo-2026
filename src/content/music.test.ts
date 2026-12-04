import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TRACKS } from './music.ts';

describe('musiques du musée', () => {
  it('chaque morceau existe dans public/ et a un identifiant unique', () => {
    expect(TRACKS.length).toBeGreaterThan(1);
    expect(new Set(TRACKS.map((track) => track.id)).size).toBe(TRACKS.length);
    for (const track of TRACKS) {
      // Tests run from the repository root (npm test, CI, Toyota factory).
      expect(existsSync(join(process.cwd(), 'public', track.src))).toBe(true);
    }
  });
});
