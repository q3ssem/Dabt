'use strict';
/* MINDLAB VI — CLASSIC BRAIN TRAINING: the original pwa.js registered its own service worker (sw.js).
   Inside MINDLAB VI the root service worker owns offline caching, so registration is not repeated here.
   The same window.mindlabOffline interface is kept so the original app code calls it safely. */
window.mindlabOffline = {warmPuzzle() {}, rememberPuzzle() {}, prepareAll() {}};
