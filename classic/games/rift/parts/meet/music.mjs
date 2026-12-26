// موسيقى «موعد» و«قبل الموعد»: لكل فصل مقطوعته. ليان في القناة اليسرى وفادي في اليمنى ومرافقة مستقلة، متزامنة كلها. الملفات من gen/score.py وgen/music.py
const PAD = .15, HERE = import.meta.url;
// لكل فصل: [المقطوعة، ليان، فادي، المرافقة، العلو، الصفاء]. تعود مقطوعات من القصة الأولى في الثانية حيث يعود معناها
const MIX = {
  rain: ['rain', .95, .9, 1, .92, 12000], carry: ['home', .95, .95, 1, 1, 12000], lamp: ['lamp', 1, .85, 1, 1.05, 9000], pass: ['kitchen', .95, 1, 1, .97, 12000], apart: ['apart', 1, 1, 1, 1.12, 6500], crack: ['crack', .95, 1, 1.05, 1.05, 12000],
  box: ['duet', .95, .4, .7, .98, 5200], echo: ['duet', .85, .6, .7, .96, 5200], song: ['tape', .9, .9, .95, 1.05, 7500], light: ['glass', .95, .85, 1, .92, 12000], letters: ['apart', 1, .6, .9, 1.15, 5200], scale: ['duet', .4, 1, .8, .92, 3400],
  time: ['glass', .8, 1, 1.05, .92, 7000], dark: ['night', .95, .9, 1, 1.08, 6500], thread: ['lamp', 1, .9, .9, 1.02, 7500], home: ['kitchen', .8, .95, .75, .95, 2600], photo: ['night', .8, 1, 1, 1.05, 4200], last: ['last', 1, 1, 1, 1, 12000],
  pair: ['home', .95, .95, 1, .95, 12000], strip: ['lamp', .9, .95, 1, 1, 8000], tape: ['tape', 1, 1, 1, 1.05, 12000], dry: ['rain', 1, .95, 1, .95, 12000],
  epic: ['epic', 1, 1, 1, 1.12, 14000] // للحظات المحورية وحدها
};
/** snd من الهيكل. on هل الموسيقى مسموحة الآن */
export function music(snd, base, on) {
  let node = null, want = null, mix = MIX.box, home = mix, quiet = false; const now = () => snd.ctx.currentTime, ramp = (p, v, t = .6) => { p.cancelScheduledValues(now()); p.setTargetAtTime(v, now(), t); };
  /** المحرك قد يُستبدل بعد قفل الشاشة: ما بُني على القديم يُترك ويُبنى من جديد */
  const live = () => { if (node && node.c !== snd.ctx) { node.src.forEach(s => { try { s.stop(); } catch {} }); node = null; } return node; };
  let kept = null; const load = n => { if (kept?.n !== n) { const b = Promise.all(files(n).map(get)); kept = { n, b }; b.catch(() => { if (kept?.b === b) kept = null; }); } return kept.b; };
  const get = n => fetch(new URL(`sfx/${n}.mp3`, HERE)).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).then(b => snd.ctx.decodeAudioData(b)), files = n => n === 'duet' ? ['duet', 'air'] : [n + '_duet', n + '_air'];
  const level = () => on() && !quiet ? .5 * mix[4] : 0, apply = (t = 1.2) => { if (!live()) return; ramp(node.all.gain, level(), on() ? t : .12); node.g.forEach((g, i) => ramp(g.gain, mix[i + 1], t)); ramp(node.low.frequency, mix[5], t); };
  const drop = (n, t) => { if (!n) return; ramp(n.all.gain, 0, t); setTimeout(() => { n.src.forEach(s => { try { s.stop(); } catch {} }); n.all.disconnect(); }, t * 6000); };
  const build = (name, [duet, air]) => {
    const c = snd.ctx, all = c.createGain(), low = c.createBiquadFilter(), g = [0, 1, 2].map(() => c.createGain()), split = c.createChannelSplitter(2), pan = v => { if (!c.createStereoPanner) return low; const p = c.createStereoPanner(); p.pan.value = v; p.connect(low); return p; };
    const src = [duet, air].map(b => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = PAD; s.loopEnd = b.duration - PAD; return s; }); all.gain.value = 0; low.type = 'lowpass'; low.frequency.value = mix[5]; g.forEach((x, i) => { x.gain.value = mix[i + 1]; x.connect(i < 2 ? pan(i ? .3 : -.3) : low); });
    src[0].connect(split); split.connect(g[0], 0); split.connect(g[1], 1); src[1].connect(g[2]); low.connect(all).connect(snd.out); const t = c.currentTime + .08; src.forEach(s => s.start(t, PAD)); node = { c, name, all, low, g, src }; apply(1.6);
  };
  /** يحمّل مقطوعة الفصل وحدها، ويخفت القديمة حين تجهز الجديدة */
  const tune = () => { live(); const n = mix[0]; if (!on() || !snd.ctx || node?.name === n || want === n) return; want = n; load(n).then(b => { if (want !== n) return; want = null; if (!snd.ctx || snd.ctx.state === 'closed' || mix[0] !== n) return tune(); drop(node, .5); node = null; build(n, b); }).catch(() => { if (want === n) want = null; }); };
  const go = m => { mix = m; if (want && want !== mix[0]) want = null; tune(); if (node?.name === mix[0]) apply(); };
  /** الحوار يبدّل المقطوعة مؤقتًا، وبلا اسم تعود مقطوعة الفصل */
  snd.turn = k => go(MIX[k] || home);
  return {
    /** بعد أول لمسة. التحميل لا يؤخر اللعب */
    start() { tune(); }, set() { tune(); apply(); }, scene(kind) { go(home = MIX[kind] || MIX.box); }, hush(v) { quiet = v; apply(.2); },
    /** يميل إلى لحن من تحرك وحده، ويجمعهما حين يتحركان معًا */
    lean([a, b]) { if (!live() || !on()) return; const k = a === b ? [1.12, 1.12] : a ? [1.15, .5] : [.5, 1.15]; [0, 1].forEach(i => { const p = node.g[i].gain; p.cancelScheduledValues(now()); p.setTargetAtTime(mix[i + 1] * k[i], now(), .18); p.setTargetAtTime(mix[i + 1], now() + 1.6, 1.1); }); },
    duck(s) { if (!live() || !on()) return; const p = node.all.gain; p.cancelScheduledValues(now()); p.setTargetAtTime(level() * .22, now(), .12); p.setTargetAtTime(level(), now() + s, .9); },
    close() { want = kept = null; mix = []; node?.src.forEach(s => { try { s.stop(); } catch {} }); node = null; }, get state() { return { name: node?.name, want, gain: node?.all.gain.value }; }
  };
}
