# Museum 2046 — Humanity's achievements (2006 → 2046)

> [🇫🇷 Français](README.md) · 🇬🇧 English

Team **Unzip Me**'s project for the Nuit de l'Info 2026. You are back from 2046 and your memories of the future are
fading: visit (and save) the museum of Humanity's achievements, with a keyboard, a mouse, a gamepad… or through the
accessible visit.

- 🌐 **Website**: [TO COMPLETE: production URL]
- 🧑‍💻 **Repository**: https://github.com/CelestePihen/nuitinfo-2026
- 📄 Vision: [PRODUCT.en.md](PRODUCT.en.md) · Challenges: [docs/DEFIS.en.md](docs/DEFIS.en.md) · GDPR:
  [docs/RGPD.en.md](docs/RGPD.en.md)

## Run the project (Docker only)

```bash
cp .env.example .env        # then set GEMINI_API_KEY (never committed)
docker compose up           # http://localhost:5173
```

Tests, lint, build: see [AGENTS.en.md](AGENTS.en.md#commands-all-through-docker) or `./tools/check.sh`.

## The museum (national subject)

- **Guided tours** (`/visites`): three tours narrated by Mnémo ("Les incontournables", "Vingt ans accomplis",
  "Souvenirs du futur") and one tour per room. Each step has its own URL (`/visites/incontournables?etape=3`): a tour
  can be shared or resumed.
- **Exhibitions**: one permanent exhibition per room (`/salles/espace`…) and a **temporary exhibition**
  (`/expo-ephemere`) that changes every day.
- **Accessible visit** (`/salles`): all the content as HTML, keyboard and screen-reader friendly.

## Lasergame challenge — "Dédale"

- **Game link**: [TO COMPLETE]/visite
- **Help**: shown above the game, and recalled by Mnémo.

| Action                                    | Keyboard (AZERTY / QWERTY) | Gamepad     |
| ----------------------------------------- | -------------------------- | ----------- |
| Move forward / back                       | Z / S or W / S, ↑ / ↓      | left stick  |
| Strafe                                    | Q / D or A / D             | left stick  |
| Turn                                      | ← / → (or A / E on AZERTY) | right stick |
| Open a door                               | Space or Enter             | A           |
| Scanner (destroys a cracked wall, −5 pts) | F                          | RT / RB     |

**Doors and effects** ("the museum storerooms" level): +points, inverted controls (hidden), inverted points
(hidden), speed boost, teleport back to the start (hidden).

**Hidden sequences**: open _Space → AI → Climate_ in this order (doors a, b, c) = +150 points.
**Easter egg**: plugging in a gamepad turns on the "2046 arcade cabinet mode".

Server leaderboard: nickname + score + time + doors, kept for 30 days.

## CESI challenge — Mascot

**Mnémo**, a holographic guide from 2046 (original creation by the team).

- **Context reactions**: arriving on each key page (including every guided tour and room), input error (invalid nickname, failed submission), success (score
  saved, winning bet), 30 s of inactivity, gamepad detected.
- **Concrete help**: reminds the game controls, explains nickname errors, points to the accessible visit.
- **Control**: "Réduire" (minimize) and "Couper Mnémo" (turn off) buttons, then "Rappeler Mnémo" (bring back), a
  "quiet ↔ chatty" slider, a "pushy paperclip" mode (Clippy mode). Choices are saved in `localStorage` (nothing is
  sent to the server).
- **Accessibility**: fully keyboard-operable, text messages in an `aria-live` region (no sound needed), animation
  disabled with `prefers-reduced-motion`.
- **Jury scenario**: play a game, enter a 2-letter nickname (error), wait 30 s (slider on "chatty"), turn Mnémo off,
  reload, click "Rappeler Mnémo".

## CGI challenge — Time Casino

"Past or Future?": bet (play) tokens on a museum invention. Already achieved, or a memory from the future? The **AI
dealer** (Gemini) gives you a hint… or bluffs, your call. A winning streak multiplies your payout.
Easter egg: the "Rien ne va plus" 404 page.

## Toyota challenge — quality

Quality factory called by `.github/workflows/appeler-tps-challenge.yml` (never modify it). Vitest tests + LCOV
coverage, oxlint, typecheck, Trivy, SonarCloud. Team CI: `.github/workflows/ci.yml`.

## Licenses

Code under the [MIT](LICENSE) license. Third-party assets (sounds, images): listed here with their license.
