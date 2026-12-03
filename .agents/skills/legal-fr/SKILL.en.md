# GDPR / LCEN compliance — Museum 2046

> [🇫🇷 Français](SKILL.md) · 🇬🇧 English

_English version of the `legal-fr` skill (the skill loaded by agents is `SKILL.md`; keep both in sync)._

The site is publicly hosted: GDPR compliance is **mandatory**. Source of truth: `docs/RGPD.md` / `docs/RGPD.en.md`.

## Non-negotiable rules

1. **Data minimization**: only collect what serves a purpose written in the register (`docs/RGPD.md`).
2. **No trackers**: no analytics, no pixel, no third-party cookie. Adding one = prior consent required (banner where
   "Reject all" is as visible as "Accept all") → ask the team first.
3. **No third-party resource loaded by the browser**: self-hosted fonts (`public/fonts`), local images, no
   YouTube/Maps iframe without consent. The CSP (`src/server/app.ts`) must stay `default-src 'self'`.
4. **Browser storage**: allowed without consent only when strictly necessary or when it stores an explicit user
   choice (e.g. Mnémo settings). Always inside a `try/catch`.
5. **Server-side third-party services** (Gemini AI…): send **no personal data**; build prompts from site content.
   If that is impossible: update the register + policy and ask the team.
6. **Retention periods** defined and enforced by code (e.g. score purge after 30 days).
7. **Logs**: no IP, no headers, no user input.
8. **Rights**: access, rectification and erasure possible through the listed contact; provide the code (e.g.
   `deleteByPseudo`).
9. **Security** (art. 32): HTTPS, helmet headers, server-side validation, rate limiting, secrets outside the repo.

## Checklist for every change

- [ ] The register `docs/RGPD.md` (+ `.en.md`) is up to date (data, purpose, legal basis, retention, recipients).
- [ ] The `/confidentialite` page (`src/app/pages/PrivacyPage.tsx`) reflects the change.
- [ ] The legal notice (`LegalPage.tsx`) stays complete (publisher, publication director, host).
- [ ] No new third-party network call from the browser.
- [ ] Tests cover validation and purge.

Text templates: `references/modeles.en.md`.
