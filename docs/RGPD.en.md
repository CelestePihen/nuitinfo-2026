# GDPR — simplified register and checklist

> [🇫🇷 Français](RGPD.md) · 🇬🇧 English

Data controller: team Unzip Me (contact: [TO COMPLETE]). Hosting: [TO COMPLETE, EU].

## Processing register

| Processing        | Data                                                          | Purpose                         | Legal basis                                                            | Retention                                         | Recipients                  |
| ----------------- | ------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------- | --------------------------- |
| Game leaderboard  | nickname, score, duration, number of doors, date              | Show the leaderboard            | Consent (voluntary form submission)                                    | 30 days (automatic purge, `SCORE_RETENTION_DAYS`) | Public (nickname + score)   |
| Mnémo preferences | settings (chattiness, minimized, turned off)                  | Remember the user's choice      | Exempt from consent (preference requested by the user, stored locally) | Until the user clears it                          | None (stays in the browser) |
| Pitch preference  | "Ne plus afficher" choice (`musee2046.pitch.v1`)              | Do not replay the intro         | Exempt from consent (explicit choice of the user, stored locally)      | Until the user clears it                          | None (stays in the browser) |
| Casino wallet     | number of play tokens and Mnémo loans (`musee2046.casino.v1`) | Keep your tokens between visits | Exempt from consent (game state requested by the user, stored locally) | Until the user clears it                          | None (stays in the browser) |
| Rate limiting     | IP address                                                    | Security (anti-abuse)           | Legitimate interest                                                    | A few minutes, in memory                          | None                        |
| AI dealer         | **no personal data** (museum card text only)                  | Game hints                      | —                                                                      | —                                                 | Google (Gemini API)         |

## Checklist (for everyone, humans and agents)

- [x] No cookie, no tracker, no audience measurement → no consent banner needed.
- [x] No third-party resource loaded by the browser (VT323 font self-hosted through npm and served by the site, no CDN, no YouTube/Google embed).
- [x] Strict CSP (`default-src 'self'`): blocks any forgotten third-party call.
- [x] Server logs without IP or headers.
- [x] Nickname validated (3-16 characters), users invited not to use their real name.
- [x] Automatic score purge (30 days) + nickname erasure available (`deleteByPseudo`).
- [x] AI key server-side only; prompts built without free text.
- [x] "Mentions légales" (LCEN) and "Politique de confidentialité" (GDPR art. 13) pages.
- [ ] Fill in host + contact in both pages and here.
- [ ] EU hosting (to confirm with the chosen host).
- [ ] Check the Gemini API terms in use (paid or free tier: how Google uses the data) and mention it in the privacy
      policy if needed.
- [x] Pitch: SVG pages (self-contained, no external resource), voice-over and captions self-hosted in
      `public/pitch/` (no third-party iframe).

## Before adding anything

New collected data, new third-party service, new browser storage, new remote font?
→ update this file (both languages), the `/confidentialite` page, and ask the team.
