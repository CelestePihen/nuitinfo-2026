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

| Espace                     | Route                                   | Ce qu'on y fait                                                                                                        | Défi      |
| -------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------- |
| Accueil                    | `/`                                     | Comprendre le concept, choisir sa visite                                                                               | National  |
| Visites guidées            | `/visites`, `/visites/:id`              | Parcours commentés par Mnémo, étape par étape (incontournables, 2006 → 2026, souvenirs du futur, une visite par salle) | National  |
| Expositions                | `/salles/:id`, `/expo-ephemere`         | Exposition permanente de chaque salle ; exposition éphémère renouvelée chaque jour                                     | National  |
| Visite immersive           | `/visite`                               | Labyrinthe faux 3D des réserves : portes à effets, chrono, pseudo                                                      | Lasergame |
| Visite accessible          | `/salles`                               | Toutes les salles et collections en HTML structuré                                                                     | National  |
| Casino du Temps            | `/casino`                               | « Vrai ou Futur ? » : miser des jetons, croupier IA qui aide ou bluffe                                                 | CGI       |
| Classement                 | `/classement`                           | Meilleurs scores (30 jours)                                                                                            | Lasergame |
| Mnémo (partout)            | —                                       | Mascotte guide, réglable, mémorisée                                                                                    | CESI      |
| Mentions / confidentialité | `/mentions-legales`, `/confidentialite` | Obligations LCEN / RGPD                                                                                                | RGPD      |

## Salles thématiques

Espace · Intelligence (IA) · Santé · Découvertes (Science) · Énergie & Climat · Sociétés.
Contenu : `src/content/inventions.json` (issu du tableau de l'équipe, colonnes « Statut » : réel / à vérifier /
projection).

## Hors périmètre (pour l'instant)

Comptes utilisateurs, paiement (interdit : aucun argent réel), analytics, multijoueur (bonus si le temps le permet).

## Défis visés

Toyota (qualité continue), CGI (casino + IA), Lasergame (Dédale), CESI (mascotte), SI4P (pitch).
Détails et critères : [docs/DEFIS.md](docs/DEFIS.md).
