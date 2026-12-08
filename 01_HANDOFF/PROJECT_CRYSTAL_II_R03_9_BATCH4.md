# CRYSTAL II R03.9 — batch 4: spatial and logic (12 examined)
Source HEAD 09eff9507da4ba8da49fd27fed72751c5622ecbb.
Two new expert starting states on unchanged original artwork: 049 color mirrors (5 → 6 minimum flips, unique solution), 050 transparent maps (5 → 7 shortest legal moves, unique transform). Original level remains implicit for historical replay logs, choice available before first action. New solver/replay regression test; CI pending. These are measured increases in minimum actions, not a claim of subjective difficulty or new mechanics.
Ten retained for now after mathematical source review:
033 assembly: 1 exact cover, labeled anchor limits piece zero to 1 legal placement; remaining pieces have 24,16,24,12 placements.
034 guardian: 1 valid combination over 5 doors × 6 times × 32 truth assignments, exactly 2 true.
037 dragon language: 198 distinct candidate sequences, all 6 rows each have exactly 1 accepted answer.
038 clock engineer: 1 valid tick among 0..96.
039 garden: 1 valid switch combination among 2048 possible settings.
040 seven kings: 1 valid assignment satisfying all-different digits and arithmetic constraints.
041 final heart: 1 arrangement of six distinct weighted pieces over seven legal slots balancing both torques at 26.
043 prisoners: 1 order/liar pair among 720 × 6.
044 last prisoner: 1 order with exactly one false clue among 120 orders.
046 diary: 1 linked sequence among 40320 permutations.
Uniqueness is a quality check, not final evidence of challenge depth. Retained games remain candidates for later design/playtesting; no new levels claimed for them.
