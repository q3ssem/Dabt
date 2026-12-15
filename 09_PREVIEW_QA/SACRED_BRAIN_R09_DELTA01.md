# SACRED BRAIN R09 — DELTA 01

Baseline `6fff38ea08ffe000ec88ec0a4077e6ec820adf52`. Documentation-only checkpoint; runtime unchanged.

- Original classic-play.js verified local Git blob `9d23e07e0aac5180a02829514b3bfb94c0462ad2`; candidate `892e84b3adb84c9e4a38f58986be2e389a2f0934`.
- Candidate explicitly disposes UXE (stop/endMeasurement/leave/release), cancels idle audio timeout, suppresses late ready/failure and releases late module loads; preserves measurement silence for late loads. Existing game rules, clocks, score and persistence not changed by candidate.
- Node syntax check and isolated mocked lifecycle 19/19 PASS. Not integrated browser or device QA. Runtime not installed; regenerate offline and boot manifests, validate changed paths, then test Chromium and WebKit before installation approval.
- Bundle (patch, original/candidate source, test, results, instructions and checksums): https://drive.google.com/file/d/1Zu_RHzLfSF4NEnw1yI8n60h78A1JTr7t/view ; SHA256 `1ca81afae3007f9ac7ed6fd845f644645ae3247c20b1c315974684177590e0bb` verified against Drive metadata.
- Juggle potential rendering hotspot: LEGACY_NEURO/legacy/deep.js D.attachCanvas fill performs per-ball Path2D, clipping, luminosity composition and atlas draw. Prior reported WebKit frame median 50ms / p95 55ms; cause unconfirmed. Profile A/B, preserve visual stimuli and native physics/timers, no claim of achieved 60 FPS or touch latency. Local git clone unavailable (DNS); no integrated browser tests run.
- NG21/NG23 remain COGNITIVE_HOLD; retain 54 non-held results, approved art and original engines. No main, production, Work or Codex.
