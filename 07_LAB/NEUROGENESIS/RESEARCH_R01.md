# DRAGON WAR IV — NEUROGENESIS / GREAT RESEARCH COURT R01
2026-12-04. Research only; no release or owner approval.

## Sources and method
Historical inventory at 7327fdc6c6f36deaf63a2b20a7b6db9a315ad446: legacy/inventory.json (32), upgrade/games.js (10), index.html G definitions. Crosswalk checks: 42 unique historical identities accounted for exactly once. 34 feed 21 candidate families, eight deferred/excluded as standalone, four new concepts = 25 candidates. Previous 24 candidate list accidentally omitted mot; restore as NG21. These are design judgements, not observed human performance. Child activities excluded. No clinical claims.

## External evidence
- Simons et al. 2016 comprehensive review: https://pubmed.ncbi.nlm.nih.gov/27697851/ ; improvements strongest on trained tasks; broad transfer not established.
- Melby-Lervag et al. 2016 working-memory meta-analysis, 87 publications/145 comparisons: https://pubmed.ncbi.nlm.nih.gov/27474138/ ; no convincing far-transfer benefit with treated controls.
- Sala et al. 2019: https://pubmed.ncbi.nlm.nih.gov/30471868/ ; minimal general cognitive effect. Counterpoint: 2026 updating-versus-span review https://pubmed.ncbi.nlm.nih.gov/42711482/ ; small transfer from updating to span, not general intelligence proof.
- Pylyshyn and Storm 1988 MOT: https://pubmed.ncbi.nlm.nih.gov/3153671/ ; tracking multiple indistinguishable moving targets is a distinct experimental paradigm, not evidence of broad benefit from our game.
- Multidimensional difficulty 2026, 34 players: https://doi.org/10.1037/met0000805 ; design reference for adjustable complexity, speed, distractors. Small sample; no claim our algorithm works.
- User-control memory-game study, 21 older adults: https://pubmed.ncbi.nlm.nih.gov/26635681/ ; offer manual level and adaptive choice, not forced progression.
- Motivation: https://doi.org/10.1037/a0019440 ; competence and autonomy motivate design. Not a measured enjoyment result.
- Causal task design https://www.sciencedirect.com/science/article/pii/S2211124724000305 ; active sampling distinctions https://doi.org/10.7554/eLife.41703.022 ; use separate causal interventions and hidden-state information purchase. These do not validate our prototypes.
- Public product catalog comparison: https://www.lumosity.com/en/cognitive-games/ (short games across memory, attention, flexibility, speed, problem solving); https://www.brainhq.com/why-brainhq/about-the-brainhq-exercises/ (six exercise categories); https://peak.net/ (game-oriented specific skill practice). Public descriptions only; no competitor private data or hands-on comparison.
- Accessibility target: https://www.w3.org/TR/WCAG22/ SC 2.5.5 enhanced 44 CSS px; project target 48 where feasible. Timing alternatives for practice and distinguish symbols without color alone.

## Prototype gate
First six comparative prototypes: NG03 museum, NG21 swarm, NG07 rotated map, NG22 causality, NG23 information value, NG25 priorities. Cover memory, attention, space, reasoning, executive; NG12 speed later dedicated timing check. Pair NG22/23 head-to-head: if experience indistinguishable combine or drop one. Compare NG03/04, NG01/21, NG08/11, NG17/06. Consolidating UI families does not imply identical mechanics or shared scores. Avoid copying commercial artwork, proprietary levels or scoring. Human pilot required before production list.

## Quality court (proposed weights, no fabricated scores)
Enjoyment/replay 30, meaningful decisions 25, variety 20, differentiation 15, mobile input 10. Score 1-5 each after actual play; normalize to 100. Suggested threshold >=80 advance; 65-79 redesign; below65 defer; any critical logic, access, safety or privacy defect blocks irrespective of score. Pilot 12-20 consenting players as exploratory usability sample, not clinical efficacy. Observe time to learn, voluntary replay, error reasons, perceived fairness, completion and next-day return when feasible; report denominators and uncertainty. No forced streaks, misleading IQ or disease-prevention claims.

## Engineering requirements for subsequent approved prototypes
One seeded generator per mechanic, reproducible round IDs, bounded generation with reference solver or validity oracle; unique valid answer or explicit multiple-valid scoring. 1000 seeds per deterministic generator as suggested QA baseline (not sufficient alone). Difficulty on separate axes; adjust one at a time, track accuracy before speed; manual and untimed practice. Score only completed valid rounds, version by rules and mode, separate raw accuracy/reaction-time/efficiency, local personal trends, no percentile without reference data. Exclude paused/background intervals; avoid timing comparisons across hardware. No automatic migration from historical scores. Touch 48 preferred, 44 minimum, RTL 430x932, light beige, organic hand-drawn raster art, no sound-only information without equivalent option. Real Chromium/WebKit and physical iPhone before final approval. Shared core contracts read-only until integration review. Scope and audio cleanup, save interruption, reproducible seed, idempotent result write. No external analytics by default.

## Decision
Research shortlist 25, not a quota or final roster. Preserve all 42 historical identities in crosswalk. No code or art production in this commit; no gameplay tests performed. The next stage is paper-playable specs and isolated prototypes, with owner review prior to production. G03 and Dragon War I-III remain unchanged.
