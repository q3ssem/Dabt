// PHOENIX III presentation layer for the 16 brain games (cover screen, shared sound effects).
// Presentation only: never touches a round's rules, scoring, timing, save data or results.
// - Cover: shown once when a game is opened, before its first round, never during a round.
// - Sound: enabled by default (player toggle, remembered on this device); effects fire only on a
//   live engine transition caused by the player, never on render/restore, never during
//   encoding or timed display phases, never before the result in timed modes. NG13 keeps its
//   own research tones; shared effects are silent there in audio-visual mode until the result.
import {PHOENIX} from './phoenix-manifest.mjs';
import {appendBounded} from '../03_APPLICATION/ui/efficiency.js';
import {loadExperience} from '../03_APPLICATION/experience/experience.mjs';
// UXE: a game whose Work cue set is owner-approved uses it for round start (entry) and result (finish); PHOENIX's
// own decisions below still decide WHEN, so encoding/exposure/timed phases stay silent. Others keep PHOENIX sfx.
let uxe=null;
const appSettings=()=>{try{const s=JSON.parse(localStorage.getItem('mindlab6:settings')||'{}');return {sound:s.sound!==false,effects:s.effects!==false}}catch{return {sound:true,effects:true}}};

const base = new URL('./', import.meta.url);
const SENSITIVE = new Set(['study', 'exposure', 'sequence', 'mask', 'motion', 'warmup']);
const SYSTEM = new Set(['tick', 'begin', 'cancel', 'exposureComplete', 'maskComplete', 'sequenceComplete', 'motionComplete', 'studyComplete']);
const SILENT_PLAY = new Set(['NG15']);              // vigilance task: no effects while driving
const NEUTRAL_RESULT = new Set(['NG15', 'NG24']);   // graded/estimate tasks: neutral end cue
const MOVE_ACTIONS = {NG08: new Set(['move'])};     // NG08 steps: neutral move only (NG-D3)

export function hasCover(id) { return Boolean(PHOENIX.covers?.[id]); }
export function coverUrl(id) { return hasCover(id) ? new URL(PHOENIX.covers[id], base).href : null; }

// Renders the game's start screen into root. The round is created only by onStart.
export function coverGate(root, id, title, onStart) {
  if (!hasCover(id)) { onStart(); return false; }
  const doc = root.ownerDocument;
  root.replaceChildren();
  root.dataset.phase = 'cover'; root.dataset.game = id;
  const h = doc.createElement('h2'); h.textContent = title;
  const fig = doc.createElement('figure'); fig.className = 'ng-cover';
  const img = doc.createElement('img');
  img.src = coverUrl(id); img.alt = ''; img.decoding = 'async'; img.width = 1024; img.height = 1536;
  fig.append(img);
  const b = doc.createElement('button');
  b.type = 'button'; b.className = 'action ng-cover-start'; b.dataset.action = 'cover-start'; b.textContent = 'ابدأ اللعب';
  b.addEventListener('click', () => onStart(), {once: true});
  root.append(h, fig, b);
  return true;
}

function storage() { try { return window.localStorage; } catch { return null; } }
const KEY = 'mindlab6:ng-sfx';

export function createSfx() {
  const doc = document;
  let on = true, current = null;
  try { on = storage()?.getItem(KEY) !== 'off'; } catch {}
  const fmt = (() => { const a = doc.createElement('audio'); return a.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'm4a'; })();
  const cache = new Map();
  const src = ev => PHOENIX.sfx?.[ev]?.[fmt] ? new URL(PHOENIX.sfx[ev][fmt], base).href : null;
  function el(ev) {
    if (!cache.has(ev)) { const u = src(ev); if (!u) return null; const a = new Audio(u); a.preload = 'auto'; cache.set(ev, a); }
    return cache.get(ev);
  }
  function stopFallback() { if (current) { try { current.pause(); current.currentTime = 0; } catch {} current = null; } }
  // Leaving a round or muting must also stop owner-approved audio delegated to UXE.
  function stop() { stopFallback(); uxe?.stop(); }
  function play(ev, id = null, round = null) {
    if (!on || !ev || doc.hidden) return null;
    if (id && uxe?.fromPhoenix(id, ev, round)) { stopFallback(); return ev; }
    const a = el(ev); if (!a) return null;
    // The fallback owns the next audible cue; stop the delegated clip before playing it.
    stop(); current = a;
    try { a.currentTime = 0; const p = a.play(); if (p?.catch) p.catch(() => {}); } catch {}
    return ev;
  }
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) stop(); });
  window.addEventListener('pagehide', stop);

  // Pure decision: which effect (if any) a player action may produce. Exported for tests.
  function decide(id, mode, type, before, after) {
    if (!before || !after || after.phase === 'cancelled') return null;
    if (before.phase !== 'done' && after.phase === 'done') {   // the result is reached (also by a timed tick)
      if (NEUTRAL_RESULT.has(id)) return 'round-end';
      return after.result?.correct ? 'correct' : 'wrong';
    }
    if (SYSTEM.has(type)) return null;
    if (before.phase !== 'play' || after.phase !== 'play') return null;   // encoding/timed phases stay silent
    if (mode === 'timed' || SILENT_PLAY.has(id)) return null;
    if (id === 'NG13' && mode === 'audio-visual') return null;
    if (MOVE_ACTIONS[id]) return MOVE_ACTIONS[id].has(type) ? 'move' : null;
    return 'select';
  }
  function roundStartFor(view) {
    if (!view || view.phase !== 'play' || view.mode === 'timed' || SILENT_PLAY.has(view.id)) return null;
    if (view.id === 'NG13' && view.mode === 'audio-visual') return null;
    return 'round-start';
  }
  const history = [];   // Most recent 512 QA events; never persisted
  const api = {
    decide, roundStartFor, history,
    get on() { return on; },
    after(type, before, after) {
      const ev = decide(after?.id, after?.mode, type, before, after);
      if (ev) appendBounded(history,{ev, id: after.id, mode: after.mode ?? null, type, from: before.phase, to: after.phase, audible: on});
      // Stable per-round identity, including rounds that start in a silent study phase.
      const roundKey = ['NG21','NG23'].includes(after?.id) ? (after?.round ?? after?.roundIndex ?? null) : (after?.seed ?? after?.round ?? after?.roundIndex ?? null);
      return play(ev, after?.id, roundKey);
    },
    roundStart(view) {
      const ev = roundStartFor(view);
      if (ev) appendBounded(history,{ev, id: view.id, mode: view.mode ?? null, type: 'new-round', from: null, to: view.phase, audible: on});
      return play(ev, view?.id, view?.round ?? view?.roundIndex ?? null);
    },
    stop,
    toggle(button) {
      on = !on; try { storage()?.setItem(KEY, on ? 'on' : 'off'); } catch {} if (!on) stop();
      if (button) { button.setAttribute('aria-pressed', String(on)); button.textContent = on ? 'المؤثرات: تعمل' : 'المؤثرات: مكتومة'; }
      if (on) for (const ev of Object.keys(PHOENIX.sfx ?? {})) el(ev);
    },
    mount(setup) {
      if (!setup || !Object.keys(PHOENIX.sfx ?? {}).length) return null;
      const b = doc.createElement('button');
      b.type = 'button'; b.id = 'sfx-toggle'; b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'المؤثرات: تعمل' : 'المؤثرات: مكتومة';
      b.addEventListener('click', () => api.toggle(b));
      setup.append(b); return b;
    },
  };
  return api;
}
export const sfx = createSfx();
if (typeof window !== 'undefined') loadExperience({settings: () => { const a = appSettings(); return {sound: a.sound && sfx.on, effects: a.effects}; }}).then(x => { uxe = x; }).catch(() => {});
