import { ROOMS, type RoomId } from '../../content/rooms.ts';

/**
 * The whole site is the museum: every URL opens a panel over the 3D hall.
 * The URL is the single source of truth (deep links, back button, shareable).
 */
export type PanelId =
  | 'accueil'
  | 'casino'
  | 'dedale'
  | 'auditorium'
  | 'pitch'
  | 'plan'
  | 'mentions'
  | 'confidentialite'
  | 'introuvable'
  | RoomId;

/** The five themed rooms of the gallery, one panel each (/salles/<id>). */
const ROOM_PATHS = Object.fromEntries(
  ROOMS.map((room) => [room.id, `/salles/${room.id}`]),
) as Record<RoomId, string>;

export const PANEL_PATHS: Readonly<Record<Exclude<PanelId, 'introuvable'>, string>> = {
  accueil: '/accueil',
  casino: '/casino',
  dedale: '/dedale',
  auditorium: '/auditorium',
  pitch: '/pitch',
  plan: '/plan',
  mentions: '/mentions-legales',
  confidentialite: '/confidentialite',
  ...ROOM_PATHS,
};

/** Older or friendlier URLs that open an existing panel. */
const ALIASES: Readonly<Record<string, PanelId>> = {
  '/classement': 'accueil',
  '/visite': 'dedale',
};

/** No regex here: a trailing `/+$` pattern is flagged by Sonar as a potential slow regex. */
function trimTrailingSlashes(path: string): string {
  let end = path.length;
  while (end > 1 && path[end - 1] === '/') end--;
  return path.slice(0, end);
}

/** Panel to show for a path: null for the hall alone, 'introuvable' for unknown paths. */
export function panelForPath(pathname: string): PanelId | null {
  const path = trimTrailingSlashes(pathname);
  if (path === '/' || path === '') return null;
  const match = Object.entries(PANEL_PATHS).find(([, value]) => value === path);
  if (match) return match[0] as PanelId;
  return ALIASES[path] ?? 'introuvable';
}

/** Kiosk targets of the hall are panel ids; anything else is ignored. */
export function isPanelId(value: string): value is Exclude<PanelId, 'introuvable'> {
  return Object.hasOwn(PANEL_PATHS, value);
}

/** Room panels show a themed room of the gallery. */
export function isRoomPanel(panel: PanelId): panel is RoomId {
  return ROOMS.some((room) => room.id === panel);
}
