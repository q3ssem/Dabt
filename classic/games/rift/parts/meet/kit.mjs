// صوت القصة: مؤثرات من تسجيل ونغمات، على المحرك الواحد في ear.mjs. أساس ملفات الصوت هذا المجلد.
import { ear } from './ear.mjs';
const PAD = .15;

export function sound(files, base, get) {
  let ctx, out; const buf = {}, loops = {}, raw = Object.fromEntries(files.map(n => [n, fetch(new URL(`sfx/${n}.mp3`, base)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)])), on = () => ctx && !get().mute, loud = () => .9 * (get().loud ?? 1); let gone = false;
  /** تسكت أصوات هذا القسم وحده، ويبقى المحرك لمن بعده */
  const free = () => { for (const k of Object.keys(loops)) { try { loops[k].s.stop(); } catch {} delete loops[k]; } const o = out, c = ctx; ctx = out = undefined; if (!o) return; try { o.gain.setTargetAtTime(0, c.currentTime, .012); setTimeout(() => o.disconnect(), 80); } catch {} };
  const api = {
    get ctx() { return ctx; }, get out() { return out; },
    /** يتصل بمحرك يعمل ولا ينشئ محركًا، فيصلح في أي وقت */
    join(c = ear.ctx) {
      if (gone || get().mute || !c || c === ctx || c.state === 'closed') return; free(); ctx = c; const q = ctx.createDynamicsCompressor(); q.threshold.value = -10; q.ratio.value = 5; out = ctx.createGain(); out.gain.value = loud(); out.connect(q); q.connect(ctx.destination);
      files.forEach(async n => { const b = await raw[n]; if (b && !buf[n]) try { buf[n] = await c.decodeAudioData(b.slice(0)); } catch {} });
    },
    /** من لمسة مكتملة وحدها */
    wake(fresh) { if (!gone && !get().mute) try { api.join(ear.wake(fresh)); } catch {} }, set() { if (out) out.gain.setTargetAtTime(loud(), ctx.currentTime, .05); },
    cut(n, { at = 0, from = 0, len = .3, vol = .5, rate = 1, low = 14000, high = 50 } = {}) { if (!on() || !buf[n]) return; const t = ctx.currentTime + at, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; l.type = 'lowpass'; l.frequency.value = low; h.type = 'highpass'; h.frequency.value = high; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.setValueAtTime(vol, t + len * .45); g.gain.linearRampToValueAtTime(.0001, t + len); s.connect(l).connect(h).connect(g).connect(out); s.start(t, from, len * rate + .05); },
    /** صوت مستمر من تسجيل: v من 0 إلى 1 */
    loop(n, v, { vol = .7, rate = 1, low = 9000 } = {}) { if (!on() || !buf[n]) return api.stop(n); const t = ctx.currentTime; let x = loops[n]; if (!x) { if (v < .03) return; const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(), L = buf[n].duration - 2 * PAD; s.buffer = buf[n]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + L; l.type = 'lowpass'; g.gain.value = 0; s.connect(l).connect(g).connect(out); s.start(t, PAD + Math.random() * (L - .2)); x = loops[n] = { s, l, g }; } x.g.gain.setTargetAtTime(v < .03 ? 0 : vol * (.35 + .65 * v) * Math.min(1, v * 6), t, .035); x.s.playbackRate.setTargetAtTime(rate * (.8 + .3 * v), t, .07); x.l.frequency.setTargetAtTime(low * (.25 + .75 * v), t, .06); },
    stop(n) { if (ctx) for (const k of n ? [n] : Object.keys(loops)) { const x = loops[k]; if (!x) continue; const t = ctx.currentTime; x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .04); x.s.stop(t + .3); delete loops[k]; } },
    tone(f, len = .5, vol = .15, at = 0) { if (!on()) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); },
    seal() { api.tone(262, .5, .16); api.tone(392, .7, .12, .05); }, win() { [196, 247, 294, 392, 494].forEach((f, i) => api.tone(f, .9, .17, i * .12)); }, close() { free(); gone = true; }
  }; api.join(); return api;
}
