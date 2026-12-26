// A quiet tune written by code while it plays: a plucked string, a low breath under it, and each world with its own scale. No recordings.
import { settings } from './settings.js'; import { ear } from './ear.js';
// scales in cents, some with the quarter tones of their maqam; pace in notes a minute; low: the note everything returns to
const TUNE = { home: { s: [0, 200, 300, 500, 700, 800, 1000], low: 146.83, pace: 62 }, street: { s: [0, 200, 350, 500, 700, 900, 1050], low: 130.81, pace: 76 }, port: { s: [0, 200, 400, 500, 700, 900, 1100], low: 146.83, pace: 68 }, coast: { s: [0, 200, 300, 500, 700, 800, 1000], low: 123.47, pace: 58 }, city: { s: [0, 200, 350, 500, 700, 900, 1000], low: 146.83, pace: 72 }, house: { s: [0, 150, 300, 500, 700, 800, 1000], low: 146.83, pace: 60 }, shop: { s: [0, 100, 300, 500, 700, 800, 1000], low: 138.59, pace: 64 }, light: { s: [0, 200, 400, 700, 900], low: 164.81, pace: 74 } };
const hz = (t, k, oct = 0) => { const n = t.s.length, o = Math.floor(k / n); return t.low * 2 ** (oct + o + t.s[(k % n + n) % n] / 1200); };
/** the player of one tune on any audio context. fill(until) writes the notes that begin before that moment */
export function player(c, to, dice = Math.random) {
  const out = c.createGain(), dry = c.createGain(), wet = c.createGain(), room = c.createConvolver(), n = c.sampleRate * 2.4 | 0, echo = c.createBuffer(2, n, c.sampleRate); for (const ch of [0, 1]) { const a = echo.getChannelData(ch); for (let i = 0; i < n; i++) a[i] = (dice() * 2 - 1) * (1 - i / n) ** 3.2; }
  room.buffer = echo; dry.gain.value = .8; wet.gain.value = .34; out.connect(dry).connect(to); out.connect(room).connect(wet).connect(to);
  /* a string: a burst of noise that goes round and loses its edge each time */
  const string = f => { const N = Math.round(c.sampleRate / f), len = c.sampleRate * 2.6 | 0, b = c.createBuffer(1, len, c.sampleRate), a = b.getChannelData(0), ring = Float32Array.from({ length: N }, () => dice() * 2 - 1); for (let i = 1; i < N; i++) ring[i] = ring[i] * .45 + ring[i - 1] * .55; let p = 0; for (let i = 0; i < len; i++) { const q = (p + 1) % N; a[i] = ring[p]; ring[p] = (ring[p] * .52 + ring[q] * .48) * .9962; p = q; } let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); for (let i = 0; i < len; i++) a[i] *= .9 / top * Math.min(1, (len - i) / 4000); return { b, f: c.sampleRate / N }; };
  const strings = [110, 196, 330].map(string); let t = null, at = 0, k = 4, left = 0, breath = 0, dir = 1;
  const pluck = (f, when, v) => { const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(), w = strings.reduce((a, b) => Math.abs(Math.log(b.f / f)) < Math.abs(Math.log(a.f / f)) ? b : a); s.buffer = w.b; s.playbackRate.value = f / w.f; l.type = 'lowpass'; l.frequency.value = 900 + v * 3600; g.gain.value = v * .5; s.connect(l).connect(g).connect(out); s.start(when); };
  const pad = (f, when, len, v) => { for (const [m, d] of [[1, -3], [1, 4], [2, 0]]) { const o = c.createOscillator(), g = c.createGain(); o.type = m === 2 ? 'sine' : 'triangle'; o.frequency.value = f * m; o.detune.value = d; g.gain.setValueAtTime(.0001, when); g.gain.linearRampToValueAtTime(v * (m === 2 ? .35 : 1), when + len * .4); g.gain.linearRampToValueAtTime(.0001, when + len); o.connect(g).connect(out); o.start(when); o.stop(when + len + .1); } };
  return {
    world(id) { const v = TUNE[id] || TUNE.home; if (v === t) return; t = v; k = t.s.length; left = 0; }, from(x) { at = Math.max(at, x); breath = Math.max(breath, x); }, gain: out.gain,
    fill(until) {
      while (breath < until) { const len = 9 + dice() * 5; pad(hz(t, dice() < .72 ? 0 : 4, -1), breath, len, .05); breath += len * .72; }
      while (at < until) { // a phrase walks up or down a few steps, comes to rest on a true note, and is followed by silence
        const beat = 60 / t.pace, n = t.s.length; if (!left) { left = 5 + (dice() * 5 | 0); dir = k > n * 1.4 ? -1 : k < n * .5 ? 1 : dice() < .5 ? 1 : -1; }
        left--; const end = left === 0, step = dice() < .7 ? dir : dice() < .5 ? -dir : dir * 2; k = Math.max(1, Math.min(n * 2, k + step)); if (end) { const homeNote = Math.round(k / n) * n, fifth = homeNote + (homeNote > k ? -(n - 4) : 4); k = Math.abs(homeNote - k) <= Math.abs(fifth - k) ? homeNote : fifth; }
        const v = (end ? .62 : .4 + dice() * .25), when = at + dice() * .024; pluck(hz(t, k), when, v); if (end || dice() < .1) pluck(hz(t, k, -1), when + .012, v * .7); if (!end && dice() < .14) pluck(hz(t, k + dir), when + beat * .5, v * .6);
        at += end ? beat * (3 + (dice() * 3 | 0)) : beat * (dice() < .24 ? 2 : dice() < .3 ? .5 : 1);
      }
    }
  };
}
/* ---------- the tune of the app itself ---------- */
let c = null, p = null, out = null, timer = 0, now = 'home', playing = false, hers = false; const want = () => !hers && (settings.get('tune') === 'all' || settings.get('tune') === 'menu' && !playing) && settings.get('music') > 0 && !settings.get('muted') && !document.hidden, level = () => 1.6 * settings.get('music') ** 1.6;
export const music = {
  /** call it from a touch: phones let sound begin only then */
  wake() { if (!want()) return this.hush(); try { const e = ear.wake(); if (!e) return; if (c !== e) { c = e; out = c.createGain(); out.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; out.connect(k); k.connect(c.destination); p = player(c, out); p.world(now); p.from(c.currentTime + .3); } out.gain.setTargetAtTime(level(), c.currentTime, .6); timer ||= setInterval(() => { if (c?.state === 'running') { p.from(c.currentTime + .1); p.fill(c.currentTime + 1.6); } }, 400); } catch {} },
  hush() { if (!c) return; clearInterval(timer); timer = 0; const d = c, o = out; c = p = null; try { o.gain.setTargetAtTime(0, d.currentTime, .12); setTimeout(() => o.disconnect(), 700); } catch {} },
  /** own: the game has a tune of its own, and this one is silent while it is played */
  world(id, own) { now = id || 'home'; playing = now !== 'home'; hers = own === 'own'; p?.world(now); want() ? c || music.wake() : music.hush(); }, get on() { return c?.state === 'running'; }
};
settings.on(() => { if (c) want() ? out.gain.setTargetAtTime(level(), c.currentTime, .15) : music.hush(); else if (want()) music.wake(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) music.hush(); });
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, () => { if (!settings.get('muted')) ear.wake(); if (want() && c !== ear.ctx) music.wake(); }, { capture: true, passive: true });
