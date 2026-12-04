import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { EditionList } from '../../components/EditionList.tsx';
import { inventionsByRoom, isFromTheFuture } from '../../content/inventions.ts';
import { getRoom, type RoomId } from '../../content/rooms.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Themed room of the gallery: its achievements, year after year, then its Nuit de l'Info archives. */
export function RoomPage({ roomId }: { readonly roomId: RoomId }) {
  const room = getRoom(roomId);
  const style = { ['--room-color' as string]: room?.color ?? '' } as CSSProperties;
  return (
    <div style={style}>
      <p className="room__tagline">{room?.tagline}.</p>
      <ol className="exhibits">
        {inventionsByRoom(roomId).map((invention) => (
          <li key={invention.id} className="exhibit exhibit--text">
            <p className="exhibit__meta">
              <time dateTime={String(invention.year)}>{invention.year}</time>{' '}
              {isFromTheFuture(invention) ? 'souvenir du futur' : 'réel'}
            </p>
            <h3>
              <Link to={`${PANEL_PATHS[roomId]}#${invention.id}`}>{invention.title}</Link>
            </h3>
            <p>{invention.description}</p>
          </li>
        ))}
      </ol>
      <EditionList roomId={roomId} />
    </div>
  );
}
