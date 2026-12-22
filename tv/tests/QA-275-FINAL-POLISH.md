# Majlis TV — final polish checkpoint

Candidate tested/reviewed: c3deef9382106f1eb65433c6d2be4ff3e6f90d56. Not a final release.

Changes: QR pairing entry PIN moved to URL fragment; legacy query PIN accepted and scrubbed after successful local save; redirect pages preserve fragment. Old QR URLs cannot retroactively remove PIN from the original HTTP request. Bank sync now checks live modal/view/owner/snapshot before read, after read, before write and after write, and prevents closed-view mutation/reopen. An already sent remote write cannot be undone by closing; next sync reconciles its result. Session persistence no longer swallows quota or ignored writes; logout only reports local clearing after verification. Cache revision 2.7.4-r3; 33 assets. No main or live database changes.

Executed checks:
- Exact repository r3 sw.js manually transferred to container, Git blob verified 82b11b6027cf8467b16f3347e0f3e474a4d9364e. Node 22 VM test with simulated caches/lifecycle passed cache inventory, scoped cleanup, unrelated cache preservation, query/fragment exclusion, bypass, status and failed-install previous cache preservation. Fixed mock Response cloning in repository test.
- Node URL check with the two pairing helper functions transcribed from the candidate passed new fragment, old query cleanup, invalid PIN and scheme rejection. Not a full app/browser test.
- V8 actual repository TweetNaCl, private-channel/private-link regression groups passed with deterministic test RNG. URL-only test section excluded from V8 (no URL API) and exercised separately in Node. Three application files parsed.
- Exact extracted syncBank function with mocked dependencies passed 11 cases: normal, close during digest/read/encrypt/write, owner change, bank change, replaced view, detached node, rollback, cancelled conflict. Close during write leaves local state unmodified but may have committed encrypted server data.
- Exact extracted client function with simulated HTTP/storage passed four storage/session cases: quota signin, ignored write, failed logout preserving session, successful logout. Added repeatable Node lifecycle test source, not directly run from cloned repo.

Blockers: GitHub DNS resolution unavailable in container; attempted actual Chromium against local HTTP fixture but browser returned ERR_BLOCKED_BY_ADMINISTRATOR. Full app WebKit/Chromium, real MQTT, live REST and physical devices remain unverified. Do not interpret unit tests as release acceptance. No old database removal or account deletion yet. Existing historical tests retained. Whole-repository orphan asset audit remains pending. Final publish withheld.
