// قاعة التماثيل: الحركة والعرض.
import { STAGES } from './stages.mjs';
import { W, H, N, LONG, DX, DY, step, shadow, gateOpen, reach, hits, won, search, read, moves, LAMP } from './rules.mjs';
import { createSound } from './sound.mjs';
const $ = i => document.getElementById(i), root = document.documentElement, KEY = 'lab-statues:v1', C = 60, X = 35, Y = 166, VW = 430, VH = 932, VT = 108, VB = 812, CXR = X + W * C / 2, CYR = Y + H * C / 2, HEAVY = [1, 1.35, 1, 1.1];
let sv = {}; try { sv = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {} if (sv.set !== 16) { delete sv.half; delete sv.stone; sv.done = {}; sv.last = 0; sv.set = 16; } sv.done ||= {}; const put = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch {} };
const LIB = 'classic-brain:v1:library', lib = () => { try { return JSON.parse(localStorage.getItem(LIB)) || {}; } catch { return {}; } }, setLib = o => { try { localStorage.setItem(LIB, JSON.stringify({ ...lib(), ...o })); } catch {} };
const HOME = root.dataset.home || '', pref = HOME ? { get theme() { return { dark: 'night', light: 'day' }[lib().theme]; }, set theme(v) { setLib({ theme: v === 'night' ? 'dark' : 'light' }); }, get mute() { return lib().muted === true; }, set mute(v) { setLib({ muted: v }); } } : sv; // داخل المكتبة نتبع إعداداتها المشتركة
const snd = createSound(() => pref), calm = matchMedia('(prefers-reduced-motion:reduce)'), cv = $('c'), g = cv.getContext('2d');
const SVG = d => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const I = { undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', reset: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5', hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z', solve: 'M7 4.5v15l12-7.5z', on: 'M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6', off: 'M4 9.5h4L13 5v14l-5-4.5H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2', moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z' };
const HUE = ['#c4552f', '#2a7f8a', '#8a5bb0', '#4f7d35'];
let st, idx = 0, at, lamp, log, busy = false, over = false, run = 0, sc = 1, ox = 0, oy = 0, k = 1, raf = 0, last = 0;
let pos, vel, drag = null, ang = 0, glide = null, dust = [], shakes = [0, 0, 0, 0], quake = 0, doorK = 1, doorWas = true, glow = null, deny = null, sayT = 0, lampHold = null, turn = null, lean = 0, leanI = 0, leanD = 0, av = 0, tickA = 0;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), still = () => !lampHold && turn === null && Math.abs(wrap(SIDE(lamp) - ang)) < .02;
const night = () => root.dataset.t === 'night', cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, SIDE = a => a * Math.PI / 2 - Math.PI / 2; // 0 أعلى، ثم مع الساعة
function say(t, ms = 2400) { $('say').innerHTML = '<span></span>'; $('say').firstChild.textContent = t; $('say').style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => $('say').style.opacity = 0, ms); }
function fit() { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; const a = document.querySelector('header').getBoundingClientRect().bottom, b = $('f').getBoundingClientRect().top; sc = Math.min(innerWidth / VW, Math.max(200, b - a) / (VB - VT)); ox = (innerWidth - VW * sc) / 2; oy = a + (b - a - (VB - VT) * sc) / 2 - VT * sc; wake(); }
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function hud() { $('n').textContent = `النقلات ${log.length}، والأقل ${st.par}`; $('t').textContent = `قاعة التماثيل ${idx + 1}`; $('mu').innerHTML = SVG(pref.mute ? I.off : I.on); $('th').innerHTML = SVG(night() ? I.sun : I.moon); }
const lampXY = a => { const c = Math.cos(a), s = Math.sin(a), hw = W * C / 2 + 17, hh = H * C / 2 + 17, m = Math.min(hw / (Math.abs(c) || 1e-6), hh / (Math.abs(s) || 1e-6)); return [CXR + c * m, CYR + s * m]; };
function sync() { pos = at.map(p => [cx(p), cy(p)]); vel = 0; ang = SIDE(lamp); doorWas = gateOpen(st, at, lamp); doorK = doorWas ? 1 : 0; }
function open(i, from) { run++; idx = i; st = STAGES[i]; at = st.at.slice(); lamp = st.lamp; log = []; if (from) { at = from.at; lamp = from.lamp; log = from.log; } busy = over = false; drag = glide = lampHold = glow = deny = null; $('win').hidden = true; snd.stop(); turn = null; av = 0; sync(); sv.last = i; put(); hud(); wake(); }
const keep = () => { sv.half = { i: idx, at, lamp, log }; put(); };
function commit(oldAt, oldLamp) {
  const before = hits(st, oldAt, oldLamp), now = hits(st, at, lamp); log.push([oldAt, oldLamp]); hud(); if (!busy) keep();
  if (now.some((v, i) => v && !before[i])) snd.seal(); door();
  if (won(st, at, lamp)) { over = true; const id = run, shown = busy; setTimeout(() => { if (id !== run) return; snd.win(); quake = 1; wake(); if (!shown) { sv.done[idx] = Math.min(sv.done[idx] ?? 99, log.length); delete sv.half; put(); hud(); } $('wp').textContent = shown ? 'هذا هو الحل. جرّبها بنفسك.' : log.length <= st.par ? `${log.length} نقلة، وهو أقل عدد ممكن.` : `${log.length} نقلة، وأقل عدد ممكن ${st.par}.`; $('nx').hidden = idx >= STAGES.length - 1; $('win').hidden = false; }, 650); }
}
function door(a = at, l = lamp) { const o = gateOpen(st, a, l); if (o !== doorWas) { doorWas = o; if (st.gate >= 0) snd.gate(o); } }
/* ---------- الدفع: إصبعك يقود، والحجر يلحق بثقله ---------- */
function begin(i, d) { const r = reach(st, at, lamp, i, d); if (!r.n) { shakes[i] = 1; deny = { p: r.why === 'behind' ? step(at[i], (d + 2) % 4) : step(at[i], d), t: performance.now(), i, d, why: r.why }; snd.stuck(HEAVY[i]); if (r.why === 'behind') say('لا مكان خلفه لدفعه'); return null; } return { i, d, n: r.n, lim: r.n * C, s: 0, v: 0, want: 0, from: at.slice(), cell: 0 }; }
function pushStep(m, dt) {
  // قوة ثابتة على كتلة كبيرة: ينطلق ببطء، ولا يتوقف فجأة إلا إذا ارتطم
  const w = HEAVY[m.i], max = m.lim, slam = m.want > max + 14 && max === m.n * C, target = slam ? max + C : Math.min(max, Math.max(m.s, m.want)), gap = target - m.s, old = m.v;
  if (gap > .4) { const want = Math.min(200 / w, gap * 6.5 + (m.free ? 7 : 0)); m.v += (want - m.v) * Math.min(1, dt * (want > m.v ? 3 : 10) / w); } else m.v *= Math.max(0, 1 - dt * 9);
  lean += (Math.max(-1, Math.min(1, (m.v - old) / dt / 330)) - lean) * Math.min(1, dt * 9); leanI = m.i; leanD = m.d;
  const rub = 1 - .28 * Math.max(0, Math.sin(m.s * .42)) * (m.v < 120 ? 1 : .5), ds = Math.min(m.v * rub * dt, Math.max(0, max - m.s)); m.s += ds; // يلتصق وينزلق
  const u = DX[m.d], v = DY[m.d]; pos[m.i] = [cx(m.from[m.i]) + u * m.s, cy(m.from[m.i]) + v * m.s];
  const c = Math.round(m.s / C); if (c !== m.cell) { m.cell = c; const z = m.from.slice(); for (let q = 0; q < c; q++) z[m.i] = step(z[m.i], m.d); door(z); }
  const sp = ds / dt; snd.scrape(Math.min(1, sp / 185), w); if (sp > 50 && Math.random() < .45 && !calm.matches) dust.push({ x: pos[m.i][0] - u * 21 + (Math.random() - .5) * 34 * Math.abs(v), y: pos[m.i][1] - v * 21 + 8 + (Math.random() - .5) * 26 * Math.abs(u), u: -u * 18 + (Math.random() - .5) * 26, v: -v * 18 - 8, t: 0, r: 2 + Math.random() * 4 });
  if (m.s >= max - .3 && !m.hit && slam) { m.hit = true; snd.wall(w, Math.min(1, .45 + m.v / 220)); quake = Math.max(quake, Math.min(1, m.v / 190) * .75); m.v = 0; }
  if (m.free && m.s >= max - .3) land(m);
}
/** رفع الإصبع لا يوقف الحجر: يكمل بعزمه إلى الخانة التي طلبتها ثم يستقر */
function release(m) { const c = Math.max(0, Math.min(m.n, Math.max(Math.round(m.want / C), Math.ceil((m.s - .25 * C) / C)))); if (!c) { drag = null; snd.stop(); glide = { i: m.i, t: performance.now(), a: pos[m.i].slice() }; return; } m.free = true; m.c = c; m.lim = c * C; m.want = Math.max(m.want, m.lim); if (c < m.n) m.want = m.lim; }
function land(m) { if (drag !== m) return; drag = null; snd.stop(); const old = at, z = at.slice(); for (let q = 0; q < m.c; q++) z[m.i] = step(z[m.i], m.d); at = z; pos[m.i] = [cx(z[m.i]), cy(z[m.i])]; if (!m.hit) { snd.settle(HEAVY[m.i]); quake = Math.max(quake, .12); } commit(old, lamp); }
/** ضغطة على الأدوات أثناء الانزلاق: يصل الحجر حالًا */
const rush = () => { if (drag?.free) land(drag); else if (drag) { release(drag); if (drag) land(drag); } };
function setLamp(l) { const o = lamp; lamp = l; commit(at, o); }
/** المصباح ثقيل: يلحق بالإصبع بعزم، ولا تُحسب النقلة ولا تستقر الظلال حتى يصل ويرتطم بمكانه */
function lampStep(dt, now) {
  const to = lampHold ? lampHold.a : ang + wrap(SIDE(turn ?? lamp) - ang), gap = to - ang, max = calm.matches ? 7 : 2.3;
  if (lampHold ? Math.abs(gap) < .03 && Math.abs(av) < .08 : Math.abs(gap) < .014 && Math.abs(av) < .3) { av = 0; if (lampHold) return snd.turn(0), false; const moved = turn !== null || Math.abs(gap) > 1e-6; ang = SIDE(turn ?? lamp); snd.stop(); if (turn !== null) { const l = turn; turn = null; snd.lamp(); quake = Math.max(quake, .22); setLamp(l); } return moved; }
  const want = Math.max(-max, Math.min(max, gap * 9)); av += (want - av) * Math.min(1, dt * (Math.abs(want) > Math.abs(av) ? 4 : 12)); ang += av * dt; snd.turn(Math.min(1, Math.abs(av) / 2.3)); if (Math.abs(ang - tickA) > .3) { tickA = ang; snd.ratchet(); } return true;
}
/* ---------- اللمس ---------- */
const P = e => [(e.clientX - ox) / sc, (e.clientY - oy) / sc]; let pid = null, press = null;
cv.onpointerdown = e => { snd.wake(); if (pid !== null || busy || over) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} const [x, y] = P(e); glow = deny = null; const [lx, ly] = lampXY(ang); if (Math.hypot(x - lx, y - ly) < 42) { lampHold = { a: ang }; turn = null; } else { let i = -1, m = 36; pos.forEach(([a, b], j) => { const d = Math.max(Math.abs(a - x), Math.abs(b - y)); if (d < m) { m = d; i = j; } }); if (i >= 0) press = { i, x, y }; } wake(); };
cv.onpointermove = e => { if (e.pointerId !== pid) return; const [x, y] = P(e); if (lampHold) lampHold.a += wrap(Math.atan2(y - CYR, x - CXR) - lampHold.a); else if (press && !drag && still()) { const u = x - press.x, v = y - press.y; if (Math.max(Math.abs(u), Math.abs(v)) > 11) { drag = begin(press.i, Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0); if (!drag) press = null; else { drag.x = x; drag.y = y; } } } if (drag && !drag.free) drag.want = (x - drag.x) * DX[drag.d] + (y - drag.y) * DY[drag.d]; wake(); };
cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== pid) return; pid = null; press = null; if (lampHold) { const [u, v] = lampXY(lampHold.a), p = (u - CXR) / (W * C / 2 + 17), q = (v - CYR) / (H * C / 2 + 17), l = Math.abs(p) > Math.abs(q) ? (p > 0 ? 1 : 3) : q > 0 ? 2 : 0; lampHold = null; turn = l === lamp ? null : l; } if (drag && !drag.free) release(drag); wake(); };
/* ---------- الإطار ---------- */
function tick(now) {
  raf = 0; const dt = Math.max(.004, Math.min(.034, (now - last) / 1000)); last = now; let live = false;
  if (drag) { pushStep(drag, dt); live = true; }
  if (glide) { const q = Math.min(1, (now - glide.t) / 240), [a, b] = glide.a, u = cx(at[glide.i]), v = cy(at[glide.i]); pos[glide.i] = [a + (u - a) * q, b + (v - b) * q]; if (q >= 1) glide = null; live = true; }
  if (!drag && (lampHold || turn !== null || ang !== SIDE(lamp)) && lampStep(dt, now)) live = true; if (lampHold) live = true;
  if (!drag && lean) { lean *= Math.max(0, 1 - dt * 8); if (Math.abs(lean) < .01) lean = 0; live = true; }
  const dk = (doorWas ? 1 : 0) - doorK; if (Math.abs(dk) > .01) { doorK += Math.sign(dk) * Math.min(Math.abs(dk), dt * 3.2); live = true; }
  for (const p of dust) { p.t += dt * 1.7; p.x += p.u * dt; p.y += p.v * dt; } dust = dust.filter(p => p.t < 1); shakes = shakes.map(v => Math.max(0, v - dt * 3.4)); quake = Math.max(0, quake - dt * 3.2); if (dust.length || quake || shakes.some(Boolean)) live = true;
  if (glow) { if (now - glow.t > 3000) glow = null; live = true; } if (deny) { if (now - deny.t > 900) deny = null; live = true; }
  draw(now); if (live) wake();
}
/* ---------- الرسم: قطع STATUES ART R01، والظل من الكود وحده ---------- */
const KIND = ['circle', 'diamond', 'triangle', 'square'], NAMES = [...KIND.flatMap(n => ['statue_' + n, 'engraving_' + n, 'engraving_lit_' + n]), 'wall_01', 'wall_02', 'wall_03', 'wall_04', 'gate_frame', 'gate_bars', 'eye_open', 'eye_shut', 'lamp'], SIZE = .93, TALL = [90, 120, 90, 90].map(h => h * SIZE), WIDE = 60 * SIZE, FOOT = 29;
const art = {}, halls = {}, dark = [], ghost = []; let ready = false, fade = [0, 0, 0, 0], litK = [0, 0, 0, 0];
const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(n)); i.src = `art/${n}.webp`; });
const sheet = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
async function hall(n) { if (!halls[n]) { try { halls[n] = await load('hall_' + n); } catch { return $('ld').textContent = 'تعذّر تحميل الرسم. تحقق من الاتصال ثم أعد فتح الصفحة.'; } } wake(); }
async function loadArt() {
  try { await Promise.all(NAMES.map(async n => { art[n] = await load(n); })); } catch { $('ld').textContent = 'تعذّر تحميل الرسم. تحقق من الاتصال ثم أعد فتح الصفحة.'; return; }
  KIND.forEach((n, i) => { const im = art['statue_' + n], w = im.width, h = im.height;
    dark[i] = sheet(w, h, c => { c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1b1420'; c.fillRect(0, 0, w, h); });
    ghost[i] = sheet(w, h, c => { c.drawImage(im, 0, 0); c.globalCompositeOperation = 'destination-in'; const y = h - 56 * 3, q = c.createLinearGradient(0, y - 24, 0, y + 36); q.addColorStop(0, 'rgba(0,0,0,.36)'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(0, 0, w, h); }); });
  ready = true; await hall(night() ? 'night' : 'day'); $('ld').hidden = true; wake();
}
const sym = (i, x, y, r) => { g.beginPath(); if (i === 0) g.arc(x, y, r, 0, 7); else if (i === 1) { for (let q = 0; q < 4; q++) g.lineTo(x + Math.cos(q * Math.PI / 2) * r * 1.15, y + Math.sin(q * Math.PI / 2) * r * 1.15); g.closePath(); } else if (i === 3) g.rect(x - r * .92, y - r * .92, r * 1.84, r * 1.84); else { for (let q = 0; q < 3; q++) g.lineTo(x + Math.cos(q * 2.094 - 1.571) * r * 1.2, y + Math.sin(q * 2.094 - 1.571) * r * 1.2 + r * .15); g.closePath(); } };
const cell = (n, p, a = 1) => { if (a <= 0) return; g.globalAlpha = a; g.drawImage(art[n], cx(p) - 30, cy(p) - 30, 60, 60); g.globalAlpha = 1; };
/** هل يحجب هذا التمثال نقشًا أو عينًا أو طرف ظل في الصف الذي خلفه؟ */
function hides(i, cur, ok, dx, dy) { const [x, y] = pos[i], over = (u, v) => Math.abs(u - x) < 40 && v < y - 20 && v > y + FOOT - TALL[i] - 6; if (st.goal.some((p, j) => !ok[j] && over(cx(p), cy(p))) || (st.gate >= 0 && over(cx(st.eye), cy(st.eye)))) return true; return pos.some(([a, b], j) => j !== i && !ok[j] && over(a + dx * LONG[j] * C, b + dy * LONG[j] * C) && (!still() || shadow(st, cur, j, lamp).tip >= 0)); }
function draw(now) {
  const nt = night(), H0 = halls[nt ? 'night' : 'day'], jx = calm.matches ? 0 : Math.sin(now / 17) * quake * 4, jy = calm.matches ? 0 : Math.cos(now / 13) * quake * 4; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = nt ? '#26282c' : '#d5c39c'; g.fillRect(0, 0, innerWidth, innerHeight); if (!ready || !H0) return; g.imageSmoothingQuality = 'high';
  const base = () => g.setTransform(k * sc, 0, 0, k * sc, k * (ox + jx), k * (oy + jy)); base();
  // القاعة مرة واحدة؛ وما زاد من الشاشة يُكمل بهامش القاعة معكوسًا (بلا سكة ولا خانات مكررة)
  const m = H0.width / 620, n = H0.height / VH, L0 = -ox / sc - 6, R0 = (innerWidth - ox) / sc + 6, T0 = -oy / sc - 6, B0 = (innerHeight - oy) / sc + 6, S = 100;
  const col = (sx, w, x, flip) => { const row = (sy, h, y, f) => { g.save(); g.translate(flip ? x + w : x, f ? y + h : y); g.scale(flip ? -1 : 1, f ? -1 : 1); g.drawImage(H0, sx * m, sy * n, w * m, h * n, 0, 0, w + .6, h + .6); g.restore(); }; for (let y = VH, f = 1; y < B0; y += 130, f ^= 1) row(VH - 130, 130, y, f); for (let y = -130, f = 1; y + 130 > T0; y -= 130, f ^= 1) row(0, 130, y, f); row(0, VH, 0, 0); };
  for (let x = -95 - S, f = 1; x + S > L0; x -= S, f ^= 1) col(0, S, x, f); for (let x = 525, f = 1; x < R0; x += S, f ^= 1) col(620 - S, S, x, f); col(0, 620, -95, 0);
  const [lx, ly] = lampXY(ang), lg = g.createRadialGradient(lx, ly, 8, lx, ly, 560); lg.addColorStop(0, nt ? 'rgba(255,190,88,.62)' : 'rgba(255,214,120,.50)'); lg.addColorStop(.45, nt ? 'rgba(255,170,70,.20)' : 'rgba(255,214,130,.14)'); lg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = lg; const e0 = X - 17, f0 = Y - 17, e1 = e0 + W * C + 34, f1 = f0 + H * C + 34; g.beginPath(); g.moveTo(e0 + 14, f0); g.arcTo(e1, f0, e1, f1, 14); g.arcTo(e1, f1, e0, f1, 14); g.arcTo(e0, f1, e0, f0, 14); g.arcTo(e0, f0, e1, f0, 14); g.closePath(); g.fill();
  const calmLamp = still(), cur = at.slice(); if (drag) for (let q = 0; q < drag.cell; q++) cur[drag.i] = step(cur[drag.i], drag.d); const ok = st.goal.map((v, i) => calmLamp && shadow(st, cur, i, lamp).tip === v && !(drag && drag.i === i && Math.abs(drag.s - drag.cell * C) > 12));
  st.goal.forEach((p, i) => { litK[i] += ((ok[i] ? 1 : 0) - litK[i]) * .2; if (Math.abs(litK[i] - (ok[i] ? 1 : 0)) < .02) litK[i] = ok[i] ? 1 : 0; else wake(); if (litK[i]) { const x = cx(p), y = cy(p), r = g.createRadialGradient(x, y, 10, x, y, 46); r.addColorStop(0, `rgba(255,205,80,${.8 * litK[i]})`); r.addColorStop(1, 'rgba(255,205,80,0)'); g.fillStyle = r; g.fillRect(x - 46, y - 46, 92, 92); } cell('engraving_' + KIND[i], p, 1); });
  if (st.gate >= 0) { cell('eye_open', st.eye); cell('eye_shut', st.eye, doorK); }
  // الظل: هيئة التمثال نفسه ممدودة عكس المصباح، وطرفها رمزه
  const dx = -Math.cos(ang), dy = -Math.sin(ang); g.save(); g.beginPath(); g.rect(X, Y, W * C, H * C); g.clip();
  pos.forEach(([x, y], i) => { let L = LONG[i] * C, cut = false; if (calmLamp) { const s = shadow(st, cur, i, lamp); if (s.tip < 0) { cut = true; L = s.cells.length * C + 28; } } const foot = 14 * Math.abs(dy), full = LONG[i] * C + 20 - foot * dy - (LONG[i] === 1 ? 18 * Math.max(0, -dy) : 0), h = TALL[i], w = WIDE * (1 - .3 * Math.max(0, -dy)), sh = nt ? .66 : .50;
    g.save(); if (cut) { g.beginPath(); const a = 34; g.moveTo(x - dy * a, y + dx * a); g.lineTo(x - dy * a + dx * L, y + dx * a + dy * L); g.lineTo(x + dy * a + dx * L, y - dx * a + dy * L); g.lineTo(x + dy * a, y - dx * a); g.closePath(); g.clip(); }
    g.globalAlpha = sh; g.transform(-dy, dx, dx * full / (h - 8), dy * full / (h - 8), x, y + foot); g.scale(1, -1); g.drawImage(dark[i], -w / 2, -(h - 8), w, h); g.restore();
    if (!cut && !ok[i]) { const lift = LONG[i] === 1 ? Math.max(0, -dy) : 0, u = x + dx * L, v = y + dy * L - 13 * lift; const under = calmLamp ? st.goal.findIndex((p, j) => j !== i && Math.hypot(cx(p) - x - dx * L, cy(p) - y - dy * L) < 20) : -1; if (under >= 0) cell('engraving_' + KIND[under], st.goal[under], .6); else if (calmLamp && st.gate >= 0 && Math.hypot(cx(st.eye) - x - dx * L, cy(st.eye) - y - dy * L) < 20) cell('eye_shut', st.eye, .6 * doorK); sym(i, u, v, 17 - 3 * lift); if (under < 0) { g.fillStyle = `rgba(27,20,32,${sh})`; g.fill(); } g.lineJoin = 'round'; g.strokeStyle = nt ? 'rgba(10,8,14,.9)' : 'rgba(255,248,226,.9)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = ok[i] ? '#ffdb62' : HUE[i]; g.lineWidth = 2.8; g.stroke(); } }); g.restore();
  st.goal.forEach((p, i) => cell('engraving_lit_' + KIND[i], p, litK[i])); // النقش الذهبي فوق الظل كي لا يعتم
  for (const p of dust) { g.fillStyle = `rgba(${nt ? '190,180,160' : '160,136,98'},${.55 * (1 - p.t)})`; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + p.t * 2), 0, 7); g.fill(); }
  // كل ما له ارتفاع يُرتّب من الخلف إلى الأمام
  const things = st.walls.map(p => [cy(p) + 1, () => g.drawImage(art['wall_0' + (1 + (p * 7 + (p / W | 0) * 3) % 4)], cx(p) - 30, cy(p) - 44, 60, 74)]);
  if (st.gate >= 0) things.push([cy(st.gate) - 1, () => { const x = cx(st.gate), y = cy(st.gate); if (doorK < 1) { g.save(); g.beginPath(); g.rect(x - 30, y - 25, 60, 55); g.clip(); g.drawImage(art.gate_bars, x - 30, y - 30 - doorK * 52, 60, 60); g.restore(); } cell('gate_frame', st.gate); }]);
  pos.forEach(([x0, y], i) => things.push([y, () => { const x = x0 + Math.sin(now / 15) * shakes[i] * 4, h = TALL[i], want = hides(i, cur, ok, dx, dy) ? 1 : 0; fade[i] += (want - fade[i]) * .22; if (Math.abs(want - fade[i]) < .02) fade[i] = want; else wake();
    g.fillStyle = 'rgba(20,14,16,.30)'; g.beginPath(); g.ellipse(x, y + 21, 27, 4.5, 0, 0, 7); g.fill(); // تعتيم ملامس فقط
    const tilt = calm.matches || i !== leanI ? 0 : -lean * DX[leanD] * .06; if (tilt) { g.save(); g.translate(x, y + 25); g.rotate(tilt); g.translate(-x, -y - 25); }
    if (fade[i] > 0) { g.drawImage(ghost[i], x - WIDE / 2, y + FOOT - h, WIDE, h); g.globalAlpha = 1 - fade[i]; } if (fade[i] < 1) g.drawImage(art['statue_' + KIND[i]], x - WIDE / 2, y + FOOT - h, WIDE, h); g.globalAlpha = 1; if (tilt) g.restore(); }]));
  things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (deny) { const e = (now - deny.t) / 900, s = deny.why === 'behind' ? 1 : -1, x = cx(at[deny.i]) - DX[deny.d] * 42 * s, y = cy(at[deny.i]) - DY[deny.d] * 42 * s; g.lineCap = 'round'; for (const [c, w] of [[`rgba(255,246,226,${1 - e})`, 10], [`rgba(206,40,22,${1 - e})`, 6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); } }
  const lr = g.createRadialGradient(lx, ly, 2, lx, ly, 46); lr.addColorStop(0, 'rgba(255,214,110,.85)'); lr.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = lr; g.fillRect(lx - 46, ly - 46, 92, 92); g.drawImage(art.lamp, lx - 24, ly - 24, 48, 48);
  if (!log.length && calmLamp) { g.strokeStyle = nt ? 'rgba(255,226,150,.9)' : 'rgba(120,72,14,.85)'; g.lineWidth = 2.5; g.setLineDash([5, 6]); g.beginPath(); g.arc(lx, ly, 27, 0, 7); g.stroke(); g.setLineDash([]); }
  if (glow) { const e = (now - glow.t) / 800 % 1; g.fillStyle = '#ffdc5c'; g.strokeStyle = '#4a2f10'; g.lineWidth = 2; const G = read(glow.m); if (G.lamp !== undefined) { const [u, v] = lampXY(SIDE(G.lamp)); g.globalAlpha = 1 - e * .6; g.beginPath(); g.arc(u, v, 14 + e * 14, 0, 7); g.lineWidth = 9; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffdc5c'; g.stroke(); g.globalAlpha = 1; } else { const { i, d, n } = G, [u, v] = pos[i]; g.save(); g.translate(u + DX[d] * (34 + e * (n * C - 20)), v + DY[d] * (34 + e * (n * C - 20))); g.rotate(d * Math.PI / 2); g.beginPath(); g.moveTo(0, -13); g.lineTo(12, 3); g.lineTo(5, 3); g.lineTo(5, 13); g.lineTo(-5, 13); g.lineTo(-5, 3); g.lineTo(-12, 3); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
}
/* ---------- الأدوات ---------- */
async function solve() { if (busy) return; open(idx); snd.wake(); busy = true; const id = run, w = ms => new Promise(r => setTimeout(r, ms)); await w(400); for (const m of st.sol) { if (id !== run) return; const { lamp: l, i, d, n } = read(m); if (l !== undefined) { turn = l; wake(); while (id === run && turn !== null) await w(16); if (id !== run) return; await w(260); } else { drag = begin(i, d); const q = drag; q.want = n * C; release(q); wake(); while (id === run && drag === q) await w(16); if (id !== run) return; await w(260); } } busy = false; }
/** النقلة التالية: من الحل المحفوظ إن كنا على طريقه، وإلا ببحث على دفعات قصيرة لا توقف الحركة */
let thinking = false;
async function hint() {
  if (busy || thinking) return; rush(); if (over || !still()) return; let a = st.at, l = st.lamp, r = null; const same = () => l === lamp && a.every((p, i) => p === at[i]);
  for (const m of st.sol) { if (same()) { r = [m]; break; } const n = moves(st, a, l).find(x => x.m === m); a = n.at; l = n.lamp; }
  if (!r) { thinking = true; const id = run, z = at, y = lamp, t0 = performance.now(), it = search(st, at, lamp); let told = false; for (;;) { const e = performance.now() + 9; let q; do q = it.next(); while (!q.done && performance.now() < e); if (id !== run || z !== at || y !== lamp || over) { thinking = false; return; } if (q.done) { r = q.value; break; } if (!told && performance.now() - t0 > 350) { told = true; say('أبحث عن أقصر طريق…', 9000); } await new Promise(s => setTimeout(s)); } thinking = false; if (told) $('say').style.opacity = 0; if (!r) return say('لا حل من هنا، تراجع خطوة أو أكثر'); }
  glow = { m: r[0], t: performance.now() }; if (r[0] >= LAMP) say('انقل المصباح إلى هنا'); wake();
}
const TOOLS = [['undo', 'تراجع', () => { if (busy || over) return; rush(); if (over) return; if (turn !== null) { turn = null; return wake(); } if (!log.length) return; [at, lamp] = log.pop(); const d = ang; sync(); ang = d; keep(); hud(); snd.settle(1); wake(); }], ['reset', 'إعادة', () => { open(idx); delete sv.half; put(); snd.settle(1.2); }], ['hint', 'تلميح', hint], ['solve', 'الحل', solve]];
$('f').innerHTML = TOOLS.map(([i, l]) => `<button data-k="${i}">${SVG(I[i])}<span>${l}</span></button>`).join(''); [...$('f').children].forEach((b, i) => b.onclick = TOOLS[i][2]);
const pick = on => { if (on) $('gr').innerHTML = STAGES.map((s, i) => `<button data-s="${i}" aria-pressed="${i === idx}">${i + 1}<small>${sv.done[i] === undefined ? '' : sv.done[i] <= s.par ? '★ ' + sv.done[i] : '✓ ' + sv.done[i]}</small></button>`).join(''); $('pk').hidden = !on; document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { pick(false); const i = +b.dataset.s; if (i !== idx || over) open(i, sv.half?.i === i ? structuredClone(sv.half) : undefined); }); };
$('hm').hidden = !HOME; $('hm').innerHTML = SVG('M4 11l8-7 8 7v9h-5v-6H9v6H4z'); $('hm').onclick = () => { snd.stop(); location.href = HOME; };
$('ls').onclick = () => pick($('pk').hidden); $('cl').onclick = () => pick(false); $('nx').onclick = () => open(idx + 1); $('ag').onclick = () => open(idx);
$('mu').onclick = () => { pref.mute = !pref.mute; put(); if (pref.mute) snd.stop(); else { snd.wake(); snd.settle(1); } hud(); };
const theme = () => { const h = root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); root.dataset.t = pref.theme || (h === 'dark' ? 'night' : 'day'); document.querySelector('meta[name=theme-color]').content = night() ? '#26282c' : '#d5c39c'; };
$('th').onclick = () => { pref.theme = night() ? 'day' : 'night'; put(); theme(); hud(); hall(pref.theme); };
new MutationObserver(() => { theme(); hud(); if (ready) hall(night() ? 'night' : 'day'); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
for (const e of ['pointerup', 'touchend', 'click']) addEventListener(e, () => snd.wake(), { capture: true, passive: true });
addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { if (document.hidden) snd.stop(); });
theme(); loadArt(); const h = sv.half?.i === sv.last ? sv.half : null; const back = d => { const v = d?.at ? d : h; if (v && STAGES[v.i]) open(v.i, structuredClone(v)); else open(Math.min(STAGES.length - 1, sv.last || 0)); fit(); if (!v) say('ادفع التماثيل وانقل المصباح حتى يقع كل ظل على نقشه', 4200); };
window.claude?.hot?.snapshot?.(() => busy ? {} : { i: idx, at, lamp, log }); window.claude?.hot?.ready ? window.claude.hot.ready(back) : back();
window.__lab = { get ready() { return ready && !!halls[night() ? 'night' : 'day']; }, get s() { return { at, lamp, busy, over, n: log.length, drag: !!drag, still: still(), ang, glow: glow?.m, thinking, pos, turn, v: drag?.v, s: drag?.s }; }, get view() { return { sc, ox, oy }; }, open, STAGES };
