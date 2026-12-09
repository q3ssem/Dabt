# ARTISTIC FUSION R14A — partial batch, exact font reuse

Date: 2026-12-09. Baseline R13 8ca4efe501d18d4ce4b5477cdbedc0bd7903726b. Isolated integration branch only.

R14 scope (next 20 remaining library engines): 033,034,036,037,038,039,040,041,042,043,044,045,046,047,048,049,050,051,054,057. 055 remains retired. R14A changes only 033 and 034; the other 18 are not completed.

- Verified both local font weights match shared font SHA-256, size, and Git blob SHA. Inspected 16 package source/text files for font references; only the two stylesheets referenced these files. Reuse the existing shared assets, remove 4 identical local copies, and update generator aliases and exact package inventory. No rules or save changes.
- Unique visible offline inventory: 1548 -> 1544 files; 125131761 -> 125095929 bytes (35832 bytes saved). 77 visible packages retained. This is an inventory measure, not installed size or FPS.
- R09 candidate screening: 22 source assets in the selected R14 scope; ZIP parts 11, 34 and 35 recovered, source SHA-256 and dimensions checked 22/22. No new art shipped in R14A. 038 dial candidate has no hour numerals; 054 coin candidate has a central ornament where dynamic coin numbers must be legible; 047 padlock candidate has a chain and a filled decorative center, unlike the current blank symbol area. Keep the current runtime assets pending compatible alternatives. 039 is an isometric wet channel, not a dry/wet overhead segment pair. 042 pipe set does not directly replace layered wet/dry/channel-mask geometry. Other art candidates require individual runtime mapping and visual review.
- CI must run; local complete checkout and browser execution were not available. R13 engines and Chromium passed; WebKit R07 to R08 same-origin upgrade failed. Keep this regression open; do not weaken tests. No main or official deployment change. R14 is not complete.
