/* MINDLAB VI — CLASSIC BRAIN TRAINING bootstrap.
   The original «مختبر العقل» app (origin/main 190874b) runs unchanged next to it: same game code, rules,
   levels, statistics and save record (localStorage 'classic-brain:v1:progress'). This file only:
   1. picks the standard profile on first visit (the kid profile stays available from the app itself),
   2. hides the puzzles tab — those puzzles live in the MINDLAB VI library (no duplicates),
   3. opens a game directly from ?game=<id> using the app's own startRun(),
   4. adds a way back to the MINDLAB VI brain-games menu. */
(function () {
  'use strict';
  try { if (!localStorage.getItem('classic-brain:v1:mode')) localStorage.setItem('classic-brain:v1:mode', 'main'); } catch (e) {}
  // The 42 classic games restored by R03 (32 classic + 10 DX). Historically hidden games keep their rule.
  var CLASSIC = ['dual','juggle','crash','loci','faces','cards','mylist','pm','mmap','compass','nav','delay','fold','matrix','series','xw','hawk','piano','scene','symspan','glance','dd','racer','steps','radar','mot','conf','sw','brake','revspan','deduce',
    'dx_cargo','dx_pack','dx_sort','dx_route','dx_memory','dx_balance','dx_turn','dx_order','dx_signal','dx_search'];
  window.MINDLAB_CLASSIC_IDS = CLASSIC.slice();
  var css = '.tab[data-tab="puz"]{display:none!important}' +
    '.ml-classic-back{position:fixed;z-index:40;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));min-height:44px;min-width:44px;display:inline-flex;align-items:center;gap:4px;padding:0 14px;border-radius:22px;background:rgba(255,255,255,.92);color:#2f5c48;font:600 calc(14px * var(--ml-text-scale,1))/1 inherit;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.12)}' +
    'body:has(#play:not([hidden])) .ml-classic-back{display:none}' +
    /* CRYSTAL text size (set by ../03_APPLICATION/world-display.js from the shared MINDLAB VI settings):
       reading text only, never game boards */
    ':is(h1,h2,h3,p,small,label,figcaption,.rcard b,.rmeta,.eyebrow,.hello){zoom:var(--ml-text-scale,1)}' +
    ':is(h1,h2,h3,p,small,label,figcaption,.rcard b,.rmeta,.eyebrow,.hello) :is(h1,h2,h3,p,small,label,figcaption,b,.rmeta,.eyebrow){zoom:1}';
  function boot() {
    var st = document.createElement('style'); st.id = 'ml-classic-style'; st.textContent = css; document.head.appendChild(st);
    var a = document.createElement('a'); a.className = 'ml-classic-back'; a.href = '../NEUROGENESIS/index.html'; a.textContent = '‹ ألعاب العقل';
    a.setAttribute('aria-label', 'العودة إلى ألعاب العقل في MINDLAB VI'); document.body.appendChild(a);
    var id = new URLSearchParams(location.search).get('game');
    if (id && CLASSIC.indexOf(id) >= 0) {
      // The original app finishes its own setup after 'load', and some games (the level-based ones) get their
      // run function later still. Wait until the game is ready, open it, and re-open once if setup closed it.
      // Nothing is retried after the player has touched the screen.
      var touched = false; addEventListener('pointerdown', function () { touched = true; }, {once: true, capture: true});
      var ready = function () { return typeof startRun === 'function' && typeof GM !== 'undefined' && GM[id] && (typeof GM[id].run === 'function' || !!GM[id].quiz); };
      var playing = function () { var p = document.getElementById('play'); return p && !p.hidden; };
      var open = function () { try { startRun([id]); } catch (e) { console.warn('classic game did not open', id, e); } };
      var tries = 0, opened = 0;
      (function tick() {
        if (touched || opened > 1) return;
        if (playing() && opened) return;
        if (ready() && tries >= 1) { open(); opened++; }
        if (++tries < 27) setTimeout(tick, 300);
      })();
    }
  }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
