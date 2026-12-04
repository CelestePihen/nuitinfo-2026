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

/** Works shown on a plinth in each gallery of the hall (local SVG artwork, see public/museum/objects). */
export const EXHIBITIONS = {
  cosmos: [
    featured('2021-telescope-james-webb', 'webb'),
    featured('2019-image-d-un-trou-noir', 'black-hole'),
  ],
  vivant: [
    featured('2020-vaccins-a-arn-messager', 'vaccine'),
    featured('2040-organes-imprimes-en-3d', 'heart'),
  ],
  intelligences: [
    featured('2016-alphago-bat-lee-sedol', 'goban'),
    featured('2019-calcul-quantique', 'quantum'),
  ],
  planete: [
    featured('2020-solaire-record', 'solar'),
    featured('2035-fusion-a-l-echelle-pilote', 'fusion'),
  ],
  agora: [featured('2015-objectifs-de-developpement-durable', 'accord')],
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
