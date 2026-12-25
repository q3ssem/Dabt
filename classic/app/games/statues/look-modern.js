// The hall of statues as painted: its motion, its weight and its drawing. The shadows are drawn by code alone.
import { W, H, N, LONG, DX, DY, step, shadow, gateOpen, reach, hits, won, search, read, moves, LAMP } from './rules.js';
import { createSound } from './sound.js';
const door = self.door, $ = i => document.getElementById(i), root = document.documentElement, C = 60, X = 35, Y = 166, VW = 430, VH = 932, VT = 108, VB = 812, CXR = X + W * C / 2, CYR = Y + H * C / 2, HEAVY = [1, 1.35, 1, 1.1];
let sv, STAGES, T, t0 = 0; const word = (k, ...a) => typeof T[k] === 'function' ? T[k](...a) : T[k], count = () => Object.keys(sv.done).length, put = () => door.save(sv, word('label', count(), STAGES.length)), spent = () => Math.round((performance.now() - t0) / 100) / 10;
const snd = createSound(), calm = { get matches() { return door.settings.calm === true; } }, cv = $('c'), g = cv.getContext('2d');
const SVG = d => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const I = { undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', reset: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5', hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z', solve: 'M7 4.5v15l12-7.5z', on: 'M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6', off: 'M4 9.5h4L13 5v14l-5-4.5H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2', moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z' };
const HUE = ['#c4552f', '#2a7f8a', '#8a5bb0', '#4f7d35'];
let st, idx = 0, at, lamp, log, busy = false, over = false, run = 0, sc = 1, ox = 0, oy = 0, k = 1, raf = 0, last = 0;
let pos, drag = null, ang = 0, dust = [], shakes = [0, 0, 0, 0], quake = 0, doorK = 1, doorWas = true, glow = null, deny = null, sayT = 0, lampHold = null, turn = null, lean = 0, leanI = 0, leanD = 0, av = 0, tickA = 0, haste = false;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), still = () => !lampHold && turn === null && Math.abs(wrap(SIDE(lamp) - ang)) < .02;
const night = () => root.dataset.t === 'night', cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, SIDE = a => a * Math.PI / 2 - Math.PI / 2; // 0 is the top, then with the clock
function say(t, ms = 2400) { $('say').innerHTML = '<span></span>'; $('say').firstChild.textContent = t; $('say').style.opacity = 1; clearTimeout(sayT); stays = !ms; if (ms) sayT = setTimeout(() => $('say').style.opacity = 0, ms); }
let stays = false; addEventListener('pointerdown', () => { if (stays) { stays = false; $('say').style.opacity = 0; } }, true); // words said without a time stay until the player touches the screen
function fit() { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; const a = document.querySelector('header').getBoundingClientRect().bottom, b = $('f').getBoundingClientRect().top; sc = Math.min(innerWidth / VW, Math.max(200, b - a) / (VB - VT)); ox = (innerWidth - VW * sc) / 2; oy = a + (b - a - (VB - VT) * sc) / 2 - VT * sc; wake(); }
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function hud() { $('n').textContent = word('moves', log.length, st.par); $('t').textContent = `${T.name} ${idx + 1}`; $('mu').innerHTML = SVG(door.settings.muted ? I.off : I.on); $('th').innerHTML = SVG(night() ? I.sun : I.moon); }
const lampXY = a => { const c = Math.cos(a), s = Math.sin(a), hw = W * C / 2 + 17, hh = H * C / 2 + 17, m = Math.min(hw / (Math.abs(c) || 1e-6), hh / (Math.abs(s) || 1e-6)); return [CXR + c * m, CYR + s * m]; };
function sync() { pos = at.map(p => [cx(p), cy(p)]); ang = SIDE(lamp); doorWas = gateOpen(st, at, lamp); doorK = doorWas ? 1 : 0; }
const quit = () => { if (log?.length && !over && !busy) door.measure('quit', { at: idx, moves: log.length, secs: spent() }); };
function open(i, from) { quit(); run++; idx = i; door.take({ stage: i, from: from || null }, 'modern'); t0 = performance.now(); st = STAGES[i]; at = st.at.slice(); lamp = st.lamp; log = []; if (from) { at = from.at; lamp = from.lamp; log = from.log; } busy = over = false; drag = lampHold = glow = deny = null; haste = false; $('win').hidden = true; snd.stop(); turn = null; av = 0; sync(); sv.last = i; put(); hud(); wake(); }
const keep = () => { sv.half = { i: idx, at, lamp, log }; put(); };
function commit(oldAt, oldLamp) {
  const before = hits(st, oldAt, oldLamp), now = hits(st, at, lamp); log.push([oldAt, oldLamp]); hud(); if (!busy) keep();
  if (now.some((v, i) => v && !before[i])) snd.seal(); swing();
  if (won(st, at, lamp)) { over = true; const id = run, shown = busy; setTimeout(() => { if (id !== run) return; snd.win(); quake = 1; wake(); if (!shown) { sv.done[idx] = Math.min(sv.done[idx] ?? 99, log.length); delete sv.half; put(); door.result({ stage: idx, moves: log.length, par: st.par, secs: spent() }); hud(); } $('wp').textContent = shown ? word('shown') : log.length <= st.par ? word('best', log.length) : word('more', log.length, st.par); $('nx').hidden = idx >= STAGES.length - 1; $('win').hidden = false; }, 650); }
}
function swing(a = at, l = lamp) { const o = gateOpen(st, a, l); if (o !== doorWas) { doorWas = o; if (st.gate >= 0) snd.gate(o); } }
/** what fills a cell: the edge of the hall, a statue, the gate or a wall */
const blocker = p => p < 0 ? 'edge' : at.includes(p) ? 'statue' : p === st.gate ? 'gate' : 'wall';
/* ---------- pushing: the finger leads and the stone follows with its weight ---------- */
function begin(i, d) { const r = reach(st, at, lamp, i, d); if (!r.n) { shakes[i] = 1; deny = { p: r.why === 'behind' ? step(at[i], (d + 2) % 4) : step(at[i], d), t: performance.now(), i, d, why: r.why }; snd.stuck(HEAVY[i]); if (r.why === 'behind') say(word('behind', blocker(step(at[i], (d + 2) % 4)))); return null; } return { i, d, n: r.n, lim: r.n * C, s: 0, v: 0, want: 0, from: at.slice(), cell: 0, off: [pos[i][0] - cx(at[i]), pos[i][1] - cy(at[i])] }; }
function pushStep(m, dt) {
  // the stone hangs on the finger by a stiff spring without any swing: a short pull at the start, never a jump, and it comes back when the finger does
  const w = HEAVY[m.i], max = m.lim, slam = !m.free && m.want > max + 14, target = Math.max(0, Math.min(max, m.want)), f = (m.free ? 11 : 14) / Math.sqrt(w), top = 340 / w, grip = 1500 / w, old = m.v, was = m.s;
  for (let q = 0; q < 3; q++) { const h = dt / 3; let a = f * f * (target - m.s) - 2 * f * m.v; if (a * m.v >= 0) a = Math.max(-grip, Math.min(grip, a)); m.v += a * h; m.v = Math.max(-top, Math.min(top, m.v)); m.s += m.v * h; if (m.s < 0) { m.s = 0; m.v = 0; } if (m.s > max) { m.s = max; if (m.v > 0) m.v = 0; } }
  lean += (Math.max(-1, Math.min(1, (m.v - old) / dt / 1300)) - lean) * Math.min(1, dt * 12); leanI = m.i; leanD = m.d;
  const u = DX[m.d], v = DY[m.d], sp = Math.abs(m.s - was) / dt; const slip = Math.exp(-dt * 19); m.off[0] *= slip; m.off[1] *= slip; pos[m.i] = [cx(m.from[m.i]) + u * m.s + m.off[0], cy(m.from[m.i]) + v * m.s + m.off[1]];
  const c = Math.round(m.s / C); if (c !== m.cell) { m.cell = c; const z = m.from.slice(); for (let q = 0; q < c; q++) z[m.i] = step(z[m.i], m.d); swing(z); }
  snd.scrape(Math.min(1, sp / 240), w); if (sp > 45 && Math.random() < .4 && !calm.matches) dust.push({ x: pos[m.i][0] - u * 21 + (Math.random() - .5) * 34 * Math.abs(v), y: pos[m.i][1] - v * 21 + 8 + (Math.random() - .5) * 26 * Math.abs(u), u: -u * 18 + (Math.random() - .5) * 26, v: -v * 18 - 8, t: 0, r: 2 + Math.random() * 4 });
  if (slam && m.s >= max - 1.5) { if (!m.hit) { m.hit = true; snd.wall(w, Math.min(1, .45 + Math.abs(old) / 360)); quake = Math.max(quake, Math.min(.5, Math.abs(old) / 480)); } } else if (m.s < max - 10) m.hit = false;
  if (m.free && Math.abs(target - m.s) < .8 && Math.abs(m.v) < 26) land(m);
}
/** the finger is lifted: the stone goes on to the cell that was asked, a third of the way is enough, or back to where it stood */
function release(m) { m.c = Math.max(0, Math.min(m.n, Math.floor(m.want / C + .66))); m.free = true; m.lim = m.n * C; m.want = m.c * C; }
function land(m) { if (drag !== m) return; drag = null; snd.stop(); if (!m.c) { swing(); return; } const old = at, z = at.slice(); for (let q = 0; q < m.c; q++) z[m.i] = step(z[m.i], m.d); at = z; if (!m.hit) { snd.settle(HEAVY[m.i]); quake = Math.max(quake, .12 * HEAVY[m.i]); } commit(old, lamp); }
/** something else is asked while a stone or the lamp is on its way: the move is done now, and the eye sees the rest of it run quickly */
const rush = () => { if (drag && !drag.free) release(drag); if (drag) land(drag); if (turn !== null) { const l = turn; turn = null; haste = true; snd.stop(); snd.lamp(); setLamp(l); } };
function setLamp(l) { const o = lamp; lamp = l; commit(at, o); }
/** the lamp is heavy: the move is not counted and the shadows do not rest until it reaches its place */
function lampStep(dt, now) {
  const to = lampHold ? lampHold.a : ang + wrap(SIDE(turn ?? lamp) - ang), gap = to - ang, max = calm.matches || haste ? 11 : 4.2;
  if (lampHold ? Math.abs(gap) < .03 && Math.abs(av) < .08 : Math.abs(gap) < .014 && Math.abs(av) < .3) { av = 0; if (lampHold) return snd.turn(0), false; const moved = turn !== null || Math.abs(gap) > 1e-6; ang = SIDE(turn ?? lamp); haste = false; snd.stop(); if (turn !== null) { const l = turn; turn = null; snd.lamp(); quake = Math.max(quake, .22); setLamp(l); } return moved; }
  const want = Math.max(-max, Math.min(max, gap * 9)); av += (want - av) * Math.min(1, dt * (haste ? 30 : Math.abs(want) > Math.abs(av) ? 8 : 14)); ang += av * dt; snd.turn(Math.min(1, Math.abs(av) / 4.2)); if (Math.abs(ang - tickA) > .3) { tickA = ang; snd.ratchet(); } return true;
}
/* ---------- the hand ---------- */
const P = e => [(e.clientX - ox) / sc, (e.clientY - oy) / sc]; let pid = null, press = null;
/** what is under the finger: the cell a statue stands on, then its body as it is seen, front ones first, then the nearest one */
function under(x, y) {
  const l = lampXY(ang), far = Math.hypot(x - l[0], y - l[1]), order = pos.map((_, i) => i).sort((a, b) => pos[b][1] - pos[a][1]); let i = order.find(j => Math.max(Math.abs(pos[j][0] - x), Math.abs(pos[j][1] - y)) < 30) ?? order.find(j => Math.abs(pos[j][0] - x) < 28 && y < pos[j][1] + 30 && y > pos[j][1] + FOOT - TALL[j] - 4);
  if (far < 44 && (i === undefined || Math.hypot(x - pos[i][0], y - pos[i][1]) > far)) return 'lamp'; return i ?? order.find(j => Math.max(Math.abs(pos[j][0] - x), Math.abs(pos[j][1] - y)) < 42);
}
cv.onpointerdown = e => { snd.wake(); if (pid !== null && e.isPrimary) { pid = null; press = null; lampHold = null; rush(); } if (pid !== null || busy || over) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} const [x, y] = P(e), i = under(x, y); glow = deny = null; if (i === 'lamp') { rush(); if (!over) { lampHold = { a: ang }; turn = null; } } else if (i !== undefined) press = { i, x, y }; wake(); };
cv.onpointermove = e => {
  if (e.pointerId !== pid) return; const [x, y] = P(e); if (lampHold) lampHold.a += wrap(Math.atan2(y - CYR, x - CXR) - lampHold.a);
  // the way is chosen again as long as the stone has not left its place
  if (press && drag && !drag.free && drag.s < 5) { const u = x - press.x, v = y - press.y, d = Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0; if (d !== drag.d && Math.max(Math.abs(u), Math.abs(v)) > 13) { pos[drag.i] = [cx(at[drag.i]), cy(at[drag.i])]; drag = null; snd.stop(); } }
  if (press && (!drag || drag.free)) { const u = x - press.x, v = y - press.y, a = Math.max(Math.abs(u), Math.abs(v)); if (a > 8) { rush(); if (over) press = null; else { const d = Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0; if (press.no !== d) { drag = begin(press.i, d); if (!drag) { press.no = d; } else press.no = undefined; } } } }
  if (press && drag && !drag.free) drag.want = (x - press.x) * DX[drag.d] + (y - press.y) * DY[drag.d]; wake();
};
cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== pid) return; pid = null; press = null; if (lampHold) { const [u, v] = lampXY(lampHold.a), p = (u - CXR) / (W * C / 2 + 17), q = (v - CYR) / (H * C / 2 + 17), l = Math.abs(p) > Math.abs(q) ? (p > 0 ? 1 : 3) : q > 0 ? 2 : 0; lampHold = null; turn = l === lamp ? null : l; } if (drag && !drag.free) release(drag); wake(); };
/* ---------- one frame ---------- */
function tick(now) {
  raf = 0; if (!st) return; const dt = Math.max(.004, Math.min(.034, (now - last) / 1000)); last = now; let live = false;
  if (drag) { pushStep(drag, dt); live = true; }
  // a stone that is not in the hand runs quickly to where the rules say it stands: after an undo, or when the next one was already pushed
  pos.forEach((q, i) => { if (drag?.i === i) return; const u = cx(at[i]) - q[0], v = cy(at[i]) - q[1]; if (!u && !v) return; const f = Math.hypot(u, v) < .6 || calm.matches ? 1 : 1 - Math.exp(-dt * 19); q[0] += u * f; q[1] += v * f; live = true; });
  if (!drag && (lampHold || turn !== null || ang !== SIDE(lamp)) && lampStep(dt, now)) live = true; if (lampHold) live = true;
  if (!drag && lean) { lean *= Math.max(0, 1 - dt * 8); if (Math.abs(lean) < .01) lean = 0; live = true; }
  const dk = (doorWas ? 1 : 0) - doorK; if (Math.abs(dk) > .01) { doorK += Math.sign(dk) * Math.min(Math.abs(dk), dt * 3.2); live = true; }
  for (const p of dust) { p.t += dt * 1.7; p.x += p.u * dt; p.y += p.v * dt; } dust = dust.filter(p => p.t < 1); shakes = shakes.map(v => Math.max(0, v - dt * 3.4)); quake = Math.max(0, quake - dt * 3.2); if (dust.length || quake || shakes.some(Boolean)) live = true;
  if (glow) { if (now - glow.t > 3000) glow = null; live = true; } if (deny) { if (now - deny.t > 1400) deny = null; live = true; }
  draw(now); if (live) wake();
}
/* ---------- drawing: the parts of STATUES ART R01, the shadow by code alone ---------- */
const KIND = ['circle', 'diamond', 'triangle', 'square'], NAMES = [...KIND.flatMap(n => ['engraving_' + n, 'engraving_lit_' + n]), 'wall_01', 'wall_02', 'wall_03', 'wall_04', 'gate_frame', 'gate_bars', 'eye_open', 'eye_shut', 'lamp', 'cast'], CAST = Array.from({ length: 12 }, (_, i) => 'statue_' + i), TALL = [86, 86, 86, 86], WIDE = 48.8, FOOT = 29;
/** who stands on which base: another company in every stage, never the same one twice in a stage */
const who = i => (i + idx * 3 + (idx >> 2)) % CAST.length;
const art = {}, halls = {}, walls = [], dark = [], ghost = []; let ready = false, fade = [0, 0, 0, 0], litK = [0, 0, 0, 0];
const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(n)); i.src = `art/${n}.webp`; });
const sheet = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
async function hall(n) { if (!halls[n]) { try { halls[n] = await load('hall_' + n); } catch { return $('ld').textContent = word('noArt'); } } wake(); }
async function loadArt() {
  try { await Promise.all(NAMES.map(async n => { art[n] = await load(n); })); } catch { $('ld').textContent = word('noArt'); return; }
  CAST.forEach((n, i) => { const w = 180, h = 317, im = art[n] = sheet(w, h, c => c.drawImage(art.cast, i % 6 * 184 + 2, (i / 6 | 0) * 321 + 2, w, h, 0, 0, w, h));
    dark[i] = sheet(w, h, c => { c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1b1420'; c.fillRect(0, 0, w, h); });
    ghost[i] = sheet(w, h, c => { c.drawImage(im, 0, 0); c.globalCompositeOperation = 'destination-in'; const y = h * .62, q = c.createLinearGradient(0, y - 24, 0, y + 36); q.addColorStop(0, 'rgba(0,0,0,.36)'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(0, 0, w, h); }); });
  for (let i = 1; i < 5; i++) { const w = art['wall_0' + i], tint = c => sheet(w.width, w.height, q => { q.drawImage(w, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = c; q.fillRect(0, 0, w.width, w.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(w, 0, 0); }); walls.push([tint('#c4aa84'), tint('#9c9390')]); }
  ready = true; await hall(night() ? 'night' : 'day'); $('ld').hidden = true; wake();
}
const sym = (i, x, y, r) => { g.beginPath(); if (i === 0) g.arc(x, y, r, 0, 7); else if (i === 1) { for (let q = 0; q < 4; q++) g.lineTo(x + Math.cos(q * Math.PI / 2) * r * 1.15, y + Math.sin(q * Math.PI / 2) * r * 1.15); g.closePath(); } else if (i === 3) g.rect(x - r * .92, y - r * .92, r * 1.84, r * 1.84); else { for (let q = 0; q < 3; q++) g.lineTo(x + Math.cos(q * 2.094 - 1.571) * r * 1.2, y + Math.sin(q * 2.094 - 1.571) * r * 1.2 + r * .15); g.closePath(); } };
const cell = (n, p, a = 1) => { if (a <= 0) return; g.globalAlpha = a; g.drawImage(art[n], cx(p) - 30, cy(p) - 30, 60, 60); g.globalAlpha = 1; };
/** does this statue hide an engraving, an eye or the tip of a shadow in the row behind it? */
function hides(i, cur, ok, dx, dy) { const [x, y] = pos[i], over = (u, v) => Math.abs(u - x) < 40 && v < y - 20 && v > y + FOOT - TALL[i] - 6; if (st.goal.some((p, j) => !ok[j] && over(cx(p), cy(p))) || (st.gate >= 0 && over(cx(st.eye), cy(st.eye)))) return true; return pos.some(([a, b], j) => j !== i && !ok[j] && over(a + dx * LONG[j] * C, b + dy * LONG[j] * C) && (!still() || shadow(st, cur, j, lamp).tip >= 0)); }
/** two footprints, looking the way of the push */
function feet(x, y, d, c, n) { g.save(); g.translate(x, y); g.rotate(d * Math.PI / 2); g.fillStyle = c; for (const k of [-1, 1]) { const v = (n + (k > 0 ? 1 : 0)) % 2 ? -4 : 3; g.beginPath(); g.ellipse(k * 7, v - 3, 4.4, 6.4, k * .12, 0, 7); g.ellipse(k * 6.4, v + 7, 3.2, 3.6, 0, 0, 7); g.fill(); } g.restore(); }
function draw(now) {
  const nt = night(), H0 = halls[nt ? 'night' : 'day'], jx = calm.matches ? 0 : Math.sin(now / 17) * quake * 4, jy = calm.matches ? 0 : Math.cos(now / 13) * quake * 4; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = nt ? '#26282c' : '#d5c39c'; g.fillRect(0, 0, innerWidth, innerHeight); if (!ready || !H0) return; g.imageSmoothingQuality = 'high';
  const base = () => g.setTransform(k * sc, 0, 0, k * sc, k * (ox + jx), k * (oy + jy)); base();
  // the hall once; what is left of the screen is filled with the hall's edge, mirrored
  const m = H0.width / 620, n = H0.height / VH, L0 = -ox / sc - 6, R0 = (innerWidth - ox) / sc + 6, T0 = -oy / sc - 6, B0 = (innerHeight - oy) / sc + 6, S = 100;
  const col = (sx, w, x, flip) => { const row = (sy, h, y, f) => { g.save(); g.translate(flip ? x + w : x, f ? y + h : y); g.scale(flip ? -1 : 1, f ? -1 : 1); g.drawImage(H0, sx * m, sy * n, w * m, h * n, 0, 0, w + .6, h + .6); g.restore(); }; for (let y = VH, f = 1; y < B0; y += 130, f ^= 1) row(VH - 130, 130, y, f); for (let y = -130, f = 1; y + 130 > T0; y -= 130, f ^= 1) row(0, 130, y, f); row(0, VH, 0, 0); };
  for (let x = -95 - S, f = 1; x + S > L0; x -= S, f ^= 1) col(0, S, x, f); for (let x = 525, f = 1; x < R0; x += S, f ^= 1) col(620 - S, S, x, f); col(0, 620, -95, 0);
  const [lx, ly] = lampXY(ang), lg = g.createRadialGradient(lx, ly, 8, lx, ly, 560); lg.addColorStop(0, nt ? 'rgba(255,190,88,.62)' : 'rgba(255,214,120,.50)'); lg.addColorStop(.45, nt ? 'rgba(255,170,70,.20)' : 'rgba(255,214,130,.14)'); lg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = lg; const e0 = X - 17, f0 = Y - 17, e1 = e0 + W * C + 34, f1 = f0 + H * C + 34; g.beginPath(); g.moveTo(e0 + 14, f0); g.arcTo(e1, f0, e1, f1, 14); g.arcTo(e1, f1, e0, f1, 14); g.arcTo(e0, f1, e0, f0, 14); g.arcTo(e0, f0, e1, f0, 14); g.closePath(); g.fill();
  const calmLamp = still(), cur = at.slice(); if (drag) for (let q = 0; q < drag.cell; q++) cur[drag.i] = step(cur[drag.i], drag.d); const ok = st.goal.map((v, i) => calmLamp && shadow(st, cur, i, lamp).tip === v && !(drag && drag.i === i && Math.abs(drag.s - drag.cell * C) > 12));
  st.goal.forEach((p, i) => { litK[i] += ((ok[i] ? 1 : 0) - litK[i]) * .2; if (Math.abs(litK[i] - (ok[i] ? 1 : 0)) < .02) litK[i] = ok[i] ? 1 : 0; else wake(); if (litK[i]) { const x = cx(p), y = cy(p), r = g.createRadialGradient(x, y, 10, x, y, 46); r.addColorStop(0, `rgba(255,205,80,${.8 * litK[i]})`); r.addColorStop(1, 'rgba(255,205,80,0)'); g.fillStyle = r; g.fillRect(x - 46, y - 46, 92, 92); } cell('engraving_' + KIND[i], p, 1); });
  if (st.gate >= 0) { cell('eye_open', st.eye); cell('eye_shut', st.eye, doorK); }
  // the shadow: the statue's own shape stretched away from the lamp, its sign at the tip
  const dx = -Math.cos(ang), dy = -Math.sin(ang); g.save(); g.beginPath(); g.rect(X, Y, W * C, H * C); g.clip();
  pos.forEach(([x, y], i) => { let L = LONG[i] * C, cut = false; if (calmLamp) { const s = shadow(st, cur, i, lamp); if (s.tip < 0) { cut = true; L = s.cells.length * C + 28; } } const foot = 14 * Math.abs(dy), full = LONG[i] * C + 20 - foot * dy - (LONG[i] === 1 ? 18 * Math.max(0, -dy) : 0), h = TALL[i], w = WIDE * (1 - .3 * Math.max(0, -dy)), sh = nt ? .66 : .50;
    g.save(); if (cut) { g.beginPath(); const a = 34; g.moveTo(x - dy * a, y + dx * a); g.lineTo(x - dy * a + dx * L, y + dx * a + dy * L); g.lineTo(x + dy * a + dx * L, y - dx * a + dy * L); g.lineTo(x + dy * a, y - dx * a); g.closePath(); g.clip(); }
    g.globalAlpha = sh; g.transform(-dy, dx, dx * full / (h - 8), dy * full / (h - 8), x, y + foot); g.scale(1, -1); g.drawImage(dark[who(i)], -w / 2, -(h - 8), w, h); g.restore();
    if (!cut && !ok[i]) { const lift = LONG[i] === 1 ? Math.max(0, -dy) : 0, u = x + dx * L, v = y + dy * L - 13 * lift; const under = calmLamp ? st.goal.findIndex((p, j) => j !== i && Math.hypot(cx(p) - x - dx * L, cy(p) - y - dy * L) < 20) : -1; if (under >= 0) cell('engraving_' + KIND[under], st.goal[under], .6); else if (calmLamp && st.gate >= 0 && Math.hypot(cx(st.eye) - x - dx * L, cy(st.eye) - y - dy * L) < 20) cell('eye_shut', st.eye, .6 * doorK); sym(i, u, v, 17 - 3 * lift); if (under < 0) { g.fillStyle = `rgba(27,20,32,${sh})`; g.fill(); } g.lineJoin = 'round'; g.strokeStyle = nt ? 'rgba(10,8,14,.9)' : 'rgba(255,248,226,.9)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = ok[i] ? '#ffdb62' : HUE[i]; g.lineWidth = 2.8; g.stroke(); } }); g.restore();
  st.goal.forEach((p, i) => cell('engraving_lit_' + KIND[i], p, litK[i])); // the golden engraving lies over the shadow, so that it does not dim
  for (const p of dust) { g.fillStyle = `rgba(${nt ? '190,180,160' : '160,136,98'},${.55 * (1 - p.t)})`; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + p.t * 2), 0, 7); g.fill(); }
  // everything that has height is ordered from back to front
  const things = st.walls.map(p => [cy(p) + 1, () => { g.fillStyle = nt ? 'rgba(6,6,10,.42)' : 'rgba(74,48,22,.34)'; g.fillRect(cx(p) - 31, cy(p) - 26, 65, 61); g.drawImage(walls[(p * 7 + (p / W | 0) * 3) % 4][nt ? 1 : 0], cx(p) - 30, cy(p) - 44, 60, 74); }]);
  if (st.gate >= 0) things.push([cy(st.gate) - 1, () => { const x = cx(st.gate), y = cy(st.gate); if (doorK < 1) { g.save(); g.beginPath(); g.rect(x - 30, y - 25, 60, 55); g.clip(); g.drawImage(art.gate_bars, x - 30, y - 30 - doorK * 52, 60, 60); g.restore(); } cell('gate_frame', st.gate); }]);
  pos.forEach(([x0, y], i) => things.push([y, () => { const x = x0 + Math.sin(now / 15) * shakes[i] * 4, h = TALL[i], want = hides(i, cur, ok, dx, dy) ? 1 : 0; fade[i] += (want - fade[i]) * .22; if (Math.abs(want - fade[i]) < .02) fade[i] = want; else wake();
    g.fillStyle = 'rgba(20,14,16,.30)'; g.beginPath(); g.ellipse(x, y + 27, 28, 5, 0, 0, 7); g.fill(); // only a touch of dark where it stands
    const tilt = calm.matches || i !== leanI ? 0 : -lean * DX[leanD] * .06; if (tilt) { g.save(); g.translate(x, y + 25); g.rotate(tilt); g.translate(-x, -y - 25); }
    if (fade[i] > 0) { g.drawImage(ghost[who(i)], x - WIDE / 2, y + FOOT - h, WIDE, h); g.globalAlpha = 1 - fade[i]; } if (fade[i] < 1) g.drawImage(art[CAST[who(i)]], x - WIDE / 2, y + FOOT - h, WIDE, h); g.globalAlpha = 1; sym(i, x, y + FOOT - h * .147, 8.4); g.fillStyle = HUE[i]; g.fill(); g.strokeStyle = '#4a2a10'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); if (tilt) g.restore(); }]));
  things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  // where the one who pushes stands: his steps while the stone moves, and a marked place when there is no room for him
  if (drag && drag.s > 6 && !busy) feet(pos[drag.i][0] - DX[drag.d] * 47, pos[drag.i][1] - DY[drag.d] * 47, drag.d, nt ? 'rgba(255,232,180,.75)' : 'rgba(70,42,18,.62)', Math.floor(drag.s / 15));
  if (press && !drag && press.i !== undefined && !over) for (let d = 0; d < 4; d++) { if (!reach(st, at, lamp, press.i, d).n) continue; const [u, v] = pos[press.i]; g.save(); g.translate(u + DX[d] * 41, v + DY[d] * 41); g.rotate(d * Math.PI / 2); g.beginPath(); g.moveTo(-9, 5); g.lineTo(0, -6); g.lineTo(9, 5); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#4a2f10'; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#ffdc5c'; g.lineWidth = 4.5; g.stroke(); g.restore(); }
  if (deny) { const e = Math.max(0, (now - deny.t - 700) / 700), far = deny.why === 'behind', s = far ? 1 : -1, r = far && deny.p < 0 ? 40 : far ? C : 42, x = cx(at[deny.i]) - DX[deny.d] * r * s, y = cy(at[deny.i]) - DY[deny.d] * r * s; if (far) { g.globalAlpha = Math.max(0, 1 - e); if (deny.p >= 0) { g.fillStyle = 'rgba(206,40,22,.26)'; g.fillRect(x - 29, y - 29, 58, 58); g.strokeStyle = '#fff6e2'; g.lineWidth = 4.5; g.strokeRect(x - 27, y - 27, 54, 54); g.strokeStyle = '#ce2816'; g.lineWidth = 2.5; g.strokeRect(x - 27, y - 27, 54, 54); } g.globalAlpha = 1; } g.lineCap = 'round'; for (const [c, w] of [[`rgba(255,246,226,${Math.max(0, 1 - e)})`, 9], [`rgba(206,40,22,${Math.max(0, 1 - e)})`, 5.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); } }
  const lr = g.createRadialGradient(lx, ly, 2, lx, ly, 46); lr.addColorStop(0, 'rgba(255,214,110,.85)'); lr.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = lr; g.fillRect(lx - 46, ly - 46, 92, 92); g.drawImage(art.lamp, lx - 24, ly - 24, 48, 48);
  if (!log.length && calmLamp) { g.strokeStyle = nt ? 'rgba(255,226,150,.9)' : 'rgba(120,72,14,.85)'; g.lineWidth = 2.5; g.setLineDash([5, 6]); g.beginPath(); g.arc(lx, ly, 27, 0, 7); g.stroke(); g.setLineDash([]); }
  if (glow) { const e = (now - glow.t) / 800 % 1; g.fillStyle = '#ffdc5c'; g.strokeStyle = '#4a2f10'; g.lineWidth = 2; const G = read(glow.m); if (G.lamp !== undefined) { const [u, v] = lampXY(SIDE(G.lamp)); g.globalAlpha = 1 - e * .6; g.beginPath(); g.arc(u, v, 14 + e * 14, 0, 7); g.lineWidth = 9; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffdc5c'; g.stroke(); g.globalAlpha = 1; } else { const { i, d, n } = G, [u, v] = pos[i]; g.save(); g.translate(u + DX[d] * (34 + e * (n * C - 20)), v + DY[d] * (34 + e * (n * C - 20))); g.rotate(d * Math.PI / 2); g.beginPath(); g.moveTo(0, -13); g.lineTo(12, 3); g.lineTo(5, 3); g.lineTo(5, 13); g.lineTo(-5, 13); g.lineTo(-5, 3); g.lineTo(-12, 3); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
}
/* ---------- the tools ---------- */
async function solve() { if (busy) return; open(idx); snd.wake(); busy = true; const id = run, w = ms => new Promise(r => setTimeout(r, ms)); await w(400); for (const m of st.sol) { if (id !== run) return; const { lamp: l, i, d, n } = read(m); if (l !== undefined) { turn = l; wake(); while (id === run && turn !== null) await w(16); if (id !== run) return; await w(260); } else { drag = begin(i, d); const q = drag; q.want = n * C; release(q); wake(); while (id === run && drag === q) await w(16); if (id !== run) return; await w(260); } } busy = false; }
/** the next move: from the kept answer while we are on its way, or else by a search in short steps that never stops the motion */
let thinking = false;
async function hint() {
  if (busy || thinking) return; rush(); if (over || !still()) return; let a = st.at, l = st.lamp, r = null; const same = () => l === lamp && a.every((p, i) => p === at[i]);
  for (const m of st.sol) { if (same()) { r = [m]; break; } const n = moves(st, a, l).find(x => x.m === m); a = n.at; l = n.lamp; }
  if (!r) { thinking = true; const id = run, z = at, y = lamp, t0 = performance.now(), it = search(st, at, lamp); let told = false; for (;;) { const e = performance.now() + 9; let q; do q = it.next(); while (!q.done && performance.now() < e); if (id !== run || z !== at || y !== lamp || over) { thinking = false; return; } if (q.done) { r = q.value; break; } if (!told && performance.now() - t0 > 350) { told = true; say(word('looking'), 9000); } await new Promise(s => setTimeout(s)); } thinking = false; if (told) $('say').style.opacity = 0; if (!r) return say(word('noWay')); }
  glow = { m: r[0], t: performance.now() }; if (r[0] >= LAMP) say(word('lampHere')); wake();
}
const TOOLS = [['undo', 'undo', () => { if (busy || over) return; rush(); if (over) return; if (!log.length) return; [at, lamp] = log.pop(); haste = true; swing(); keep(); hud(); snd.settle(1); wake(); }], ['reset', 'reset', () => { open(idx); delete sv.half; put(); snd.settle(1.2); }], ['hint', 'hint', hint], ['solve', 'solve', solve]];
const pick = on => { if (on) { $('pt').textContent = T.name; $('pn').textContent = T.done(Object.keys(sv.done).length, STAGES.length); } if (on) $('gr').innerHTML = STAGES.map((s, i) => `<button data-s="${i}" aria-pressed="${i === idx}">${i + 1}<small>${sv.done[i] === undefined ? '' : sv.done[i] <= s.par ? '★ ' + sv.done[i] : '✓ ' + sv.done[i]}</small></button>`).join(''); $('pk').hidden = !on; document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { pick(false); const i = +b.dataset.s; if (i !== idx || over) open(i, sv.half?.i === i ? structuredClone(sv.half) : undefined); }); };
const theme = () => { root.dataset.t = door.settings.theme === 'dark' ? 'night' : 'day'; };
/** begin, once the page stands and the door has spoken */
export default async function enter(stages, text, { save, open: want, card }) {
  STAGES = stages; T = { name: card?.name, ...text }; sv = save || {}; if (sv.set !== 16) { delete sv.half; delete sv.stone; sv.done = {}; sv.last = 0; sv.set = 16; } sv.done ||= {};
  $('f').innerHTML = TOOLS.map(([i, l]) => `<button data-k="${i}">${SVG(I[i])}<span>${word(l)}</span></button>`).join(''); [...$('f').children].forEach((b, i) => b.onclick = TOOLS[i][2]);
  $('hm').innerHTML = SVG('M4 11l8-7 8 7v9h-5v-6H9v6H4z'); $('hm').onclick = () => { snd.stop(); door.exit(); };
  $('ls').onclick = () => pick($('pk').hidden); $('cl').onclick = () => pick(false); $('nx').onclick = () => open(idx + 1); $('ag').onclick = () => open(idx);
  $('mu').onclick = () => { door.set('muted', !door.settings.muted); if (!door.settings.muted) { snd.wake(); snd.settle(1); } }; $('th').onclick = () => door.set('theme', night() ? 'light' : 'dark');
  door.on('settings', () => { const n = night(); if (door.settings.muted) snd.stop(); theme(); hud(); if (n !== night() && ready) { door.after(hall(night() ? 'night' : 'day')); door.busy(); } wake(); }); door.on('close', () => { quit(); snd.stop(); });
  for (const e of ['pointerup', 'touchend', 'click']) addEventListener(e, () => snd.wake(), { capture: true, passive: true }); addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { if (document.hidden) snd.stop(); });
  theme(); const come = door.after(loadArt()); await document.fonts?.load('700 16px T', word('help')).catch(() => {}); const h = want ? null : sv.half?.i === sv.last ? sv.half : null; if (want) open(want.stage, want.from ? structuredClone(want.from) : undefined); else if (h && STAGES[h.i]) open(h.i, structuredClone(h)); else open(Math.min(STAGES.length - 1, sv.last || 0)); fit(); if (!h) say(word('help'), 0);
  await come; door.ready();
  self.__game = { get ready() { return ready && !!halls[night() ? 'night' : 'day']; }, get s() { return { at, lamp, busy, over, n: log.length, drag: !!drag, still: still(), ang, glow: glow?.m, thinking, pos, turn, v: drag?.v, s: drag?.s }; }, get view() { return { sc, ox, oy }; }, open, STAGES };
}
