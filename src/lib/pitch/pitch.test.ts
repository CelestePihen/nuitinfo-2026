import { describe, expect, it } from 'vitest';
import { PITCH } from '../../content/pitch.ts';
import { brokenStorage, memoryStorage } from '../../test/storage.ts';
import {
  PITCH_STORAGE_KEY,
  cueIndexAt,
  formatClock,
  isPitchLengthValid,
  loadSkipPitch,
  saveSkipPitch,
} from './pitch.ts';

describe('pitch', () => {
  it('dure entre 170 et 180 secondes, cases dans l’ordre', () => {
    expect(isPitchLengthValid(PITCH)).toBe(true);
    expect(isPitchLengthValid({ ...PITCH, duration: 169 })).toBe(false);
    expect(isPitchLengthValid({ ...PITCH, duration: 181 })).toBe(false);
    const starts = PITCH.cues.map((cue) => cue.start);
    expect(starts).toEqual(starts.toSorted((a, b) => a - b));
    expect(starts.every((start) => start < PITCH.duration)).toBe(true);
  });

  it('trouve la case en cours', () => {
    expect(cueIndexAt(PITCH, 0)).toBe(0);
    expect(cueIndexAt(PITCH, 15)).toBe(1);
    expect(cueIndexAt(PITCH, 44.9)).toBe(1);
    expect(cueIndexAt(PITCH, 999)).toBe(PITCH.cues.length - 1);
  });

  it('affiche un minutage m:ss', () => {
    expect(formatClock(175)).toBe('2:55');
    expect(formatClock(5.7)).toBe('0:05');
    expect(formatClock(-3)).toBe('0:00');
  });

  it('mémorise « ne plus afficher » seulement sur demande', () => {
    const storage = memoryStorage();
    expect(loadSkipPitch(storage)).toBe(false);
    expect(saveSkipPitch(storage, true)).toBe(true);
    expect(loadSkipPitch(storage)).toBe(true);
    expect(loadSkipPitch(memoryStorage({ [PITCH_STORAGE_KEY]: '{"skip":"oui"}' }))).toBe(false);
    expect(loadSkipPitch(brokenStorage)).toBe(false);
    expect(saveSkipPitch(null, true)).toBe(false);
  });
});
