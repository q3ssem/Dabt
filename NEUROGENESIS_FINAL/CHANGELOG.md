# NEUROGENESIS FINAL — Change log (from RC4 fcd3d77)

## Batch 1: piece art for the 11 games (00f27c8)
- **NG07:** landmarks in place of letter pieces (same order), board by size (3×3/4×4), transform cue.
- **NG21:** one butterfly with one shared flap cycle. The study marker appears only on targets the engine marks, and selection only on what's selected.
- **NG22:** switches per experiment inputs, lamp per last observation.
- **NG23:** neutral archive pieces by display position (unrelated to the answer), plus the evidence-balance coin.
- **NG25:** tasks by their ID, time symbol, timeline.
- **NG04:**
  - Rooms by the engine's location ID, objects by research model ID.
  - **Label change:** the art's room name is shown with its picture, because 6 engine names differed from the art (e.g. kitchen vs. water hall). Rules unchanged.
- **NG08:** heading art and fixed landmarks per cell.
- **NG15:** car, road and priority. Signals not linked (owner decision).
- **NG16:** pieces by shape and texture, reference frame, selection.
- **NG24:** beads by grid position (independent of count), cover in the hiding phase only.
- **NG09:** paper boards and punch holes.

## Batch 2: audit, evidence, list page (e985d5d)
- **Measured audit:** all 16 games played to the result screen. Assets counted as bound only if requested during play.
- **NG10:** rule cards by `modelRule`.
- **NG13:** direction cue (forward/reverse).
- **Correction:** NG04/NG07 "cover" assets are concealment layers, now shown in the hiding phase. No title covers exist.
- **Brain games page:** the four domains from the art packages, last game, best result, research models outside the official list.

## Batch 3: polish and tests
- **NG17:** placeholder glyph hidden when piece art exists, with a description for screen readers.
- `ng_motion.py`: NG21 flap stops under reduced motion; study marker removed during tracking.
- `update.py`: WebKit's internal "Service Worker context closed" message filtered (1 in 4 runs).
- **CI:** `ng_motion.py`, `ng_final.py`, and a trigger for the RC5 branch.

## Unchanged
- Scoring, timing and evaluation rules in all 16 games.
- Fair resume.
- Separation of brain-game results from story progress.
- The Atheran journey and the Seven Seas.
