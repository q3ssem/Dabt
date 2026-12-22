// صوت الحجر: خليط يُخبز مرة واحدة، ثم يتبع سرعة التمثال ووزنه لحظة بلحظة.
export function bake(ctx) {
  const sr = ctx.sampleRate, n = sr * 2 | 0, make = f => { const b = ctx.createBuffer(1, n, sr), a = b.getChannelData(0); f(a); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) a[i] *= .9 / m; return b; };
  // هدير الكتلة: ضجيج بني، بدايته ونهايته ملتحمتان
  const rumble = make(a => { let y = 0; const raw = new Float32Array(n + sr / 5 | 0); for (let i = 0; i < raw.length; i++) { y = (y + (Math.random() * 2 - 1) * .05) * .994; raw[i] = y; } const f = raw.length - n; for (let i = 0; i < n; i++) a[i] = i < f ? raw[i] * (i / f) + raw[n + i] * (1 - i / f) : raw[i]; });
  // حبيبات الاحتكاك: مئات الكشطات القصيرة بترددات حجر مختلفة، على دفعات تلتصق وتنزلق
  const grit = make(a => { let t = 0; while (t < n) { const stick = .35 + .65 * Math.abs(Math.sin(t / n * Math.PI * 9)), f = 260 + Math.random() ** 2 * 1900, len = sr * (.006 + Math.random() * .03), g = stick * (.25 + Math.random() * .75); let lp = 0, bp = 0; const w = 2 * Math.sin(Math.PI * f / sr); for (let i = 0; i < len * 3; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / len * 2.2); lp += w * bp; bp += w * (x - lp - bp * .55); a[(t + i | 0) % n] += bp * g; } t += sr * (.002 + Math.random() * .010); } });
  return { rumble, grit };
}
export function createSound(get) {
  let ctx, out, buf, noise, loop = null;
  const hit = (f, to, len, vol, at = 0, type = 'sine') => { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
  const crack = (f, len, vol, at = 0, q = .9) => { const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf.grit; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 1.5, len + .02); };
  const on = () => ctx && !get().mute;
  return {
    wake() { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 6; out = ctx.createGain(); out.gain.value = .95; out.connect(c); c.connect(ctx.destination); buf = bake(ctx); } if (ctx.state !== 'running') ctx.resume(); } catch {} },
    /** v من 0 إلى 1، وw وزن التمثال */
    scrape(v, w) {
      if (!on()) return this.stop(); const t = ctx.currentTime;
      if (!loop) { const mk = (b, type, f, q) => { const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(t, Math.random()); return { s, k, g }; }; loop = { a: mk(buf.rumble, 'lowpass', 430, .8), b: mk(buf.grit, 'bandpass', 700, .5) }; }
      const { a, b } = loop; a.g.gain.setTargetAtTime(v * 1.1 * w, t, .035); b.g.gain.setTargetAtTime(v ** .8 * .8, t, .025); b.s.playbackRate.setTargetAtTime((.62 + v * .55) / w ** .5, t, .05); b.k.frequency.setTargetAtTime((480 + v * 900) / w ** .6, t, .05);
    },
    stop() { if (!loop) return; const { a, b } = loop, t = ctx.currentTime; loop = null; for (const x of [a, b]) { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .03); x.s.stop(t + .25); } },
    settle(w) { if (on()) { hit(210 / w, 95, .18, .55); crack(420, .12, .5); } },
    wall(w, p = 1) { if (on()) { hit(230 / w, 70, .3, .85 * p); hit(420 / w, 230, .09, .4 * p, 0, 'triangle'); crack(900, .16, .9 * p); crack(1700, .05, .5 * p, .015); for (let i = 0; i < 4; i++) crack(1500 + i * 350, .03, .22 * p, .09 + i * .055 * (1 + Math.random())); } },
    stuck(w) { if (on()) { crack(360, .13, .75); hit(190 / w, 120, .12, .4); } },
    ratchet() { if (on()) { hit(1250, 900, .035, .13, 0, 'square'); hit(2900, 2500, .05, .06); crack(2300, .03, .3, 0, 2); } },
    lamp() { if (on()) { hit(330, 240, .16, .24, 0, 'triangle'); hit(990, 940, .3, .07); crack(1600, .06, .35); } },
    gate(open) { if (on()) { for (let i = 0; i < 6; i++) crack(open ? 420 + i * 70 : 840 - i * 70, .1, .65, i * .055); hit(open ? 95 : 130, open ? 70 : 40, .3, .7, .33); } },
    seal() { if (on()) { hit(196, 196, .5, .22, 0, 'triangle'); hit(294, 293, .6, .14, .03); crack(600, .1, .3); } },
    win() { if (on()) { [147, 196, 247, 294, 392].forEach((f, i) => { hit(f, f, .9, .2, i * .13, 'triangle'); hit(f * 2, f * 2, .6, .06, i * .13); }); crack(300, .7, .5); hit(70, 38, .8, .7); } }
  };
}
