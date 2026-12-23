// The two rooms as painted: their motion and their drawing.
import * as R from './rules.js'; import { clamp } from '../../engines/lab/2/kit.js'; import { art, loader, at as img, cast, backdrop } from '../../engines/lab/2/art.js'; import PIECES from './art/pieces.js';
const C = 50, X0 = 40, TOP = [130, 412], xy = p => [X0 + (p % R.A % R.W + .5) * C, TOP[p / R.A | 0] + ((p % R.A / R.W | 0) + .5) * C];
const TONE = [['#ffe9ae', '#e0a52e', '#6d4607'], ['#f3fbff', '#8fb4c9', '#28465a']];
const load = loader({ pieces: PIECES }, [], ['bg', 'room_a', 'room_b']);
const WHO = ['sun', 'moon'];
function scene(g, b, api) {
  const nt = api.night, st = api.st, d = nt ? '_night' : '_day'; backdrop(g, 'bg' + d, b);
  for (const r of [0, 1]) { const y0 = TOP[r], n = `room_${'ab'[r]}${d}`; cast(g, n, X0, y0 + 7, { ax: 12, ay: 12, a: .5 }); img(g, n, X0, y0, { ax: 12, ay: 12 });
    // the light of the night: a lamp in the first and a moon in the second
    if (nt) { g.save(); g.beginPath(); g.rect(X0, y0, 350, 250); g.clip(); g.globalCompositeOperation = 'soft-light'; const q = g.createRadialGradient(X0 + (r ? 290 : 80), y0 + 40, 10, X0 + (r ? 250 : 110), y0 + 90, 330); q.addColorStop(0, r ? 'rgba(205,235,255,1)' : 'rgba(255,205,110,1)'); q.addColorStop(.55, r ? 'rgba(150,200,255,.55)' : 'rgba(255,150,50,.6)'); q.addColorStop(1, 'rgba(10,10,30,.25)'); g.fillStyle = q; g.fillRect(X0, y0, 350, 250); g.restore(); }
    // the lines of the squares are faint, enough to count the way
    g.strokeStyle = nt ? 'rgba(255,255,255,.10)' : 'rgba(60,35,10,.16)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < R.W; i++) { g.moveTo(X0 + i * C, y0); g.lineTo(X0 + i * C, y0 + 250); } for (let i = 1; i < 5; i++) { g.moveTo(X0, y0 + i * C); g.lineTo(X0 + 350, y0 + i * C); } g.stroke();
    if (st.rift !== undefined) img(g, r ? 'rift_b' : 'rift_a', ...xy(r * R.A + st.rift), { s: .94 }); st.goal.forEach((p, i) => { if ((p / R.A | 0) === r) img(g, 'goal_' + WHO[i], ...xy(p)); });
    for (const p of [...st.walls[r]].sort((p, q) => p - q)) { const [x, y] = xy(r * R.A + p), w = `wall_${'ab'[r]}${1 + (p * 5 + (p / R.W | 0) * 2 + api.idx) % 4}`; cast(g, w, x + 3, y + 5, { ax: 25, ay: 33, a: .5 }); img(g, w, x, y, { ax: 25, ay: 33 }); } }
  if (st.mirror) { const n = [1, 2].filter(k => st.mirror & k); n.forEach((k, i) => { const x = 215 + (i - (n.length - 1) / 2) * 62, m = k === 2 ? 'mirror_v' : 'mirror_h'; cast(g, m, x, 400, { a: .5 }); img(g, m, x, 397); }); }
}
// A door and its plate share one colour: who stands on the plate in one world opens the door in the other
function gate(g, st, k, on) { // k from 0 shut to 1 open
  if (st.door === undefined) return; const [px, py] = xy(st.plate), [x, y] = xy(st.door); cast(g, 'button_off', px, py + 3); img(g, on ? 'button_on' : 'button_off', px, py + (on ? 1.5 : 0), { s: on ? .95 : 1 });
  img(g, 'gate_frame', x, y); g.save(); g.beginPath(); g.rect(x - 17.5, y - 17.5, 35, 35); g.clip(); for (const s of [-1, 1]) g.drawImage(art[s < 0 ? 'gate_left' : 'gate_right'], x + (s < 0 ? -18 : 0) + s * k * 14.5, y - 18, 18, 36); g.restore();
}
function make(api) {
  const { snd } = api; let mv = null, v = 0, hold = null, q0 = [], glow = null, lastD = -1, lean = 0, leanD = 0, told = -1, dr = 0; const ajar = () => api.st.door !== undefined && (R.open(api.st, api.s) || api.s.includes(api.st.door)) ? 1 : 0;
  // mv.x is the part of a square. The two pieces are one mass on a spring that the finger pulls: weight and rubbing, then it goes on or comes back by its place and its push
  const plan = d => { const a = api.s, b = R.step(api.st, a, d); if (R.same(a, b)) return null; const mid = a.map((p, i) => (p / R.A | 0) !== (b[i] / R.A | 0) ? (b[i] + R.A) % (2 * R.A) : b[i]); return { a, b, mid, d, x: 0, w: 0, tp: mid.some((p, i) => p !== b[i]) }; };
  const flip = d => hold?.r ? R.face(api.st, R.A, d) : d, along = d => { const k = flip(d); return hold.ax * R.DX[k] + hold.ay * R.DY[k]; }, spend = (d, n) => { const k = flip(d); if (R.DX[k]) { hold.ax -= R.DX[k] * n; hold.ay *= .55; } else { hold.ay -= R.DY[k] * n; hold.ax *= .55; } };
  const thud = d => { if (told === d) return; told = d; snd.cut('dull', { len: .2, vol: .5, rate: .6 }); api.bump(.12); };
  const land = () => { const m = mv; mv = null; api.commit(m.b, m.d); m.a.forEach((p, i) => { if (p === m.b[i]) return; if (m.b[i] === api.st.goal[i]) snd.seal(); if (R.step(api.st, m.b, m.d)[i] === m.b[i]) { const [x, y] = xy(m.b[i]); snd.cut('hit', { len: .22, vol: .12 + Math.min(.5, v * .09), rate: .9 }); if (v > 2.5) api.puff(x, y + 14, 3); } }); };
  const pick = () => { // the line of the motion keeps to the way it runs, and a shaking finger does not bend it
    const X = Math.abs(hold.ax), Y = Math.abs(hold.ay), dx = hold.ax > 0 ? 1 : 3, dy = hold.ay > 0 ? 2 : 0, was = lastD < 0 ? -1 : flip(lastD) % 2, h = was === 1 ? X + C * .22 > Y : was === 0 ? X > Y + C * .22 : X > Y, o = h ? [[X, dx], [Y, dy]] : [[Y, dy], [X, dx]]; o.forEach(q => { q[1] = flip(q[1]); }); return o; };
  return {
    get idle() { return !mv && !hold && !q0.length; }, sync() { mv = hold = glow = null; q0 = []; v = lean = 0; lastD = told = -1; dr = ajar(); }, rush() { if (mv) { if (mv.x > .5 || mv.w) land(); else mv = null; } hold = null; q0 = []; v = 0; snd.stop(); },
    down(x, y) { glow = null; if (api.over) return; hold = { r: y > 397 ? 1 : 0, x, y, ax: 0, ay: 0 }; lastD = told = -1; }, move(x, y) { if (!hold) return; const L = 8 * C; hold.ax = clamp(hold.ax + x - hold.x, -L, L); hold.ay = clamp(hold.ay + y - hold.y, -L, L); hold.x = x; hold.y = y; },
    up() { if (!hold) return; let n = 0, d = lastD; const own = mv && mv.go === undefined; if (own) { const c = along(mv.d) / C; d = mv.d; n = Math.max(mv.x > .42 || v > 1.4 && mv.x > .14 ? 1 : 0, Math.round(c)); } else { const [q] = pick(); d = q[1]; n = Math.round(q[0] / C); } hold = null; if (own) { mv.go = n > 0; n--; } if (n > 0 && q0.length < 3) q0.push({ d, n }); }, // what is pulled during a motion waits its turn and is not lost
    tick(dt) {
      let live = !!(q0.length || glow || api.st.rift !== undefined && !api.calm.matches); if (glow && performance.now() - glow.t > 3200) glow = null; let press = 0; { const w = mv ? Math.max(ajar(), mv.a.some((p, i) => mv.b[i] === api.st.door && p !== mv.b[i]) ? 1 : 0) : ajar(); if (w !== dr) { if (dr === 0 || dr === 1) { snd.cut('rocks', { len: .35, vol: .5, rate: 1.4 }); snd.cut('hit', { at: .16, len: .25, vol: .35, rate: 1.1 }); } dr = clamp(dr + Math.sign(w - dr) * dt * 4.5, 0, 1); live = true; } }
      if (!mv) { if (q0.length) { const e = q0[0]; mv = e.n > 0 ? plan(e.d) : null; if (mv) { e.n--; mv.go = true; if (mv.d !== lastD) v = Math.min(v, .8); lastD = mv.d; } else { if (e.n > 0) { told = -1; thud(e.d); } q0.shift(); } } else if (hold && !api.over) { const o = pick(); for (const [k, [q, d]] of o.entries()) { if (q < (k ? C * .42 : d === lastD ? 2 : lastD < 0 ? 5 : C * .16)) continue; const m = plan(d); if (m) { mv = m; if (d !== lastD) v = Math.min(v, .8); lastD = d; told = -1; break; } if (!k) { press = Math.min(1, q / (C * .6)); leanD = d; if (q > C * .5) thud(d); if (q > C * .9) spend(d, q - C * .9); } } } }
      if (mv) {
        live = true; if (mv.x < 1) { const want = mv.go !== undefined ? (mv.go ? 1.35 : -.25) : clamp(along(mv.d) / C, -.2, 1.6); let f = 78 * (want - mv.x) - 12.5 * v; if (Math.abs(v) < .05 && Math.abs(want - mv.x) < .05) f = v = 0; v = clamp(v + f * dt, -5, 5.6); mv.x += v * dt; snd.loop('scrape', Math.min(1, Math.abs(v) / 5), { vol: .5, rate: .82, low: 7500 }); if (mv.x <= 0 && want <= .02) { mv = null; v = 0; } else mv.x = Math.max(0, mv.x); }
        if (mv && mv.x >= 1) { if (mv.tp && mv.w < 1) { if (!mv.w) { snd.stop(); snd.tone(180, .7, .16); snd.tone(271, .8, .12, .06); snd.tone(406, .8, .08, .14); v = 0; } mv.x = 1; mv.w = Math.min(1, mv.w + dt * 2.1); } if (!mv.tp || mv.w >= 1) { const over = mv.x - 1, d = mv.d, own = mv.go === undefined, e = q0[0]; if (own && hold) spend(d, C); land(); const more = e && e.d === d && e.n > 0; if (!api.over && (more || own && hold && along(d) > 2)) { const m = plan(d); if (m) { mv = m; mv.x = Math.min(.4, over); if (more) { e.n--; mv.go = true; } } } } }
        if (mv && mv.a.some((p, i) => p === mv.b[i])) { press = Math.min(1, mv.x * 3); leanD = mv.d; }
      } else { v *= Math.max(0, 1 - dt * 14); snd.stop('scrape'); }
      if (Math.abs(press - lean) > .01) { lean += (press - lean) * Math.min(1, dt * 16); live = true; } else lean = press; return live;
    },
    async play([d, n]) { hold = null; lastD = -1; q0 = [{ d, n }]; api.wake(); while (q0.length || mv) await new Promise(q => setTimeout(q, 16)); }, glow(m) { glow = { m, t: performance.now() }; },
    draw(g, now) {
      const st = api.st, pos = api.s.map((p, i) => { const push = q => { const k = R.face(st, p, leanD), z = lean * 4; return [q[0] + R.DX[k] * z, q[1] + R.DY[k] * z, 1]; }; if (!mv) return lean > .01 ? push(xy(p)) : [...xy(p), 1]; if (mv.a[i] === mv.b[i]) return push(xy(p)); if (mv.x < 1) { const A = xy(mv.a[i]), B = xy(mv.mid[i]); return [A[0] + (B[0] - A[0]) * mv.x, A[1] + (B[1] - A[1]) * mv.x, 1]; } if (mv.mid[i] === mv.b[i]) return [...xy(mv.b[i]), 1]; const h = mv.w < .5; return [...xy(h ? mv.mid[i] : mv.b[i]), Math.abs(1 - 2 * mv.w)]; });
      g.save(); g.globalAlpha = .55; const q = g.createLinearGradient(pos[0][0], pos[0][1], pos[1][0], pos[1][1]); q.addColorStop(0, TONE[0][0]); q.addColorStop(1, '#8ff3ff'); g.strokeStyle = q; g.lineWidth = 2; g.setLineDash([3, 8]); g.lineDashOffset = -now / 60; g.beginPath(); g.moveTo(pos[0][0], pos[0][1]); g.lineTo(pos[1][0], pos[1][1]); g.stroke(); g.restore();
      gate(g, st, dr, R.open(st, api.s));
      if (st.rift !== undefined) for (const r of [0, 1]) { const [x, y] = xy(r * R.A + st.rift); const e = now / 1700 % 1; g.strokeStyle = `rgba(${r ? '255,176,80' : '60,225,210'},${.75 * (1 - e)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 21 + e * 11, 0, 7); g.stroke(); }
      pos.forEach(([x, y, z], i) => { const ok = api.s[i] === st.goal[i] && !mv; g.save(); g.translate(x, y); g.scale(z, z); if (ok) { img(g, `goal_${WHO[i]}_lit`, 0, 0, { s: 1.12 }); const f = g.createRadialGradient(0, 0, 8, 0, 0, 40); f.addColorStop(0, i ? 'rgba(200,235,255,.75)' : 'rgba(255,214,90,.8)'); f.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = f; g.fillRect(-40, -40, 80, 80); } const n = 'piece_' + WHO[i]; cast(g, n, 3, 6, { ax: 29, ay: 33, a: .55 }); img(g, n, 0, 0, { ax: 29, ay: 33, s: 1.12 }); g.restore(); });
      if (glow) { const e = Math.sin(now / 160) * 4; api.s.forEach((p, i) => { const k = R.face(st, p, glow.m[0]), [x, y] = pos[i], a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][k]; g.save(); g.translate(x, y); g.rotate(a); g.translate(36 + e, 0); g.fillStyle = '#ffd84d'; g.strokeStyle = '#3d1d08'; g.lineWidth = 3; g.beginPath(); g.moveTo(15, 0); g.lineTo(-5, -13); g.lineTo(-5, 13); g.closePath(); g.stroke(); g.fill(); g.restore(); }); }
    }
  };
}
export default { rev: 2, sounds: ['scrape', 'rocks', 'hit', 'dull'], color: { day: '#f3dfc2', night: '#4a4148' }, top: 116, bottom: 678, load, scene, make };
