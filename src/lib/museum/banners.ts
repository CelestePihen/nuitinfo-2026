import { getRoom } from '../../content/rooms.ts';
import { accentColor } from './wayfinding.ts';

export interface ZoneBannerContent {
  readonly title: string;
  readonly subtitle: string;
  readonly color: string;
}

/** How long the room title stays on screen when the visitor walks in. */
export const BANNER_MS = 2800;

const PLACES: Readonly<Record<string, Omit<ZoneBannerContent, 'color'>>> = {
  auditorium: { title: 'L’Auditorium', subtitle: 'Projection du pitch' },
  casino: { title: 'Le Grand Casino du Temps', subtitle: 'Réel ou futur ? Le croupier bluffe' },
};

/** Title card shown on entering a gallery, the auditorium or the casino; null elsewhere. */
export function zoneBanner(zoneId: string): ZoneBannerContent | null {
  const room = getRoom(zoneId);
  const place = room ? { title: room.name, subtitle: room.tagline } : PLACES[zoneId];
  return place ? { ...place, color: accentColor(zoneId) } : null;
}
