# Déploiement sur le VPS

> 🇫🇷 Français · [🇬🇧 English](DEPLOIEMENT.en.md)

Quand l'usine qualité Toyota réussit sur `main`, `.github/workflows/deploy.yml` pousse l'image sur GHCR puis se
connecte au VPS en SSH et y exécute `tools/deploy-vps.sh` (envoyé par SSH, pas lu depuis le VPS). Le script :

1. ignore le déploiement si `main` a avancé (seul le dernier commit vérifié est déployé) ;
2. construit l'image à partir des seuls fichiers suivis du commit (`git archive`), le site restant en ligne ;
3. garde l'image précédente (`nuitinfo-2026-app:rollback-…`) et sauvegarde les données SQLite dans `storage/backups/` ;
4. redémarre le conteneur (`compose.prod.yaml`) et attend qu'il soit sain (`/api/health`).

## Configuration GitHub (environnement `production`)

| Nom               | Type     | Valeur                                                    |
| ----------------- | -------- | --------------------------------------------------------- |
| `VPS_HOST`        | variable | IP ou nom du VPS                                          |
| `VPS_USER`        | variable | utilisateur SSH (membre du groupe `docker`)               |
| `VPS_PORT`        | variable | port SSH (facultatif, 22 par défaut)                      |
| `VPS_PATH`        | variable | chemin absolu du clone sur le VPS                         |
| `SSH_PRIVATE_KEY` | secret   | clé privée autorisée sur le VPS                           |
| `SSH_KNOWN_HOSTS` | secret   | sortie de `ssh-keyscan -p <port> <hôte>` (vérifiée avant) |

## Préparation du VPS (une fois)

```bash
git clone https://github.com/CelestePihen/nuitinfo-2026.git "$VPS_PATH"
cd "$VPS_PATH"
cp .env.example .env.prod   # remplir GEMINI_API_KEY ; PUBLIC_PORT=51011 (port exposé, plage 51000-51999)
```

`.env.prod` et `storage/` sont ignorés par Git. `DATA_DIR` et `PORT` sont imposés par `compose.prod.yaml`.

## Retour arrière

Les images précédentes sont listées dans `storage/deploy/*/deployment.txt` (`rollback_image`) :

```bash
docker image tag nuitinfo-2026-app:rollback-<essai> nuitinfo-2026-app:latest
docker compose --env-file .env.prod -f compose.prod.yaml up -d --no-build app
```
