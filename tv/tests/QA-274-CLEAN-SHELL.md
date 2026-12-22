# Majlis TV 2.7.4 — clean shell candidate

Verified candidate: fdce1688a46d142b3363901ac16ae5e13e9badd0

## Cleanup performed
- Consolidated 12 CSS source files into the two active surface stylesheets (remote/styles.css and tv/styles.css). Preserved the previous cascade order while replacing decorative gradients with solid theme variables. Retained active theme palettes, logo and functional status colors. Removed ten superseded stylesheet files from the branch and their HTML/cache references.
- Reduced the service worker inventory from 41 to 31 assets. All 31 paths were fetched successfully from the development branch. Updated the candidate version and cache key to 2.7.4, kept activation deferred until old pages close, and aligned cache and smoke regression expectations.
- Removed obsolete auto-sync UI flags, timers and no-op callbacks. Removed legacy plaintext cloud GET/PUT methods from the personal-bank client. Updated account session, lifecycle and live recovery test sources to use encrypted cloud methods. Renamed outdated redirect page titles.
- No regression tests or historical evidence deleted. No main changes, live data deletion or database schema removal in this cleanup.

## Executed verification
Actual branch core, question-studio, personal-bank and personal-bank test sources evaluated in an isolated V8 harness (test RNG and assertion adapter). All five existing test groups passed. Eight JavaScript sources parsed successfully. Legacy plaintext endpoint references absent from the bank client. Both final CSS files contain no gradients or external CSS asset imports. Both active HTML entry points reference only their local styles.css (plus existing external font). Cache inventory paths present, and removed CSS files confirmed by branch comparison.

## Remaining
The consolidation retains cascade rules, including overrides needed by the existing design. It is not a complete dead-CSS elimination proof. Repository-wide orphan binary asset enumeration, actual browser rendering, service-worker activation, encrypted REST integration and physical iOS/TV tests remain unexecuted. Old server bank tables/functions remain for the deployed old version; retire them only during coordinated cutover. Game transport is still not end-to-end encrypted. No publication or final release approval.
