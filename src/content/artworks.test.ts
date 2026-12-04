// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EXHIBITIONS } from './exhibitions.ts';
import { ROOMS } from './rooms.ts';

/** Tests run from the project root (vitest's working directory). */
const file = (src: string) => join(process.cwd(), 'public', src);

describe('illustrations des stands', () => {
  const works = ROOMS.flatMap((room) => EXHIBITIONS[room.id]);

  it('existent pour chaque œuvre exposée et sont des SVG valides', () => {
    expect(works).toHaveLength(25);
    for (const { src } of works) {
      expect({ src, present: existsSync(file(src)) }).toEqual({ src, present: true });
      const doc = new DOMParser().parseFromString(readFileSync(file(src), 'utf8'), 'image/svg+xml');
      expect({ src, error: doc.querySelector('parsererror') !== null }).toEqual({
        src,
        error: false,
      });
      const svg = doc.documentElement;
      expect(svg.getAttribute('viewBox')).toBe('0 0 160 160');
    }
  });

  it('posent toutes leur objet sur le même socle, sans ressource externe', () => {
    for (const { src } of works) {
      const text = readFileSync(file(src), 'utf8');
      expect(text).toContain('M24 133h112v17l-13 8H38l-14-8z');
      expect(text).not.toMatch(/href=|url\((?!#)|<script|<text/);
    }
  });
});
