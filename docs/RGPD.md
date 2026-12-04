# RGPD — registre simplifié et checklist

> 🇫🇷 Français · [🇬🇧 English](RGPD.en.md)

Responsable de traitement : équipe Unzip Me, responsable de la publication Céleste PIHEN (contact :
[issues du dépôt GitHub](https://github.com/CelestePihen/nuitinfo-2026/issues)). Hébergement : Contabo GmbH (Welfenstraße 22,
81541 Munich, +49 89 3564717 70), serveur en Allemagne (UE).

## Registre des traitements

| Traitement           | Données                                                               | Finalité                                 | Base légale                                                                          | Durée                                         | Destinataires                    |
| -------------------- | --------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------- | -------------------------------- |
| Classement du jeu    | pseudo, score, durée, nb de portes, date                              | Afficher le classement                   | Consentement (envoi volontaire du formulaire)                                        | 30 jours (purge auto, `SCORE_RETENTION_DAYS`) | Public (pseudo + score)          |
| Préférences de Mnémo | réglages (bavardage, réduit, coupé)                                   | Mémoriser le choix de l'utilisateur      | Exemptée de consentement (préférence demandée par l'utilisateur, stockée localement) | Jusqu'à effacement par l'utilisateur          | Aucun (reste dans le navigateur) |
| Préférence du pitch  | choix « Ne plus afficher » (`musee2046.pitch.v1`)                     | Ne plus rejouer l'intro                  | Exemptée de consentement (choix explicite de l'utilisateur, stocké localement)       | Jusqu'à effacement par l'utilisateur          | Aucun (reste dans le navigateur) |
| Préférences du son   | musique et bruitages activés ou coupés (`musee2046.sound.v1`)         | Mémoriser le choix de l'utilisateur      | Exemptée de consentement (choix explicite de l'utilisateur, stocké localement)       | Jusqu'à effacement par l'utilisateur          | Aucun (reste dans le navigateur) |
| Bourse du casino     | nombre de jetons fictifs et de prêts de Mnémo (`musee2046.casino.v1`) | Garder ses jetons d'une visite à l'autre | Exemptée de consentement (état du jeu demandé par l'utilisateur, stocké localement)  | Jusqu'à effacement par l'utilisateur          | Aucun (reste dans le navigateur) |
| Limitation de débit  | adresse IP                                                            | Sécurité (anti-abus)                     | Intérêt légitime                                                                     | Quelques minutes, en mémoire                  | Aucun                            |
| Croupier IA          | **aucune donnée personnelle** (texte des cartes du musée uniquement)  | Indices du jeu                           | —                                                                                    | —                                             | Google (API Gemini)              |

## Checklist (à respecter par tout le monde, humains et agents)

- [x] Aucun cookie, aucun traceur, aucune mesure d'audience → pas de bandeau de consentement nécessaire.
- [x] Aucune ressource tierce chargée par le navigateur (police VT323 auto-hébergée via npm et servie par le site, pas de CDN, pas d'embed YouTube/Google).
- [x] CSP stricte (`default-src 'self'`) : bloque tout appel tiers oublié.
- [x] Logs serveur sans IP ni en-têtes.
- [x] Pseudo validé (3-16 caractères), invitation à ne pas utiliser son vrai nom.
- [x] Purge automatique des scores (30 jours) + effacement d'un pseudo possible (`deleteByPseudo`).
- [x] Clé IA uniquement côté serveur ; prompts construits sans saisie libre.
- [x] Pages « Mentions légales » (LCEN) et « Politique de confidentialité » (art. 13 RGPD).
- [x] Hébergeur (Contabo GmbH) et contact (issues GitHub) dans les deux pages et ici : `src/content/legal.ts`.
- [x] Hébergement dans l'UE : VPS Contabo en Allemagne.
- [ ] Vérifier les conditions de l'API Gemini utilisées (offre payante ou gratuite : usage des données par Google)
      et le mentionner dans la politique de confidentialité si besoin.
- [x] Pitch : planches SVG (autonomes, sans ressource externe), voix off et sous-titres auto-hébergés dans
      `public/pitch/` (pas d'iframe tierce).
- [x] Musiques auto-hébergées (`public/music/`), bruitages générés par le navigateur : aucune ressource tierce.

## Avant d'ajouter quoi que ce soit

Nouvelle donnée collectée, nouveau service tiers, nouveau stockage navigateur, nouvelle police distante ?
→ mettre à jour ce fichier (dans les deux langues), la page `/confidentialite`, et demander à l'équipe.
