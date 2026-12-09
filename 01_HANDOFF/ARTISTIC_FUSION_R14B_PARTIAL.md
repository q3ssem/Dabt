# ARTISTIC FUSION R14B — six-engine cleanup (8/20 cumulative)

Date: 2026-12-09. Baseline R14A 83291acf957775407d04d35e9e18a1ca631a942e. Isolated integration branch only.

- Scope: 036,037,038,039,040,041. All twelve font copies verified identical by SHA-256, bytes and Git blob identity; 52 package text/code files inspected for font references; only style.css references the local fonts. Existing shared files reused with package aliases. Removed 12 redundant files, no gameplay code or save changes.
- Visible offline inventory: 1544 -> 1532 files; 125095929 -> 124988433 bytes (107496 saved); 77 visible packages retained. Not installed-size or FPS measurement.
- R09 manifest has no dedicated candidate for 036,037,041 by exact puzzle ID. 038 candidate clock dial lacks hour numbers; 039 isometric wet channel not a dry/wet overhead segment pair; 040 single throne cannot replace seven-position atlas (CSS uses 700% horizontal atlas with per-position crop). Retain runtime art; no new Gemini art shipped. This is screening, not visual acceptance.
- R14A engines and Chromium passed at last check; WebKit was in progress. R13 known same-origin upgrade failure remains open. R14B browser/engine CI pending; no local full checkout or real iPhone test. R14 remaining: 042,043,044,045,046,047,048,049,050,051,054,057. No main or official preview changes.
