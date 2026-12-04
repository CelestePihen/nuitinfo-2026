import { getInvention, type Invention } from './inventions.ts';
import type { RoomId } from './rooms.ts';

interface FeaturedWork {
  readonly invention: Invention;
  readonly src: string;
}

function featured(id: string, artwork: string): FeaturedWork {
  const invention = getInvention(id);
  if (!invention) throw new Error(`Unknown featured invention: ${id}`);
  return { invention, src: `/museum/objects/${artwork}.svg` };
}

export const EXHIBITIONS = {
  espace: [
    featured('2021-lancement-du-telescope-james-webb', 'webb'),
    featured('2012-curiosity-se-pose-sur-mars', 'rover'),
  ],
  ia: [
    featured('2016-alphago-bat-lee-sedol', 'goban'),
    featured('2024-puce-quantique-willow-google', 'quantum'),
  ],
  sante: [
    featured('2020-vaccins-a-arn-messager', 'vaccine'),
    featured('2040-organes-imprimes-en-3d', 'heart'),
  ],
  science: [
    featured('2008-mise-en-service-du-lhc-cern', 'collider'),
    featured('2019-premiere-image-d-un-trou-noir', 'black-hole'),
  ],
  climat: [
    featured('2020-solaire-electricite-la-moins-chere-de-l-histoire', 'solar'),
    featured('2035-fusion-nucleaire-a-l-echelle-pilote', 'fusion'),
  ],
  societe: [
    featured('2015-accord-de-paris-sur-le-climat', 'accord'),
    featured('2023-traite-de-la-haute-mer-bbnj', 'ocean'),
  ],
} satisfies Readonly<Record<RoomId, readonly FeaturedWork[]>>;
