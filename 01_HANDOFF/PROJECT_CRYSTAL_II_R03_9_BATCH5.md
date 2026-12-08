# CRYSTAL II R03.9 — batch 5: exploration (12 examined)
Base 2a53a32d5dd096c56aab382c91643602c21714f5.
New optional expert challenges:
059 Smart Dig: 4→5 initial candidates and 4→2 dig budget; new clue distances and treasure location, same island geometry. An endpoint probe distinguishes all five candidates, so a two-dig solution exists for each possible target. Old action logs remain classic.
080 Coral Gates: same unique five-group solution over 4^5 configurations; expert allows one launch instead of three; existing original state already needs 15 clockwise turns, so no artificial extra rotations. This tightens precision, not logical complexity.
Ten other mathematical source checks:
052 story boxes: one arrangement among 120 permutations.
061 buried treasure: one cell with exactly one false clue.
068 valley bridge: unique five-plank sequence.
069 cave torches: one valid sequence among 2520 distinct multiset permutations.
070 chest lock: one three-symbol code among 125.
071 loot: one allocation among 32 with first bag fixed.
072 reef: minimum 10 slides, existing limit 10.
074 temple door: minimum 12 lever pulls, existing limit 12.
075 sinking ship: minimum 18 moves; interval 3 still solvable, interval 2 unsolvable. Retain pending design/playtest (not a new expert variant).
077 tide rocks: minimum 18 ticks under current schedule.
The ten checks are mathematical feasibility/uniqueness/optimality evidence, not subjective difficulty certification. Original art/IDs untouched. Added regression test, CI pending.
