import { Link } from 'react-router';
import { ControlList } from '../../components/Controls.tsx';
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
        <li>
          Galerie <span>en travaux</span>
        </li>
      </ul>
      <h3>Commandes</h3>
      <ControlList />
      <p className="fineprint">
        Clavier QWERTY : WASD. Manette : sticks, A pour utiliser, RT pour scanner.
      </p>
    </>
  );
}
