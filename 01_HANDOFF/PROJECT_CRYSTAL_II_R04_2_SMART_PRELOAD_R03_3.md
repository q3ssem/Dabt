# SMART PRELOAD R03.3 — staged repair candidate
Base e6de6c2fb91e2687743cc9a2839039b8a7c3fc40. Owner preview and main not modified.
Verified actual classic root references and tracked legacy tree. Add runtime candidates from audio, treasure, legacy, watercolor, assessment, ds, motion, atheran; QA directories remain excluded except existing assessment engine. Icons referenced by HTML are not in tracked legacy root; not fabricated.
Importer reads existing verified caches on native offline, verifies exact URL, SHA-256/length and abort; online no-cache unchanged. Regression test added. SW generation bumped.
Offline audit reports independent world failures and checks visible classic play images. Native WebKit offline test unchanged.
Inventory must be generated from actual checkout; CI emits actual candidate even if committed inventory is stale and explicitly fails on mismatch. Do not deploy staging until generated manifest committed and CI passes. No offline or R04 certification claimed.

## Actual inventory from CI
Run 48129510123 job 147701568762 emitted all 50 parts; failed the intentional stale committed inventory gate, artifact upload succeeded. Reconstructed complete manifest, validated world totals, unique paths, SHA-256 metadata, shared references, and overlaps against package manifests. {"worlds":[{"id":"seas","files":360,"bytes":17714408},{"id":"brain","files":779,"bytes":36615151},{"id":"athran","files":787,"bytes":97047355}],"unique":1802,"bytes":150816114,"packageOverlaps":77,"parts":50}
The staged stale manifest is now replaced with actual generated data. Browser reruns pending; this is not a certification. R04 storage reduction remains pending.
