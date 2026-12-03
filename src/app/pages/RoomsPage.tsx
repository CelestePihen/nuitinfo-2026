import { inventionsByRoom } from '../../content/inventions.ts';
import { ROOMS } from '../../content/rooms.ts';

const STATUS_LABEL = {
  real: 'Accompli',
  'real-to-check': 'Accompli (récent)',
  projection: 'Souvenir du futur',
} as const;

/** Accessible alternative to the 3D visit: the whole museum content as structured HTML. */
export function RoomsPage() {
  return (
    <>
      <h1>Visite accessible</h1>
      <p>Chaque salle présente ses réussites dans l’ordre chronologique.</p>
      {ROOMS.map((room) => (
        <section key={room.id} aria-labelledby={`salle-${room.id}`}>
          <h2 id={`salle-${room.id}`}>{room.name}</h2>
          <p>{room.tagline}</p>
          <ol className="card-grid">
            {inventionsByRoom(room.id).map((invention) => (
              <li
                key={invention.id}
                className="card"
                style={{ ['--room-color' as string]: room.color }}
              >
                <h3>
                  <time dateTime={String(invention.year)}>{invention.year}</time> —{' '}
                  {invention.title}
                </h3>
                <p>{invention.description}</p>
                <p>
                  <small>{STATUS_LABEL[invention.status]}</small>
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
