/** Museum themed rooms (one per domain of the team spreadsheet). */
export interface Room {
  readonly id: RoomId;
  readonly name: string;
  readonly tagline: string;
  /** Room accent color (contrast checked against the dark background). */
  readonly color: string;
}

export type RoomId = 'ia' | 'sante' | 'science' | 'espace' | 'climat' | 'societe';

export const ROOMS: readonly Room[] = [
  {
    id: 'espace',
    name: 'Salle de l’Espace',
    tagline: 'Des comètes à Proxima du Centaure',
    color: '#8fa8ff',
  },
  {
    id: 'ia',
    name: 'Salle de l’Intelligence',
    tagline: 'Des premiers réseaux aux agents fiables',
    color: '#c79bff',
  },
  {
    id: 'sante',
    name: 'Salle de la Santé',
    tagline: 'Vaccins, gènes et longévité',
    color: '#5fe0b0',
  },
  {
    id: 'science',
    name: 'Salle des Découvertes',
    tagline: 'Du boson de Higgs au connectome',
    color: '#ffd166',
  },
  {
    id: 'climat',
    name: 'Salle Énergie & Climat',
    tagline: 'Soleil, fusion et océans restaurés',
    color: '#7ee081',
  },
  {
    id: 'societe',
    name: 'Salle des Sociétés',
    tagline: 'Accords, droits et biens communs',
    color: '#ff9f80',
  },
];

export function getRoom(id: string): Room | undefined {
  return ROOMS.find((room) => room.id === id);
}
