# CELESTIAL UI — RC6 candidate / batch 01
Base: RC4 fcd3d779be6c746091507c904103b96be9661961.
Scope: main application chrome only (not puzzle engines or story mechanics).
Changes: home hierarchy and real resume, five-column navigation with functional outline icons and preserved language labels, larger accessible typography, chapter and station cards, library/search, settings, journal and progress surfaces; cream/ink/sage palette; high contrast and reduced motion.
No chapter art was approved in presentation.json; no invented chapter imagery or gameplay art is promoted. Home illustrations and approved covers remain an art-production task.
QA: dedicated browser script 09_PREVIEW_QA/celestial_ui.py added; no successful browser run or physical iPhone approval claimed in this report. Existing integration tests must pass. RC4, main, permanent link, engine and save contracts unchanged. Candidate only.

## Batch 02 — transparent icon polish
Reuses 12 existing WebP art assets, verified to have the WebP alpha flag (not a visual approval). No art bytes are copied or altered. Nav: lamp/compass/book/butterfly/tools; home: book/butterfly/key/scroll/shell; library: abacus/astrolabe/shell/casket/mirror/key. Chapter icons are decorative symbols, not approved chapter covers. Removed opaque card fills and active nav block; preserved labels, focus, fallback SVGs, and touch targets. Added QA checks for actual image decoding and transparent chrome; current batch awaits CI and visual review. Batch 01 CI 47607262158 completed successfully. No engine or save changes.

## R02 hotfix — icon visibility
CI 47610448604 failed in both browsers at the assertion that no SVG fallback is visible after artwork loads. The preceding five suites passed in both browsers. Corrected the SVG hidden attribute (SVGElement does not implement HTMLElement.hidden), hide pending artwork, retain the fallback on failed loads, and use retrying Playwright assertions for actual rendered visibility. Added an isolated image-failure/navigation regression. Full CI rerun required; no success claimed yet. No engine, save, story or main changes.

## SACRED OVERDRIVE — batch 03
Reworked home composition as a light paper vignette using the existing compass, scroll and lamp. Reworked campaign as an illustrated atlas with larger detached symbolic art, not approved covers; museum uses three existing decorative symbols and retains truthful empty-state text. Progress uses the original read-only library projection. Added four original alpha WebP references (lighthouse, gate, quill, goblet) from NG R01, verified headers. No new art bytes, no gameplay changes, no new route or rewards, no story edits. Added real browser assertions for image visibility, text/vignette separation, and honest museum empty states. Candidate only; previous hotfix run 47612330616 still in progress at time of commit; this batch requires own CI and physical-device/visual approval.
