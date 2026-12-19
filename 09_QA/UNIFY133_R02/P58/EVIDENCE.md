# P58 pz_pvalve — W03 COPPER PULSE VERTICAL (batch r02 / item 1)

Source: CLAUDE_INSTALL.zip (Drive 1d5NrDYSB95pZWRALXibnN1hT2V9X-5cz, 1,135,577 B, sha256 da3a6e5644a04a99e0d318e49668fd3f4fd998e540deb244d620ccf5b75ad292). All installed art matches the package SHA256.txt.
Installed: final VERTICAL CSS (asset paths mapped; icon.webp and pressure.webp dropped because the FINAL rules in the same file override them), copper elbow/straight pipes (dry/wet), clue reading page (P58_CLUE_READING_AREA).
Unchanged: abyss-engine, stages, driver state/save, audio (B_DSP not installed).
Not deleted this batch: older 005 assets; a name scan cannot prove them unused because the view builds names dynamically — needs a network-log cleanup pass.

```
0aaee7d95046d6896e262d8fb07de45db8284f2640733c46c0ef2768a9d4c087  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/pipe_elbow_dry.webp
c59dcd569db7fc670ed6f9192e702909e43e699285961642d2884c4146e9b712  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/pipe_elbow_wet.webp
3fb6e07392787d6db8421a092f6ebeb175aa0fa541209ed841d4c4f04f00ec4f  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/pipe_straight_dry.webp
52486a78f7b93f76bcfab9b8ece3607ebcd94bf36c4f04c0062650d60f406188  04_PUZZLES/dragonwar1/005/assets/w03-copper-pulse/pipe_straight_wet.webp
3423a2cca0082e3b31dd43fb9e0817fd8bc4c777605cdcbc9a1ec4b90df685c9  04_PUZZLES/dragonwar1/005/driver.mjs
e5f9440779ba50c535f3585ad473f31590da0d44659a4d7443432563233a15be  04_PUZZLES/dragonwar1/005/view/abyssal-view.mjs
af263849f2682247e75b20cee876e4128919e2cd62f0650df5075d3897f0d53d  04_PUZZLES/dragonwar1/005/view/abyssal-world-style.mjs
ba991332b10150cdf985de3839a0c4dffcd7c2e4a23fe0d9e917150727d620f0  04_PUZZLES/dragonwar1/005/view/clue-reading-area.mjs
```

Evidence (Chromium, real taps): before/ before_375/ from c1ca91ca; after/ after_375/: win, save equal after reopen online and offline, no failed image; oldsave_after*/: c1ca91ca save opens unchanged on both sizes; */clue_*: clue page opens/returns, 4 clues, no horizontal overflow, save untouched; BEFORE_AFTER_3_reopen_partial.jpg; CLUES_OPEN_430_375.jpg.
Touch at 375: 41.9 css px because the shell scales the 430 stage (44 at 430).
Not tested: real iPhone/Safari, sound mix.

## Follow-up 07:56 — WebKit and small-screen buttons
- WebKit 430×932 and 375×667 (webkit_430/, webkit_375/): real solve → win, save equal after reopen online and with the server stopped, no failed image; clue page opens/returns, 4 clues, no overflow, save untouched.
- Footer buttons at 375: the shell scales the 430 stage ×0.872, so «اختبر الضغط / تلميح / من جديد» draw at 41.9px.
  Fix (CSS only): invisible touch area +4px above and below each footer button (56px design → ≈48.8px at 375); drawing unchanged.
  Proof: a real tap 3 px above the visible top edge of «تلميح» registers in Chromium and WebKit at 375 (and 430).
- Found, NOT changed (exists before this batch too): at 375×667 the stage is 932px tall (scaled to 813), so the footer sits below the fold
  and needs a scroll of the app screen (#screen scrolls). Screens: *_375_footer_scrolled.png. Needs a layout decision for short phones.

## Cleanup by request log (07:56 item 2)
- NETWALK.json: Chromium, service worker off so every image request is visible; real taps through all 5 stages
  (VALVE-01, R02-01, R02-03, R02-02, VALVE-10) to their solutions, plus hint, a wrong submit, reset, and the clue page
  open/return on each stage. 14 images of 005 requested.
- Removed 19 files (CLEANUP_CANDIDATES.json): never requested in the walk AND no reference to their name anywhere
  in 03_APPLICATION, 02_CORE, 04_PUZZLES, NEUROGENESIS, sw.js (generated manifests excluded; no dynamic path builder for them).
- Kept 15 files that are still named somewhere (legacy view.mjs/template.html, style CSS, PUZZLE_REGISTRY, another puzzle 052),
  even when this walk did not request them.
- After removal: Chromium 430/375 and WebKit 430 win + save reopen online/offline pass, no failed image; walk again: same 14 requests.
- Cache upgrade (cache_upgrade.json): 19 removed files cached in a c1ca91ca profile; 0 requested after the same-origin upgrade; 0 left after G1 collection.
