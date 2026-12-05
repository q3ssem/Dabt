# G03-R04.05–07 — Resource lifecycle and pressure QA
- Scope keeps read-only ownership counts by resource kind, releases listeners using their original capture flag, supports dedicated observer, WAAPI animation and Blob URL ownership, and preserves LIFO cleanup plus aggregate errors. Release functions remain idempotent; no global browser or application storage deletion.
- Host diagnostics expose only mounted state and current registered resource counts, never identity or save contents. Old drivers remain compatible. This cannot track resources created outside Scope or browser internal caches.
- Audio stops on pagehide/visibility loss and does not auto-resume on pageshow. Existing audio lease logic retained. No new music, mixer, volume UI or reduced-motion preferences in this increment; those remain future contracts.
- Twelve new Node cases, including 250 synthetic session replacements and failure paths. Existing browser_qa.py expanded with 100 synthetic real-DOM cycles per engine, actual WAAPI, MutationObserver, Blob URL revocation samples, listener/timer/frame cleanup and mock media lifecycle. Mount p50/p95 are fixture observations only, not performance budgets or actual engine benchmarks.
- Previous CI 47496599561: 91 core +16 lab, both browsers passed. Expected now 103 core +16 lab. CI pending.
- Not measured: actual JS heap/native memory, physical iPhone, audible audio, full R03 puzzle pressure or adoption of new Scope methods by existing engines. Package 2 cannot be declared fully closed until appropriate real-content/device evidence. No production wiring, no change to R03 or main.

## QA correction
Run 47498347020: 103 core + 16 lab pass; both browsers failed `blob URL retained`. The fixture passed the `{url,release}` object rather than its URL string to fetch. Corrected to `.url`; require readable contents before closing, then a rejected fetch afterwards. This is a test correction, not proof of lifecycle success. Await rerun.
