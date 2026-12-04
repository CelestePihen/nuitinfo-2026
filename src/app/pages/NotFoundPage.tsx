import { Link } from 'react-router';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** The lost room: casino-themed 404 (CGI easter egg). */
export function NotFoundPage() {
  return (
    <>
      <p className="big">Souvenir effacé, faites vos jeux.</p>
      <p>Erreur 404. La bille s’est arrêtée sur une salle qui n’existe pas. Pas encore.</p>
      <p className="actions">
        <Link to={PANEL_PATHS.plan}>Ouvrir le plan</Link>
        <Link to={PANEL_PATHS.casino}>Retenter sa chance au casino</Link>
      </p>
    </>
  );
}
