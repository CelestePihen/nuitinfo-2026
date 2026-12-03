import { Link } from 'react-router';
import { roomStyle } from '../../components/InventionCard.tsx';
import { ROOMS } from '../../content/rooms.ts';
import { CURATED_TOURS, ROOM_TOURS, type Tour } from '../../content/tours.ts';
import { estimatedMinutes } from '../../lib/tours/tour.ts';

function TourCard({ tour }: { readonly tour: Tour }) {
  return (
    <li className="card" style={tour.roomId ? roomStyle(tour.roomId) : undefined}>
      <h3>{tour.title}</h3>
      <p>{tour.summary}</p>
      <p>
        <small>
          {tour.steps.length} œuvres · environ {estimatedMinutes(tour)} min
        </small>
      </p>
      <Link to={`/visites/${tour.id}`} aria-label={`Commencer la visite : ${tour.title}`}>
        Commencer la visite
      </Link>
    </li>
  );
}

/** Guided tours and exhibitions of the museum. */
export function ToursPage() {
  return (
    <>
      <h1>Visites guidées</h1>
      <p>
        Laissez-vous guider par Mnémo, œuvre après œuvre, à votre rythme. Chaque étape a sa propre
        adresse : vous pouvez reprendre une visite plus tard.
      </p>
      <h2>Visites commentées</h2>
      <ul className="card-grid">
        {CURATED_TOURS.map((tour) => (
          <TourCard key={tour.id} tour={tour} />
        ))}
      </ul>
      <h2>Expositions</h2>
      <ul className="card-grid">
        <li className="card">
          <h3>Exposition éphémère</h3>
          <p>
            Une salle, trois réussites passées et trois souvenirs du futur. Elle change chaque jour.
          </p>
          <Link to="/expo-ephemere">Voir l’exposition du jour</Link>
        </li>
        {ROOMS.map((room) => (
          <li key={room.id} className="card" style={roomStyle(room.id)}>
            <h3>{room.name}</h3>
            <p>{room.tagline}. Exposition permanente.</p>
            <Link
              to={`/salles/${room.id}`}
              aria-label={`Voir l’exposition permanente : ${room.name}`}
            >
              Voir l’exposition
            </Link>
          </li>
        ))}
      </ul>
      <h2>Visites par salle</h2>
      <ul className="card-grid">
        {ROOM_TOURS.map((tour) => (
          <TourCard key={tour.id} tour={tour} />
        ))}
      </ul>
    </>
  );
}
