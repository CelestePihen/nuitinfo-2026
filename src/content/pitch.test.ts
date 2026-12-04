// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PITCH } from './pitch.ts';

// Tests run from the repository root (npm test, CI, Toyota factory).
const publicFile = (src: string) => join(process.cwd(), 'public', src);

/** Parses a page of the comic as strict XML: a malformed file fails here, not in the browser. */
function loadPage(src: string): Document {
  return new DOMParser().parseFromString(readFileSync(publicFile(src), 'utf8'), 'image/svg+xml');
}

/** "00:01:23.450" → 83.45 (rounded to the millisecond, so it compares equal to the script). */
const vttSeconds = (stamp: string) =>
  Math.round(stamp.split(':').reduce((total, part) => total * 60 + Number(part), 0) * 1000) / 1000;

describe('voix off du pitch', () => {
  const audio = PITCH.audio;

  it('est livrée : fichier son et sous-titres dans public/', () => {
    expect(PITCH.draft).toBe(false);
    expect(audio).not.toBeNull();
    expect(existsSync(publicFile(audio?.src ?? ''))).toBe(true);
  });

  it('a des sous-titres WebVTT identiques au script (temps et texte)', () => {
    const [header = '', ...blocks] = readFileSync(publicFile(audio?.captions ?? ''), 'utf8')
      .trim()
      .split('\n\n');
    expect(header).toBe('WEBVTT');
    const cues = blocks.map((block) => {
      const [, timing = '', ...text] = block.split('\n');
      const [from = '', to = ''] = timing.split(' --> ');
      return { start: vttSeconds(from), end: vttSeconds(to), text: text.join('\n') };
    });
    expect(cues.map(({ start, text }) => ({ start, text }))).toEqual(
      PITCH.cues.map(({ start, text }) => ({ start, text })),
    );
    expect(cues.at(-1)?.end).toBe(PITCH.duration);
  });
});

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
