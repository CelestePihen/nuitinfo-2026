# AGENTS.md — shared rules for every AI agent (Claude Code, Codex, Cursor, Copilot, Gemini CLI…)

> [🇫🇷 Français](AGENTS.md) · 🇬🇧 English

Project: **Museum of Humanity's achievements 2006 → 2046** — Nuit de l'Info 2026, team **Unzip Me**.
Product vision: [PRODUCT.en.md](PRODUCT.en.md). Targeted challenges: [docs/DEFIS.en.md](docs/DEFIS.en.md).

## Absolute rules

1. **Never run any Git operation** (commit, branch, merge, push, PR). Propose the split and the commit messages (in
   English); a human runs them. No mention of AI in commit messages.
2. **Never touch** `.github/workflows/appeler-tps-challenge.yml` (Toyota challenge: checked by hash, any change =
   disqualification). Do not reformat it either.
3. **No secret in the repository** (Trivy also scans for secrets). Keys go into `.env` (ignored by Git) locally and
   into GitHub / host secrets in production. See `.env.example`.
4. **GDPR is mandatory**: read [docs/RGPD.en.md](docs/RGPD.en.md) and the `legal-fr` skill before any data
   collection, third-party service call, cookie / storage, or external font or resource.
5. **Nothing is installed on our machines**: everything goes through Docker (see Commands).
6. When in doubt about a product choice, a challenge or GDPR: **ask the team** before acting.

## Stack

| Layer   | Choice                                                                             |
| ------- | ---------------------------------------------------------------------------------- |
| Runtime | Node 24 LTS (Docker). Code must also run on **Node 22** (Toyota quality factory)   |
| Front   | Vite 8 + React 19 + React Router 8, strict TypeScript 7                            |
| Engine  | **Homemade** pseudo-3D raycasting: `src/lib/engine/` (Canvas 2D)                   |
| Back    | Fastify 5 (API + static files), run by Node without a build (type stripping)       |
| Data    | Built-in SQLite (`node:sqlite`), file stored in `DATA_DIR`                         |
| AI      | Gemini API, **server-side only** (`src/server/gemini.ts`)                          |
| Quality | oxlint, Prettier, Vitest 5 + v8 coverage (LCOV), SonarCloud via the Toyota factory |

## Layout

```
src/
  app/          shell (App: hall + windows) and window content (one panel = one file in app/pages)
  components/   reusable React components (GameCanvas, Hud, Panel, PitchIntro, Mascot…)
  lib/          PURE, tested business logic, shared by client and server
    engine/     pseudo-3D engine: map, raycaster, camera, input, renderer
    game/       maze rules: doors with effects, sequences, timer, levels, pathfinding
    casino/     "Réel ou futur ?" (CGI challenge)
    mascot/     Mnémo brain, preferences and event bus (CESI challenge)
    museum/     hall (map, kiosks, zones) and URL-driven windows
    pitch/      pitch (SI4P challenge): pages, length, comic camera, "Ne plus afficher" preference
    leaderboard/ score validation (shared by client and server)
  content/      museum data, kept apart from code: model of the 10 spaces (museum.ts), rooms,
                inventions.json, editions.json (Nuit de l'Info subjects), tours, pitch
  server/       Fastify API (routes/, SQLite store, Gemini client, config)
  test/         test utilities
tests/e2e/      end-to-end tests (coming)
docs/           subject, challenges, brand, decisions, tasks, GDPR
tools/          check / audit / deploy / skills scripts (all through Docker)
.agents/skills/ skills (single source); .claude/skills = symlinks
```

Internal imports carry the `.ts`/`.tsx` extension (required by Node to run the server without a build).
No `enum`, `namespace` or constructor parameter properties (`erasableSyntaxOnly`).

## Commands (all through Docker)

```bash
docker compose up                                  # dev: front http://localhost:5173, API :3000
docker compose run --rm web npm test               # tests
docker compose run --rm web npm run test:coverage  # tests + coverage (target: 80%)
docker compose run --rm web npm run lint           # oxlint
docker compose run --rm web npm run format         # Prettier
docker compose run --rm web npm run typecheck      # tsc
./tools/check.sh                                   # everything the CI checks
docker compose --profile prod up --build prod      # local production image: http://localhost:8080
```

Add a dependency: `docker compose run --rm web npm install <package>` (the lockfile is committed).

## Conventions

- Logic lives in `src/lib` (pure functions, immutable state); React is only for rendering.
- Every file in `src/` has a sibling test `*.test.ts(x)`. React tests start with `// @vitest-environment jsdom`.
- Languages: UI in French; code, identifiers and **comments in English**; commit messages in English
  (Conventional Commits).
- **Bilingual documentation**: every document exists in French (`X.md`) and English (`X.en.md`), in-house skills
  included (`SKILL.md` / `SKILL.en.md`). Every change goes **into both files**, in the same commit.
- Accessibility: keyboard navigation, `aria-live` (`<output>`) for messages, `prefers-reduced-motion`, AA contrast,
  an HTML alternative to every canvas experience (the museum map, `/plan`, M key).

## SonarCloud pitfalls ("Sonar way" Quality Gate: ≥ 80% coverage on new code)

- No `Math.random()`: use `src/lib/random.ts` (otherwise a security hotspot must be reviewed by hand).
- No hard-coded `http://` URL outside localhost, no `eval`, no vulnerable regex (ReDoS).
- No third-party code copied into the repo (no vendor folder): go through npm.
- Every new function ships with its tests in the same commit.
- Duplication < 3%: refactor instead of copy-pasting.

## Skills

Single source: `.agents/skills/` (read by Codex, Cursor, Copilot, Gemini CLI…), symlinked into `.claude/skills/` for
Claude Code. Third-party skills are **not committed** (Sonar/Trivy would scan their scripts): after cloning, run
`./tools/skills.sh` (restores from `skills-lock.json`, through Docker).

| Skill                            | Purpose                                                                    |
| -------------------------------- | -------------------------------------------------------------------------- |
| `frontend-design`                | visual direction                                                           |
| `web-design-guidelines`          | UI / accessibility review                                                  |
| `vercel-react-best-practices`    | React performance                                                          |
| `systematic-debugging`           | methodical debugging                                                       |
| `agent-browser`                  | browser testing (`agent-browser` CLI, install it in a container if needed) |
| `skill-creator`                  | create / improve our skills                                                |
| `legal-fr` (in-house, committed) | GDPR / CNIL / LCEN                                                         |
| `defis` (in-house, committed)    | rules of the 5 challenges + pitch                                          |

Add a third-party skill: `docker run --rm -v "$PWD":/app -w /app node:24 npx --yes skills@1.10.0 add <owner/repo> -s <skill> -a claude-code -a codex -a cursor -a github-copilot -a gemini-cli -y`
(keep 8 skills at most).
