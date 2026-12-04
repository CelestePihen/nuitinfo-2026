import { Link } from 'react-router';
import { ControlList } from '../../components/Controls.tsx';
import { ROOMS } from '../../content/rooms.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

const PLACES = [
  { to: PANEL_PATHS.accueil, name: 'Accueil', detail: 'classement' },
  { to: PANEL_PATHS.casino, name: 'Casino du Temps', detail: 'passé ou futur ?' },
  { to: PANEL_PATHS.dedale, name: 'Réserves', detail: 'labyrinthe chronométré, 3 min' },
] as const;

/** Museum map: every place without walking (keyboard, screen reader, touch). */
export function PlanPage() {
  return (
    <>
      <ul className="plan">
        {PLACES.map((place) => (
          <li key={place.to}>
            <Link to={place.to}>{place.name}</Link> <span>{place.detail}</span>
          </li>
        ))}
      </ul>
      <h3>Galeries</h3>
      <p>
        À l’ouest du hall, approchez-vous du panneau Galeries et appuyez sur Espace pour entrer. Sur
        le pavé tactile, touchez A.
      </p>
      <ul className="plan">
        {ROOMS.map((room) => (
          <li key={room.id}>
            <Link to={PANEL_PATHS[room.id]}>{room.name}</Link> <span>{room.tagline}</span>
          </li>
        ))}
      </ul>
      <h3>Commandes</h3>
      <ControlList />
      <p className="fineprint">
        Clavier QWERTY : WASD. Manette : sticks, A pour utiliser, RT pour scanner.
      </p>
    </>
  );
}
