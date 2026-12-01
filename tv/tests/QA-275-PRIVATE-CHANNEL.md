# Majlis TV 2.7.5 development — private channel candidate

Candidate 0be7bcdf5766f4899647ec2d25d7fdd087c069f2; not released.

## Executed
Actual repository TweetNaCl, sec.js, private-channel.js and private-channel.js regression source ran in an isolated V8 harness using deterministic test-only random bytes and a minimal assertion adapter. All assertions passed. Cryptographic operations used the actual Ed25519 signatures, X25519 and authenticated XSalsa20-Poly1305 implementation. Cases: trusted signed key announcement, wrong identity/device/instance rejection, all-zero X25519 shared secret rejection, private Arabic answer and TV state, wrong recipient, authenticated metadata and ciphertext tampering, duplicate detection, out-of-order acceptance, 128-sequence replay window, older replay rejection, payload limit and key closure. This is not a real network, browser, OS randomness or device test.

## Integration requirements
The standalone module is intentionally not loaded by the active pages or service worker yet. Existing live game transport remains signed v3 cleartext over WSS. Do not claim active game E2EE.
- Bind announcements to already verified TV/device identities and existing room/connection instance. QR fingerprint remains essential on first connection; a manual room-code-only connection does not authenticate a new TV against an active impostor.
- Separate public discovery from private state. Discovery must omit player names, questions, scores, bank contents and entry PIN. Send hello/entry PIN only through the encrypted pairwise channel.
- Gate peer approval on existing host/entry policy. No cleartext fallback once a private session is selected. Distribute private state only to approved devices; preserve host permissions and game-engine checks.
- Retransmit the identical encrypted envelope for a retry; duplicate must not execute twice. Retain application request-ID dedup and timestamp/session checks. Sequence replay protection is per peer and bounded; key refresh/reload must be authenticated and cannot reuse old envelopes. Verify rekey, host approval, rejection, reconnect and key replacement policy before wiring.
- Per-recipient state encryption increases traffic; verify normal family-sized sessions on actual browsers and hardware without pressure tests. Maintain current question size limits or explicitly adjust them for encoded overhead.
- Public routing metadata remains visible; compromised or approved malicious endpoints can read their own decrypted payloads. Encryption does not replace server access control.

## Cleanup
Added read-only clean-shell regression checking 31 active assets, removed stylesheet paths, HTML dependencies, obsolete backgrounds/transport and unlisted visual/audio assets. Full directory enumeration and this Node filesystem test are not executed: container GitHub DNS failed and connector has no tree-read capability. Previously verified active asset inventory remains 31/31. No guessed orphan deletion.
No new live Supabase changes, no account deletion, no main publication. Old database path remains until coordinated replacement. Browser and physical device acceptance pending.
