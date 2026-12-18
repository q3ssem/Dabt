# P08 — pz_river W01 R11 ambient river motion

Source: P08_R11_CLAUDE_INSTALL_CANDIDATE.zip (Drive 1o4oc74c719R7nBbXvT5GOQFeFvRy8xKg).
Ported (decoration module only, no pointer events/state): drifting current, swaying willows, 4-frame kingfishers and butterflies; replaces the old static bird strip.
Not ported: R11 river_wide board (needs R11 bank geometry = touch layout change), sheep/wolf walk cycles (need new boarding choreography), audio dispatcher, R11 UI chrome.
Engine, stages, master bank, state.mjs and SaveStore untouched.

```
66e7600d33339bf0db17c763e21a94ab88f2081f1a414293cf2de67398499fd2  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/bird_0.webp
9fb6efb652dbe37e4af42d42dcb5d0bb454bf88cb3cf34ccf86c2da7a2e7c3b5  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/bird_1.webp
66648499dc890b0aebd38606029376523c73a128e972df26807cc69c9b9b9d9d  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/bird_2.webp
b1dd40ff8115b4adbd01cb48605ffbe508b314adfb3445dd228ed5ad371007ce  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/bird_3.webp
3ec1457d432a5ffef6dea81f7c97b1555f1f890b4873f7049084da6423eb9c29  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/butterfly_0.webp
7343fd17ba9f788c97e4133661c96610bbd2b987153ab3019ba1394af345faa7  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/butterfly_1.webp
8aa2b80213b249519c5aaf4ea3c3525cc1e977565b505d63b726d0590534d4e5  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/butterfly_2.webp
67f359f05b1360f1650b9f2cf3793b4f9043c11819de7ec810d5d73a125557d6  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/butterfly_3.webp
a61147879816bd28af0fe7cc9a4d5c63492886c6f21ca4b9be705c081281faa0  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/current.webp
112f9d4f6085585c2921ff157716d352fd9bab26f510f29a95f95e823bc7d5ac  04_PUZZLES/dragonwar1/053/assets/w01-r11/motion/willow.webp
e019851d18dd8265f0489a9362940dbc91eb45cf9418b20fa7c57c6ea83409b1  04_PUZZLES/dragonwar1/053/river-decor.mjs
5bd541d5dc1f6e44dcb3cfd9de42db19db0279c4c878921660306be9dfc98501  04_PUZZLES/dragonwar1/053/view.mjs
```

Evidence before/ after/: real taps from fresh profile, first move saved -> browser closed -> reopened (save byte-equal, «تابع» resume button when staged), full real solve -> win dialog «تم حفظ تقدمك», reopen after win byte-equal. Save after first move compared before vs after: identical.
