import { inventionsByRoom } from './inventions.ts';
import { ROOMS, type RoomId } from './rooms.ts';

export interface TourStep {
  readonly inventionId: string;
  /** Guide's comment shown with the exhibit (optional). */
  readonly note?: string;
}

export interface Tour {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Guide's welcome text, shown before the first exhibit. */
  readonly intro: string;
  /** Guide's closing text, shown after the last exhibit. */
  readonly outro: string;
  readonly steps: readonly TourStep[];
  /** Set for room tours: the room the tour belongs to. */
  readonly roomId?: RoomId;
}

/** Hand-written guided tours, narrated by Mnémo. */
export const CURATED_TOURS: readonly Tour[] = [
  {
    id: 'incontournables',
    title: 'Les incontournables',
    summary:
      'Neuf réussites à ne pas manquer, de 2007 à 2046 : la visite idéale pour une première venue.',
    intro:
      'Bienvenue ! Je suis Mnémo, votre guide. Mes souvenirs du futur s’effacent, alors commençons par l’essentiel : neuf réussites qui ont changé nos vies.',
    outro:
      'Voilà l’essentiel ! Chaque salle vous attend pour aller plus loin, et le Casino du Temps teste ce que vous avez retenu.',
    steps: [
      {
        inventionId: '2007-lancement-de-l-iphone',
        note: 'Le point de départ de notre époque connectée : une bonne partie de ce musée tient aujourd’hui dans une poche.',
      },
      {
        inventionId: '2012-crispr-cas9',
        note: 'Des « ciseaux » moléculaires : retenez ce nom, vous le recroiserez en salle de la Santé.',
      },
      {
        inventionId: '2015-accord-de-paris-sur-le-climat',
        note: 'Pour la première fois, presque tous les pays du monde signent le même texte pour le climat.',
      },
      {
        inventionId: '2017-architecture-transformer',
        note: 'Un article de recherche au titre modeste, à l’origine des assistants qui conversent avec nous.',
      },
      { inventionId: '2019-premiere-image-d-un-trou-noir' },
      {
        inventionId: '2020-vaccins-a-arn-messager',
        note: 'Moins d’un an entre la découverte d’un virus et un vaccin : un record de coopération scientifique.',
      },
      { inventionId: '2022-gain-net-d-energie-en-fusion-nif' },
      {
        inventionId: '2035-traduction-universelle-instantanee',
        note: 'Un souvenir du futur : se comprendre dans toutes les langues, y compris la langue des signes.',
      },
      {
        inventionId: '2046-restauration-des-oceans-et-de-la-biodiversite',
        note: 'Ma plus belle image de 2046 : des récifs à nouveau pleins de couleurs.',
      },
    ],
  },
  {
    id: 'vingt-ans-accomplis',
    title: 'Vingt ans accomplis (2006 → 2026)',
    summary:
      'Les réussites déjà vécues : du cloud aux télescopes géants, ce que l’Humanité a fait en vingt ans.',
    intro:
      'Remontons le temps jusqu’à 2006. Tout ce que vous allez voir a vraiment eu lieu : rien d’imaginaire dans cette visite.',
    outro:
      'Vingt ans, et déjà tant de premières ! Envie de savoir la suite ? La visite « Souvenirs du futur » vous attend.',
    steps: [
      {
        inventionId: '2006-amazon-web-services-s3-ec2',
        note: 'Louer des serveurs à la minute : sans le cloud, une bonne partie du web actuel n’existerait pas.',
      },
      { inventionId: '2006-vaccin-contre-le-papillomavirus-hpv' },
      { inventionId: '2009-telescope-spatial-kepler' },
      { inventionId: '2012-alexnet' },
      { inventionId: '2012-decouverte-du-boson-de-higgs' },
      {
        inventionId: '2015-atterrissage-d-un-booster-reutilisable',
        note: 'Une fusée qui revient se poser debout : l’espace devient beaucoup moins cher.',
      },
      { inventionId: '2020-alphafold-2' },
      { inventionId: '2021-lancement-du-telescope-james-webb' },
      {
        inventionId: '2026-artemis-ii-equipage-autour-de-la-lune',
        note: 'Nous voici en 2026, l’année de notre retour du futur… et de premiers humains autour de la Lune depuis Apollo.',
      },
    ],
  },
  {
    id: 'souvenirs-du-futur',
    title: 'Souvenirs du futur (2027 → 2046)',
    summary:
      'Ce que j’ai vu en 2046, avant que mes souvenirs ne s’effacent : dix réussites à venir.',
    intro:
      'Attention, cette visite est spéciale : ce sont mes souvenirs du futur. Ils sont fragiles… et rien ne dit que l’avenir sera exactement celui-ci. À nous de le construire !',
    outro:
      'Mes souvenirs s’arrêtent là. Le reste du futur, c’est à vous de l’écrire. Merci de les avoir sauvés avec moi !',
    steps: [
      { inventionId: '2027-retour-d-humains-sur-la-lune-artemis-iii' },
      {
        inventionId: '2029-passage-d-apophis-pres-de-la-terre',
        note: 'Pas de panique : Apophis passe près de nous, et les scientifiques en profitent pour l’étudier de près.',
      },
      { inventionId: '2030-vaccin-a-arnm-personnalise-contre-le-cancer' },
      { inventionId: '2032-ordinateur-quantique-tolerant-aux-erreurs' },
      { inventionId: '2035-base-lunaire-permanente' },
      {
        inventionId: '2036-eradication-de-la-polio',
        note: 'Après la variole, une deuxième maladie humaine rayée de la carte.',
      },
      { inventionId: '2038-interfaces-cerveau-machine-grand-public' },
      { inventionId: '2040-electricite-mondiale-majoritairement-decarbonee' },
      {
        inventionId: '2044-internet-accessible-a-100',
        note: 'Tout le monde connecté : ce musée devient enfin visitable par toutes et tous, partout.',
      },
      { inventionId: '2046-restauration-des-oceans-et-de-la-biodiversite' },
    ],
  },
];

/** One tour per themed room, in chronological order (generated from the collection). */
export const ROOM_TOURS: readonly Tour[] = ROOMS.map((room) => ({
  id: `salle-${room.id}`,
  title: room.name,
  summary: `${room.tagline}. Toute la collection de la salle, dans l’ordre chronologique.`,
  intro: `Bienvenue dans la ${room.name.replace(/^Salle /, 'salle ')} ! ${room.tagline} : suivez-moi, année après année.`,
  outro: `C’est la fin de la visite de cette salle. Les autres salles vous attendent !`,
  steps: inventionsByRoom(room.id).map((invention) => ({ inventionId: invention.id })),
  roomId: room.id,
}));

export const TOURS: readonly Tour[] = [...CURATED_TOURS, ...ROOM_TOURS];

export function getTour(id: string): Tour | undefined {
  return TOURS.find((tour) => tour.id === id);
}
