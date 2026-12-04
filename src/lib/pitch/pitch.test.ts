import { describe, expect, it } from 'vitest';
import { PITCH } from '../../content/pitch.ts';
import { brokenStorage, memoryStorage } from '../../test/storage.ts';
import {
  PAGE_GAP,
  PITCH_STORAGE_KEY,
  cueIndexAt,
  formatClock,
  isPitchLengthValid,
  loadSkipPitch,
  pageOffsets,
  pitchProblems,
  saveSkipPitch,
  shotFor,
  worldSize,
  type PitchPage,
  type PitchScript,
} from './pitch.ts';

const PAGE: PitchPage = {
  src: '/a.svg',
  width: 100,
  height: 50,
  alt: 'Planche A',
  panels: [{ x: 10, y: 5, width: 40, height: 20, alt: 'Case A' }],
};
const SCRIPT: PitchScript = {
  duration: 175,
  audio: null,
  draft: false,
  pages: [PAGE, { ...PAGE, src: '/b.svg', height: 80, alt: 'Planche B' }],
  cues: [
    { start: 0, page: 0, panel: null, text: 'un' },
    { start: 10, page: 1, panel: 0, text: 'deux' },
  ],
};

describe('pitch', () => {
  it('le pitch du musée est jouable : 170-180 s, répliques dans l’ordre, cases existantes', () => {
    expect(pitchProblems(PITCH)).toEqual([]);
    expect(isPitchLengthValid({ ...PITCH, duration: 169 })).toBe(false);
    expect(isPitchLengthValid({ ...PITCH, duration: 181 })).toBe(false);
  });

  it('liste ce qui empêche de jouer un script', () => {
    const broken: PitchScript = {
      ...SCRIPT,
      duration: 60,
      cues: [
        { start: 5, page: 0, panel: null, text: 'a' },
        { start: 5, page: 3, panel: null, text: 'b' },
        { start: 70, page: 0, panel: 9, text: 'c' },
      ],
    };
    expect(pitchProblems(broken)).toEqual([
      'durée 60 s hors de 170-180 s',
      'réplique 2 : pas dans l’ordre',
      'réplique 2 : planche 3 inconnue',
      'réplique 3 : hors du pitch',
      'réplique 3 : case 9 inconnue',
    ]);
  });

  it('trouve la réplique en cours', () => {
    expect(cueIndexAt(SCRIPT, 0)).toBe(0);
    expect(cueIndexAt(SCRIPT, 9.9)).toBe(0);
    expect(cueIndexAt(SCRIPT, 10)).toBe(1);
    expect(cueIndexAt(SCRIPT, 999)).toBe(1);
  });

  it('pose les planches côte à côte', () => {
    expect(pageOffsets(SCRIPT.pages)).toEqual([0, 100 + PAGE_GAP]);
    expect(worldSize(SCRIPT.pages)).toEqual({ width: 200 + PAGE_GAP, height: 80 });
    expect(worldSize([])).toEqual({ width: 0, height: 0 });
  });

  it('cadre une case, une planche entière, ou tout le pitch si la planche manque', () => {
    expect(shotFor(SCRIPT, { start: 0, page: 1, panel: 0, text: '' })).toEqual({
      rect: { x: 110 + PAGE_GAP, y: 5, width: 40, height: 20 },
      alt: 'Case A',
    });
    expect(shotFor(SCRIPT, { start: 0, page: 1, panel: null, text: '' })).toEqual({
      rect: { x: 100 + PAGE_GAP, y: 0, width: 100, height: 80 },
      alt: 'Planche B',
    });
    expect(shotFor(SCRIPT, { start: 0, page: 0, panel: 7, text: '' }).alt).toBe('Planche A');
    expect(shotFor(SCRIPT, { start: 0, page: 5, panel: null, text: '' })).toEqual({
      rect: { x: 0, y: 0, width: 200 + PAGE_GAP, height: 80 },
      alt: '',
    });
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
