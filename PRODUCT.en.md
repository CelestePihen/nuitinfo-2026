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

The whole website is the game: an intro pitch, then a pseudo-3D museum. The hall leads to six walk-through galleries.
Each exhibit has a description available from the museum and its map.

| Area                   | Route                                   | What you do there                                                        | Challenge |
| ---------------------- | --------------------------------------- | ------------------------------------------------------------------------ | --------- |
| Pitch                  | `/` (first visit)                       | 170-180 s talking comic, captioned, skippable, "Ne plus afficher"        | SI4P      |
| Hall                   | `/`                                     | Walk around, go up to a glowing kiosk, press Space                       | National  |
| Welcome desk           | `/accueil`, `/classement`               | Understand the concept, see the leaderboard (30 days), replay the pitch  | National  |
| Storerooms (Dédale)    | `/dedale`, `/visite`                    | Timed maze: doors with effects, hidden sequences, nickname               | Lasergame |
| Time Casino            | `/casino`                               | "Past or Future?": bet tokens, an AI dealer that helps or bluffs         | CGI       |
| Galleries              | `/salles/:roomId`                       | Explore six rooms and examine two exhibits per room                      | National  |
| Museum map             | `/plan` (M key)                         | Every room as HTML, no walking: the accessible alternative to the canvas | National  |
| Mnémo (everywhere)     | —                                       | Guide mascot, adjustable, remembered                                     | CESI      |
| Legal notice / privacy | `/mentions-legales`, `/confidentialite` | French LCEN / GDPR obligations                                           | GDPR      |

## Themed rooms

Space · Intelligence (AI) · Health · Discoveries (Science) · Energy & Climate · Societies.
Content: `src/content/inventions.json` (from the team spreadsheet, "Statut" column: real / to verify / projection).

## Out of scope (for now)

User accounts, payment (forbidden: no real money), analytics, multiplayer (bonus if time allows).

## Targeted challenges

Toyota (continuous quality), CGI (casino + AI), Lasergame (Dédale maze), CESI (mascot), SI4P (pitch).
Details and criteria: [docs/DEFIS.en.md](docs/DEFIS.en.md).
