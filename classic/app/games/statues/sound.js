// Stone from real recordings (where they come from is in log.md). Speed and weight move the recording moment by moment.
const door = self.door;
const PAD = .15, LEN = { scrape: 5.9236, grind: 4.5749 }, NAMES = ['scrape', 'grind', 'hit', 'rocks'];
const raw = Object.fromEntries(NAMES.map(n => [n, fetch(`sfx/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error(n))).catch(() => null)]));
export function createSound() {
  let ctx, out, loop = null, spin = null; const buf = {};
  async function setup() {
    const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 5; c.attack.value = .004; out = ctx.createGain(); out.gain.value = .6 * (door.settings.fx ?? .5) ** 1.6; out.connect(c); c.connect(ctx.destination);
    await Promise.all(NAMES.map(async n => { const b = await raw[n]; if (b) try { buf[n] = await ctx.decodeAudioData(b.slice(0)); } catch {} }));
  }
  const on = () => ctx && !door.settings.muted; door.on('settings', () => { if (out) out.gain.setTargetAtTime(.6 * (door.settings.fx ?? .5) ** 1.6, ctx.currentTime, .05); });
  // this puzzle falls silent; the engine is the app's and stays
  const drop = () => { for (const x of [...(loop || []), ...(spin ? [spin] : [])]) try { x.s.stop(); } catch {} try { out?.disconnect(); } catch {} ctx = null; out = null; loop = spin = null; }; document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); }); door.on('close', drop);
  /** a short piece of a recording */
  const cut = (n, { at = 0, from = 0, len = .3, vol = .5, rate = 1, low = 14000, high = 60 } = {}) => {
    if (!buf[n]) return; const t = ctx.currentTime + at, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; l.type = 'lowpass'; l.frequency.value = low; h.type = 'highpass'; h.frequency.value = high;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.setValueAtTime(vol, t + len * .45); g.gain.linearRampToValueAtTime(.0001, t + len); s.connect(l).connect(h).connect(g).connect(out); s.start(t, from, len * rate + .05);
  };
  const tone = (f, to, len, vol, at = 0, type = 'sine') => { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
  const any = () => .2 + Math.random() * 4;
  return {
    wake(fresh) { if (!door.hand && !door.settings.muted) try { this.join(door.ear.wake(fresh)); } catch {} },
    join(e = door.ear.ctx) { if (door.hand || door.settings.muted || !e || ctx === e) return; drop(); ctx = e; setup(); },
    /** v: speed from 0 to 1, w: the statue's weight */
    scrape(v, w) {
      if (!on()) return this.stop(); const t = ctx.currentTime;
      if (!loop) {
        if (!buf.scrape) return;
        const mk = n => { const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + LEN[n]; l.type = 'lowpass'; l.frequency.value = 900; g.gain.value = 0; s.connect(l).connect(g).connect(out); s.start(t, PAD + Math.random() * (LEN[n] - .2)); return { s, l, g }; }; loop = [mk('scrape')];
        cut('hit', { from: .01, len: .11, vol: .3, rate: .8 / w ** .3, low: 2600 }); // the moment the stone breaks loose
      }
      for (const x of loop) { x.g.gain.setTargetAtTime(v < .02 ? 0 : (.2 + .62 * v) * Math.min(1, v * 7) * w ** .4, t, .028); x.s.playbackRate.setTargetAtTime((.74 + .34 * v) / w ** .55, t, .06); x.l.frequency.setTargetAtTime(1300 + 8200 * v, t, .05); }
    },
    /** the lamp turning: stone grinding slowly, its voice from its speed */
    turn(v) {
      if (!on() || !buf.grind) return; const t = ctx.currentTime;
      if (!spin) { if (v < .02) return; const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf.grind; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + LEN.grind; l.type = 'lowpass'; l.frequency.value = 700; g.gain.value = 0; s.connect(l).connect(g).connect(out); s.start(t, PAD + Math.random() * (LEN.grind - .2)); spin = { s, l, g }; cut('hit', { from: .01, len: .16, vol: .4, rate: .62, low: 1900 }); }
      spin.g.gain.setTargetAtTime(v < .02 ? 0 : (.25 + .6 * v) * Math.min(1, v * 6), t, .04); spin.s.playbackRate.setTargetAtTime(.56 + .26 * v, t, .09); spin.l.frequency.setTargetAtTime(700 + 2600 * v, t, .07);
    },
    stop() { if (!ctx) return; if (spin) { const t = ctx.currentTime; spin.g.gain.cancelScheduledValues(t); spin.g.gain.setTargetAtTime(0, t, .04); spin.s.stop(t + .3); spin = null; } if (!loop) return; const t = ctx.currentTime; for (const x of loop) { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .035); x.s.stop(t + .28); } loop = null; },
    settle(w) { if (on()) { cut('hit', { from: .02, len: .26, vol: .5, rate: 1.05 / w ** .5, low: 3600 }); cut('scrape', { from: any(), len: .09, vol: .28, rate: .7, low: 3000 }); } },
    wall(w, p = 1) { if (on()) { cut('hit', { len: .85, vol: .45 + .7 * p, rate: 1 / w ** .5 }); cut('rocks', { at: .1, len: .7, vol: .55 * p, rate: .95 + Math.random() * .2, high: 200 }); } },
    stuck(w) { if (on()) { cut('grind', { from: any(), len: .14, vol: .75, rate: .72 / w ** .4, low: 2400 }); cut('hit', { from: .02, len: .16, vol: .35, rate: .85 / w ** .4, low: 1800 }); } },
    ratchet() { if (on()) cut('hit', { from: .02, len: .08, vol: .2, rate: .8, low: 1700 }); },
    lamp() { if (on()) { cut('hit', { len: .6, vol: .8, rate: .72, low: 4200 }); cut('rocks', { at: .07, len: .35, vol: .25, rate: .9, high: 200 }); tone(150, 92, .3, .3, 0, 'triangle'); } },
    gate(open) { if (on()) { cut('grind', { from: any(), len: .42, vol: .95, rate: open ? .92 : .8, low: 2800 }); cut('hit', { at: .34, len: .6, vol: open ? .5 : .95, rate: open ? 1.1 : .85 }); } },
    seal() { if (on()) { tone(196, 196, .5, .2, 0, 'triangle'); tone(294, 293, .6, .13, .03); cut('hit', { from: .02, len: .2, vol: .3, rate: 1.3 }); } },
    win() { if (on()) { [147, 196, 247, 294, 392].forEach((f, i) => { tone(f, f, .9, .18, i * .13, 'triangle'); tone(f * 2, f * 2, .6, .05, i * .13); }); cut('grind', { from: any(), len: 1, vol: .5, rate: .7, low: 2500 }); cut('hit', { at: .85, len: .85, vol: .7, rate: .8 }); } }
  };
}
