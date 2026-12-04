import { describe, expect, it } from 'vitest';
import { getInvention } from './inventions.ts';
import { ROOMS } from './rooms.ts';
import { CURATED_TOURS, ROOM_TOURS, TOURS, getTour } from './tours.ts';

describe('visites guidées', () => {
  it('ont des identifiants uniques', () => {
    expect(new Set(TOURS.map((tour) => tour.id)).size).toBe(TOURS.length);
  });

  it('ne référencent que des œuvres existantes, sans doublon', () => {
    for (const tour of TOURS) {
      const ids = tour.steps.map((step) => step.inventionId);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(getInvention(id), `${tour.id} → ${id}`).toBeDefined();
    }
  });

  it('sont chronologiques et non vides', () => {
    for (const tour of TOURS) {
      const years = tour.steps.map((step) => getInvention(step.inventionId)?.year ?? 0);
      expect(years.length).toBeGreaterThan(0);
      expect(years).toEqual(years.toSorted((a, b) => a - b));
    }
  });

  it('proposent une visite par salle', () => {
    expect(ROOM_TOURS.map((tour) => tour.roomId)).toEqual(ROOMS.map((room) => room.id));
    expect(getTour('salle-cosmos')?.intro).toContain('Bienvenue dans la salle Cosmos');
  });

  it('ont des textes du guide', () => {
    for (const tour of CURATED_TOURS) {
      expect(tour.intro.length).toBeGreaterThan(20);
      expect(tour.outro.length).toBeGreaterThan(20);
    }
    expect(getTour('inconnue')).toBeUndefined();
  });
});
