# Musée 2046 — Les réussites de l'Humanité (2006 → 2046)

> 🇫🇷 Français · [🇬🇧 English](README.en.md)

Projet de l'équipe **Unzip Me** pour la Nuit de l'Info 2026. Vous revenez de 2046, vos souvenirs du futur
s'effacent : visitez (et sauvez) le musée des réussites de l'Humanité, au clavier, à la souris, à la manette… ou en
visite accessible.

- 🌐 **Site** : [À COMPLÉTER : URL de production]
- 🧑‍💻 **Dépôt** : https://github.com/CelestePihen/nuitinfo-2026
- 📄 Vision : [PRODUCT.md](PRODUCT.md) · Défis : [docs/DEFIS.md](docs/DEFIS.md) · RGPD : [docs/RGPD.md](docs/RGPD.md)

## Lancer le projet (Docker uniquement)

```bash
cp .env.example .env        # puis renseigner GEMINI_API_KEY (jamais commité)
docker compose up           # http://localhost:5173
```

Tests, lint, build : voir [AGENTS.md](AGENTS.md#commandes-toutes-via-docker) ou `./tools/check.sh`.

## Le musée (sujet national)

- **Visites guidées** (`/visites`) : trois parcours commentés par Mnémo (« Les incontournables », « Vingt ans
  accomplis », « Souvenirs du futur ») et une visite par salle. Chaque étape a sa propre adresse
  (`/visites/incontournables?etape=3`) : on peut partager ou reprendre une visite.
- **Expositions** : une exposition permanente par salle (`/salles/espace`…) et une **exposition éphémère**
  (`/expo-ephemere`) qui change chaque jour.
- **Visite accessible** (`/salles`) : tout le contenu en HTML, au clavier et au lecteur d'écran.

## Défi Lasergame — « Dédale »

- **Lien du jeu** : [À COMPLÉTER]/visite
- **Aide** : affichée au-dessus du jeu, et rappelée par Mnémo.

| Action                                   | Clavier (AZERTY / QWERTY)  | Manette      |
| ---------------------------------------- | -------------------------- | ------------ |
| Avancer / reculer                        | Z / S ou W / S, ↑ / ↓      | stick gauche |
| Pas de côté                              | Q / D ou A / D             | stick gauche |
| Tourner                                  | ← / → (ou A / E en AZERTY) | stick droit  |
| Ouvrir une porte                         | Espace ou Entrée           | A            |
| Scanner (détruit un mur fissuré, −5 pts) | F                          | RT / RB      |

**Portes et effets** (niveau « les réserves du musée ») : +points, commandes inversées (cachée), points inversés
(cachée), accélération, téléportation au départ (cachée).

**Séquences cachées** : ouvrir _Espace → IA → Climat_ dans cet ordre (portes a, b, c) = +150 points.
**Easter egg** : brancher une manette active le « mode borne d'arcade 2046 ».

Classement serveur : pseudo + score + temps + portes, conservé 30 jours.

## Défi CESI — Mascotte

**Mnémo**, guide holographique venu de 2046 (création originale de l'équipe).

- **Réactions au contexte** : arrivée sur chaque page clé (y compris chaque visite guidée et chaque salle), erreur de saisie (pseudo invalide, envoi impossible),
  réussite (score enregistré, mise gagnée), inactivité de 30 s, manette détectée.
- **Aide concrète** : rappelle les commandes du jeu, explique les erreurs de pseudo, oriente vers la visite accessible.
- **Contrôle** : boutons « Réduire » et « Couper Mnémo » (puis « Rappeler Mnémo »), curseur « discrète ↔ bavarde »,
  mode « trombone insistant » (mode Clippy). Choix mémorisés dans le `localStorage` (rien n'est envoyé au serveur).
- **Accessibilité** : tout au clavier, messages textuels en zone `aria-live` (aucun son nécessaire), animation
  désactivée avec `prefers-reduced-motion`.
- **Scénario jury** : jouer une partie, saisir un pseudo de 2 lettres (erreur), attendre 30 s (bavardage
  « bavarde »), couper Mnémo, recharger, cliquer « Rappeler Mnémo ».

## Défi CGI — Casino du Temps

« Vrai ou Futur ? » : misez des jetons (fictifs) sur une invention du musée. Déjà accomplie, ou souvenir du futur ?
Le **croupier IA** (Gemini) vous donne un indice… ou bluffe, à vous de choisir. Série gagnante = gains multipliés.
Easter egg : la page 404 « Rien ne va plus ».

## Défi Toyota — qualité

Usine qualité appelée par `.github/workflows/appeler-tps-challenge.yml` (à ne jamais modifier). Tests Vitest +
couverture LCOV, oxlint, typecheck, Trivy, SonarCloud. CI de l'équipe : `.github/workflows/ci.yml`.

## Licences

Code sous licence [MIT](LICENSE). Ressources tierces (sons, images) : listées ici avec leur licence.
