# Integrate DragonWar1 V15 puzzles 001–015 through PROJECT ZERO

Players can open the first 15 approved-source candidates from the central puzzle library, play through the existing Host, and restore their partial progress. Original engines, definitions and art are retained. Library achievements use the central Progress service with a separate namespace, preserving campaign progress and hidden access flags. PUZZLE_REGISTRY.json controls activation and records all 86 historical identities and original station bindings.

Validation: 50 Node tests passed. All 15 puzzles reached legal victory through the real application UI in Chromium and restored partial state on reload. 015 success also survived closing and reopening the tab. Source/asset hashes and actual UI JPEGs are included in 09_QA.

This is a partial integration candidate. WebKit, real-device/DPR3/audio tests, pointer cancellation, full per-puzzle mandatory cases, heap leak checks and independent acceptance remain open. 016–086 are not integrated. Owner requested a stop at 015. No merge or deployment requested.

Base branch: project-zero-v6. Compare branch: integration/dragon-war-i-v15.
