import { Link, useParams } from 'react-router';
import { InventionCard } from '../../components/InventionCard.tsx';
import { inventionsByRoom } from '../../content/inventions.ts';
import { getRoom } from '../../content/rooms.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

/** Permanent exhibition of one themed room. */
export function RoomPage() {
  const { roomId = '' } = useParams();
  const room = getRoom(roomId);
  if (!room) return <NotFoundPage />;

  return (
    <>
      <p>
        <Link to="/salles">← Toutes les salles</Link>
      </p>
      <h1>{room.name}</h1>
      <p>{room.tagline}. Exposition permanente.</p>
      <p>
        <Link className="button" to={`/visites/salle-${room.id}`}>
          Visite guidée de cette salle
        </Link>
      </p>
      <ol className="card-grid">
        {inventionsByRoom(room.id).map((invention) => (
          <InventionCard key={invention.id} invention={invention} />
        ))}
      </ol>
    </>
  );
}
