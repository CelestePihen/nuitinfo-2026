/**
 * SI4P pitch played as the site intro: a talking comic (SVG pages + voice-over).
 * Rules: 170 to 180 seconds, no slideshow, sound never required (captions always shown).
 * The pages sit side by side; a camera glides from panel to panel (see camera.ts).
 */
import { readJson, writeJson, type KeyValueStorage } from '../storage.ts';

export interface PitchRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A panel of a page, in the page's SVG units (same numbers as the `case-N` frame in the file). */
export interface PitchPanel extends PitchRect {
  /** Short description of the panel for screen readers. */
  readonly alt: string;
}

/** A comic page: one SVG file served from public/pitch/, its size (viewBox) and its panels. */
export interface PitchPage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** Description of the whole page, read when the camera shows it entirely. */
  readonly alt: string;
  readonly panels: readonly PitchPanel[];
}

export interface PitchCue {
  /** Start time, in seconds. */
  readonly start: number;
  /** Index of the page the camera looks at. */
  readonly page: number;
  /** Index of the panel in that page, or null to show the whole page. */
  readonly panel: number | null;
  /** Voice-over line, always displayed as a caption. */
  readonly text: string;
}

export interface PitchScript {
  /** Total length, in seconds. */
  readonly duration: number;
  /**
   * Voice-over and its WebVTT captions (always delivered together), from public/pitch/, with the
   * credit of the music mixed under it (shown on the title screen, as its licence asks).
   * null while not recorded yet: the on-screen captions then play on their own clock.
   */
  readonly audio: {
    readonly src: string;
    readonly captions: string;
    readonly credit: string;
  } | null;
  /** true while the official pitch is not delivered: shows a "draft" tag. */
  readonly draft: boolean;
  readonly pages: readonly PitchPage[];
  readonly cues: readonly PitchCue[];
}

export const PITCH_MIN_SECONDS = 170;
export const PITCH_MAX_SECONDS = 180;
/** Space between two pages laid side by side, in page units. */
export const PAGE_GAP = 120;

export function isPitchLengthValid(script: PitchScript): boolean {
  return script.duration >= PITCH_MIN_SECONDS && script.duration <= PITCH_MAX_SECONDS;
}

/** Everything wrong with a script (empty when it can be played): length, order, references. */
export function pitchProblems(script: PitchScript): string[] {
  const problems: string[] = [];
  if (!isPitchLengthValid(script)) {
    problems.push(`durée ${script.duration} s hors de ${PITCH_MIN_SECONDS}-${PITCH_MAX_SECONDS} s`);
  }
  script.cues.forEach((cue, i) => {
    const previous = script.cues[i - 1];
    if (previous && previous.start >= cue.start)
      problems.push(`réplique ${i + 1} : pas dans l’ordre`);
    if (cue.start < 0 || cue.start >= script.duration) {
      problems.push(`réplique ${i + 1} : hors du pitch`);
    }
    const page = script.pages[cue.page];
    if (!page) problems.push(`réplique ${i + 1} : planche ${cue.page} inconnue`);
    else if (cue.panel !== null && !page.panels[cue.panel]) {
      problems.push(`réplique ${i + 1} : case ${cue.panel} inconnue`);
    }
  });
  return problems;
}

/** Index of the cue playing at `seconds` (the first one before it starts). */
export function cueIndexAt(script: PitchScript, seconds: number): number {
  let index = 0;
  script.cues.forEach((cue, i) => {
    if (cue.start <= seconds) index = i;
  });
  return index;
}

/** Left edge of each page once laid side by side, in page units. */
export function pageOffsets(pages: readonly PitchPage[]): number[] {
  let x = 0;
  return pages.map((page) => {
    const offset = x;
    x += page.width + PAGE_GAP;
    return offset;
  });
}

/** Size of the strip holding every page. */
export function worldSize(pages: readonly PitchPage[]): { width: number; height: number } {
  return {
    width: Math.max(0, pages.reduce((sum, page) => sum + page.width + PAGE_GAP, 0) - PAGE_GAP),
    height: Math.max(0, ...pages.map((page) => page.height)),
  };
}

export interface PitchShot {
  /** What the camera frames, in strip units. */
  readonly rect: PitchRect;
  readonly alt: string;
}

/** What the camera shows for a cue: one panel, or the whole page. */
export function shotFor(script: PitchScript, cue: PitchCue): PitchShot {
  const page = script.pages[cue.page];
  if (!page) return { rect: { x: 0, y: 0, ...worldSize(script.pages) }, alt: '' };
  const offset = pageOffsets(script.pages)[cue.page] ?? 0;
  const panel = cue.panel === null ? undefined : page.panels[cue.panel];
  if (!panel) {
    return { rect: { x: offset, y: 0, width: page.width, height: page.height }, alt: page.alt };
  }
  return {
    rect: { x: offset + panel.x, y: panel.y, width: panel.width, height: panel.height },
    alt: panel.alt,
  };
}

/** m:ss, e.g. 175 → "2:55". */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export const PITCH_STORAGE_KEY = 'musee2046.pitch.v1';

/** "Ne plus afficher": an explicit choice of the visitor, stored locally (see docs/RGPD.md). */
export function loadSkipPitch(storage: KeyValueStorage | null): boolean {
  return readJson(storage, PITCH_STORAGE_KEY)?.skip === true;
}

export function saveSkipPitch(storage: KeyValueStorage | null, skip: boolean): boolean {
  return writeJson(storage, PITCH_STORAGE_KEY, { skip });
}
