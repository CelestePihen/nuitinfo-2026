#!/usr/bin/env sh
# Runs everything the CI checks, inside Docker: lint, format, types, tests + coverage, build.
set -eu
cd "$(dirname "$0")/.."
docker compose run --rm install >/dev/null
docker compose run --rm --no-deps web npm run check
