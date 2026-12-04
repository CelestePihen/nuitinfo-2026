import { getRoom } from '../../content/rooms.ts';
import type { MascotPreferences } from './preferences.ts';

/** Contexts Mnémo reacts to (the CESI challenge requires at least 3). */
export type MascotEvent =
  | { readonly type: 'place'; readonly place: string }
  | { readonly type: 'error'; readonly message: string }
  | { readonly type: 'success'; readonly message: string }
  | { readonly type: 'idle'; readonly seconds: number }
  | { readonly type: 'easterEgg'; readonly message: string }
  /** The visitor asks to meet Mnémo (welcome desk): turns the guide back on. */
  | { readonly type: 'summon' };

/** 2 = essential (always said), 1 = useful, 0 = chit-chat. */
type Priority = 0 | 1 | 2;

/** One short, useful line per place: hall zones, open panels and the timed maze. */
const PLACE_LINES: Readonly<Record<string, string>> = {
  hall: 'Salut, moi c’est Mnémo. Les galeries sont à l’ouest. Approche un objet et appuie sur Espace.',
  accueil: 'Le classement est ici. Pour y figurer, passe par les réserves, au sud.',
  casino: 'Réel ou futur ? Mise tes jetons. Le croupier peut bluffer.',
  reserves: 'Borne verte : 3 minutes pour traverser les réserves.',
  dedale:
    'Chaque porte est une époque, la sortie est en 2046. ZQSD pour bouger, Espace pour les portes, F pour scanner.',
  'passage-galeries':
    'Approche-toi du panneau Galeries et appuie sur Espace pour entrer. Sur le pavé tactile, touche A.',
  galerie: 'Cinq salles et un auditorium. Vise une pièce sur son socle et appuie sur Espace.',
  auditorium: 'Le pitch en BD parlante, sous-titré. Vise l’écran et appuie sur Espace.',
  plan: 'Tout le musée est ici, sans avoir à marcher.',
  introuvable: 'Salle perdue. Souvenir effacé, faites vos jeux.',
};

export const SUMMON_LINE =
  'Me revoilà ! Je suis Mnémo, guide venu de 2046. Mes souvenirs s’effacent : aide-moi à les exposer. Règle mon bavardage ici, ou coupe-moi.';

/** Fixed places first, then the themed rooms of the gallery. */
function placeLine(place: string): string | undefined {
  if (Object.hasOwn(PLACE_LINES, place)) return PLACE_LINES[place];
  const room = getRoom(place);
  return room ? `${room.name} : ${room.tagline.toLowerCase()}. Année après année.` : undefined;
}

function lineFor(event: MascotEvent): { text: string; priority: Priority } | null {
  switch (event.type) {
    case 'place': {
      const text = placeLine(event.place);
      return text ? { text, priority: 1 } : null;
    }
    case 'error':
      return { text: `Oups : ${event.message}`, priority: 2 };
    case 'success':
      return { text: `Bien joué : ${event.message}`, priority: 1 };
    case 'idle':
      return { text: 'Toujours là ? Appuie sur M pour ouvrir le plan du musée.', priority: 0 };
    case 'easterEgg':
      return { text: event.message, priority: 2 };
    case 'summon':
      return { text: SUMMON_LINE, priority: 2 };
  }
}

/** Priority threshold to reach, based on the "quiet ↔ chatty" slider. */
export function priorityThreshold(preferences: MascotPreferences): Priority {
  if (preferences.clippyMode) return 0;
  return (2 - preferences.verbosity) as Priority;
}

/** Message to display, or null when Mnémo must stay quiet. */
export function reactTo(event: MascotEvent, preferences: MascotPreferences): string | null {
  if (!preferences.enabled) return null;
  const line = lineFor(event);
  if (!line || line.priority < priorityThreshold(preferences)) return null;
  if (preferences.clippyMode) return `${line.text} Besoin d’aide ? Sûr ? Vraiment ?`;
  return line.text;
}
