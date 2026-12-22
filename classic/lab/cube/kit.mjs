// هيكل مشترك لألغاز المختبر: الشاشة، المراحل، الحفظ، التلميح، الصوت. نسخة مستقلة داخل مجلد كل لغز.
const PAD = .15, VW = 430;
const svg = d => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const I = { undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', reset: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5', hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z', solve: 'M7 4.5v15l12-7.5z', on: 'M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6', off: 'M4 9.5h4L13 5v14l-5-4.5H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2', moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' };
const CSS = `
.lab{--ink:#2a2119;--bg:#ddd;--pane:#fffaf0;--sea:#0e6a74;--on:#fff;position:fixed;inset:0;overflow:hidden;background:var(--bg);color:var(--ink);font:700 16px/1.4 Tajawal,"Geeza Pro",Tahoma,sans-serif;direction:rtl;-webkit-user-select:none;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
.lab.night{--ink:#f1ead9;--pane:#28313c;--sea:#5cc6bd;--on:#10202a}
.lab.light .hd,.lab.light .ft{color:#fff7e4}
.lab *{box-sizing:border-box}.lab [hidden]{display:none!important}
.lab canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.lab button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}.lab button:focus-visible{outline:3px solid #d79a2f;border-radius:10px}
.lab .hd{position:absolute;inset:max(env(safe-area-inset-top),8px) 10px auto;display:flex;align-items:center;gap:2px;z-index:2}
.lab .hd div{flex:1;font-size:19px;line-height:1.2}.lab .hd small{display:block;font-size:14px;opacity:.88}
.lab .hd button{display:grid;place-items:center;min-width:44px;height:44px;border-radius:14px}
.lab .ls{padding:0 12px;font-size:16px;background:color-mix(in srgb,var(--bg) 70%,transparent)}
.lab .ft{position:absolute;inset:auto 0 max(env(safe-area-inset-bottom),12px);display:flex;justify-content:center;gap:4px;z-index:2}
.lab .ft button{width:72px;min-height:56px;font-size:13px;display:grid;justify-items:center;align-content:center;gap:2px}
.lab .hd,.lab .ft{text-shadow:0 0 6px var(--bg),0 0 3px var(--bg)}
.lab .say{position:absolute;inset:calc(max(env(safe-area-inset-top),8px) + 50px) 14px auto;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none;z-index:3}
.lab .say span{display:inline-block;background:#1d1712f2;color:#fff1d2;padding:7px 16px;border-radius:18px;font-size:15px}
.lab .win{position:absolute;inset:auto 14px max(env(safe-area-inset-bottom),14px);max-width:400px;margin:auto;background:var(--pane);border-radius:20px;padding:16px 18px;z-index:4;box-shadow:0 10px 40px #0008}
.lab .win p{margin:2px 0 12px;font-weight:400}.lab .win b{font-size:23px}.lab .win div{display:flex;gap:8px}.lab .win button{flex:1;min-height:48px;border-radius:14px;box-shadow:inset 0 0 0 2px #a08c6888}.lab .win .nx{background:var(--sea);color:var(--on);box-shadow:none}
.lab .pk{position:absolute;inset:0;z-index:6;background:var(--bg);padding:max(env(safe-area-inset-top),14px) 16px 16px}
.lab .pk header{display:flex;justify-content:space-between;align-items:center;font-size:24px}.lab .pk header button{min-height:44px;font-size:17px}
.lab .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}.lab .gr button{height:104px;font-size:28px;border-radius:18px;display:grid;place-content:center;line-height:1.2;background:#0000000f}.lab .gr small{font-size:14px;min-height:19px}.lab .gr [aria-pressed=true]{background:var(--sea);color:var(--on)}
@media (prefers-reduced-motion:reduce){.lab *{transition:none!important}}`;

function sound(files, base, get) {
  let ctx, out; const buf = {}, loops = {}, raw = Object.fromEntries(files.map(n => [n, fetch(new URL(`sfx/${n}.mp3`, base)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)])), on = () => ctx && !get().mute;
  const api = {
    wake() { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 5; out = ctx.createGain(); out.gain.value = .9; out.connect(c); c.connect(ctx.destination); files.forEach(async n => { const b = await raw[n]; if (b) try { buf[n] = await ctx.decodeAudioData(b.slice(0)); } catch {} }); } if (ctx.state !== 'running') ctx.resume(); } catch {} },
    cut(n, { at = 0, from = 0, len = .3, vol = .5, rate = 1, low = 14000, high = 50 } = {}) { if (!on() || !buf[n]) return; const t = ctx.currentTime + at, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; l.type = 'lowpass'; l.frequency.value = low; h.type = 'highpass'; h.frequency.value = high; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.setValueAtTime(vol, t + len * .45); g.gain.linearRampToValueAtTime(.0001, t + len); s.connect(l).connect(h).connect(g).connect(out); s.start(t, from, len * rate + .05); },
    /** صوت مستمر من تسجيل: v من 0 إلى 1 */
    loop(n, v, { vol = .7, rate = 1, low = 9000 } = {}) { if (!on() || !buf[n]) return api.stop(n); const t = ctx.currentTime; let x = loops[n]; if (!x) { if (v < .03) return; const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(), L = buf[n].duration - 2 * PAD; s.buffer = buf[n]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + L; l.type = 'lowpass'; g.gain.value = 0; s.connect(l).connect(g).connect(out); s.start(t, PAD + Math.random() * (L - .2)); x = loops[n] = { s, l, g }; } x.g.gain.setTargetAtTime(v < .03 ? 0 : vol * (.35 + .65 * v) * Math.min(1, v * 6), t, .035); x.s.playbackRate.setTargetAtTime(rate * (.8 + .3 * v), t, .07); x.l.frequency.setTargetAtTime(low * (.25 + .75 * v), t, .06); },
    stop(n) { for (const k of n ? [n] : Object.keys(loops)) { const x = loops[k]; if (!x) continue; const t = ctx.currentTime; x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .04); x.s.stop(t + .3); delete loops[k]; } },
    tone(f, len = .5, vol = .15, at = 0) { if (!on()) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); },
    seal() { api.tone(262, .5, .16); api.tone(392, .7, .12, .05); }, win() { [196, 247, 294, 392, 494].forEach((f, i) => api.tone(f, .9, .17, i * .12)); }, close() { api.stop(); try { ctx?.close(); } catch {} }
  }; return api;
}
/** نسيج حبيبي يكسر استواء الألوان */
let noise; export function grain(g, x, y, w, h, a = .1, k = 1) { if (!noise) { noise = document.createElement('canvas'); noise.width = noise.height = 192; const c = noise.getContext('2d'), d = c.createImageData(192, 192); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() ** 2 * 200; } c.putImageData(d, 0, 0); } g.save(); g.globalAlpha *= a; g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.createPattern(noise, 'repeat'); g.fillRect(0, 0, w / k, h / k); g.restore(); }
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * D: { id, title, help, sounds, color:{day,night}, top, bottom, stages, rules, unit, scene(g,b), make(api) }
 * make تعيد { sync, tick(dt), draw(g,now), down, move, up, play(m), glow(m), rush }
 */
export function start(D, { host = document.body, home = null } = {}) {
  if (!document.getElementById('lab-css')) { const s = document.createElement('style'); s.id = 'lab-css'; s.textContent = CSS; document.head.append(s); }
  const ac = new AbortController(), sig = { signal: ac.signal }, el = document.createElement('div'); el.className = 'lab'; el.innerHTML = `<canvas></canvas><div class="hd"><div><span></span><small></small></div>${home ? `<button class="hm" aria-label="كل الألغاز">${svg(I.home)}</button>` : ''}<button class="ls">المراحل</button><button class="th" aria-label="فاتح أو داكن"></button><button class="mu" aria-label="الصوت"></button></div><div class="ft">${[['undo', 'تراجع'], ['reset', 'إعادة'], ['hint', 'تلميح'], ['solve', 'الحل']].map(([k, l]) => `<button data-k="${k}">${svg(I[k])}<span>${l}</span></button>`).join('')}</div><div class="say"></div><div class="win" hidden><b></b><p></p><div><button class="nx">التالية</button><button class="ag">أعدها</button></div></div><div class="pk" hidden><header>المراحل<button class="cl">إغلاق</button></header><div class="gr"></div></div>`; host.append(el);
  const $ = q => el.querySelector(q), KEY = `lab-${D.id}:v1`, R = D.rules; let sv = {}; try { sv = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {} if (sv.set !== D.stages.length * 100 + D.rev) { sv.done = {}; sv.last = 0; delete sv.half; sv.set = D.stages.length * 100 + D.rev; } sv.done ||= {}; const put = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch {} };
  const cv = $('canvas'), g = cv.getContext('2d'), root = document.documentElement, snd = sound(D.sounds, D.base, () => sv), calm = matchMedia('(prefers-reduced-motion:reduce)');
  let st, idx = 0, s, log = [], tags = [], busy = false, over = false, run = 0, raf = 0, last = 0, k = 1, sc = 1, ox = 0, oy = 0, thinking = false, sayT = 0, dead = false, layer = null, layerKey = '', shake = 0, dust = [];
  const isNight = () => sv.theme ? sv.theme === 'night' : (root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark';
  const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const say = (t, ms = 2600) => { $('.say').innerHTML = '<span></span>'; $('.say span').textContent = t; $('.say').style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => { $('.say').style.opacity = 0; }, ms); };
  const hud = () => { $('.hd span').textContent = `${D.title} ${idx + 1}`; $('.hd small').textContent = `${D.unit || 'النقلات'} ${log.length}، والأقل ${st.par}`; $('.mu').innerHTML = svg(sv.mute ? I.off : I.on); $('.th').innerHTML = svg(isNight() ? I.sun : I.moon); };
  const theme = () => { el.classList.toggle('night', isNight()); const c = D.color[isNight() ? 'night' : 'day']; el.classList.toggle('light', !!D.light && !isNight()); el.style.setProperty('--bg', c); document.querySelector('meta[name=theme-color]')?.setAttribute('content', c); wake(); };
  function fit() { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; const a = $('.hd').getBoundingClientRect().bottom + 4, b = $('.ft').getBoundingClientRect().top - 2; sc = Math.min(innerWidth / VW, Math.max(180, b - a) / (D.bottom - D.top)); ox = (innerWidth - VW * sc) / 2; oy = a + (b - a - (D.bottom - D.top) * sc) / 2 - D.top * sc; layerKey = ''; wake(); }
  const api = { snd, say, wake, calm, get st() { return st; }, get s() { return s; }, get idx() { return idx; }, get night() { return isNight(); }, get over() { return over; }, get busy() { return busy; }, get count() { return log.length; },
    redraw() { layerKey = ''; wake(); },
    bump(v) { shake = Math.max(shake, v); wake(); }, puff(x, y, n = 6, c = '200,180,150') { if (calm.matches) return; for (let i = 0; i < n; i++) dust.push({ x, y, u: (Math.random() - .5) * 90, v: -Math.random() * 40, r: 2 + Math.random() * 4, t: 0, c }); wake(); },
    /** يثبّت نقلة. tag متكرر يُدمج مع سابقتها */
    commit(n, tag = null) { if (tag !== null && tags.length && tags[tags.length - 1] === tag) s = n; else { log.push(s); tags.push(tag); s = n; } hud(); if (!busy) { sv.half = { i: idx, s, log, tags }; put(); } if (!D.manual && R.won(st, s)) api.finish(); wake(); },
    finish() { if (over) return; { over = true; const id = run, shown = busy; setTimeout(() => { if (id !== run || dead) return; snd.win(); if (!shown) { sv.done[idx] = Math.min(sv.done[idx] ?? 999, log.length); delete sv.half; put(); } $('.win b').textContent = D.won; $('.win p').textContent = shown ? 'هذا هو الحل. جرّبها بنفسك.' : `${D.unit} ${log.length}، ` + (log.length <= st.par ? 'وهو أقل عدد ممكن.' : `وأقل عدد ممكن ${st.par}.`); $('.nx').hidden = idx >= D.stages.length - 1; $('.win').hidden = false; }, D.wait || 700); } wake(); } };
  const V = D.make(api);
  function open(i, from) { run++; idx = i; st = D.stages[i]; s = R.fresh(st); log = []; tags = []; if (from) { s = from.s; log = from.log; tags = from.tags; } busy = over = false; $('.win').hidden = true; snd.stop(); dust = []; layerKey = ''; V.sync(true); sv.last = i; put(); hud(); wake(); }
  function frame(now) {
    raf = 0; if (dead) return; const dt = clamp((now - last) / 1000, .004, .034); last = now; let live = V.tick(dt, now); for (const p of dust) { p.t += dt * 1.6; p.x += p.u * dt; p.y += p.v * dt; } dust = dust.filter(p => p.t < 1); shake = Math.max(0, shake - dt * 3.4); if (dust.length || shake) live = true;
    const lk = [idx, isNight(), cv.width, cv.height, sc].join(); if (lk !== layerKey) { layerKey = lk; layer ||= document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height; const c = layer.getContext('2d'); c.setTransform(k * sc, 0, 0, k * sc, k * ox, k * oy); D.scene(c, { x: -ox / sc, y: -oy / sc, w: innerWidth / sc, h: innerHeight / sc }, api); }
    const jx = calm.matches ? 0 : Math.sin(now / 16) * shake * 4, jy = calm.matches ? 0 : Math.cos(now / 12) * shake * 4; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layer, 0, 0); g.setTransform(k * sc, 0, 0, k * sc, k * (ox + jx), k * (oy + jy)); V.draw(g, now); for (const p of dust) { g.fillStyle = `rgba(${p.c},${.6 * (1 - p.t)})`; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + p.t * 2), 0, 7); g.fill(); } if (live) wake();
  }
  const P = e => [(e.clientX - ox) / sc, (e.clientY - oy) / sc]; let pid = null;
  cv.addEventListener('pointerdown', e => { snd.wake(); if (pid !== null || busy || over) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} V.down(...P(e)); wake(); }, sig);
  cv.addEventListener('pointermove', e => { if (e.pointerId === pid) { V.move(...P(e)); wake(); } }, sig);
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (e.pointerId === pid) { pid = null; V.up(...P(e)); wake(); } }, sig);
  const W = ms => new Promise(r => setTimeout(r, ms));
  async function solve() { if (busy) return; V.rush(); open(idx); snd.wake(); busy = true; const id = run; await W(350); for (const m of st.sol) { if (id !== run || dead) return; await V.play(m); if (id !== run || dead) return; await W(110); } if (V.finale) await V.finale(); if (id === run) busy = false; }
  async function hint() {
    if (busy || over || thinking) return; V.rush(); if (over) return; if (R.hint) { const m = R.hint(st, s); return m !== null && m !== undefined ? ($('.say').style.opacity = 0, V.glow(m), wake()) : say(D.stuck || 'أعد قطعة إلى مكانها أولًا'); }
    let z = R.fresh(st), m = null; const me = R.key(s); for (const q of st.sol) { if (R.key(z) === me) { m = q; break; } z = R.apply(st, z, q); }
    if (m === null) { thinking = true; const id = run, from = new Map([[me, null]]), q = [s]; let i = 0, end = null, t0 = performance.now(), told = false; while (i < q.length && !end && q.length < 160000) { const t = performance.now() + 9; while (i < q.length && performance.now() < t) { const a = q[i++]; if (R.won(st, a)) { end = a; break; } const ka = R.key(a); for (const n of R.moves(st, a)) { const kb = R.key(n.s); if (!from.has(kb)) { from.set(kb, [ka, n.m]); q.push(n.s); } } } if (id !== run || dead || R.key(s) !== me) { thinking = false; return; } if (!told && performance.now() - t0 > 400) { told = true; say('أبحث عن أقصر طريق…', 9000); } if (!end) await W(0); } thinking = false; if (told) $('.say').style.opacity = 0; if (!end) return say('لا حل قريب من هنا، تراجع خطوة أو أكثر'); let c = R.key(end), f; while ((f = from.get(c)) && f[0] !== me) c = f[0]; m = f[1]; }
    V.glow(m); wake();
  }
  const T = { undo() { if (busy || over) return; V.rush(); if (over || !log.length) return; s = log.pop(); tags.pop(); sv.half = { i: idx, s, log, tags }; put(); hud(); V.sync(false); wake(); }, reset() { V.rush(); open(idx); delete sv.half; put(); }, hint, solve };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { snd.wake(); T[b.dataset.k](); });
  const pick = on => { $('.pk').hidden = !on; if (!on) return; $('.gr').innerHTML = D.stages.map((q, i) => `<button data-s="${i}" aria-pressed="${i === idx}">${i + 1}<small>${sv.done[i] === undefined ? '' : (sv.done[i] <= q.par ? '★ ' : '✓ ') + sv.done[i]}</small></button>`).join(''); el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { pick(false); const i = +b.dataset.s; if (i !== idx || over) open(i, sv.half?.i === i ? structuredClone(sv.half) : undefined); }); };
  $('.ls').onclick = () => pick(true); $('.cl').onclick = () => pick(false); $('.nx').onclick = () => open(idx + 1); $('.ag').onclick = () => open(idx); $('.mu').onclick = () => { sv.mute = !sv.mute; put(); if (sv.mute) snd.stop(); else snd.wake(); hud(); }; $('.th').onclick = () => { sv.theme = isNight() ? 'day' : 'night'; put(); theme(); hud(); }; if (home) $('.hm').onclick = () => { stop(); home(); };
  const mo = new MutationObserver(() => { theme(); hud(); }); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] }); addEventListener('resize', fit, sig); document.addEventListener('visibilitychange', () => { if (document.hidden) snd.stop(); }, sig); for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, () => snd.wake(), { capture: true, passive: true, signal: ac.signal });
  function stop() { dead = true; run++; ac.abort(); mo.disconnect(); snd.close(); cancelAnimationFrame(raf); el.remove(); }
  const h = sv.half?.i === sv.last ? sv.half : null; if (h) open(h.i, structuredClone(h)); else open(Math.min(D.stages.length - 1, sv.last || 0)); theme(); fit(); hud(); if (!h) say(D.help, 5200);
  window.__lab = { D, open, get s() { return s; }, get n() { return log.length; }, get over() { return over; }, get busy() { return busy; }, get idx() { return idx; }, get view() { return { sc, ox, oy }; }, V, tool: T };
  return stop;
}
