#!/bin/sh
# Everything at once: folders and leftovers, each game's rules, pictures, the core's promises, the black box.
cd "$(dirname "$0")/.." && node check/build.mjs && node check/rules.mjs && python3 check/pictures.py "$@" && python3 check/app.py && python3 check/choices.py && python3 check/replay.py && python3 check/late.py && python3 check/move.py && echo "كل الفحوص نجحت"
