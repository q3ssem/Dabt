# CRYSTAL II R04.0 — FINAL QA / PREVIEW READINESS R01
Date: 2026-12-08. Owner authorized preparation while performance CI is running. Do not publish official production.
## Verified baseline
- Physics/performance candidate: d4d1802a07fdab15bc918d028cbcd6f46f6b2f5e
- Prior difficulty baseline: 9c71982f83ea6571ee3b2bb151897aaab8536db9
- Recovery reference created at candidate: restore/crystal-ii-r04-0-physics-20261208.
- Main verified unchanged: 190874bc6c1c94d2945f0c417bea0298276fbcfb.
- GitHub compare: 9 commits, 64 files, zero changes to source engine/definition/session/level files or PNG/JPEG/WebP/SVG/audio files. Shared runtime and driver/view code did change, so interaction tests remain required.
- Registry 85 active packages, 77 visible; 198 stages across 13 existing families, 21 Seven Seas stations, 19 brain routes exercised by browser audit. 27 distinct targeted refinements: 21 library puzzles (005,006,008,009,010,015,016,019,033,035,047,048,049,050,053,072,074,075,077,080,081), 2 brain games (NG21,NG15), 4 sea stations (6,9,15,19). This is not a claim that every game was redesigned.
- R04.0 performance engine job 147623203098 passed; browser jobs 147623203806 and 147623203976 were running at initial verification. Prior world-motion engines and Chromium passed; WebKit pending at initial check.
## Additional release-gate checks authored
Exercise expert selection, actual accepted action, choice lock, saved journal reload in 031 lights, 057 sudoku, 082 Nim, 086 throne. Check classic reset on first three; verify restored clue selection on throne. Existing browser audit runs in normal/reduced motion contexts. Remaining eleven expert modes have solver tests but not dedicated new interactive restore assertions here.
## Preview release gate
1. Current commit's complete engine, Chromium and WebKit CI pass. Review performance-audit.json as CI-only sample; no iPhone FPS guarantee.
2. Isolated preview deployment pinned to exact tested commit (no main merge, no official alias change). Confirm HTTP/asset loading and accessible preview link; test actual owner device separately.
3. Owner playtest: stage selector before gameplay, tap/drag, clock geometry (deferred correction recorded in OWNER_VISUAL_BACKLOG_20261208.md), water/animals, sound mute, expert choice, reload, compact display.
4. Record owner findings and fix only affected areas, then independent Claude review and Gold Master only with explicit authorization.
No gameplay or asset files changed in this QA-only commit. Central Drive memory synchronization and final aesthetic/device approval are still outstanding.
