#!/bin/bash
# Regenerate every derived manifest with the project's own tools, then verify each with --check.
set -e;cd /home/claude/f100
node TITAN/tools/build-engine-packages.mjs >/dev/null
node TITAN/tools/build-world-offline-manifest.mjs >/dev/null
node TITAN/tools/experience-registry.mjs >/dev/null
node TITAN/tools/build-generation.mjs >/dev/null
for t in build-engine-packages build-world-offline-manifest experience-registry build-generation; do node TITAN/tools/$t.mjs --check >/dev/null && echo "$t --check fresh"; done
