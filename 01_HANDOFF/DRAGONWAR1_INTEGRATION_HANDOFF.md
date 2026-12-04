# DRAGON WAR I — V15 integration checkpoint

Owner-authorized integration branch: `integration/dragon-war-i-v15`.
Base: `project-zero-v6` at `de3d7c89d4d799d118b44590d49b8eaf1edf5cc0`.

## Actual checkpoint — 2026-12-04

001–005 imported from the exact V15-ledger package (OWNER_V13 source), with original engine and art retained. Shared adapters route actions through Host.dispatch, SaveStore, scoped audio, and a library-only Progress namespace. Campaign progress and historical browser keys are not migrated or erased.

Local Node: 31 core tests and 7 adapter tests PASS. Chromium actual PROJECT ZERO UI: 001 opened legally, two moves saved, library exit/re-entry restored 2/5, then legal UI actions reached success 5/5. Remaining UI, lifecycle, reward recovery, WebKit, device, audio audibility and screenshots are NOT_EXECUTED at this checkpoint. 002–005 runtime UI verification pending. 006–086 NOT_INTEGRATED. No independent acceptance implied.

Source 001–005: Drive `1iaYbOTel0cwRLJRp9LGOXKZqTKOw8yxc`, 56,815,695 bytes, SHA256 `57a42ff32269c8d509b76d9dbf67d1e3b98774ad88972c877ad7b02b3c4ef2cd`, CRC32 `ed05157e`; ZIP extraction and member CRC passed. The V15 ledger actually lists 19 source ranges, not 18. Preserve all ranges.

## Next concrete work

Finish real app UI checks for 001–005 before generalizing adapter design. Record visual evidence and test results. Build the 86-entry integration ledger with original station mappings and hidden 073/076. Import subsequent exact-ledger ranges in order after calibration. Preserve the owner's open defects and inactive rule studies.

GitHub writing is blocked by unavailable account authentication. Owner authorized Drive checkpoint delivery for later upload from another account. No remote push or PR exists yet. Use the packaged Git bundle/working source to resume, then push only this integration branch. Do not merge, publish, modify main or move Drive folders.


## Batch 002 checkpoint

001–010 now have adapters and each reached legal UI success inside PROJECT ZERO in Chromium. Partial state restored on reload in all ten. 001 also library exit/re-entry and success reload; native pointer drags passed in 002, 005 and 006 (006 then restored from drag state). 004 legal UI witness used keyboard accessibility controls, not a touch claim. Node now 44/44. 006–010 original engines are unchanged. No WebKit or physical iPhone run performed. Browser screenshots are actual 430×932 CSS viewport crops, not DPR3 evidence.

86-entry registry records original catalog visibility, source release, campaign/side station bindings and save keys; 033 and 052 have historical/catalog title differences flagged for source verification. 073, 076 remain owner-hidden; 063–067 retain secret access, 085 legacy-hidden-review. Neither campaign routes nor these original visibility flags changed.

Drive checkpoint 99ecb09: source ZIP `15yCDC-nVVhRB7vxUVg0ApAMLXngFoaGy`; incremental Git bundle `1YU8FFkhNaD1BRrWbarM3dWz5b9FYDOCY`. New checkpoint supersedes work contents without deleting prior checkpoint.

Next: import exact 011–015 OWNER_V13 package from V15 ledger; do not rescan archived sources. Calibration has partial browser coverage only. Complete missing mandatory cases while progressing; maintain honest matrix. 011–086 NOT_INTEGRATED.


## Batch 003 checkpoint

001–015 each reached legal UI win and partial reload inside PROJECT ZERO. Node 49/49. 011–015 exact OWNER_V13 package SHA256 and CRC matched V15. PUZZLE_REGISTRY.json is now consumed by runtime registration; no parallel activation list. All original source engines and definitions retained byte for byte. 014/015 journal adapters replay legal authored commands and derive victory from their engine, never a stored win flag. 012/013 state adapters retain check-to-win semantics.

Latest completed Drive checkpoint before this batch: ZIP `1A8sBc19PiAzZvPoqtBCaemc2RMAaa4OR`, Git bundle `1re64yu9m75EhmYIFPSRmxUjtPpped57x` at e5e4528. This batch is being checkpointed next.

Next exact source: 016–019 R04, Drive 1JpT6OJGIdgLDuSamwWujfFNRPPVcT9GN. 016–086 not integrated at this point. Required missing tests remain explicitly NOT_EXECUTED in the matrix. No push or PR, no independent acceptance.


## OWNER STOP — 2026-12-04 — authoritative latest instruction

The owner explicitly requested completion through 015 and a stop. Scope is now 001–015 only. Do not automatically continue 016–086. 016–019 source was downloaded and ZIP-verified before the stop, but no 016–019 engine, artwork, driver or activation was imported. It is not part of the production deliverable.

Closing verification: Node 50/50 PASS, including 86 unique identities, original hidden flags, all 15 registered driver loaders, source engine hashes and 132 imported asset hashes. Campaign route data is unchanged from the base commit. Legal UI win and partial reload passed in Chromium for all 15; 015 success also survived library exit, tab close and fresh tab open. This is not a full browser-process restart. Actual JPEG evidence included.

Unexecuted cases remain open: WebKit, physical iPhone, native DPR3, audible sound review, pointer cancellation, per-puzzle complete error/hint/reset matrix, repeated lifecycle/leak measurement, full browser restart and independent acceptance. Existing legacy saves were not migrated or removed. No PR or remote push has occurred.

### Resume from another GitHub account

1. Obtain repository q3ssem/Dabt at base de3d7c89d4d799d118b44590d49b8eaf1edf5cc0 (or a clone containing that commit).
2. Verify the delivered bundle with `git bundle verify <bundle>`.
3. Import only the integration branch with `git fetch <bundle> refs/heads/integration/dragon-war-i-v15:refs/heads/integration/dragon-war-i-v15`, then check out that branch. If the branch already exists, compare commits first; do not force-overwrite it.
4. Run `npm test` and `npm run test:dragonwar1`. Serve repository root over HTTP and open 03_APPLICATION/index.html. Use the actual central library interface.
5. When connected with write permission, push `integration/dragon-war-i-v15` and open a review PR against project-zero-v6. Do not merge or publish. Proposed PR text is in this folder.
6. The source ZIP is a portable snapshot, not a replacement for repository history. The Git bundle preserves the implementation commits and requires the stated base.

The owner has NOT authorized automatic continuation past 015 in the latest instruction.
