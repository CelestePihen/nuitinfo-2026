import { Link } from 'react-router';
import { ROOMS } from '../../content/rooms.ts';

export function HomePage() {
  return (
    <>
      <h1>Le musée des réussites de l’Humanité</h1>
      <p>
        Vous revenez de 2046. Vos souvenirs du futur s’effacent déjà : vite, exposez ce que
        l’Humanité a accompli entre 2006 et 2046 avant qu’il ne soit trop tard.
      </p>
      <ul className="card-grid">
        <li className="card">
          <h2>Visites guidées</h2>
          <p>
            Suivez Mnémo œuvre après œuvre : les incontournables, vingt ans accomplis, souvenirs du
            futur…
          </p>
          <Link to="/visites">Choisir une visite</Link>
        </li>
        <li className="card">
          <h2>Visite immersive</h2>
          <p>Parcourez les réserves du musée en vue subjective, contre la montre.</p>
          <Link to="/visite">Entrer dans le labyrinthe</Link>
        </li>
        <li className="card">
          <h2>Visite accessible</h2>
          <p>Toutes les salles et leurs collections, au clavier et au lecteur d’écran.</p>
          <Link to="/salles">Voir les salles</Link>
        </li>
        <li className="card">
          <h2>Casino du Temps</h2>
          <p>Vrai ou Futur ? Misez vos jetons et défiez le croupier holographique.</p>
          <Link to="/casino">Prendre place à la table</Link>
        </li>
      </ul>
      <h2>Les salles</h2>
      <ul className="card-grid">
        {ROOMS.map((room) => (
          <li key={room.id} className="card" style={{ ['--room-color' as string]: room.color }}>
            <h3>
              <Link to={`/salles/${room.id}`}>{room.name}</Link>
            </h3>
            <p>{room.tagline}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
