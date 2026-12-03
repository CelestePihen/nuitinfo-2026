import { Link } from 'react-router';
import { PANEL_PATHS } from '../../lib/museum/panels.ts';

/** Legal notice (French LCEN law, art. 6). The [À COMPLÉTER] fields depend on the chosen host. */
export function LegalPage() {
  return (
    <>
      <h3>Éditeur</h3>
      <p>
        Site réalisé par l’équipe « Unzip Me » pour la Nuit de l’Info 2026, à but non lucratif.
        Responsable de la publication : [À COMPLÉTER : nom du ou de la responsable]. Contact : [À
        COMPLÉTER : adresse e-mail de contact].
      </p>
      <h3>Hébergeur</h3>
      <p>[À COMPLÉTER : raison sociale, adresse et téléphone de l’hébergeur].</p>
      <h3>Propriété intellectuelle</h3>
      <p>
        Code source sous licence MIT. Visuels, sons et mascotte Mnémo : créations originales de
        l’équipe ou ressources libres, licences listées dans le dépôt. Police VT323 : SIL Open Font
        License.
      </p>
      <h3>Données personnelles</h3>
      <p>
        Voir la <Link to={PANEL_PATHS.confidentialite}>politique de confidentialité</Link>.
      </p>
    </>
  );
}
