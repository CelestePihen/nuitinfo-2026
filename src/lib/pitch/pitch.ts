/**
 * SI4P pitch played as the site intro: a talking comic (SVG panels + voice-over).
 * Rules: 170 to 180 seconds, no slideshow, sound never required (captions always shown).
 */
import { readJson, writeJson, type KeyValueStorage } from '../storage.ts';

export interface PitchCue {
  /** Start time, in seconds. */
  readonly start: number;
  /** SVG panel, served from public/pitch/. */
  readonly panel: string;
  /** Short description of the panel for screen readers. */
  readonly alt: string;
  /** Voice-over line, always displayed as a caption. */
  readonly text: string;
}

export interface PitchScript {
  /** Total length, in seconds. */
  readonly duration: number;
  /**
   * Voice-over and its WebVTT captions (always delivered together), from public/pitch/.
   * null while not recorded yet: the on-screen captions then play on their own clock.
   */
  readonly audio: { readonly src: string; readonly captions: string } | null;
  /** true while the official pitch is not delivered: shows a "draft" tag. */
  readonly draft: boolean;
  readonly cues: readonly PitchCue[];
}

export const PITCH_MIN_SECONDS = 170;
export const PITCH_MAX_SECONDS = 180;

export function isPitchLengthValid(script: PitchScript): boolean {
  return script.duration >= PITCH_MIN_SECONDS && script.duration <= PITCH_MAX_SECONDS;
}

/** Index of the cue playing at `seconds` (the first one before it starts). */
export function cueIndexAt(script: PitchScript, seconds: number): number {
  let index = 0;
  script.cues.forEach((cue, i) => {
    if (cue.start <= seconds) index = i;
  });
  return index;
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
