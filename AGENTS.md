# AGENTS.md — règles communes à tous les agents IA (Claude Code, Codex, Cursor, Copilot, Gemini CLI…)

> 🇫🇷 Français · [🇬🇧 English](AGENTS.en.md)

Projet : **Musée des réussites de l'Humanité 2006 → 2046** — Nuit de l'Info 2026, équipe **Unzip Me**.
Vision produit : [PRODUCT.md](PRODUCT.md). Défis visés : [docs/DEFIS.md](docs/DEFIS.md).

## Règles absolues

1. **Ne jamais faire d'opération Git** (commit, branche, merge, push, PR). Proposer le découpage et les messages
   de commit (en anglais) ; un humain les exécute. Aucune mention d'IA dans les messages de commit.
2. **Ne jamais toucher** `.github/workflows/appeler-tps-challenge.yml` (défi Toyota : vérifié par hash, toute
   modification = disqualification). Ne pas le reformater non plus.
3. **Aucun secret dans le dépôt** (Trivy scanne aussi les secrets). Les clés vont dans `.env` (ignoré par Git) en local
   et dans les secrets GitHub / de l'hébergeur en prod. Voir `.env.example`.
4. **RGPD obligatoire** : lire [docs/RGPD.md](docs/RGPD.md) et le skill `legal-fr` avant toute collecte de donnée,
   tout appel à un service tiers, tout cookie / stockage, toute police ou ressource externe.
5. **Rien n'est installé sur les postes** : tout passe par Docker (voir Commandes).
6. En cas de doute sur un choix produit, un défi ou le RGPD : **demander à l'équipe** avant d'agir.

## Stack

| Couche  | Choix                                                                              |
| ------- | ---------------------------------------------------------------------------------- |
| Runtime | Node 24 LTS (Docker). Le code doit aussi tourner sous **Node 22** (usine Toyota)   |
| Front   | Vite 8 + React 19 + React Router 8, TypeScript 7 strict                            |
| Moteur  | Raycasting « faux 3D » **maison** : `src/lib/engine/` (Canvas 2D)                  |
| Back    | Fastify 5 (API + fichiers statiques), exécuté par Node sans build (type stripping) |
| Données | SQLite natif (`node:sqlite`), fichier dans `DATA_DIR`                              |
| IA      | API Gemini, **côté serveur uniquement** (`src/server/gemini.ts`)                   |
| Qualité | oxlint, Prettier, Vitest 5 + coverage v8 (LCOV), SonarCloud via l'usine Toyota     |

## Arborescence

```
src/
  app/          coquille (App : hall + fenêtres) et contenu des fenêtres (un panneau = un fichier dans app/pages)
  components/   composants React réutilisables (GameCanvas, Hud, Panel, PitchIntro, Mascot…)
  lib/          logique métier PURE et testée, partagée client/serveur
    engine/     moteur faux 3D : carte, raycaster, caméra, entrées, rendu
    game/       règles du labyrinthe : portes à effets, séquences, chrono, niveaux, pathfinding
    casino/     « Réel ou futur ? » (défi CGI)
    mascot/     cerveau, préférences et bus de Mnémo (défi CESI)
    museum/     hall (carte, bornes, zones) et fenêtres pilotées par l'URL
    pitch/      pitch (défi SI4P) : planches, durée, caméra de BD, préférence « Ne plus afficher »
    leaderboard/ validation des scores (partagée client/serveur)
  content/      données du musée, séparées du code : modèle des 10 espaces (museum.ts), salles,
                inventions.json, editions.json (sujets de la Nuit de l'Info), visites, pitch
  server/       API Fastify (routes/, store SQLite, client Gemini, config)
  test/         utilitaires de test
tests/e2e/      tests de bout en bout (à venir)
docs/           sujet, défis, marque, décisions, tâches, RGPD
tools/          scripts check / audit / deploy (tous via Docker)
.agents/skills/ skills (source unique) ; .claude/skills = liens symboliques
```

Les imports internes portent l'extension `.ts`/`.tsx` (exigé par Node pour exécuter le serveur sans build).
Pas d'`enum`, de `namespace` ni de propriétés de paramètres de constructeur (`erasableSyntaxOnly`).

## Commandes (toutes via Docker)

```bash
docker compose up                                  # dev : front http://localhost:5173, API :3000
docker compose run --rm web npm test               # tests
docker compose run --rm web npm run test:coverage  # tests + couverture (seuil visé : 80 %)
docker compose run --rm web npm run lint           # oxlint
docker compose run --rm web npm run format         # Prettier
docker compose run --rm web npm run typecheck      # tsc
./tools/check.sh                                   # tout ce que la CI vérifie
docker compose --profile prod up --build prod      # image de prod locale : http://localhost:8080
```

Ajouter une dépendance : `docker compose run --rm web npm install <paquet>` (le lockfile est commité).

## Conventions

- Logique dans `src/lib` (fonctions pures, état immuable), React uniquement pour l'affichage.
- Chaque fichier de `src/` a son test voisin `*.test.ts(x)`. Les tests React commencent par
  `// @vitest-environment jsdom`.
- Langues : interface en français ; code, identifiants et **commentaires en anglais** ; messages de commit en
  anglais (Conventional Commits).
- **Documentation bilingue** : chaque document existe en français (`X.md`) et en anglais (`X.en.md`), y compris les
  skills maison (`SKILL.md` / `SKILL.en.md`). Toute modification se fait **dans les deux fichiers**, dans le même
  commit.
- Accessibilité : navigation clavier, `aria-live` (`<output>`) pour les messages, `prefers-reduced-motion`,
  contraste AA, une alternative HTML à toute expérience canvas (le plan du musée, `/plan`, touche M).

## Pièges SonarCloud (Quality Gate « Sonar way » : ≥ 80 % de couverture sur le nouveau code)

- Pas de `Math.random()` : utiliser `src/lib/random.ts` (sinon « security hotspot » à revoir à la main).
- Pas d'URL `http://` en dur hors localhost, pas de `eval`, pas de regex vulnérables (ReDoS).
- Pas de code tiers copié dans le dépôt (pas de dossier vendor) : passer par npm.
- Toute nouvelle fonction arrive avec ses tests dans le même commit.
- Duplication < 3 % : factoriser plutôt que copier-coller.

## Skills

Source unique : `.agents/skills/` (lue par Codex, Cursor, Copilot, Gemini CLI…), liens symboliques dans
`.claude/skills/` pour Claude Code. Les skills tiers ne sont **pas commités** (leurs scripts seraient scannés par
Sonar/Trivy) : après un clone, lancer `./tools/skills.sh` (restaure depuis `skills-lock.json`, via Docker).

| Skill                         | Rôle                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `frontend-design`             | direction visuelle                                                                      |
| `web-design-guidelines`       | revue UI / accessibilité                                                                |
| `vercel-react-best-practices` | performance React                                                                       |
| `systematic-debugging`        | débogage méthodique                                                                     |
| `agent-browser`               | tests dans un navigateur (CLI `agent-browser`, à installer dans un conteneur si besoin) |
| `skill-creator`               | créer / améliorer nos skills                                                            |
| `legal-fr` (maison, commité)  | RGPD / CNIL / LCEN                                                                      |
| `defis` (maison, commité)     | règles des 5 défis + pitch                                                              |

Ajouter un skill tiers : `docker run --rm -v "$PWD":/app -w /app node:24 npx --yes skills@1.10.0 add <owner/repo> -s <skill> -a claude-code -a codex -a cursor -a github-copilot -a gemini-cli -y`
(garder 8 skills au maximum).
