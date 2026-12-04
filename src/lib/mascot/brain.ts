import type { MascotPreferences } from './preferences.ts';

/** Contexts Mnémo reacts to (the CESI challenge requires at least 3). */
export type MascotEvent =
  | { readonly type: 'place'; readonly place: string }
  | { readonly type: 'error'; readonly message: string }
  | { readonly type: 'success'; readonly message: string }
  | { readonly type: 'idle'; readonly seconds: number }
  | { readonly type: 'easterEgg'; readonly message: string };

/** 2 = essential (always said), 1 = useful, 0 = chit-chat. */
type Priority = 0 | 1 | 2;

/** One short, useful line per place: hall zones, open panels and the timed maze. */
const PLACE_LINES: Readonly<Record<string, string>> = {
  hall: 'Salut, moi c’est Mnémo. Les galeries sont à l’ouest. Approche un objet et appuie sur Espace.',
  accueil: 'Le classement est ici. Pour y figurer, passe par les réserves, au sud.',
  casino: 'Passé ou futur ? Mise tes jetons. Le croupier peut bluffer.',
  reserves: 'Borne verte : 3 minutes pour traverser les réserves.',
  dedale: 'ZQSD pour bouger, Espace pour les portes, F pour scanner un mur fissuré.',
  'passage-galeries':
    'Approche-toi du panneau Galeries et appuie sur Espace pour entrer. Sur le pavé tactile, touche A.',
  galerie: 'Entre dans une salle, vise une pièce sur son socle et appuie sur Espace.',
  plan: 'Tout le musée est ici, sans avoir à marcher.',
  introuvable: 'Cette salle n’existe pas. Pas encore.',
};

function lineFor(event: MascotEvent): { text: string; priority: Priority } | null {
  switch (event.type) {
    case 'place': {
      const text = Object.hasOwn(PLACE_LINES, event.place) ? PLACE_LINES[event.place] : undefined;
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
