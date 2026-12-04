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

/**
 * Works shown on a plinth in each gallery of the hall (local SVG artwork, see public/museum/objects).
 * Five per room, in chronological order, from the first years to the memories of 2046:
 * the visitor sees the evolution at a glance, left to right.
 */
export const EXHIBITIONS = {
  cosmos: [
    featured('2012-robots-sur-mars', 'rover'),
    featured('2019-image-d-un-trou-noir', 'black-hole'),
    featured('2021-telescope-james-webb', 'webb'),
    featured('2035-base-lunaire-permanente', 'moon-base'),
    featured('2045-cap-sur-proxima-du-centaure', 'light-sail'),
  ],
  vivant: [
    featured('2012-crispr-cas9', 'crispr'),
    featured('2020-vaccins-a-arn-messager', 'vaccine'),
    featured('2035-medecine-genomique-pour-tous', 'genome-pill'),
    featured('2040-organes-imprimes-en-3d', 'heart'),
    featured('2043-connectome-du-cerveau-humain', 'connectome'),
  ],
  intelligences: [
    featured('2007-l-iphone', 'smartphone'),
    featured('2016-alphago-bat-lee-sedol', 'goban'),
    featured('2019-calcul-quantique', 'quantum'),
    featured('2022-ia-generative', 'generative-ai'),
    featured('2035-traduction-universelle', 'translation'),
  ],
  planete: [
    featured('2012-mobilite-electrique', 'electric-car'),
    featured('2020-solaire-record', 'solar'),
    featured('2035-fusion-a-l-echelle-pilote', 'fusion'),
    featured('2042-captage-du-co2-a-grande-echelle', 'co2-capture'),
    featured('2046-oceans-restaures', 'ocean'),
  ],
  agora: [
    featured('2015-objectifs-de-developpement-durable', 'accord'),
    featured('2018-rgpd', 'data-shield'),
    featured('2030-faim-zero', 'harvest'),
    featured('2040-gouvernance-mondiale-de-l-ia', 'ai-treaty'),
    featured('2044-internet-pour-100-de-l-humanite', 'connected-globe'),
  ],
} satisfies Readonly<Record<RoomId, readonly FeaturedWork[]>>;

const ARTWORK = new Map(
  Object.values(EXHIBITIONS)
    .flat()
    .map(({ invention, src }) => [invention.id, src]),
);

/** Artwork of a work, when it has one (featured works only). */
export function artworkOf(inventionId: string): string | undefined {
  return ARTWORK.get(inventionId);
}
