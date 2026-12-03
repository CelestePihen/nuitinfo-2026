import { Link } from 'react-router';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Casino-themed 404 (CGI easter egg): the roulette stopped on a room that does not exist. */
export function NotFoundPage() {
  return (
    <>
      <p className="big">Erreur 404</p>
      <p>La bille s’est arrêtée sur une salle qui n’existe pas. Pas encore.</p>
      <p>
        <Link to={PANEL_PATHS.plan}>Ouvrir le plan</Link>
      </p>
    </>
  );
}
