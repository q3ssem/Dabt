# G03-R04.02 — save ownership

- Legacy/library calls `new SaveStore(storage)` keep the exact schema-1 bytes and key `mindlab6:pz_...`.
- `SaveStore.forStation(storage, approvedBinding)` creates an isolated schema-2 store bound to scope, chapter, station, binding revision, runtime ID and runtime version. Key components are individually encoded. No fallback to legacy, no implicit migration or deletion.
- A copied or stale envelope from another owner is rejected. Ownership is a consistency boundary, **not** cryptographic authentication of browser localStorage or proof of owner approval. Trusted binding resolution is still required.
- Host can use a scoped store through its existing save service. Station completion/reward issuance is not wired; never configure a station Host with library Progress. The next increment must define a trusted completion receipt path and recovery without duplicated rewards.
- Production journey bindings remain empty; app routes, puzzle assets, R03 deployment and other branches unchanged.
- Ten new cases, expected core 61 and lab 16. CI pending when committed. Physical device and cross-tab transactional semantics not claimed.
