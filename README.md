# Musée 2046 — Les réussites de l'Humanité (2006 → 2046)

> 🇫🇷 Français · [🇬🇧 English](README.en.md)

Projet de l'équipe **Unzip Me** pour la Nuit de l'Info 2026. Tu reviens de 2046, tes souvenirs du futur s'effacent :
visite (et sauve) le musée des réussites de l'Humanité, au clavier, à la souris, au tactile, à la manette… ou par le
plan du musée.

- 🌐 **Site** : http://95.111.253.89:51011/ (sans HTTPS)
- 🧑‍💻 **Dépôt** : https://github.com/CelestePihen/nuitinfo-2026
- 📄 Vision : [PRODUCT.md](PRODUCT.md) · Défis : [docs/DEFIS.md](docs/DEFIS.md) · RGPD : [docs/RGPD.md](docs/RGPD.md)

## Lancer le projet (Docker uniquement)

```bash
cp .env.example .env        # puis renseigner GEMINI_API_KEY (jamais commité)
docker compose up           # http://localhost:5173
```

Tests, lint, build : voir [AGENTS.md](AGENTS.md#commandes-toutes-via-docker) ou `./tools/check.sh`.

## Le musée (sujet national)

Tout le site est le jeu : on arrive sur le **pitch** (BD parlante, passable avec Échap, « Ne plus afficher »), puis
directement dans le **hall** du musée en faux 3D. À l’ouest, un passage mène à six salles traversables. Approchez
une pièce sur son socle, regardez-la et appuyez sur Espace pour ouvrir sa fiche. Chaque salle expose **cinq pièces
d'époques différentes**, en U face à la porte et dans l'ordre chronologique de gauche à droite (par exemple Cosmos :
robots sur Mars 2012 → trou noir 2019 → James Webb 2021 → base lunaire 2035 → cap sur Proxima 2045) : l'évolution
de 2006 à 2046 se lit d'un coup d'œil.

| Borne                   | Salle                                                         | Adresse                   | Contenu                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jaune (nord)            | Accueil                                                       | `/accueil`, `/classement` | Le concept, le classement, revoir le pitch                                                                                                                     |
| Rose (est)              | Grand Casino du Temps                                         | `/casino`                 | « Réel ou futur ? » (défi CGI)                                                                                                                                 |
| Verte (sud)             | Réserves                                                      | `/dedale`, `/visite`      | Le labyrinthe chronométré (défi Lasergame)                                                                                                                     |
| Passage (ouest)         | Galeries : Cosmos, Le Vivant, Intelligences, Planète, L'Agora | `/salles/cosmos`…         | Les 5 salles du tableau : 5 pièces sur socle par salle, de la plus ancienne à la plus récente, 53 réussites de 2006 à 2046 + les archives de la Nuit de l'Info |
| Écran (galerie sud-est) | Auditorium                                                    | `/auditorium`, `/pitch`   | Projection du pitch (défi SI4P), et sa vidéo                                                                                                                   |

- **Modèle du musée** (`src/content/museum.ts`) : les 10 espaces du tableau de l'équipe (Hall du Voyageur, 5 salles,
  Grand Casino du Temps, Réserves, Auditorium, Salle perdue), leur rôle, leur défi et leur adresse.
- **Collection insolite** : chaque salle expose aussi les sujets de la Nuit de l'Info qui la concernent (2007 → 2025).
  2026 est la 20ᵉ édition : « tu es ici », à l'accueil.
- **Plan du musée** (`/plan`, touche M) : toutes les salles en HTML, sans marcher. C'est l'alternative accessible au
  canvas (clavier, lecteur d'écran).
- **Mentions légales** (`/mentions-legales`) et **confidentialité** (`/confidentialite`), liées depuis le pied de page.

## Défi Lasergame — « Dédale »

- **Lien du jeu** : http://95.111.253.89:51011/dedale (ou la borne verte « Réserves », au sud du hall)
- **Aide** : HUD transparent (touche H), plan (touche M), rappels de Mnémo. Sur mobile : pavé tactile à l'écran.

| Action                                   | Clavier (AZERTY / QWERTY)  | Manette      | Tactile |
| ---------------------------------------- | -------------------------- | ------------ | ------- |
| Avancer / reculer                        | Z / S ou W / S, ↑ / ↓      | stick gauche | ▲ / ▼   |
| Pas de côté                              | Q / D ou A / D             | stick gauche | —       |
| Tourner                                  | ← / → (ou A / E en AZERTY) | stick droit  | ◀ / ▶   |
| Ouvrir une porte, examiner un objet      | Espace ou Entrée           | A            | A       |
| Scanner (détruit un mur fissuré, −5 pts) | F                          | RT / RB      | F       |
| Plan / aide / fermer une fenêtre         | M / H / Échap              | —            | —       |

**Mode VR** : tout le musée se visite au casque. Ouvre le site dans Meta Quest Browser puis
sélectionne **Visiter en VR** dans le hall, ou **Jouer en VR** une fois dans les réserves (`/dedale`,
**Entrer**). Vise du regard, déplace-toi au stick gauche et tourne par crans au stick droit. La
gâchette gauche examine l'œuvre visée (la fiche s'ouvre hors du casque, relance la VR en la fermant)
ou ouvre les portes ; la droite active le scanner.

**Portes-époques** (niveau « les réserves du musée ») : chaque porte est une année et rappelle une œuvre du musée ; la
sortie est en 2046 (le HUD affiche l'époque). 2006 : +20 points · 2012 : commandes inversées (cachée) · 2019 : +15
points · 2026 : accélération · 2035 : points inversés (cachée) · 2040 : téléportation au départ (cachée).

**Séquences cachées** : traverser _2006 → 2012 → 2019_ dans l'ordre = « Le temps dans l'ordre : +150 points » ;
_2026 → 2035 → 2040_ = « Souvenirs du futur retrouvés : +200 points ».
**Easter egg** : brancher une manette active le « mode borne d'arcade 2046 ».

**Son** : bruitages 8 bits (portes, scanner, séquences secrètes, victoire, défaite) et musiques libres de droits en
boucle (jamais deux fois le même morceau de suite, aucune pendant le pitch). « Couper la musique » et « Couper les
bruitages » en pied de page ; le choix est mémorisé dans le navigateur.

Classement serveur : pseudo + score + temps + portes, conservé 30 jours, affiché à l'accueil.

## Défi CESI — Mascotte

**Mnémo**, guide holographique venu de 2046 (création originale de l'équipe, sprite SVG pixel art).

- **Rencontre** : à l'accueil, « Saluer Mnémo » la fait (re)venir et se présenter, même coupée.
- **Réactions au contexte** : entrée dans chaque salle du hall et ouverture de chaque fenêtre, erreur de saisie
  (pseudo invalide, envoi impossible), réussite (score enregistré, mise gagnée), inactivité de 30 s, manette
  détectée.
- **Aide concrète** : indique quoi faire dans chaque salle, rappelle les commandes, explique les erreurs de pseudo,
  propose le plan (touche M) après 30 s d'inactivité.
- **Contrôle** : boutons « Réduire » et « Couper Mnémo » (puis « Rappeler Mnémo »), curseur « discret ↔ bavard »,
  « Mode trombone » (mode Clippy). Choix mémorisés dans le `localStorage` (rien n'est envoyé au serveur).
- **Accessibilité** : tout au clavier, messages textuels en zone `aria-live` (aucun son nécessaire), animation
  désactivée avec `prefers-reduced-motion`.
- **Scénario jury** : passer le pitch, entrer dans les réserves (porte verte), finir la partie, saisir un pseudo de
  2 lettres (erreur), attendre 30 s (curseur sur « bavard »), couper Mnémo, recharger, cliquer « Rappeler Mnémo ».

## Défi CGI — Grand Casino du Temps

Salle du hall (borne rose, `/casino`). Une **bourse de jetons fictifs** (100 au départ, gardée dans ton navigateur,
affichée en piles de jetons et dans le HUD du hall), des mises **au clic sur des jetons** (1, 5, 10, 25, tapis) et
**quatre tables** aux règles d'une ligne :

| Table                       | Règle                                                                                   | Gains                  |
| --------------------------- | --------------------------------------------------------------------------------------- | ---------------------- |
| « Réel ou futur ? »         | Une œuvre du musée : déjà arrivée, ou pas encore ?                                      | mise x1 à x3 (série)   |
| « Plus tôt ou plus tard ? » | L'œuvre suivante est-elle plus ancienne ou plus récente que celle-ci ?                  | mise x1 à x3 (série)   |
| Roue du temps               | Mise sur une décennie ou sur hier / demain ; la roue s'arrête sur une œuvre de l'époque | x4 décennie, x2 moitié |
| Machine à souvenirs         | Trois rouleaux de salles et l'étoile 2046                                               | x20 / x8 / x1,5        |

Le **croupier IA** (Gemini, sprite pixel art original) te souffle une réponse pour 2 jetons… et **bluffe une fois
sur trois**, de lui-même : à toi de sentir le bluff (il avoue après la manche). Sans IA, il répond quand même
(murmure local). À sec ? Mnémo te prête 50 jetons. **Easter eggs** : jackpot 2046 (Mnémo réagit), prêt de Mnémo, sons de jetons 8 bits,
avatar du croupier. Easter egg : la **Salle perdue** (404) « Souvenir effacé, faites vos jeux »,
aussi derrière la porte effacée du plan.

## Défi SI4P — Pitch

Le pitch (170-180 s) est l'intro du site : une **BD parlante** en deux planches SVG dessinées par l'équipe
(`public/pitch/`), avec voix off et sous-titres WebVTT. Une caméra montre chaque planche entière, puis glisse de case en
case. Le pitch passe en plein écran au lancement, reste toujours sous-titré, et peut être mis en pause ou passé à tout
moment. Le son est un seul fichier, voix off et musique mélangées (`public/pitch/voix.mp3`, 2:56) ; script et minutage
dans `src/content/pitch.ts`, sous-titres dans `public/pitch/voix.vtt` (un test vérifie qu'ils restent identiques). On peut
le revoir à l'**Auditorium** (borne argentée, `/auditorium`), ou le regarder en vidéo à `/pitch`
(`public/videos/pitch.mp4`, H.264, sous-titres incrustés).

## Défi Toyota — qualité

Usine qualité appelée par `.github/workflows/appeler-tps-challenge.yml` (à ne jamais modifier). Tests Vitest +
couverture LCOV, oxlint, typecheck, Trivy, SonarCloud. CI de l'équipe : `.github/workflows/ci.yml`.

## Licences

Code sous licence [MIT](LICENSE). Ressources tierces :

- Police **VT323** (Peter Hull), licence SIL Open Font License 1.1, via le paquet npm `@fontsource/vt323`
  (auto-hébergée, aucun appel externe).
- Musique du pitch : **« Nocturne »** (album _Above the Clouds_) de **Purrple Cat**, licence
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), via [vaporwavemusic.com](https://vaporwavemusic.com/tapes/).
  Mixée sous la voix off, sans autre modification ; créditée sur l'écran titre du pitch et à l'Auditorium.
- Musiques du musée (hors pitch), de **Purrple Cat**, licence
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), via [vaporwavemusic.com](https://vaporwavemusic.com/tapes/),
  réencodées en 96 kb/s (`public/music/`) : « Nocturne » (_Above the Clouds_), « The Midnight Diner » (_City Nights 2_),
  « Cruisin' » (_City Nights 3_), « Sunshine Boulevard » (_Happy Place_), « Underwater Cavern » (_Oasis_), « Up All
  Night » (_Up All Night_). Le morceau en cours est crédité en pied de page ; la liste complète est dans les mentions
  légales.
- Bruitages 8 bits : générés par le navigateur (Web Audio, `src/lib/audio/sfx.ts`), aucun fichier, création de
  l'équipe.
