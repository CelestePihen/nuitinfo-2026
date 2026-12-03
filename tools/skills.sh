#!/usr/bin/env sh
# Restores third-party skills from skills-lock.json (they are not committed), via Docker.
# Single source: .agents/skills; symlinks are created in .claude/skills for Claude Code.
set -eu
cd "$(dirname "$0")/.."
docker run --rm -e DO_NOT_TRACK=1 -e DISABLE_TELEMETRY=1 -v "$PWD":/app -w /app node:24 \
  npx --yes skills@1.10.0 install -a claude-code -a codex -a cursor -a github-copilot -a gemini-cli "$@"
