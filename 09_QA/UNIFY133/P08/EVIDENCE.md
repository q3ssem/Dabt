# P08 pz_river — W01 R11 full version

Source: P08_R11_CLAUDE_INSTALL_CANDIDATE.zip (Drive 1o4oc74c719R7nBbXvT5GOQFeFvRy8xKg).
Installed: river_wide board (100%×100%), R11 bank geometry (24% wide from 7%), R11 boat (32%×26%, docks 23.5%/76.5%, y 51.5%),
R11 trip timing (2720 ms + 330 ms per passenger), boarding walk 460 ms / unloading walk 520 ms after the confirmed crossing
(wolf and sheep with the 4-frame R11 walk), ambient current/willows/birds/butterflies.
Kept: engine.mjs, state.mjs, stages/master bank, SaveStore; R11 standalone storage and audio not installed.
Removed: assets/env/river_world_main.webp, mood_{morning,forest,golden_sunset,soft_mist,moonlight}.webp, river_{cottage,clouds,birds}.webp,
and the pre-R11 decor code (mountRiverDecor, DECOR_CSS). No other game referenced them.

Touch: every animal button ≥48×74 (430) / ≥44×49 (375) and inside the board; the boat keeps its hull-band target.
Evidence: after/ (430×932) and after_375/ (375×667): real taps on all 9 trips, win, save equal after close/reopen online and offline;
r11_*_boarding_mid / crossing_mid / unloading screenshots; R11_SEQUENCE.jpg next to the package preview.
Old save: before/save_after_move.json opened unchanged (oldsave/).
Cache upgrade (cache_upgrade.json): 9 removed files cached in the old build; 0 requested after the upgrade; 0 left after G1 collection.
