# MINDLAB VI — GOLDEN / Claude independent review intake R01

Status: PREPARED FOR REVIEW — NOT RELEASE APPROVED.
Baseline GOLDEN: 202bae0359d049df07296a2d258d2235ce83995c
Baseline tree: c786d6518563f91d838e21fcc7dc7e367d21ac97
Production main observed before preparation: 190874bc6c1c94d2945f0c417bea0298276fbcfb.
No merge to main, no production deployment. GOLDEN remains immutable for this handoff; work on the separate handoff branch.

## Inventory and verified checks
7156 tracked files, 662668228 bytes in baseline tree; recursive GitHub tree was not truncated.
85 package records in package manifest (not a count of distinct playable puzzles).
Package manifest: 2966 path references, 2654 unique; no missing paths or recorded byte-size discrepancies.
World offline manifest: 2582 path references, 2094 unique; no missing paths or recorded byte-size discrepancies.
Generation manifest: 212 file tuples, all paths and recorded sizes match Git tree; all 212 SHA-256 strings have valid syntax, but actual content hashes were not recomputed. 246 precache paths exist.
334 groups of identical Git blob IDs, 703 extra file paths, 38741515 bytes of repeated content. Retain pending reference graph and runtime review: identical content at different paths is not proof of dead files.
No push-triggered workflow runs returned for baseline SHA. This is not proof of CI success or absence of all tests. Browser test reports from Dot are historical evidence, not a fresh test of this candidate.
Baseline preview Vercel READY previously confirmed, not an independent runtime or iPhone pass.

## Cleanup scope
Remove only four generated CPython cache files under 09_PREVIEW_QA/__pycache__ (source .py files present, none referenced by checked manifests); retain mathematical proof .log files, source masters, historical comparisons, assets, and QA evidence. Ignore future __pycache__/ and *.pyc. Disable automatic Vercel Git deployments for this isolated handoff branch as well as original GOLDEN. Do not delete or rewrite historical Git objects.

## Review authority and outstanding scope
77 puzzles, 56 brain games (40 Classic, 16 Neurogenesis); P06 frozen; NG21/NG23 HOLD. Preserve P62 historical 192-board bank as isolated, no activation without owner approval. Last observed cumulative GOLDEN coverage 53/76 eligible puzzle packages; 23 outside that count. This is file-change coverage only, not artistic completion. Reconcile against full inventory; internal directory IDs are not P identifiers.

Exclusive approved art authority:
- W01 X2 R13.11 https://drive.google.com/drive/folders/1Bu3Ii6wCsvVAkVmCLmQR7ztBKtI2Ew4N
- W02 X1 R18C https://drive.google.com/drive/folders/1PnuS6ofC_hq96YndDsbfVjFQpXc68Vso
- W03 X1 R26 https://drive.google.com/drive/folders/1JOBC1OQSX0e6SCbDOQozEnx3nsBLty4K
- W04 SACRED BRAIN56 R08/R09 https://drive.google.com/drive/folders/1H2yWTXcVh08fjul-vSvMcTRu-qYyTGs_
- Central art https://drive.google.com/drive/folders/1AW2kYuyntQBUrMPjpypHbb3paIrldTlL
- Central engineering https://drive.google.com/drive/folders/1XxHkd3qbDboNW8uwZuMWB2ynCzU2QsnH
- UI https://drive.google.com/drive/folders/1IZKcgHumbhbnGwqobmKXzSwjcBk8nY1K
- Central memory R04.2 https://drive.google.com/file/d/1dUhFSfpWODvJxfBsI2rnzbEcVaaqXFu2/view

These are previously identified reference links, not freshly verified contents in this intake. Confirm per-puzzle latest owner-approved version and actual readiness. Do not treat folder-level handover as universal asset approval. No legacy visual substitutions, code-drawn replacement art, or new project. Preserve existing production engines, saves, banks and approved PNG masters; use WebP runtime. If new source unavailable, mark HOLD/GAP instead of silently substituting old art. P58 separate redesign not approved for merge. Compare latest approved workshop scene vs PLATINUM vs actual GOLDEN screenshots at identical state and viewport. Record asset source, binding and hashes, visual and interaction evidence separately.

## Claude independent audit order
1. Verify exact branch/SHA and regenerate inventory, dependency graph, content SHA-256, and missing/broken reference checks. Inspect large archival directories and duplicate paths without deleting until reference graph and browser regression checks prove safe.
2. Reconcile all 133 experiences with approved workshop references; classify complete/partial/gap/HOLD/frozen, including unchanged packages. Inspect UI, art, animation and audio; no acceptance by commit count.
3. Re-run Chromium and WebKit on actual production runtime: full stage/board win, invalid inputs, touch, navigation, save/reopen, upgrade and offline after browser shutdown, audio mute, reduce motion, three iPhone CSS viewport sizes 430x932, 390x844, 375x667. Real iPhone/Safari and audio listening require owner/physical-device verification; do not claim from emulation.
4. Make narrowly scoped fixes on the isolated handoff branch, preserve original GOLDEN. Commit each tested batch; retain QA evidence externally. Do not publish production, merge main, or change holds. Report independent findings and remaining blockers before owner acceptance.

No full clone, asset byte hashing, browser run, or independent visual comparison performed during this pre-handoff inventory.
