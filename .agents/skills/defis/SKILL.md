---
name: defis
description: Règles et critères des 5 défis Nuit de l'Info 2026 visés (Toyota/SonarCloud, CGI casino + IA, Lasergame labyrinthe Dédale, CESI mascotte Mnémo, SI4P pitch). Utiliser avant de développer une fonctionnalité liée à un défi, de toucher à la CI, aux tests ou au README, ou pour préparer le pitch.
---

# Défis Nuit de l'Info 2026 — équipe Unzip Me

> 🇫🇷 Français · [🇬🇧 English](SKILL.en.md)

Résumé complet : `docs/DEFIS.md`. Points qui font perdre des points si on les oublie :

## Toyota (qualité continue, évalué à chaque push sur `main`)

- `.github/workflows/appeler-tps-challenge.yml` : **ne jamais modifier ni reformater** (hash vérifié).
- L'usine exécute sous **Node 22** : `npm ci` puis `npm test -- --coverage --coverage.provider=v8
  --coverage.reporter=lcov …`. Le script `test` doit donc rester `vitest run` et passer sous Node 22.
- SonarCloud analyse **tout** le dépôt (`sonar.sources=.`) : pas de code tiers copié, pas de `Math.random`, pas de
  duplication, chaque fonction testée. Quality Gate « Sonar way » : ≥ 80 % de couverture sur le nouveau code.
- Trivy : 0 vulnérabilité HIGH/CRITICAL et **aucun secret** dans les fichiers.
- Commits réguliers sur toute la nuit (≥ 20) ; une gate rouge doit être corrigée au scan suivant.

## CGI (casino + IA)

- Casino intégré au musée (pas un mini-jeu isolé), au moins une mécanique casino, IA **utile**, **aucun argent réel**.
- Chaque easter egg casino = +1 point : en ajouter (sons, avatar, mode aléatoire…) et les lister dans le README.

## Lasergame (Dédale)

- Portes à effets, effets dynamiques dans le temps, séquences de portes, murs destructibles, chrono, pseudo,
  classement serveur. Son **libre de droits** uniquement.
- README : lien du jeu, aide, **liste à jour des actions et séquences cachées**, lien Git. Mettre à jour à chaque
  nouvel effet / niveau.

## CESI (mascotte Mnémo)

- ≥ 3 réactions au contexte, ≥ 1 aide concrète, réduire / couper / rappeler, curseur discrète ↔ bavarde mémorisé,
  mode Clippy, clavier, sans son, `prefers-reduced-motion`. Section README « Défi CESI — Mascotte » à jour.
- Aucun personnage sous droits.

## SI4P (pitch)

Voir `references/pitch.md`.
