# Défis choisis et critères

> 🇫🇷 Français · [🇬🇧 English](DEFIS.en.md)

Les 5 défis tournent autour du même site : aucun module « posé à côté ».

## 1. Toyota — « Développez façon TPS » (qualité continue)

- Inscription faite : issue Haingue/nuitdelinfo2026#77, équipe **Unzip Me**, org SonarCloud `celestepihen`.
- Fichier d'appel : `.github/workflows/appeler-tps-challenge.yml` — **ne jamais le modifier** (hash vérifié).
- L'usine (Node 22.23, `npm ci`, `npm test -- --coverage --coverage.reporter=lcov …`) lance aussi Trivy
  (vulnérabilités HIGH/CRITICAL **et secrets**) et SonarCloud (`sonar.sources=.`, pas d'exclusion possible).
- Barème (100 pts) : Quality Gate verte (20), maintenabilité A (15), sécurité A (10), couverture ≥ 60 % (10),
  0 CVE haute/critique (5), progression (20), gates rouges remises au vert (10), commits réguliers sur 8 h (10).
- Bonus/malus : +5 si jamais rouge > 30 min, +3 si régression corrigée au scan suivant ; −5 si le dernier scan
  régresse, −10 si gate rouge à la fin, −50 si hors sujet.
- À faire par le propriétaire du dépôt : désactiver l'« Automatic Analysis » SonarCloud, protéger `main`.
- Leaderboard : https://haingue.github.io/nuitdelinfo2026/ (toutes les 15 min).

## 2. CGI — « All in sur l'expérience utilisateur »

- Fonctionnalité casino **intégrée** : le **Grand Casino du Temps**, une salle du hall (borne rose, `/casino`), quatre tables simples (« Réel ou futur ? »,
  « Plus tôt ou plus tard ? », Roue du temps, Machine à souvenirs), une bourse de jetons fictifs partagée (gardée dans
  le navigateur, visible dans le HUD), mises au clic sur des jetons. Série = multiplicateur.
- IA utile : le **croupier** (Gemini) souffle une réponse pour 2 jetons et **bluffe une fois sur trois** de lui-même ;
  repli local sans IA.
- Aucun argent réel. Une machine à sous seule ne suffit pas.
- Bonus : +1 par easter egg casino (faits : Salle perdue 404 « Souvenir effacé, faites vos jeux », avatar du croupier,
  jackpot 2046, prêt de Mnémo, sons de jetons 8 bits ; idée : mode aléatoire), +1 si en ligne (fait).
- Critères : pertinence, intégration, mécanique casino, IA utile, qualité UX, qualité technique.

## 3. Lasergame Evolution — « Dédale »

- Labyrinthe faux 3D (`/dedale`, porte verte « Réserves » au sud du hall) = les réserves du musée : **chaque porte est une époque**, la sortie est en 2046. Portes à effets (points, commandes inversées, points
  inversés, vitesse, téléportation), effets temporisés, **séquences secrètes**, murs destructibles au scanner (F).
- Chrono (3 min), pseudo, classement serveur (`/api/scores`).
- Bonus : multijoueur (socket.io), bots (`findPath` prêt), vue visiteur, modes de jeu.
- Critères : fun, rejouabilité, originalité, esthétique, son **libre de droits**, règles simples.
- Son : bruitages 8 bits générés par le navigateur (création de l'équipe) + musiques CC BY 4.0 (Purrple Cat) en
  boucle mélangée, coupables en pied de page.
- À rendre dans le README : lien du jeu, aide, **liste des actions et séquences cachées**, lien Git.

## 4. CESI Arras — mascotte d'interface

- **Mnémo**, guide holographique venu de 2046 (création originale, aucun personnage sous droits).
- ≥ 3 réactions : page clé, erreur, succès, inactivité (30 s), easter egg manette.
- Aide concrète : commandes du jeu, pointeur vers le plan du musée (touche M), erreurs de pseudo expliquées.
- Contrôle : réduire, couper, rappeler, curseur « discrète ↔ bavarde », mode Clippy, choix mémorisé (localStorage).
- Accessibilité : clavier, compréhensible sans son, `prefers-reduced-motion`.
- Scénario du jury : faire une tâche, provoquer une erreur, rester inactif 30 s, couper et régler, recharger,
  rappeler. À rendre : URL publique, section README « Défi CESI — Mascotte », vidéo optionnelle.

## 5. SI4P — Pitch

- Entre **170 et 180 secondes** exactement, sur le thème national. Ouverture choc.
- Format libre (vidéo, chanson, sketch, BD parlante, poème audio) — **pas de diaporama**.
- Livrable : dossier « pitch » sur le site de la Nuit + lien sur Discord, salon « Défi-PITCH ».
- Notre format : **BD parlante** en deux planches SVG (6 cases, puis 5 dont une grande), voix off + sous-titres
  WebVTT, caméra qui glisse de case en case ; jouée en plein écran en intro du site, passable, « Ne plus afficher ».
  Planches : `public/pitch/` ; script et minutage : `src/content/pitch.ts` ; son : `voix.mp3` (2:56, voix + musique) et `voix.vtt`.
- Voir le skill `defis` (references/pitch.md).
