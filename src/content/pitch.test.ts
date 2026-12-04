// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PITCH } from './pitch.ts';

/** Parses a page of the comic as strict XML: a malformed file fails here, not in the browser. */
function loadPage(src: string): Document {
  // Tests run from the repository root (npm test, CI, Toyota factory).
  const text = readFileSync(join(process.cwd(), 'public', src), 'utf8');
  return new DOMParser().parseFromString(text, 'image/svg+xml');
}

describe('planches du pitch', () => {
  it.each(PITCH.pages.map((page, i) => [i + 1, page] as const))(
    'la planche %i est un SVG valide dont les cases sont celles du script',
    (_number, page) => {
      const doc = loadPage(page.src);
      expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);
      const svg = doc.documentElement;
      expect(svg.getAttribute('viewBox')).toBe(`0 0 ${page.width} ${page.height}`);
      expect(svg.querySelector('title')?.textContent).toBeTruthy();
      expect(svg.querySelectorAll('[id^="case-"]')).toHaveLength(page.panels.length);
      page.panels.forEach((panel, i) => {
        const frame = svg.querySelector(`#case-${i + 1}`);
        expect([
          frame?.getAttribute('x'),
          frame?.getAttribute('y'),
          frame?.getAttribute('width'),
          frame?.getAttribute('height'),
        ]).toEqual([panel.x, panel.y, panel.width, panel.height].map(String));
      });
      // Self-contained: nothing loaded from elsewhere (CSP, GDPR).
      expect(svg.querySelectorAll('image, script, foreignObject')).toHaveLength(0);
      expect(svg.querySelectorAll('[href^="http"]')).toHaveLength(0);
    },
  );
});
