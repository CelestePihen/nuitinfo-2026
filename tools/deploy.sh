#!/usr/bin/env sh
# Builds the production image locally (the real deployment goes through .github/workflows/deploy.yml).
set -eu
cd "$(dirname "$0")/.."
docker build --target runtime -t nuitinfo-2026:local .
echo "Image ready: nuitinfo-2026:local — try it: docker compose --profile prod up prod"
