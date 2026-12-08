# R04.0 PERFORMANCE MASTER R01
Base 5990a11ed37c1d6427f1e95d60a59a14e6a8a3fa. Prior WORLD MOTION R02 engine CI passed, browser jobs still running at start.
- Library resize observer, window/visual viewport resize events coalesced to one frame callback; cancel on route changes/background/pagehide/disposal. Mount/save-error immediate fit remains. CSS writes skipped when unchanged.
- NG15 timed driver reads full round view at the tick boundary, not each animation frame. Same frame timestamps, start-reset behavior, stepMs, action and tolerance; no scoring/clock changes.
- Brain presentation sound diagnostic trace capped at 512 recent events (not player scores or saved progress); avoid unbounded QA memory growth.
- Browser QA adds 30-frame interval samples per motion setting (median/p95/max). These are CI viewport measurements, not real iPhone or guaranteed FPS.
- No puzzle rules, package files, save data, art, main or official deployment changed. New tests and CI pending. The final QA pass and isolated preview remain gated on successful cumulative tests. Owner clock geometry backlog remains deferred.
