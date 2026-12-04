import { Link } from 'react-router';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Self-hosted video of the team's pitch (SI4P challenge): no third-party player, no tracker. */
export const PITCH_VIDEO_SRC = '/videos/pitch.mp4';

export function PitchVideoPage() {
  return (
    <>
      <p>
        Le pitch de l’équipe Unzip Me en vidéo : 3 minutes, sous-titres incrustés, hébergé ici.
        Aucun traceur.
      </p>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- captions are burned into the recording. */}
      <video className="pitch-video" src={PITCH_VIDEO_SRC} controls preload="metadata" playsInline>
        Ton navigateur ne sait pas lire cette vidéo. <a href={PITCH_VIDEO_SRC}>La télécharger</a>.
      </video>
      <p className="actions">
        <Link to={PANEL_PATHS.auditorium}>Voir la version BD interactive</Link>
      </p>
    </>
  );
}
