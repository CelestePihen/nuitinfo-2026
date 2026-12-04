import type { PitchScript } from '../lib/pitch/pitch.ts';

/**
 * PLACEHOLDER pitch, waiting for the team's talking comic.
 * To deliver the real one: drop the SVG panels, the voice-over and its WebVTT captions in
 * public/pitch/, update the cues (start time, text = voice-over line), set `audio` and
 * `draft: false`.
 * Outline from the defis skill (references/pitch.md), 175 s.
 */
export const PITCH: PitchScript = {
  duration: 175,
  audio: null,
  draft: true,
  cues: [
    {
      start: 0,
      panel: '/pitch/case-1.svg',
      alt: 'Case 1 : un voyageur sort d’une cabine temporelle.',
      text: 'Il y a vingt ans, personne n’avait de smartphone. Moi, je reviens de 2046.',
    },
    {
      start: 15,
      panel: '/pitch/case-2.svg',
      alt: 'Case 2 : la ville de 2046 au coucher du soleil.',
      text: 'Là-bas, j’ai vu tout ce que l’humanité a réussi entre 2006 et 2046.',
    },
    {
      start: 45,
      panel: '/pitch/case-3.svg',
      alt: 'Case 3 : des souvenirs qui se pixelisent.',
      text: 'Mais mes souvenirs du futur s’effacent. Il faut les sauver, vite.',
    },
    {
      start: 65,
      panel: '/pitch/case-4.svg',
      alt: 'Case 4 : le hall du musée, ses bornes et ses salles.',
      text: 'Alors j’ai bâti un musée. Ouvert à toutes et tous : clavier, manette, écran tactile, lecteur d’écran.',
    },
    {
      start: 110,
      panel: '/pitch/case-5.svg',
      alt: 'Case 5 : le casino, les réserves et Mnémo.',
      text: 'Parie au Grand Casino du Temps, file dans les réserves avant la fin du chrono. Mnémo te guide.',
    },
    {
      start: 150,
      panel: '/pitch/case-6.svg',
      alt: 'Case 6 : la porte du musée s’ouvre.',
      text: 'Le futur, on le construit maintenant. Entre.',
    },
  ],
};
