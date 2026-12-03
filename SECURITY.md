# Politique de sécurité

> 🇫🇷 Français · [🇬🇧 English](SECURITY.en.md)

Projet réalisé pendant la Nuit de l'Info 2026. Pour signaler une vulnérabilité, ouvrez un
[signalement privé GitHub](../../security/advisories/new) plutôt qu'une issue publique.

Mesures en place : CSP stricte et en-têtes de sécurité (helmet), limitation de débit, validation des entrées côté
serveur, clés uniquement côté serveur, dépendances surveillées (Dependabot, `npm audit`, Trivy), actions GitHub
épinglées par SHA, image Docker non-root épinglée par digest.
