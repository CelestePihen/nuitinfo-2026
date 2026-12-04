import { Link } from 'react-router';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Auditorium (SI4P challenge): screening of the team's pitch, a talking comic with captions. */
export function AuditoriumPage({ onReplayPitch }: { readonly onReplayPitch: () => void }) {
  return (
    <>
      <p>
        Le pitch de l’équipe en BD parlante : 3 minutes, sous-titré, hébergé ici. Aucun traceur.
      </p>
      <p className="actions">
        <button type="button" onClick={onReplayPitch}>
          Lancer la projection
        </button>
        <Link to={PANEL_PATHS.pitch}>Voir le pitch en vidéo</Link>
      </p>
      <p>
        Musique : « Nocturne », de{' '}
        <a href="https://purrplecat.com" rel="noreferrer">
          Purrple Cat
        </a>
        , sous licence{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" rel="noreferrer">
          CC BY 4.0
        </a>
        .
      </p>
    </>
  );
}
