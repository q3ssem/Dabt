# CLASSIC BRAIN TRAINING — provenance (R03)

The original «مختبر العقل» brain-training app, restored next to NEUROGENESIS.

- Source: `origin/main` commit `190874b` (main itself is not modified).
- 324 files are byte-identical to that commit: game code, rules, levels, statistics, art and fonts.
  Only the files the 42 games load were copied, found by opening and playing every game in a real browser.
- Save record: `miran:v2` (localStorage), unchanged format. MINDLAB VI backup already includes it (`02_CORE/backup.js`).

## Games
32 classic (`const G` in index.html) + 10 DX challenges (`upgrade/games.js`) = 42.
Two keep their original hidden rule and have no card: `delay` (recall step inside the daily workout, no standalone runner)
and `tol` (`hidden:1` in the original). The menu therefore shows 40 cards, as the original app did («٤٠ لعبة»).

## Integration changes (the only differences from main)
| File | Change |
|---|---|
| `index.html` | adds `classic-mode.js` and `../03_APPLICATION/world-display.js` in `<head>`; MINDLAB VI title; `noindex`; removes the link to the original web manifest (not shipped) |
| `pwa.js` | stub with the same `window.mindlabOffline` interface; the original registered its own service worker — the MINDLAB VI root worker owns offline caching |
| `classic-mode.js` | new: standard profile on first visit, puzzles tab hidden (those puzzles are in the MINDLAB VI library), `?game=<id>` opens a game with the app's own `startRun()`, back link, CRYSTAL text size for reading text |

Games with a NEUROGENESIS counterpart of the same name (loci, mmap, fold, racer, radar, pm, hawk, dual, dx_signal)
are different engines and are kept both, labelled «النسخة الكلاسيكية» — for owner review, nothing merged or removed.
