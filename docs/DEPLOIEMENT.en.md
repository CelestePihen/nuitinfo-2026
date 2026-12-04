# Deployment on the VPS

> [🇫🇷 Français](DEPLOIEMENT.md) · 🇬🇧 English

When the Toyota quality factory succeeds on `main`, `.github/workflows/deploy.yml` pushes the image to GHCR, then
connects to the VPS over SSH and runs `tools/deploy-vps.sh` there (streamed over SSH, not read from the VPS). The script:

1. skips the deployment if `main` moved on (only the latest verified commit is deployed);
2. builds the image from the commit's tracked files only (`git archive`), while the site stays online;
3. keeps the previous image (`nuitinfo-2026-app:rollback-…`) and backs up the SQLite data in `storage/backups/`;
4. restarts the container (`compose.prod.yaml`) and waits until it is healthy (`/api/health`).

## GitHub configuration (`production` environment)

| Name              | Kind     | Value                                                       |
| ----------------- | -------- | ----------------------------------------------------------- |
| `VPS_HOST`        | variable | VPS IP or host name                                         |
| `VPS_USER`        | variable | SSH user (member of the `docker` group)                     |
| `VPS_PORT`        | variable | SSH port (optional, defaults to 22)                         |
| `VPS_PATH`        | variable | absolute path of the clone on the VPS                       |
| `SSH_PRIVATE_KEY` | secret   | private key authorized on the VPS                           |
| `SSH_KNOWN_HOSTS` | secret   | output of `ssh-keyscan -p <port> <host>` (checked manually) |

## VPS setup (once)

```bash
git clone https://github.com/CelestePihen/nuitinfo-2026.git "$VPS_PATH"
cd "$VPS_PATH"
cp .env.example .env.prod   # fill in GEMINI_API_KEY; PUBLIC_PORT=51011 (exposed port, range 51000-51999)
```

`.env.prod` and `storage/` are ignored by Git. `DATA_DIR` and `PORT` are set by `compose.prod.yaml`.

## Rollback

Previous images are listed in `storage/deploy/*/deployment.txt` (`rollback_image`):

```bash
docker image tag nuitinfo-2026-app:rollback-<attempt> nuitinfo-2026-app:latest
docker compose --env-file .env.prod -f compose.prod.yaml up -d --no-build app
```
