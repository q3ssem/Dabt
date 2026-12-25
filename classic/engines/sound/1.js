// sound/1: a small synthesiser woken by the first touch. A game brings its own voices and lays them over the common ones.
const door = self.door, off = () => door.settings.muted === true, loud = () => 1.15 * (door.settings.fx ?? .5) ** 1.6;
export const snd = {
  ctx: null, on: new Set(), get mute() { return off(); }, setMute(v) { door.set('muted', v); if (v) this.drop(); else this.wake(true); },
  /** this game falls silent; the engine itself is the app's and stays */
  drop() { for (const s of this.on) try { s.stop(); } catch {} this.on.clear(); try { this.out?.disconnect(); } catch {} this.ctx = null; },
  /** a voice that goes on until it is stopped: it must not outlive the game */
  keep(s) { this.on.add(s); s.onended = () => this.on.delete(s); return s; },
  wake(fresh) { if (!off() && !door.hand) try { this.join(door.ear.wake(fresh)); } catch {} },
  /** speak through the engine that already runs; this one may be called at any time, also when a finger only goes down */
  join(c = door.ear.ctx) {
    if (off() || door.hand || !c || c === this.ctx || c.state === 'closed') return;
    try {
      this.drop(); this.ctx = c; const l = c.createDynamicsCompressor(); l.threshold.value = -14; l.ratio.value = 8; this.out = c.createGain(); this.out.gain.value = loud(); this.out.connect(l); l.connect(c.destination);
      const n = c.sampleRate, b = this.noise = c.createBuffer(1, n, n), a = b.getChannelData(0); let s = 1; for (let i = 0; i < n; i++) { s = Math.imul(s, 1664525) + 1013904223 | 0; a[i] = s / 2147483648; }
    } catch {}
  },
  tone(f, to, len, at = 0, type = 'sine', vol = .25) { if (off() || !this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), v = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(this.out); o.start(t); o.stop(t + len + .02); },
  air(f, to, len, at = 0, vol = .3, q = .8) { if (off() || !this.ctx) return; const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), v = this.ctx.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(v).connect(this.out); s.start(t, (this.turn = (this.turn || 0) * 1.618 % .3 + .017), len + .05); },
  /** a soft voice that goes on and follows a speed: stone on stone, a hull through water */
  hum(f = 420, q = .7) { if (off() || !this.ctx) return { set() {}, stop() {} }; const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.value = f; v.gain.value = 0; s.connect(b).connect(v).connect(this.out); this.keep(s).start(); return { set: (a, w) => { if (c !== this.ctx) return; v.gain.setTargetAtTime(a, c.currentTime, .04); if (w) b.frequency.setTargetAtTime(w, c.currentTime, .05); }, stop: () => { try { v.gain.setTargetAtTime(0, c.currentTime, .05); s.stop(c.currentTime + .35); } catch {} } }; },
  tap() { this.tone(620, 450, .05, 0, 'triangle', .18); this.air(2700, 1400, .035, 0, .16); },
  wood(v = 1) { this.tone(196, 96, .12, 0, 'triangle', .36 * v); this.air(1100, 420, .06, 0, .2 * v); },
  no() { this.tone(300, 210, .18, 0, 'triangle', .26); this.tone(226, 168, .2, .09, 'triangle', .2); },
  chime(n = 0) { const f = [523, 587, 659, 784, 880, 988, 1175, 1319][n % 8]; this.tone(f, f, .55, 0, 'sine', .17); this.tone(f * 2.01, f * 2, .34, 0, 'sine', .07); this.tone(f * 3.98, f * 3.95, .12, 0, 'sine', .03); },
  win() { [523, 659, 784, 1047].forEach((f, i) => { this.tone(f, f, .6, i * .12, 'triangle', .22); this.tone(f * 2, f * 2, .32, i * .12, 'sine', .06); }); }
};
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, () => snd.wake(), { capture: true, passive: true });
addEventListener('pointerdown', () => snd.join(), { capture: true, passive: true }); door.init.then(() => snd.join());
document.addEventListener('visibilitychange', () => { if (document.hidden) snd.drop(); }); addEventListener('pagehide', () => snd.drop()); door.on('close', () => snd.drop()); door.on('settings', () => { if (snd.ctx) snd.out.gain.setTargetAtTime(loud(), snd.ctx.currentTime, .05); });
