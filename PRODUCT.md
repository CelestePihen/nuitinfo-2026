# PRODUCT.md — Musée 2046

> 🇫🇷 Français · [🇬🇧 English](PRODUCT.en.md)

## Vision

Vous revenez d'un voyage en 2046 et vos souvenirs du futur s'effacent. Il faut vite bâtir **le musée des réussites
de l'Humanité (2006 → 2046)** pour transmettre ce que vous avez vu : un musée **ouvert à toutes et tous**.

## Personas

- **Visiteur curieux** (collégien·ne à senior) : veut découvrir les grandes réussites, sans compte ni installation.
- **Joueur·se** : vient pour le labyrinthe chronométré et le classement.
- **Visiteur en situation de handicap** : navigue au clavier ou au lecteur d'écran, sans le son, sans animation.
- **Jury** de la Nuit : teste un scénario en 3 à 5 minutes, sans installation.

## Expérience (MVP)

Tout le site est le jeu : un pitch d'intro, puis un musée en faux 3D. Le hall dessert six salles traversables.
Chaque pièce exposée possède une fiche accessible depuis le musée et son plan.

| Espace                     | Route                                   | Ce qu'on y fait                                                            | Défi      |
| -------------------------- | --------------------------------------- | -------------------------------------------------------------------------- | --------- |
| Pitch                      | `/` (première visite)                   | BD parlante de 170-180 s, sous-titrée, passable, « Ne plus afficher »      | SI4P      |
| Hall                       | `/`                                     | Se promener, approcher une borne lumineuse, appuyer sur Espace             | National  |
| Accueil                    | `/accueil`, `/classement`               | Comprendre le concept, voir le classement (30 jours), revoir le pitch      | National  |
| Réserves (Dédale)          | `/dedale`, `/visite`                    | Labyrinthe chronométré : portes à effets, séquences cachées, pseudo        | Lasergame |
| Casino du Temps            | `/casino`                               | « Vrai ou Futur ? » : miser des jetons, croupier IA qui aide ou bluffe     | CGI       |
| Galeries                   | `/salles/:roomId`                       | Parcourir six salles et examiner deux pièces par salle                     | National  |
| Plan du musée              | `/plan` (touche M)                      | Toutes les salles en HTML, sans marcher : alternative accessible au canvas | National  |
| Mnémo (partout)            | —                                       | Mascotte guide, réglable, mémorisée                                        | CESI      |
| Mentions / confidentialité | `/mentions-legales`, `/confidentialite` | Obligations LCEN / RGPD                                                    | RGPD      |

## Salles thématiques

Espace · Intelligence (IA) · Santé · Découvertes (Science) · Énergie & Climat · Sociétés.
Contenu : `src/content/inventions.json` (issu du tableau de l'équipe, colonnes « Statut » : réel / à vérifier /
projection).

## Hors périmètre (pour l'instant)

Comptes utilisateurs, paiement (interdit : aucun argent réel), analytics, multijoueur (bonus si le temps le permet).

## Défis visés

Toyota (qualité continue), CGI (casino + IA), Lasergame (Dédale), CESI (mascotte), SI4P (pitch).
Détails et critères : [docs/DEFIS.md](docs/DEFIS.md).
