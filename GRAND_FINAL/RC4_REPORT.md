# MINDLAB6-GRAND-FINAL-RC4 — Owner preview
2026-12-05 · Branch `integration/dragon-war-v-grand-final` · RC3 restore point: commit `2fbb674` (CI 47547042811). The RC3 tag push was refused by the network proxy (403). The tag exists locally only.
Constraints kept: main was not modified, the permanent link is unchanged, no historical asset was deleted, nothing was published officially, and there was no self-approval. Atheran stays HOLD.

## 1. Package receipt — 13/13 verified
- Source of expected hashes: `SOURCE_ARCHIVES.json` in the private repository `q3ssem/MindLab6-Grand-Final-Assets`. All 13 match in size and SHA-256. Details: `GRAND_FINAL/PACKAGE_RECEIPT.json` and `INTAKE_STATUS.json`.
- The intake tool reported VERIFIED, with no unsafe paths. 16 NEUROGENESIS MANIFEST files (one per game) and 8 SACRED ALPHA `WORKSHOP_MANIFEST.json` files were read.
- Upload: the 13 original packages are now in `assets/grand-final-r01/ASSETS_INBOX/`, each re-verified after upload. `SOURCE_ARCHIVES.json` was updated to COMPLETE_UPLOAD.
- Extraction happened only after verification, into a folder outside the repository. The PNG masters are not in Dabt.

## 2. Atheran secrets — 24 stations playable as an owner preview (HOLD)
- **The engines:** no engine code came in SACRED ALPHA. The original journey engines exist in `expedition10/` on main (logic.js + app.js + a 25-station spec table). They were copied **byte for byte** into `ATHRAN/`. Every file's SHA-256 is recorded in `ATHRAN/PROVENANCE.json` (133 files, from main@190874b). No rule, text, timer or solution was changed.
- **The host:** `ATHRAN/index.html` plus a short glue file. It opens a station from `#station/<id>` and returns "back to stations" to the side-journey page. The journey keeps its own save, `mindlab:expedition10:v1`, and never writes to MindLab 6 progress.
- **In the app:** each station on the side-journey page now opens the original journey. Its status (complete / available / locked) is read-only from the journey's own save, and the host enforces the original unlock rule.
- **Tests:**
  - The original logic tests: unique solutions for all stations, and the Nim strategy.
  - `athran_browser.py`: 24/24 stations open and start. Stations 21–25 are won by real clicks, a locked station is refused, and MindLab 6 storage is unchanged. Chromium and WebKit, on the source and on the build.
- **SACRED ALPHA art was not applied to the engines (needs the owner's decision):** most station art was drawn for a **redesigned version (DRAGONWAR3)** with different mechanics. Examples: station 1 has "five channel frequency plates" art, but the original is a 3-digit lock; station 2 has cargo art, but the original is a river path. The engines for that version are not in any branch or package.
  - Clearly matching stations: 13 (Nim), 17 (tide clock), 21 (maze), 22 (water basins), plus the edge decorations.
  - BLOCKED in the manifest itself: the pieces for 23–25.
  - The original character art in B08 matches the sources.

## 3. Brain games — the art of the 16 games is integrated
- `TITAN/tools/import_ng_art.py` checks every asset against its hash in the MANIFEST (fail closed). It then produces a display-size WebP without redrawing. Result: 313 assets, about 10MB (instead of about 340MB of PNG). `NEUROGENESIS/art/<game>/index.json` keeps the source hash and the derived hash.
- **All 16:** the verified board art sits behind each game's play surface.
- **Piece level, linked by the model's own IDs:**
  - NG03: the 16 objects, IDs 0–15.
  - NG06: seals 0–3. The placeholder symbol is hidden, as the manifest instructs.
  - NG10: motifs beside the values 0–10.
  - NG13: keys at rest and lit, by index.
  - NG17: pieces by shape and texture.
- Art never depends on the answer or the target. Text labels stay for accessibility.
- **A bug I introduced, caught by tests and fixed:** waiting for the art to load was delaying the fair-resume listener, so a round wasn't voided when the page closed quickly. Art now loads in the background.
- Tests: `ng_art.py` (313 hashes, 16/16 boards, NG03 IDs), browser, brain_resume, a11y, visual_audit, visual_gate (156 screens, 0 blocking) — both engines.

## 4. The 40 games
| Group | Status |
|---|---|
| Atheran 24 | PREVIEW_HOLD: original engine playable plus verified art packages. Waiting on your approval and the story binding |
| NEUROGENESIS 16 | PLAYABLE_WITH_ART: board art for all 16, and pieces for 5 |

## 5. Closure matrix (42 active phases)
- 35 closed: 26 in the player experience plus 9 dev tools.
- 3 awaiting your approval: R04.03/04/24 (Atheran preview).
- 4 blocked by the library engines: R04.08/26/27/30. Atheran's original engines do carry three-step graduated hints per station.
- R04.31 deferred.

## 6. RC4 build
- 2076 files, 259.2MB. 6/6 gates pass. Compared with RC3: 431 files added, 10 changed, none removed.
- Browser, ng_art, athran_browser and update/rollback all pass on the build itself in both engines.
- Reproduce: `node TITAN/tools/build-rc2.mjs <dir> && node TITAN/tools/release-gate.mjs <dir> --previous <RC3>`.

## 7. Remaining for the next round
1. Piece-level art for the other 11 games: NG04 (rooms), NG07/08 (landmarks, roads), NG09 (fold faces), NG15 (roads and vehicles), NG16 (radar), NG21 (butterfly animation), NG22–25. Board art is already live in all of them.
2. Your decision on Atheran's art: apply what matches only (13/17/21/22 plus decorations), or wait for the DRAGONWAR3 engines.
3. Covers, icons and sound: covers exist only for NG04/NG07, and the packages contain no sound.
4. iPhone tests: Atheran stations, airplane mode, VoiceOver.

## 8. Approval chain
ChatGPT review → preview by whoever holds the rights → owner test on iPhone → owner approval → merge into `project-zero-v6` (not main).
Compare: https://github.com/q3ssem/Dabt/compare/project-zero-v6...integration/dragon-war-v-grand-final
