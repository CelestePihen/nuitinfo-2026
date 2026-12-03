import { describe, expect, it } from 'vitest';
import type { Invention } from '../../content/inventions.ts';
import { getTour, type Tour } from '../../content/tours.ts';
import {
  dailyExhibition,
  daySeed,
  estimatedMinutes,
  lastStep,
  parseStep,
  progressLabel,
  screenAt,
} from './tour.ts';

const tour = getTour('incontournables') as Tour;

describe('déroulé d’une visite', () => {
  it('lit le paramètre etape avec repli sur l’introduction', () => {
    expect(parseStep(null, tour)).toBe(0);
    expect(parseStep('abc', tour)).toBe(0);
    expect(parseStep('-2', tour)).toBe(0);
    expect(parseStep('3', tour)).toBe(3);
    expect(parseStep('999', tour)).toBe(lastStep(tour));
  });

  it('enchaîne introduction, œuvres et conclusion', () => {
    expect(screenAt(tour, 0)).toEqual({ kind: 'intro' });
    const first = screenAt(tour, 1);
    expect(first.kind === 'exhibit' && first.invention.year).toBe(2007);
    expect(screenAt(tour, lastStep(tour))).toEqual({ kind: 'outro' });
  });

  it('signale une œuvre inconnue', () => {
    const broken: Tour = { ...tour, id: 'cassee', steps: [{ inventionId: 'nope' }] };
    expect(() => screenAt(broken, 1)).toThrow('nope');
  });

  it('affiche la progression et une durée estimée', () => {
    expect(progressLabel(0, tour)).toBe('Introduction');
    expect(progressLabel(2, tour)).toBe('Œuvre 2 sur 9');
    expect(progressLabel(10, tour)).toBe('Fin de la visite');
    expect(estimatedMinutes(tour)).toBe(7);
    expect(estimatedMinutes({ ...tour, steps: [] })).toBe(1);
  });
});

describe('exposition éphémère', () => {
  it('dépend du jour (UTC)', () => {
    expect(daySeed(new Date('2026-12-04T07:00:00Z'))).toBe(20261204);
  });

  it('est stable pour un même jour et change d’un jour à l’autre', () => {
    const a = dailyExhibition(new Date('2026-12-04T01:00:00Z'));
    const b = dailyExhibition(new Date('2026-12-04T22:00:00Z'));
    expect(a).toEqual(b);
    const week = new Set(
      [1, 2, 3, 4, 5, 6, 7].map(
        (day) => dailyExhibition(new Date(Date.UTC(2026, 11, day))).room.id,
      ),
    );
    expect(week.size).toBeGreaterThan(1);
  });

  it('mélange passé et futur d’une même salle, dans l’ordre chronologique', () => {
    const expo = dailyExhibition(new Date('2026-12-04T00:00:00Z'));
    expect(expo.title).toContain('hier et demain');
    expect(expo.inventions.length).toBeGreaterThan(0);
    expect(expo.inventions.length).toBeLessThanOrEqual(6);
    expect(expo.inventions.every((invention) => invention.roomId === expo.room.id)).toBe(true);
    const years = expo.inventions.map((invention) => invention.year);
    expect(years).toEqual(years.toSorted((a, b) => a - b));
  });

  it('gère une collection vide', () => {
    const empty: Invention[] = [];
    expect(dailyExhibition(new Date('2026-12-04T00:00:00Z'), empty).inventions).toEqual([]);
  });
});
