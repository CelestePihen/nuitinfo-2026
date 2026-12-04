#!/usr/bin/env bash
# Deploys a tested commit on the VPS. Streamed over SSH by .github/workflows/deploy.yml,
# so it does not depend on the version checked out on the VPS. See docs/DEPLOIEMENT.md.
set -euo pipefail
umask 077

fail() { printf '%s\n' "$*" >&2; exit 1; }
[[ $# == 2 && "$1" =~ ^[0-9a-f]{40}$ && "$2" == /* ]] || fail 'Usage : bash tools/deploy-vps.sh COMMIT_SHA CHEMIN_ABSOLU_DU_DEPOT'
target=$1
cd -- "$2"
repo=$(pwd -P)
[[ "$(git rev-parse --show-toplevel)" == "$repo" ]] || fail 'Le chemin doit être la racine du dépôt.'
[[ -f .env.prod ]] || fail '.env.prod absent : préparer le VPS avant le déploiement automatique (docs/DEPLOIEMENT.md).'

mkdir -p storage/deploy storage/backups
exec 9> storage/deploy/deploy.lock
flock -n 9 || fail 'Un déploiement est déjà en cours sur le VPS.'
[[ -z "$(git status --porcelain)" ]] || fail 'Le dépôt du VPS contient des modifications locales. Les conserver ou les résoudre avant de déployer.'
export GIT_TERMINAL_PROMPT=0
export GIT_SSH_COMMAND='ssh -o BatchMode=yes -o StrictHostKeyChecking=yes'

# A delayed workflow must not replace a newer deployment or deploy an untested newer SHA.
git fetch --quiet --no-tags origin +refs/heads/main:refs/remotes/origin/main
if [[ "$(git rev-parse refs/remotes/origin/main)" != "$target" ]]; then
  printf 'Commit dépassé : déploiement ignoré. Le dernier commit de main doit passer ses propres vérifications.\n'
  exit 0
fi

compose=(docker compose --project-name nuitinfo-2026-prod --project-directory "$repo" --env-file "$repo/.env.prod" -f "$repo/compose.prod.yaml")

attempt=$(mktemp -d "$repo/storage/deploy/$(date -u +%Y%m%dT%H%M%SZ)-${target:0:12}.XXXXXX")
release="$attempt/source"
backup="$repo/storage/backups/$(basename "$attempt").tar"
image="nuitinfo-2026-app:$target"
status=failed
cleanup() {
  printf 'status=%s\n' "$status" >> "$attempt/deployment.txt"
  rm -rf -- "$release"
  rm -f -- "$backup.partial"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
printf 'target_commit=%s\nprevious_commit=%s\nimage=%s\n' \
  "$target" "$(git rev-parse HEAD)" "$image" > "$attempt/deployment.txt"

# Build only tracked files of the tested commit; the running site stays available during the build.
mkdir "$release"
# World-readable sources: COPY keeps file modes and the image runs as the unprivileged node user.
(umask 022 && git archive "$target" | tar -x -C "$release")
docker build --target runtime --tag "$image" "$release"
git fetch --quiet --no-tags origin +refs/heads/main:refs/remotes/origin/main
if [[ "$(git rev-parse refs/remotes/origin/main)" != "$target" ]]; then
  status=skipped
  printf 'main a évolué pendant la compilation : déploiement ignoré.\n'
  exit 0
fi

previous_app=$("${compose[@]}" ps --all --quiet app)
if [[ -n "$previous_app" ]]; then
  previous_image=$(docker inspect --format '{{.Image}}' "$previous_app")
  rollback_image="nuitinfo-2026-app:rollback-$(basename "$attempt")"
  docker image tag "$previous_image" "$rollback_image"
  printf 'previous_image=%s\nrollback_image=%s\n' "$previous_image" "$rollback_image" >> "$attempt/deployment.txt"
fi

# SQLite (leaderboard) backup from the running container. A crash-looping one must not block the fix.
if [[ -n "$previous_app" && "$(docker inspect --format '{{.State.Health.Status}}' "$previous_app")" != healthy ]]; then
  printf 'Version en ligne indisponible : pas de sauvegarde SQLite avant ce déploiement.\n' >&2
elif [[ -n "$previous_app" ]]; then
  printf 'Sauvegarde des données SQLite…\n'
  # This script is streamed to bash over SSH; Compose must not consume its remaining stdin.
  "${compose[@]}" exec -T app tar -C /data -cf - . < /dev/null > "$backup.partial"
  mv -- "$backup.partial" "$backup"
  printf 'backup=%s\n' "$backup" >> "$attempt/deployment.txt"
fi

# No reset --hard or clean: a concurrent local edit must make checkout fail rather than be erased.
[[ -z "$(git status --porcelain)" ]] || fail 'Des modifications locales sont apparues pendant la compilation.'
git -c advice.detachedHead=false checkout --quiet --detach "$target"
printf 'services:\n  app:\n    image: %s\n' "$image" > "$attempt/image.yaml"
compose+=(-f "$attempt/image.yaml")
if ! "${compose[@]}" up -d --no-build --wait --wait-timeout 180 app; then
  printf 'Déploiement en échec. Sauvegarde et image précédente conservées ; diagnostic : %s/deployment.txt\n' "$attempt" >&2
  printf 'Retour arrière : voir docs/DEPLOIEMENT.md.\n' >&2
  exit 1
fi

# Keep ordinary manual Compose commands compatible with the successfully deployed image.
docker image tag "$image" nuitinfo-2026-app:latest
printf '%s\n' "$target" > "$attempt/successful-commit"
cp -- "$attempt/deployment.txt" "$repo/storage/deploy/last-success.txt"
printf 'status=healthy\n' >> "$repo/storage/deploy/last-success.txt"
status=healthy
printf 'Déploiement sain : %s\n' "$target"
