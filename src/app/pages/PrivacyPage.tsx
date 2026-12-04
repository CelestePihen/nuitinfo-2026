import { CONTACT_URL, HOST } from '../../content/legal.ts';

/** Privacy policy (GDPR, art. 13). Keep in sync with docs/RGPD.md. */
export function PrivacyPage() {
  return (
    <>
      <p>
        On collecte le strict minimum. Aucun cookie, aucun traceur publicitaire, aucune mesure
        d’audience.
      </p>
      <h3>Données traitées</h3>
      <ul>
        <li>
          <strong>Classement</strong> : le pseudo que tu choisis, ton score, ton temps et la date.
          Finalité : afficher le classement du jeu. Base légale : ton consentement, exprimé en
          envoyant le formulaire. Durée : 30 jours, puis suppression automatique. N’utilise pas ton
          vrai nom.
        </li>
        <li>
          <strong>Réglages et jetons</strong> : les réglages de Mnémo et du son (musique,
          bruitages), ton choix « Ne plus afficher » le pitch et ta bourse de jetons fictifs du
          casino sont enregistrés uniquement dans ton navigateur (localStorage), jamais envoyés au
          serveur. Tu peux les effacer depuis les réglages de ton navigateur.
        </li>
        <li>
          <strong>Sécurité</strong> : ton adresse IP est utilisée en mémoire pendant quelques
          minutes pour limiter les abus (nombre de requêtes). Elle n’est ni stockée ni journalisée.
        </li>
      </ul>
      <h3>Intelligence artificielle</h3>
      <p>
        Le croupier du Grand Casino du Temps utilise l’API Gemini (Google). Seul le texte de la
        carte du musée est envoyé : aucune donnée te concernant n’est transmise.
      </p>
      <h3>Tes droits</h3>
      <p>
        Tu disposes d’un droit d’accès, de rectification et d’effacement. Pour supprimer un score
        avant 30 jours, ouvre une demande dans les{' '}
        <a href={CONTACT_URL} rel="noreferrer">
          issues du dépôt GitHub
        </a>{' '}
        en indiquant ton pseudo (rien d’autre). Tu peux aussi introduire une réclamation auprès de
        la CNIL (cnil.fr).
      </p>
      <h3>Hébergement</h3>
      <p>
        Les données sont hébergées dans l’Union européenne : {HOST.name}, serveur situé en{' '}
        {HOST.country}.
      </p>
    </>
  );
}
