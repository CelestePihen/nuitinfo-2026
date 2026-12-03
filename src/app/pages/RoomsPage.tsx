import { Link } from 'react-router';
import { InventionCard } from '../../components/InventionCard.tsx';
import { inventionsByRoom } from '../../content/inventions.ts';
import { ROOMS } from '../../content/rooms.ts';

/** Accessible alternative to the 3D visit: the whole museum content as structured HTML. */
export function RoomsPage() {
  return (
    <>
      <h1>Visite accessible</h1>
      <p>
        Chaque salle présente ses réussites dans l’ordre chronologique. Préférez être accompagné·e ?
        Suivez une <Link to="/visites">visite guidée</Link>.
      </p>
      {ROOMS.map((room) => (
        <section key={room.id} aria-labelledby={`salle-${room.id}`}>
          <h2 id={`salle-${room.id}`}>
            <Link to={`/salles/${room.id}`}>{room.name}</Link>
          </h2>
          <p>{room.tagline}</p>
          <ol className="card-grid">
            {inventionsByRoom(room.id).map((invention) => (
              <InventionCard key={invention.id} invention={invention} />
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
