# P09 pz_rush — W01 R10 full version

Source: P09_R10_CLAUDE_INSTALL_CANDIDATE.zip (Drive 1r0Eb47TAm3BSXDiBlJYmMUC-iSqzqNc3, sha256 0d3cf5708a4afe6c2b53bd725f559b16dd806a163aabcc90ffbec7b3cf692909).
Installed: R10 composition on L01_yard (byte-identical scene), board on the painted paving at R10 geometry, R10 paper panels, exit sill, rolling dust on confirmed slides, laurel on confirmed win, 25-vehicle fleet for all 40 stages.
Kept (instruction): host engine/driver/hint worker/state and SaveStore; R10 standalone journal storage and audio not installed (audio batch excluded).

Removed (private to 004, no other reference): assets/courtyard.jpg, 7×car_*.png, 6×truck_*.png, old-art fallback in view.mjs, courtyard CSS, 7 registry asset entries. Offline manifests regenerated.

```
M	04_PUZZLES/PUZZLE_REGISTRY.json
D	04_PUZZLES/dragonwar1/004/assets/car_gold_h.png
D	04_PUZZLES/dragonwar1/004/assets/car_gold_v.png
D	04_PUZZLES/dragonwar1/004/assets/car_purple_h.png
D	04_PUZZLES/dragonwar1/004/assets/car_purple_v.png
D	04_PUZZLES/dragonwar1/004/assets/car_red_h.png
D	04_PUZZLES/dragonwar1/004/assets/car_teal_h.png
D	04_PUZZLES/dragonwar1/004/assets/car_teal_v.png
D	04_PUZZLES/dragonwar1/004/assets/courtyard.jpg
D	04_PUZZLES/dragonwar1/004/assets/truck_gold_h.png
D	04_PUZZLES/dragonwar1/004/assets/truck_gold_v.png
D	04_PUZZLES/dragonwar1/004/assets/truck_purple_h.png
D	04_PUZZLES/dragonwar1/004/assets/truck_purple_v.png
D	04_PUZZLES/dragonwar1/004/assets/truck_teal_h.png
D	04_PUZZLES/dragonwar1/004/assets/truck_teal_v.png
A	04_PUZZLES/dragonwar1/004/assets/w01-r10/L01_paving.webp
A	04_PUZZLES/dragonwar1/004/assets/w01-r10/L02_exit_sill.webp
A	04_PUZZLES/dragonwar1/004/assets/w01-r10/L05_rolling_dust.webp
A	04_PUZZLES/dragonwar1/004/assets/w01-r10/L07_laurel.webp
M	04_PUZZLES/dragonwar1/004/rush.css
M	04_PUZZLES/dragonwar1/004/view.mjs

00b424cd36cf69a36dc2ab8f4aadbdc7b93c10f0b156d9de8ac912d57f45f952  04_PUZZLES/dragonwar1/004/assets/w01-r10/L01_paving.webp
8c609ba96e75a25da75c53c5aa91424f4444aa703e04128f8e5d1a1f3cc8b790  04_PUZZLES/dragonwar1/004/assets/w01-r10/L02_exit_sill.webp
d0d5ffcc8949aa8ec94208c5d479708d1281ae49bc62c564f9bf460b4d0a6084  04_PUZZLES/dragonwar1/004/assets/w01-r10/L05_rolling_dust.webp
349e02b3225202bba8fc6cebe1e23ba746b6164ccf3cb9e34d649784e6c25576  04_PUZZLES/dragonwar1/004/assets/w01-r10/L07_laurel.webp
03c3d98b606f4aaa8d6e844e2efea9226c1fd332781d007a7d44961e7d24b58d  04_PUZZLES/dragonwar1/004/rush.css
0ac712493f600c168a828ab094a9ac1a2e6219102afbc39db2a519ff7c59628e  04_PUZZLES/dragonwar1/004/view.mjs
```

Play evidence after/: real keyboard moves, partial save→reopen equal, win, reopen online equal, offline library 2622/2622 then server stopped + offline reopen: save equal, mounted, no failed image.
Old save: before/save of the previous build opens intact (see CONTENT_SYNC_R01/P09/oldsave).
Cache upgrade (cache_upgrade.json): profile on the old build had 14 removed files cached; after the same-origin upgrade the browser made 0 requests for them, and after G1 collection (≥120 s) 0 remain in any cache; only the new generation is left.
