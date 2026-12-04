import { describe, expect, it } from 'vitest';
import { panelForPath } from '../lib/museum/panels.ts';
import {
  CHALLENGE_LABEL,
  LOST_ROOM_ROUTE,
  SPACES,
  getSpace,
  planSpaces,
  roomRoute,
} from './museum.ts';
import { ROOMS } from './rooms.ts';

describe('modèle du musée', () => {
  it('contient les dix espaces du tableau, avec des identifiants et des adresses uniques', () => {
    expect(SPACES).toHaveLength(10);
    expect(new Set(SPACES.map((space) => space.id)).size).toBe(SPACES.length);
    expect(new Set(SPACES.map((space) => space.route)).size).toBe(SPACES.length);
    for (const room of ROOMS) expect(getSpace(room.id)?.route).toBe(roomRoute(room.id));
    expect(getSpace('grenier')).toBeUndefined();
  });

  it('ouvre un vrai panneau pour chaque espace, sauf la salle perdue', () => {
    expect(planSpaces().map((space) => panelForPath(space.route))).not.toContain('introuvable');
    expect(panelForPath(LOST_ROOM_ROUTE)).toBe('introuvable');
  });

  it('rattache chaque espace à au moins un défi', () => {
    for (const space of SPACES) {
      expect(space.challenges.length).toBeGreaterThan(0);
      for (const challenge of space.challenges) expect(CHALLENGE_LABEL[challenge]).toBeTruthy();
    }
    expect(getSpace('reserves')?.challenges).toEqual(['lasergame']);
    expect(getSpace('auditorium')?.challenges).toEqual(['si4p']);
  });

  it('cache la salle perdue du plan', () => {
    expect(planSpaces()).toHaveLength(9);
    expect(planSpaces().some((space) => space.id === 'salle-perdue')).toBe(false);
  });
});
