/** Museum themed rooms (the five rooms of the team spreadsheet). */
export interface Room {
  readonly id: RoomId;
  readonly name: string;
  /** Name with its article, used inside sentences ("Bienvenue dans la salle du Vivant"). */
  readonly place: string;
  readonly tagline: string;
  /** Room accent color: kiosk glow in the hall, card edge in panels (distinct from kiosks 1-3). */
  readonly color: string;
}

export type RoomId = 'cosmos' | 'vivant' | 'intelligences' | 'planete' | 'agora';

export const ROOMS: readonly Room[] = [
  {
    id: 'cosmos',
    name: 'Cosmos',
    place: 'la salle Cosmos',
    tagline: 'De l’infiniment petit à l’infiniment grand',
    color: '#8fa8ff',
  },
  {
    id: 'vivant',
    name: 'Le Vivant',
    place: 'la salle du Vivant',
    tagline: 'Soigner et comprendre l’humain',
    color: '#ff9f80',
  },
  {
    id: 'intelligences',
    name: 'Intelligences',
    place: 'la salle Intelligences',
    tagline: 'Des machines qui calculent, voient et parlent',
    color: '#01cdfe',
  },
  {
    id: 'planete',
    name: 'Planète',
    place: 'la salle Planète',
    tagline: 'Énergie, climat et biodiversité',
    color: '#7ee081',
  },
  {
    id: 'agora',
    name: 'L’Agora',
    place: 'l’Agora',
    tagline: 'Ce que l’Humanité décide ensemble',
    color: '#ffd166',
  },
];

export function getRoom(id: string): Room | undefined {
  return ROOMS.find((room) => room.id === id);
}
