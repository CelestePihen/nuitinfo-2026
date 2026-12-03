/** Privacy policy (GDPR, art. 13). Keep in sync with docs/RGPD.md. */
export function PrivacyPage() {
  return (
    <>
      <h1>Politique de confidentialité</h1>
      <p>
        Nous collectons le strict minimum. Aucun cookie, aucun traceur publicitaire, aucune mesure
        d’audience.
      </p>
      <h2>Données traitées</h2>
      <ul>
        <li>
          <strong>Classement</strong> : le pseudo que vous choisissez, votre score, votre temps et
          la date. Finalité : afficher le classement du jeu. Base légale : votre consentement,
          exprimé en envoyant le formulaire. Durée : 30 jours, puis suppression automatique.
          N’utilisez pas votre vrai nom.
        </li>
        <li>
          <strong>Réglages de la mascotte</strong> : enregistrés uniquement dans votre navigateur
          (localStorage), jamais envoyés au serveur. Vous pouvez les effacer depuis les réglages de
          votre navigateur.
        </li>
        <li>
          <strong>Sécurité</strong> : votre adresse IP est utilisée en mémoire pendant quelques
          minutes pour limiter les abus (nombre de requêtes). Elle n’est ni stockée ni journalisée.
        </li>
      </ul>
      <h2>Intelligence artificielle</h2>
      <p>
        Le croupier du Casino du Temps utilise l’API Gemini (Google). Seul le texte de la carte du
        musée est envoyé : aucune donnée vous concernant n’est transmise.
      </p>
      <h2>Vos droits</h2>
      <p>
        Vous disposez d’un droit d’accès, de rectification et d’effacement. Pour supprimer un score
        avant 30 jours, écrivez à [À COMPLÉTER : adresse e-mail de contact] en indiquant votre
        pseudo. Vous pouvez aussi introduire une réclamation auprès de la CNIL (cnil.fr).
      </p>
      <h2>Hébergement</h2>
      <p>Les données sont hébergées dans l’Union européenne : [À COMPLÉTER : hébergeur et pays].</p>
    </>
  );
}
