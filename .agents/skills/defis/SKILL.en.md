# Nuit de l'Info 2026 challenges — team Unzip Me

> [🇫🇷 Français](SKILL.md) · 🇬🇧 English

_English version of the `defis` skill (the skill loaded by agents is `SKILL.md`; keep both in sync)._

Full summary: `docs/DEFIS.md` / `docs/DEFIS.en.md`. Things that cost points when forgotten:

## Toyota (continuous quality, scored on every push to `main`)

- `.github/workflows/appeler-tps-challenge.yml`: **never modify or reformat it** (hash-checked).
- The factory runs on **Node 22**: `npm ci` then `npm test -- --coverage --coverage.provider=v8
  --coverage.reporter=lcov …`. The `test` script must stay `vitest run` and pass on Node 22.
- SonarCloud analyzes the **whole** repo (`sonar.sources=.`): no copied third-party code, no `Math.random`, no
  duplication, every function tested. "Sonar way" Quality Gate: ≥ 80% coverage on new code.
- Trivy: 0 HIGH/CRITICAL vulnerability and **no secret** in files.
- Regular commits all night long (≥ 20); a red gate must be fixed by the next scan.

## CGI (casino + AI)

- Casino integrated into the museum (not an isolated mini-game), at least one casino mechanic, **useful** AI, **no
  real money**.
- Each casino easter egg = +1 point: add some (sounds, avatar, random mode…) and list them in the README.

## Lasergame (Dédale)

- Doors with effects, effects that change over time, door sequences, breakable walls, timer, nickname, server
  leaderboard. **Royalty-free** sound only.
- README: game link, help, **up-to-date list of hidden actions and sequences**, Git link. Update it with every new
  effect / level.

## CESI (Mnémo mascot)

- ≥ 3 context reactions, ≥ 1 concrete help, minimize / turn off / bring back, remembered "quiet ↔ chatty" slider,
  Clippy mode, keyboard, works without sound, `prefers-reduced-motion`. README section "Défi CESI — Mascotte" kept
  up to date.
- No copyrighted character.

## SI4P (pitch)

See `references/pitch.en.md`.
