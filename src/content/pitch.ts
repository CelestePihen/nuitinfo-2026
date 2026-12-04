import type { PitchScript } from '../lib/pitch/pitch.ts';

/**
 * The pitch (SI4P): a talking comic in two pages, 176 s.
 * The pages are public/pitch/planche-N.svg; each panel below matches the `case-N` frame of its
 * file (checked by pitch.test.ts). The camera shows the whole page, then glides from panel to panel.
 * public/pitch/voix.mp3 is the final mix (voice-over + music: "Nocturne" by Purrple Cat, CC BY 4.0);
 * each `start` below is where its line begins in it, and voix.vtt repeats the same timings and text
 * (also checked by pitch.test.ts). Re-recording a line means re-mixing and updating both.
 */
export const PITCH: PitchScript = {
  duration: 176,
  audio: {
    src: '/pitch/voix.mp3',
    captions: '/pitch/voix.vtt',
    credit: 'Musique : « Nocturne », Purrple Cat, licence CC BY 4.0',
  },
  draft: false,
  pages: [
    {
      src: '/pitch/planche-1.svg',
      width: 1600,
      height: 1000,
      alt: 'Planche 1, le souvenir : de 2006 à 2046, en six cases.',
      panels: [
        {
          x: 40,
          y: 40,
          width: 472,
          height: 448,
          alt: '2006 : une chambre grise, un écran cathodique qui charge, un téléphone à clapet et une pile de CD.',
        },
        {
          x: 536,
          y: 40,
          width: 400,
          height: 448,
          alt: '2026 : la nuit, trois étudiants codent sur leurs portables autour d’une pizza.',
        },
        {
          x: 960,
          y: 40,
          width: 600,
          height: 448,
          alt: 'Un portail temporel s’ouvre sous les étoiles. Le Voyageur, casque blanc et écharpe rose, en sort. Panneau 2046.',
        },
        {
          x: 40,
          y: 512,
          width: 600,
          height: 448,
          alt: 'La ville de 2046 au coucher du soleil : tours végétalisées, éoliennes, train à lévitation.',
        },
        {
          x: 664,
          y: 512,
          width: 400,
          height: 448,
          alt: 'Gros plan sur le Voyageur : ses souvenirs, un téléphone, une feuille, une planète, partent en pixels.',
        },
        {
          x: 1088,
          y: 512,
          width: 472,
          height: 448,
          alt: 'Le Voyageur projette un musée en hologramme. Mnémo, petite soucoupe en pixels, apparaît.',
        },
      ],
    },
    {
      src: '/pitch/planche-2.svg',
      width: 1600,
      height: 1000,
      alt: 'Planche 2, le musée, en cinq cases.',
      panels: [
        {
          x: 40,
          y: 40,
          width: 488,
          height: 448,
          alt: 'Le hall du musée en faux 3D : sol quadrillé néon, bornes jaune, rose et verte. Mnémo flotte.',
        },
        {
          x: 552,
          y: 40,
          width: 488,
          height: 448,
          alt: 'La galerie : cinq portes colorées, une planète, une feuille, une puce, un globe et une bulle.',
        },
        {
          x: 1064,
          y: 40,
          width: 496,
          height: 448,
          alt: 'Le casino : une table violette, des jetons, deux cartes et des points d’interrogation. Mnémo est croupier.',
        },
        {
          x: 40,
          y: 512,
          width: 488,
          height: 448,
          alt: 'Le Dédale vu de dessus : murs néon verts, chrono 1:30, portes colorées. Mnémo survole.',
        },
        {
          x: 552,
          y: 512,
          width: 1008,
          height: 448,
          alt: 'Grande case : le musée au coucher du soleil, portes ouvertes. Des visiteurs, dont une personne en fauteuil, entrent. Bandeau 2006 → 2046.',
        },
      ],
    },
  ],
  cues: [
    { start: 0, page: 0, panel: null, text: 'Il y a vingt ans, personne n’avait de smartphone.' },
    {
      start: 6.8,
      page: 0,
      panel: 0,
      text: 'En 2006, on gravait des CD, on attendait que la page charge, et le téléphone servait surtout… à téléphoner.',
    },
    { start: 17.4, page: 0, panel: 0, text: 'Personne n’imaginait la suite.' },
    {
      start: 22,
      page: 0,
      panel: 1,
      text: 'Vingt ans plus tard, cette nuit, des étudiants codent jusqu’à l’aube pour la Nuit de l’Info.',
    },
    {
      start: 32.4,
      page: 0,
      panel: 1,
      text: 'Moi, je les regarde. Parce que je viens de bien plus loin.',
    },
    { start: 39, page: 0, panel: 2, text: 'Je viens de 2046. On m’appelle le Voyageur.' },
    {
      start: 46.1,
      page: 0,
      panel: 2,
      text: 'J’ai vu quarante ans de réussites humaines, de 2006 à 2046.',
    },
    {
      start: 54.4,
      page: 0,
      panel: 3,
      text: 'Des villes qui respirent, une énergie propre, des maladies vaincues, des savoirs partagés avec toutes et tous.',
    },
    {
      start: 63.3,
      page: 0,
      panel: 3,
      text: 'Ce futur-là, ce sont vos idées d’aujourd’hui qui l’ont construit.',
    },
    {
      start: 69.9,
      page: 0,
      panel: 4,
      text: 'Mais j’ai un problème : mes souvenirs du futur s’effacent.',
    },
    {
      start: 75.7,
      page: 0,
      panel: 4,
      text: 'Pixel après pixel, les dates se mélangent, les inventions disparaissent.',
    },
    {
      start: 84.3,
      page: 0,
      panel: 5,
      text: 'Alors j’ai eu une idée : tout ranger dans un musée, avant de tout oublier.',
    },
    {
      start: 91.7,
      page: 1,
      panel: null,
      text: 'Bienvenue au Musée des réussites de l’Humanité, de 2006 à 2046.',
    },
    {
      start: 98.1,
      page: 1,
      panel: 0,
      text: 'Tu entres dans le hall en faux 3D : au clavier, à la manette ou du bout du doigt.',
    },
    {
      start: 105,
      page: 1,
      panel: 0,
      text: 'Chaque borne lumineuse ouvre une salle. Et le plan du musée t’emmène partout, même avec un lecteur d’écran.',
    },
    {
      start: 111,
      page: 1,
      panel: 1,
      text: 'La galerie ouvre cinq salles : Cosmos, le Vivant, Intelligences, Planète et l’Agora.',
    },
    {
      start: 119.5,
      page: 1,
      panel: 1,
      text: 'Chaque invention y raconte d’où elle vient… et où elle nous mène.',
    },
    {
      start: 125.1,
      page: 1,
      panel: 2,
      text: 'Au Grand Casino du Temps, une seule question : réel ou futur ? Tu mises des jetons, jamais d’argent.',
    },
    { start: 134.8, page: 1, panel: 2, text: 'Le croupier IA te donne un indice… ou bluffe.' },
    {
      start: 139.6,
      page: 1,
      panel: 3,
      text: 'Dans les réserves, le Dédale : un labyrinthe chronométré, des portes piégées, des souvenirs cachés.',
    },
    {
      start: 148.2,
      page: 1,
      panel: 3,
      text: 'Et partout, Mnémo, notre mascotte, te guide… et te taquine un peu.',
    },
    {
      start: 154.5,
      page: 1,
      panel: 4,
      text: 'Ce musée garde la mémoire de ce que l’humanité a su réussir. Ensemble.',
    },
    {
      start: 160.9,
      page: 1,
      panel: 4,
      text: 'Les quarante prochaines années commencent cette nuit.',
    },
    { start: 165.3, page: 1, panel: 4, text: 'Le futur, on le construit maintenant. Entre.' },
  ],
};
