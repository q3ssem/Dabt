#!/usr/bin/env bash
# G1 acceptance: build the next-generation tree (G1') from the current checkout into $1.
# Exactly one shipped file changes; the identity is rebuilt with the project's own tools.
set -euo pipefail
out="$1"; git worktree add --detach "$out" HEAD >/dev/null
cd "$out"
printf '\n/* G1 acceptance: next generation marker */\n' >> 03_APPLICATION/style.css
node TITAN/tools/build-world-offline-manifest.mjs >/dev/null
node TITAN/tools/build-generation.mjs
