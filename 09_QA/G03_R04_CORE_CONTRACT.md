# G03-R04 — runtime compatibility increment 01

Scope: central core only. Reference combined R03 95b9326bd62f1687e7c91aec5052665bb22d8238; its proven Host and Progress implementations are adopted byte-for-byte. No puzzle or application imports, no change to the deployed preview, main, or workshop refs.

- Host exposes an immutable per-session dispatch capability. It delegates through the existing dispatch/checkpoint path; before mount or after expiry it rejects. SaveStore and Progress remain private.
- Progress accepts optional namespace, retaining the default `mindlab6:progress:v1` and the existing library key `mindlab6:progress:dragonwar1-library:v1`. No migration, deletion, or automatic merging of records.
- SaveStore key and serialization, pendingCompletion behavior, Registry, Scope and AudioService unchanged. Namespacing Progress does **not** isolate the saved state of a shared runtime ID in two contexts. Separate station receipt and save ownership contract remains a future gate.
- Cleanup errors are intentionally not swallowed: abort, dispose remaining resources, release roots, revoke old dispatch. R03 clue-tree adapter fix stays in its owning branch.
- Eight targeted tests plus existing 43 core tests. CI required; physical device and real-content integration not claimed.
- Future: same-key concurrent writer semantics, namespace validation robustness, context-specific saves and trusted station receipts; no automatic unlocks.
