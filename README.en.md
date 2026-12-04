# Museum 2046 — Humanity's achievements (2006 → 2046)

> [🇫🇷 Français](README.md) · 🇬🇧 English

Team **Unzip Me**'s project for the Nuit de l'Info 2026. You are back from 2046 and your memories of the future are
fading: visit (and save) the museum of Humanity's achievements, with a keyboard, a mouse, touch, a gamepad… or
through the museum map.

- 🌐 **Website**: http://95.111.253.89:51011/ (no HTTPS)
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

The whole website is the game: you land on the **pitch** (a talking comic, skippable with Escape, "Ne plus afficher"
to hide it next time), then straight into the pseudo-3D museum **hall**. A west passage leads to six walk-through
galleries. Walk up to an exhibit, face it, and press Space to open its description. Each room shows **five exhibits
from different eras**, in a U facing the door and in chronological order from left to right (e.g. Cosmos: robots on
Mars 2012 → black hole 2019 → James Webb 2021 → lunar base 2035 → towards Proxima 2045): the evolution from 2006 to
2046 reads at a glance.

| Kiosk                       | Room                                                          | URL                       | Content                                                                                                                                         |
| --------------------------- | ------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Yellow (north)              | Welcome                                                       | `/accueil`, `/classement` | The concept, the leaderboard, replay the pitch                                                                                                  |
| Pink (east)                 | Grand Time Casino                                             | `/casino`                 | "Réel ou futur ?" (CGI challenge)                                                                                                               |
| Green (south)               | Storerooms                                                    | `/dedale`, `/visite`      | The timed maze (Lasergame challenge)                                                                                                            |
| Passage (west)              | Galleries: Cosmos, Le Vivant, Intelligences, Planète, L'Agora | `/salles/cosmos`…         | The 5 rooms of the spreadsheet: 5 pedestal exhibits per room, oldest to newest, 53 achievements from 2006 to 2046 + the Nuit de l'Info archives |
| Screen (south-east gallery) | Auditorium                                                    | `/auditorium`, `/pitch`   | Pitch screening (SI4P challenge), and its video                                                                                                 |

- **Museum model** (`src/content/museum.ts`): the 10 spaces of the team spreadsheet (Traveller's Hall, 5 rooms,
  Grand Time Casino, Storerooms, Auditorium, Lost room), their role, challenge and URL.
- **Unusual collection**: each room also shows the Nuit de l'Info subjects related to it (2007 → 2025). 2026 is the
  20th edition: "you are here", at the welcome desk.
- **Museum map** (`/plan`, M key): every room as HTML, no walking needed. It is the accessible alternative to the
  canvas (keyboard, screen reader).
- **Legal notice** (`/mentions-legales`) and **privacy** (`/confidentialite`), linked from the footer.

## Lasergame challenge — "Dédale"

- **Game link**: http://95.111.253.89:51011/dedale (or the green "Réserves" kiosk, south of the hall)
- **Help**: transparent HUD (H key), map (M key), Mnémo's reminders. On mobile: on-screen touch pad.

| Action                                    | Keyboard (AZERTY / QWERTY) | Gamepad     | Touch |
| ----------------------------------------- | -------------------------- | ----------- | ----- |
| Move forward / back                       | Z / S or W / S, ↑ / ↓      | left stick  | ▲ / ▼ |
| Strafe                                    | Q / D or A / D             | left stick  | —     |
| Turn                                      | ← / → (or A / E on AZERTY) | right stick | ◀ / ▶ |
| Open a door, examine an object            | Space or Enter             | A           | A     |
| Scanner (destroys a cracked wall, −5 pts) | F                          | RT / RB     | F     |
| Map / help / close a window               | M / H / Escape             | —           | —     |

**VR mode**: the whole museum can be visited in a headset. Open the site in Meta Quest Browser, then
select **Visiter en VR** in the hall, or **Jouer en VR** once in the storerooms (`/dedale`,
**Entrer**). Look at your target, move with the left thumbstick and snap turn with the right
thumbstick. The left trigger examines the aimed work (its page opens outside the headset; start VR
again after closing it) or opens doors; the right trigger activates the scanner.

**Era doors** ("the museum storerooms" level): every door is a year and recalls a museum exhibit; the exit is 2046
(the HUD shows the era). 2006: +20 points · 2012: inverted controls (hidden) · 2019: +15 points · 2026: speed boost ·
2035: inverted points (hidden) · 2040: teleport back to the start (hidden).

**Hidden sequences**: go through _2006 → 2012 → 2019_ in order = "Le temps dans l'ordre : +150 points";
_2026 → 2035 → 2040_ = "Souvenirs du futur retrouvés : +200 points".
**Easter egg**: plugging in a gamepad turns on the "2046 arcade cabinet mode".

**Sound**: 8-bit sound effects (doors, scanner, secret sequences, win, loss) and royalty-free music on a loop (never the
same track twice in a row, none during the pitch). "Couper la musique" and "Couper les bruitages" in the footer; the
choice is remembered in the browser.

Server leaderboard: nickname + score + time + doors, kept for 30 days, shown at the welcome desk.

## CESI challenge — Mascot

**Mnémo**, a holographic guide from 2046 (original creation by the team, pixel-art SVG sprite).

- **Meeting**: at the welcome desk, "Saluer Mnémo" brings Mnémo (back) to introduce itself, even when turned off.
- **Context reactions**: entering each room of the hall and opening each window, input error (invalid nickname,
  failed submission), success (score saved, winning bet), 30 s of inactivity, gamepad detected.
- **Concrete help**: says what to do in each room, reminds the controls, explains nickname errors, suggests the map
  (M key) after 30 s of inactivity.
- **Control**: "Réduire" (minimize) and "Couper Mnémo" (turn off) buttons, then "Rappeler Mnémo" (bring back), a
  "quiet ↔ chatty" slider, a "Mode trombone" (Clippy mode). Choices are saved in `localStorage` (nothing is sent to
  the server).
- **Accessibility**: fully keyboard-operable, text messages in an `aria-live` region (no sound needed), animation
  disabled with `prefers-reduced-motion`.
- **Jury scenario**: skip the pitch, enter the storerooms (green door), finish the game, enter a 2-letter nickname
  (error), wait 30 s (slider on "chatty"), turn Mnémo off, reload, click "Rappeler Mnémo".

## CGI challenge — Grand Time Casino

A room of the hall (pink kiosk, `/casino`). A **wallet of play tokens** (100 to start, kept in your browser, drawn
as piles of chips and shown in the hall HUD), bets **built by clicking chips** (1, 5, 10, 25, all-in) and **four
tables** with one-line rules:

| Table                                      | Rule                                                                              | Payout                |
| ------------------------------------------ | --------------------------------------------------------------------------------- | --------------------- |
| "Réel ou futur ?" (Real or future?)        | A museum work: already happened, or not yet?                                      | bet x1 to x3 (streak) |
| "Plus tôt ou plus tard ?" (Earlier/later?) | Is the next work older or more recent than this one?                              | bet x1 to x3 (streak) |
| Roue du temps (Wheel of time)              | Bet on a decade or on yesterday / tomorrow; the wheel stops on a work of that era | x4 decade, x2 half    |
| Machine à souvenirs (Memory machine)       | Three reels of rooms and the 2046 star                                            | x20 / x8 / x1.5       |

The **AI dealer** (Gemini, original pixel-art sprite) whispers an answer for 2 tokens… and **bluffs one time in
three**, on its own: sense the bluff (it confesses after the round). Without AI, it still answers (local whisper).
Broke? Mnémo lends you 50 tokens. **Easter eggs**: 2046 jackpot (Mnémo reacts), Mnémo's loan, 8-bit chip sounds, the dealer's avatar. Easter egg: the **Lost room** (404) "Souvenir effacé, faites vos
jeux" (memory erased, place your bets), also behind the erased door of the map.

## SI4P challenge — Pitch

The pitch (170-180 s) is the site intro: a **talking comic** in two SVG pages drawn by the team (`public/pitch/`),
with a voice-over and WebVTT captions. A camera shows each whole page, then glides from panel to panel. The pitch goes
full screen when it starts, is always captioned, and can be paused or skipped at any time. The sound is one file, voice-over
and music mixed together (`public/pitch/voix.mp3`, 2:56); script and timing in `src/content/pitch.ts`, captions in
`public/pitch/voix.vtt` (a test checks they stay identical). It can be replayed at the **Auditorium** (silver kiosk,
`/auditorium`), or watched as a video at `/pitch` (`public/videos/pitch.mp4`, H.264, burned-in captions).

## Toyota challenge — quality

Quality factory called by `.github/workflows/appeler-tps-challenge.yml` (never modify it). Vitest tests + LCOV
coverage, oxlint, typecheck, Trivy, SonarCloud. Team CI: `.github/workflows/ci.yml`.

## Licenses

Code under the [MIT](LICENSE) license. Third-party assets:

- **VT323** font (Peter Hull), SIL Open Font License 1.1, through the npm package `@fontsource/vt323` (self-hosted,
  no external call).
- Pitch music: **"Nocturne"** (album _Above the Clouds_) by **Purrple Cat**, license
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via [vaporwavemusic.com](https://vaporwavemusic.com/tapes/).
  Mixed under the voice-over, otherwise unchanged; credited on the pitch title screen and at the Auditorium.
- Museum music (outside the pitch), by **Purrple Cat**, license
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via [vaporwavemusic.com](https://vaporwavemusic.com/tapes/),
  re-encoded at 96 kbps (`public/music/`): "Nocturne" (_Above the Clouds_), "The Midnight Diner" (_City Nights 2_),
  "Cruisin'" (_City Nights 3_), "Sunshine Boulevard" (_Happy Place_), "Underwater Cavern" (_Oasis_), "Up All Night"
  (_Up All Night_). The track playing is credited in the footer; the full list is on the legal notice page.
- 8-bit sound effects: generated by the browser (Web Audio, `src/lib/audio/sfx.ts`), no file, made by the team.
