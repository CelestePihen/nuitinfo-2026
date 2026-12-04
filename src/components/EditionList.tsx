import { editionsByRoom, ordinal } from '../content/editions.ts';
import type { RoomId } from '../content/rooms.ts';

/** Unusual collection of a room: the Nuit de l'Info subjects exhibited there. */
export function EditionList({ roomId }: { readonly roomId: RoomId }) {
  return (
    <section aria-labelledby={`archives-${roomId}`}>
      <h3 id={`archives-${roomId}`}>Archives de la Nuit de l’Info</h3>
      <ul className="plan">
        {editionsByRoom(roomId).map((edition) => (
          <li key={edition.year}>
            <time dateTime={String(edition.year)}>{edition.year}</time>{' '}
            <span>{ordinal(edition.edition)} édition</span> {edition.title}
          </li>
        ))}
      </ul>
    </section>
  );
}
