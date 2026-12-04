import { expect, it } from 'vitest';
import { AUDITORIUM_COLOR } from './wayfinding.ts';
import { zoneBanner } from './banners.ts';

it('annonce les salles, l’auditorium et le casino, pas les couloirs', () => {
  expect(zoneBanner('cosmos')).toEqual({
    title: 'Cosmos',
    subtitle: 'De l’infiniment petit à l’infiniment grand',
    color: '#8fa8ff',
  });
  expect(zoneBanner('auditorium')?.color).toBe(AUDITORIUM_COLOR);
  expect(zoneBanner('casino')?.title).toBe('Le Grand Casino du Temps');
  expect(zoneBanner('galerie')).toBeNull();
});
