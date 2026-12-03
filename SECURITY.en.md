# Security policy

> [🇫🇷 Français](SECURITY.md) · 🇬🇧 English

Project built during the Nuit de l'Info 2026. To report a vulnerability, open a
[private GitHub security advisory](../../security/advisories/new) instead of a public issue.

Measures in place: strict CSP and security headers (helmet), rate limiting, server-side input validation, keys kept
server-side only, monitored dependencies (Dependabot, `npm audit`, Trivy), GitHub Actions pinned by SHA, non-root
Docker image pinned by digest.
