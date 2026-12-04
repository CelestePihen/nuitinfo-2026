import type { CSSProperties } from 'react';
import { EditionList } from '../../components/EditionList.tsx';
import { inventionsByRoom, isFromTheFuture } from '../../content/inventions.ts';
import { getRoom, type RoomId } from '../../content/rooms.ts';

/** Themed room of the gallery: its achievements, year after year, then its Nuit de l'Info archives. */
export function RoomPage({ roomId }: { readonly roomId: RoomId }) {
  const room = getRoom(roomId);
  const style = { ['--room-color' as string]: room?.color ?? '' } as CSSProperties;
  return (
    <div style={style}>
      <p className="room__tagline">{room?.tagline}.</p>
      <ol className="exhibits">
        {inventionsByRoom(roomId).map((invention) => (
          <li key={invention.id} className="exhibit">
            <p className="exhibit__meta">
              <time dateTime={String(invention.year)}>{invention.year}</time>{' '}
              {isFromTheFuture(invention) ? 'souvenir du futur' : 'réel'}
            </p>
            <h3>{invention.title}</h3>
            <p>{invention.description}</p>
          </li>
        ))}
      </ol>
      <EditionList roomId={roomId} />
    </div>
  );
}
