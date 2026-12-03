# PRODUCT.md — Museum 2046

> [🇫🇷 Français](PRODUCT.md) · 🇬🇧 English

## Vision

You are back from a trip to 2046 and your memories of the future are fading. You must quickly build **the museum of
Humanity's achievements (2006 → 2046)** to pass on what you saw: a museum **open to everyone**.

## Personas

- **Curious visitor** (from middle-schooler to senior): wants to discover the great achievements, with no account
  and no install.
- **Player**: comes for the timed maze and the leaderboard.
- **Visitor with a disability**: browses with a keyboard or a screen reader, without sound, without animation.
- **Nuit de l'Info jury**: tests a 3-to-5-minute scenario, with no install.

## Experience (MVP)

| Area                   | Route                                   | What you do there                                                                                         | Challenge |
| ---------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------- |
| Home                   | `/`                                     | Understand the concept, pick a visit                                                                      | National  |
| Guided tours           | `/visites`, `/visites/:id`              | Tours narrated by Mnémo, step by step (must-sees, 2006 → 2026, memories of the future, one tour per room) | National  |
| Exhibitions            | `/salles/:id`, `/expo-ephemere`         | Permanent exhibition of each room; temporary exhibition renewed every day                                 | National  |
| Immersive visit        | `/visite`                               | Pseudo-3D maze of the storerooms: doors with effects, timer, nickname                                     | Lasergame |
| Accessible visit       | `/salles`                               | Every room and collection as structured HTML                                                              | National  |
| Time Casino            | `/casino`                               | "Past or Future?": bet tokens, an AI dealer that helps or bluffs                                          | CGI       |
| Leaderboard            | `/classement`                           | Best scores (30 days)                                                                                     | Lasergame |
| Mnémo (everywhere)     | —                                       | Guide mascot, adjustable, remembered                                                                      | CESI      |
| Legal notice / privacy | `/mentions-legales`, `/confidentialite` | French LCEN / GDPR obligations                                                                            | GDPR      |

## Themed rooms

Space · Intelligence (AI) · Health · Discoveries (Science) · Energy & Climate · Societies.
Content: `src/content/inventions.json` (from the team spreadsheet, "Statut" column: real / to verify / projection).

## Out of scope (for now)

User accounts, payment (forbidden: no real money), analytics, multiplayer (bonus if time allows).

## Targeted challenges

Toyota (continuous quality), CGI (casino + AI), Lasergame (Dédale maze), CESI (mascot), SI4P (pitch).
Details and criteria: [docs/DEFIS.en.md](docs/DEFIS.en.md).
