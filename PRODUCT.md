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

| Espace                     | Route                                   | Ce qu'on y fait                                                                                                                                                | Défi        |
| -------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Pitch                      | `/` (première visite)                   | BD parlante de 170-180 s, sous-titrée, passable, « Ne plus afficher »                                                                                          | SI4P        |
| Hall                       | `/`                                     | Se promener, approcher une borne lumineuse, appuyer sur Espace                                                                                                 | National    |
| Accueil                    | `/accueil`, `/classement`               | Comprendre le concept, voir le classement (30 jours), revoir le pitch                                                                                          | National    |
| Réserves (Dédale)          | `/dedale`, `/visite`                    | Labyrinthe chronométré : portes à effets, séquences cachées, pseudo                                                                                            | Lasergame   |
| Grand Casino du Temps      | `/casino`                               | 4 tables simples (réel ou futur, plus tôt ou plus tard, roue, machine), bourse de jetons, croupier IA qui bluffe                                               | CGI         |
| Galeries (5 salles)        | `/salles/cosmos`…                       | Examiner les 5 pièces sur socle (d'époques différentes, en ordre chronologique), puis les réussites de la salle, année après année, et les archives de la Nuit | National    |
| Auditorium                 | `/auditorium`                           | Écran de la 6e galerie : projection du pitch                                                                                                                   | SI4P        |
| Salle perdue (404)         | toute adresse inconnue                  | « Souvenir effacé, faites vos jeux » (porte effacée du plan : `/salle-perdue`)                                                                                 | CGI (bonus) |
| Plan du musée              | `/plan` (touche M)                      | Toutes les salles en HTML, sans marcher : alternative accessible au canvas                                                                                     | National    |
| Mnémo (partout)            | —                                       | Mascotte guide, réglable, mémorisée                                                                                                                            | CESI        |
| Mentions / confidentialité | `/mentions-legales`, `/confidentialite` | Obligations LCEN / RGPD                                                                                                                                        | RGPD        |

## Salles thématiques

Cosmos · Le Vivant · Intelligences · Planète · L'Agora (les 5 salles du tableau de l'équipe, dans la galerie).

- Modèle complet du musée (10 espaces, rôle, défi, adresse) : `src/content/museum.ts`.
- Réussites : `src/content/inventions.json` (53 lignes du tableau, « Statut » : réel / projection).
- Collection insolite : les 19 sujets de la Nuit de l'Info (2007 → 2025), chacun exposé dans sa salle :
  `src/content/editions.json`. 2026 est la 20ᵉ édition (« tu es ici » à l'accueil).

## Hors périmètre (pour l'instant)

Comptes utilisateurs, paiement (interdit : aucun argent réel), analytics, multijoueur (bonus si le temps le permet).

## Défis visés

Toyota (qualité continue), CGI (casino + IA), Lasergame (Dédale), CESI (mascotte), SI4P (pitch).
Détails et critères : [docs/DEFIS.md](docs/DEFIS.md).
