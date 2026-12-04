import { Link } from 'react-router';
import { CONTACT_URL, HOST, PUBLISHER } from '../../content/legal.ts';
import { MUSIC_ARTIST, MUSIC_LICENSE, MUSIC_LICENSE_URL, TRACKS } from '../../content/music.ts';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Legal notice (French LCEN law, art. 6). */
export function LegalPage() {
  return (
    <>
      <h3>Éditeur</h3>
      <p>
        Site réalisé par l’équipe « {PUBLISHER.team} » pour la Nuit de l’Info 2026, à but non
        lucratif. Responsable de la publication : {PUBLISHER.director}. Équipe :{' '}
        {PUBLISHER.members.join(', ')}. Contact :{' '}
        <a href={CONTACT_URL} rel="noreferrer">
          issues du dépôt GitHub
        </a>
        .
      </p>
      <h3>Hébergeur</h3>
      <p>
        {HOST.name}, {HOST.address}, téléphone{' '}
        <a href={`tel:${HOST.phone.replaceAll(' ', '')}`}>{HOST.phone}</a> (
        <a href={HOST.website} rel="noreferrer">
          contabo.com
        </a>
        ). Serveur situé en {HOST.country}.
      </p>
      <h3>Propriété intellectuelle</h3>
      <p>
        Code source sous licence MIT. Visuels, bruitages 8 bits et mascotte Mnémo : créations
        originales de l’équipe. Police VT323 : SIL Open Font License.
      </p>
      <p>
        Musiques de {MUSIC_ARTIST}, sous licence{' '}
        <a href={MUSIC_LICENSE_URL} rel="noreferrer">
          {MUSIC_LICENSE}
        </a>{' '}
        (réencodées en 96 kb/s ; « Nocturne » est aussi mixée sous la voix off du pitch) :
      </p>
      <ul>
        {TRACKS.map((track) => (
          <li key={track.id}>
            « {track.title} », album <cite>{track.album}</cite>
          </li>
        ))}
      </ul>
      <h3>Données personnelles</h3>
      <p>
        Voir la <Link to={PANEL_PATHS.confidentialite}>politique de confidentialité</Link>.
      </p>
    </>
  );
}
