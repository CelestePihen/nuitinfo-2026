#!/usr/bin/env sh
# Lighthouse audit (performance, accessibility, best practices, SEO) of the local production image.
# Uses the official Playwright (Microsoft) image for Chromium. Report: ./lighthouse/report.html
set -eu
cd "$(dirname "$0")/.."
PLAYWRIGHT_IMAGE="mcr.microsoft.com/playwright:v1.65.2-noble"
URL="${1:-http://host.docker.internal:8080/}"
docker compose --profile prod up -d --build prod
mkdir -p lighthouse
docker run --rm -v "$PWD/lighthouse:/out" --add-host=host.docker.internal:host-gateway "$PLAYWRIGHT_IMAGE" sh -c '
  CHROME_PATH=$(ls -d /ms-playwright/chromium-*/chrome-linux*/chrome | head -n 1) \
  npx --yes lighthouse@13.7.0 "'"$URL"'" --quiet --output=html --output-path=/out/report.html \
    --chrome-flags="--headless=new --no-sandbox"'
docker compose --profile prod down
echo "Report: lighthouse/report.html"
