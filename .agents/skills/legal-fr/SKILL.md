---
name: legal-fr
description: Conformité RGPD, CNIL et LCEN du site (France/UE). Utiliser AVANT d'ajouter ou modifier une collecte de données, un formulaire, un cookie ou stockage navigateur (localStorage…), un appel à un service tiers (API, IA, CDN, police, vidéo, analytics), des logs, ou en éditant les pages mentions légales / confidentialité.
---

# Conformité RGPD / LCEN — Musée 2046

> 🇫🇷 Français · [🇬🇧 English](SKILL.en.md)

Le site est hébergé publiquement : le respect du RGPD est **obligatoire**. Source de vérité : `docs/RGPD.md`.

## Règles non négociables

1. **Minimisation** : ne collecter que ce qui sert une finalité écrite dans le registre (`docs/RGPD.md`).
2. **Aucun traceur** : pas d'analytics, pas de pixel, pas de cookie tiers. Ajout = consentement préalable
   obligatoire (bandeau avec « Tout refuser » aussi visible que « Tout accepter ») → demander à l'équipe d'abord.
3. **Aucune ressource tierce chargée par le navigateur** : polices auto-hébergées (`public/fonts`), images locales,
   pas d'iframe YouTube/Maps sans consentement. La CSP (`src/server/app.ts`) doit rester `default-src 'self'`.
4. **Stockage navigateur** : autorisé sans consentement seulement s'il est strictement nécessaire ou s'il mémorise
   un choix explicite de l'utilisateur (ex. réglages de Mnémo). Toujours dans un `try/catch`.
5. **Services tiers côté serveur** (IA Gemini…) : n'envoyer **aucune donnée personnelle** ; prompts construits à
   partir du contenu du site. Si c'est impossible : mettre à jour registre + politique + demander à l'équipe.
6. **Durées de conservation** définies et appliquées par du code (ex. purge des scores à 30 jours).
7. **Logs** : pas d'IP, pas d'en-têtes, pas de contenu saisi.
8. **Droits** : accès, rectification, effacement possibles via le contact indiqué ; prévoir le code (ex.
   `deleteByPseudo`).
9. **Sécurité** (art. 32) : HTTPS, en-têtes helmet, validation serveur, limitation de débit, secrets hors dépôt.

## Checklist à chaque modification

- [ ] Le registre `docs/RGPD.md` est à jour (donnée, finalité, base légale, durée, destinataires).
- [ ] La page `/confidentialite` (`src/app/pages/PrivacyPage.tsx`) reflète le changement.
- [ ] Les mentions légales (`LegalPage.tsx`) restent complètes (éditeur, responsable de publication, hébergeur).
- [ ] Aucun nouvel appel réseau tiers depuis le navigateur.
- [ ] Les tests couvrent la validation et la purge.

Modèles de texte : `references/modeles.md`.
