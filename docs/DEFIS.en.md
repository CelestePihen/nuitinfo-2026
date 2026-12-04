# Chosen challenges and criteria

> [🇫🇷 Français](DEFIS.md) · 🇬🇧 English

All 5 challenges revolve around the same website: no module "bolted on the side".

## 1. Toyota — "Develop the TPS way" (continuous quality)

- Registration done: issue Haingue/nuitdelinfo2026#77, team **Unzip Me**, SonarCloud org `celestepihen`.
- Caller file: `.github/workflows/appeler-tps-challenge.yml` — **never modify it** (hash-checked).
- The factory (Node 22.23, `npm ci`, `npm test -- --coverage --coverage.reporter=lcov …`) also runs Trivy
  (HIGH/CRITICAL vulnerabilities **and secrets**) and SonarCloud (`sonar.sources=.`, no exclusion possible).
- Scoring (100 pts): green Quality Gate (20), maintainability A (15), security A (10), coverage ≥ 60% (10),
  0 high/critical CVE (5), progression (20), red gates brought back to green (10), regular commits over 8 h (10).
- Bonus/penalty: +5 if never red for > 30 min, +3 if a regression is fixed by the next scan; −5 if the last scan
  regresses, −10 if the gate is red at the end, −50 if off-topic.
- For the repo owner: turn off SonarCloud "Automatic Analysis", protect `main`.
- Leaderboard: https://haingue.github.io/nuitdelinfo2026/ (every 15 min).

## 2. CGI — "All in on user experience"

- **Integrated** casino feature: the **Grand Time Casino**, a room of the hall (pink kiosk, `/casino`), four simple tables ("Réel ou futur ?",
  "Plus tôt ou plus tard ?", Wheel of time, Memory machine), one shared wallet of play tokens (kept in the browser,
  shown in the HUD), bets built by clicking chips. Streak = multiplier.
- Useful AI: the **dealer** (Gemini) whispers an answer for 2 tokens and **bluffs one time in three** on its own;
  local fallback without AI.
- No real money. A slot machine alone is not enough.
- Bonus: +1 per casino easter egg (done: Lost room 404 "Souvenir effacé, faites vos jeux", dealer avatar, 2046 jackpot,
  Mnémo's loan; ideas: chip sounds, random mode),
  +1 if online.
- Criteria: relevance, integration, casino mechanic, useful AI, UX quality, technical quality.

## 3. Lasergame Evolution — "Dédale"

- Pseudo-3D maze (`/dedale`, green "Réserves" door south of the hall) = the museum storerooms: **every door is an era**, the exit is 2046. Doors with effects (points, inverted controls, inverted
  points, speed, teleport), timed effects, **secret sequences**, walls destroyed with the scanner (F).
- Timer (3 min), nickname, server leaderboard (`/api/scores`).
- Bonus: multiplayer (socket.io), bots (`findPath` ready), spectator view, game modes.
- Criteria: fun, replayability, originality, looks, **royalty-free** sound, simple rules.
- To deliver in the README: game link, help, **list of hidden actions and sequences**, Git link.

## 4. CESI Arras — interface mascot

- **Mnémo**, a holographic guide from 2046 (original creation, no copyrighted character).
- ≥ 3 reactions: key page, error, success, inactivity (30 s), gamepad easter egg.
- Concrete help: game controls, pointer to the museum map (M key), nickname errors explained.
- Control: minimize, turn off, bring back, "quiet ↔ chatty" slider, Clippy mode, choice remembered (localStorage).
- Accessibility: keyboard, understandable without sound, `prefers-reduced-motion`.
- Jury scenario: do a task, trigger an error, stay idle for 30 s, turn off and adjust, reload, bring back.
  Deliverables: public URL, README section "Défi CESI — Mascotte", optional video.

## 5. SI4P — Pitch

- Between **170 and 180 seconds** exactly, on the national theme. Punchy opening.
- Free format (video, song, sketch, talking comic, audio poem) — **no slideshow**.
- Deliverable: "pitch" folder on the Nuit de l'Info website + link on Discord, "Défi-PITCH" channel.
- Our format: **talking comic** in two SVG pages (6 panels, then 5 with a large one), voice-over + WebVTT captions,
  a camera gliding from panel to panel; played full screen as the site intro, skippable, "Ne plus afficher". Pages:
  `public/pitch/`; script and timing: `src/content/pitch.ts`; sound: `voix.mp3` (2:56, voice + music) and `voix.vtt`.
- See the `defis` skill (references/pitch.en.md).
