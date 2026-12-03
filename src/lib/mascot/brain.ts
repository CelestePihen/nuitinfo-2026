import type { MascotPreferences } from './preferences.ts';

/** Contexts Mnémo reacts to (the CESI challenge requires at least 3). */
export type MascotEvent =
  | { readonly type: 'page'; readonly page: string }
  | { readonly type: 'error'; readonly message: string }
  | { readonly type: 'success'; readonly message: string }
  | { readonly type: 'idle'; readonly seconds: number }
  | { readonly type: 'easterEgg'; readonly message: string };

/** 2 = essential (always said), 1 = useful, 0 = chit-chat. */
type Priority = 0 | 1 | 2;

const PAGE_LINES: Readonly<Record<string, string>> = {
  '/': 'Bienvenue au musée ! Je suis Mnémo, votre guide venu de 2046. Choisissez une salle ou lancez la visite.',
  '/visite':
    'Visite immersive : flèches ou ZQSD pour bouger, Espace pour ouvrir une porte, F pour le scanner.',
  '/salles': 'Visite accessible : toutes les salles, au clavier et au lecteur d’écran.',
  '/casino': 'Vrai ou Futur ? Misez vos jetons : cette invention a-t-elle déjà eu lieu ?',
  '/classement': 'Le classement des meilleurs explorateurs du temps.',
  '/visites': 'Visites guidées : choisissez un parcours, je vous accompagne œuvre après œuvre.',
  '/expo-ephemere':
    'L’exposition éphémère change chaque jour : trois réussites passées, trois souvenirs du futur.',
};

/** Lines for dynamic pages, matched by path prefix. */
const PAGE_PREFIX_LINES: readonly (readonly [string, string])[] = [
  [
    '/visites/',
    'Avancez avec « Suivant » et « Précédent » : chaque étape a sa propre adresse, reprenez quand vous voulez.',
  ],
  [
    '/salles/',
    'Exposition permanente : lancez la visite guidée de la salle si vous voulez mes commentaires.',
  ],
];

function pageLine(page: string): string | undefined {
  return PAGE_LINES[page] ?? PAGE_PREFIX_LINES.find(([prefix]) => page.startsWith(prefix))?.[1];
}

function lineFor(event: MascotEvent): { text: string; priority: Priority } | null {
  switch (event.type) {
    case 'page': {
      const text = pageLine(event.page);
      return text ? { text, priority: 1 } : null;
    }
    case 'error':
      return { text: `Oups : ${event.message}`, priority: 2 };
    case 'success':
      return { text: `Bravo : ${event.message}`, priority: 1 };
    case 'idle':
      return {
        text: 'Vous êtes toujours là ? Astuce : la visite accessible liste toutes les salles, sans chrono.',
        priority: 0,
      };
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
  if (preferences.clippyMode)
    return `${line.text} Voulez-vous de l’aide ? Vraiment ? Vous êtes sûr·e ?`;
  return line.text;
}
