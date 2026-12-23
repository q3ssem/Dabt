// The music: her tune in the left ear, his in the right, and one ground under both. They begin together and stay in time. The files are made by classic/lab/gen/music.py
const PAD = .15, LEVEL = .31;
// for each chapter: [her, him, the ground, loudness, pace, clearness]
const MIX = { box: [.95, .4, .7, .98, 1, 5200], echo: [.85, .6, .7, .96, 1, 5200], song: [.45, .45, .5, 1.14, 1, 3000], light: [.75, .75, .8, .91, 1, 6000], letters: [1, .25, .7, .92, .94, 3600], scale: [.4, 1, .8, .89, .94, 3400], time: [1, 1, .6, .75, 1.03, 7500], dark: [.6, .7, 1, .85, .94, 2200], thread: [1, .7, .8, .82, 1, 6500], home: [.8, .8, .8, .87, 1, 5200], photo: [.8, .8, 1, .82, .97, 4200], last: [1, 1, 1, .76, 1, 9000] };
/** snd: the sound engine of the frame. on: may music play now */
export function music(snd, on) {
  let node = null, loading = null, mix = MIX.box, quiet = false; const now = () => snd.ctx.currentTime, ramp = (p, v, t = .6) => { p.cancelScheduledValues(now()); p.setTargetAtTime(v, now(), t); };
  const get = n => fetch(`sfx/${n}.mp3`).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).then(b => snd.ctx.decodeAudioData(b));
  const level = () => on() && !quiet ? LEVEL * mix[3] : 0, apply = (t = 1.2) => { if (!node) return; ramp(node.all.gain, level(), on() ? t : .12); node.g.forEach((g, i) => ramp(g.gain, mix[i], t)); ramp(node.low.frequency, mix[5], t); node.src.forEach(s => ramp(s.playbackRate, mix[4], .9)); };
  const build = ([duet, air]) => { if (node || !snd.ctx || snd.ctx.state === 'closed') return; const c = snd.ctx, all = c.createGain(), low = c.createBiquadFilter(), g = [0, 1, 2].map(() => c.createGain()), split = c.createChannelSplitter(2), src = [duet, air].map(b => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = PAD; s.loopEnd = b.duration - PAD; return s; }); all.gain.value = 0; low.type = 'lowpass'; low.frequency.value = mix[5]; g.forEach((x, i) => { x.gain.value = mix[i]; x.connect(low); }); src[0].connect(split); split.connect(g[0], 0); split.connect(g[1], 1); src[1].connect(g[2]); low.connect(all).connect(snd.bus); const t = c.currentTime + .08; src.forEach(s => { s.playbackRate.value = mix[4]; s.start(t, PAD); }); node = { all, low, g, src }; apply(2.2); };
  return {
    /** after the first touch. Loaded once, and never holds up the play */
    start() { if (!on() || node || loading || !snd.ctx) return; loading = Promise.all([get('duet'), get('air')]).then(build).catch(() => { loading = null; }); },
    set() { this.start(); apply(); }, scene(kind) { mix = MIX[kind] || MIX.box; apply(); }, hush(v) { quiet = v; apply(.2); },
    /** leans to the tune of the one who moved alone, and joins the two when they move together */
    lean([a, b]) { if (!node || !on()) return; const k = a === b ? [1.12, 1.12] : a ? [1.15, .5] : [.5, 1.15]; [0, 1].forEach(i => { const p = node.g[i].gain; p.cancelScheduledValues(now()); p.setTargetAtTime(mix[i] * k[i], now(), .18); p.setTargetAtTime(mix[i], now() + 1.6, 1.1); }); },
    duck(s) { if (!node || !on()) return; const p = node.all.gain; p.cancelScheduledValues(now()); p.setTargetAtTime(level() * .22, now(), .12); p.setTargetAtTime(level(), now() + s, .9); },
    close() { node?.src.forEach(s => { try { s.stop(); } catch {} }); node = loading = null; }
  };
}
