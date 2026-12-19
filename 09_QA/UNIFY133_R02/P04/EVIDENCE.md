# P04 pz_pclock — R14 layers L02_link / L06_settle (batch r02 / item 2)

Source: P04_R14_CLAUDE_INSTALL_CANDIDATE.zip (Drive 1x-Az4R8PsB0LUvf0RpgvueQ6qkL9vNPN, P04_R14_PLAY.html sha256 2a469b54…).

Result: NOT TRANSFERRED — absence proven, but neither layer is drawn by R14.
- Both layers exist only as entries of the R14 `ART` map (ART_BASELINE: R07 originals, decision KEEP).
- R14 draws images only through `place(name,…)`. Static names: L02_axle, L02_mount, L03_bell, L04_control, L05_hand,
  L06_vibration, L07_stars; dynamic names only `L02_dial_`+A/B/C and `L03_`+material. No call can produce L02_link or L06_settle.
- Running R14 in Chromium at 430×932 and 375×667: neither data URI appears in any rendered <img> (LAYER_USE.json).
- The host build (035) already carries the other 14 R14 layers in assets/w01-r14 (14/16 identical, as the visual handoff found).
Adding the two files would add assets the final design never requests, so no file, engine or save change was made.
Screens: R14_package_430/375.png (package), host_430/375.png (current build, same opening scene).

Play check on the unchanged build (Chromium, real taps on gears 0 and 1): run_430/ and run_375/ — save after the first move equal after close/reopen online and offline, no failed image. No win attempted (no change to verify).
