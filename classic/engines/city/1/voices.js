// city/1: voices of the city puzzles, laid over the synthesiser: recorded clips, a hum that follows a speed, a tap and a win.
import { snd } from '../../sound/1.js';
Object.assign(snd, {
  bufs: {}, // recorded or pre-rendered clips
  async clip(name) { if (!this.ctx) return null; return this.bufs[name] ||= (async () => { const raw = await (await fetch(`art/${name}`)).arrayBuffer(); return new Promise((ok, no) => this.ctx.decodeAudioData(raw, ok, no)); })().catch(() => null); },
  async play(name, v = 1) { const b = await this.clip(name); if (!b || this.mute) return null; const o = this.ctx.createBufferSource(), a = this.ctx.createGain(); o.buffer = b; a.gain.value = v; o.connect(a).connect(this.out); o.start(); const c = this.ctx; return { stop: (s = .05) => { try { a.gain.setTargetAtTime(0, c.currentTime, s); o.stop(c.currentTime + s * 6); } catch {} } }; },
  // one continuous voice whose level follows a speed (tyres, wind, water)
  hum(kind) { let v = null, off = false; const make = () => { const c = this.ctx, o = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); o.buffer = this.noise; o.loop = true; b.type = 'bandpass'; b.Q.value = kind === 'wind' ? 1.6 : .7; b.frequency.value = kind === 'wind' ? 700 : kind === 'water' ? 950 : 420; a.gain.value = 0; o.connect(b).connect(a).connect(this.out); this.keep(o).start(); v = { c, o, a, b }; };
    return { set: (n, f) => { if (off || !this.ctx || (!v && !n)) return; if (v?.c !== this.ctx) make(); v.a.gain.setTargetAtTime(n, v.c.currentTime, .05); if (f) v.b.frequency.setTargetAtTime(f, v.c.currentTime, .06); }, stop: () => { off = true; if (v) try { v.a.gain.setTargetAtTime(0, v.c.currentTime, .04); v.o.stop(v.c.currentTime + .3); } catch {} } }; },
  tap() { this.tone(520, 430, .05, 0, 'triangle', .16); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, .42, i * .11, 'triangle', .26)); }
});
export { snd };
