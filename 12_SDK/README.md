# MindLab 6 — Engine & Story SDK (TITAN R04.36–R04.43)

Developer tooling only. Nothing under `12_SDK/` or `12_STUDIO/` ships in a public release
(`11_MAINTENANCE/build-release.mjs` proves this on every build).

## Make a new engine
1. Write pure rules: `initial(level)`, `apply(state, action, level) -> {state, error?}`,
   `solved(state, level)`, `validate(state, level)`, optional `hintFor(state, tier, level)`.
2. Write a view: `render({root, state, level, send, status, doc})` and optional `css`
   (scoped automatically: each session renders inside its own shadow root).
3. `defineEngine({id:'pz_…', mechanics, resumePolicy, rules, view})` — the SDK supplies the Host
   contract (`mount/dispose/snapshot/dispatch/isSolved/serialize/restore/validateState/describe`).
4. Reuse `12_SDK/mechanics` where it fits (grid, toggle, rotation, swap/move, flow, path,
   matching pairs, slots, injected timers, state machines). Specialised logic stays specialised.
5. Run `runConformance(engine, {levels, solutionFor, doc})` in a browser: lifecycle, invalid actions,
   no early win, scripted solution wins, save/restore round trip, garbage state refused, 20 cycles
   without DOM leaks.

## Factory (templates + generated levels)
`node 12_SDK/factory/factory.mjs create --id pz_x --template toggle-grid --out <dir> --seed <seed>`
creates a self-contained package (SDK runtime vendored in), one story level (D8 target, needs human
calibration) and free levels, every one proven solvable/unique by the solver; the manifest is
computed from the real files. `verifyEnginePackage` re-checks bytes, duplicates, impossible and
ambiguous levels and replays the solver through the rules. The factory does not invent mechanics:
a new mechanic needs a new template with its own rules, solver and tests.

## Assets
`12_SDK/assets/asset-studio.mjs`: real PNG/JPEG/WebP/SVG header reading (verified against PIL on
634 R03 images), declared needs per engine, budgets, transparency, provenance. Placeholder or
programmatic art is never counted as final hand-drawn art.

## Stories
`createWorld()` (locked heroines رواء/نهى/ورد with original art blobs, places, timeline, secret
events) + `createStory({id, world})` → chapters, stations bound to engine ids, dialogue graphs,
map points, rewards. `build()` validates unlocks, rewards, characters, dialogue edges, continuity,
and simulates every dialogue path (unreachable nodes, dead ends, endings).

## Pipeline
`node 11_MAINTENANCE/pipeline.mjs` runs design → engine → levels → assets → story → tests → package →
cleanup → preview → review → approval record, and leaves the candidate at READY_FOR_OWNER_REVIEW.
Browser acceptance: `09_QA/titan_trials_qa.py`, studio: `09_QA/titan_studio_qa.py`.
