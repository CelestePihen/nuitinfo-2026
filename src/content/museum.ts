import { ROOMS, type RoomId } from './rooms.ts';

/**
 * The whole museum, from A to Z: every space of the team spreadsheet,
 * what it is for, the challenge it serves and where it opens (panel URL).
 */
export type Challenge = 'national' | 'cesi' | 'cgi' | 'lasergame' | 'si4p';

export type SpaceId = 'hall' | RoomId | 'casino' | 'reserves' | 'auditorium' | 'salle-perdue';

export interface Space {
  readonly id: SpaceId;
  readonly name: string;
  /** One short line, shown on the museum map. */
  readonly detail: string;
  /** Panel URL (see src/lib/museum/panels.ts). */
  readonly route: string;
  readonly challenges: readonly Challenge[];
  /** Shown on the map; the lost room is only reachable by an erased door. */
  readonly onPlan: boolean;
}

export const CHALLENGE_LABEL: Readonly<Record<Challenge, string>> = {
  national: 'Sujet national',
  cesi: 'CESI',
  cgi: 'CGI',
  lasergame: 'Lasergame',
  si4p: 'SI4P',
};

/** No page is mounted there: the lost room is the 404 panel. */
export const LOST_ROOM_ROUTE = '/salle-perdue';

export function roomRoute(id: RoomId): string {
  return `/salles/${id}`;
}

export const SPACES: readonly Space[] = [
  {
    id: 'hall',
    name: 'Hall du Voyageur',
    detail: 'accueil, classement, Mnémo',
    route: '/accueil',
    challenges: ['cesi', 'national'],
    onPlan: true,
  },
  ...ROOMS.map((room): Space => ({
    id: room.id,
    name: room.name,
    detail: room.tagline.toLowerCase(),
    route: roomRoute(room.id),
    challenges: ['national'],
    onPlan: true,
  })),
  {
    id: 'casino',
    name: 'Le Grand Casino du Temps',
    detail: 'réel ou futur ? le croupier bluffe',
    route: '/casino',
    challenges: ['cgi'],
    onPlan: true,
  },
  {
    id: 'reserves',
    name: 'Les Réserves (Dédale)',
    detail: 'chaque porte est une époque, sortie en 2046',
    route: '/dedale',
    challenges: ['lasergame'],
    onPlan: true,
  },
  {
    id: 'auditorium',
    name: 'L’Auditorium',
    detail: 'projection du pitch',
    route: '/auditorium',
    challenges: ['si4p'],
    onPlan: true,
  },
  {
    id: 'salle-perdue',
    name: 'Salle perdue (404)',
    detail: 'souvenir effacé, faites vos jeux',
    route: LOST_ROOM_ROUTE,
    challenges: ['cgi'],
    onPlan: false,
  },
];

export function getSpace(id: string): Space | undefined {
  return SPACES.find((space) => space.id === id);
}

export function planSpaces(): Space[] {
  return SPACES.filter((space) => space.onPlan);
}
