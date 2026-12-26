// The ladder of the tide in plain shapes, until its painting comes: terraces seen from above and a little in front, and a sea that rises and falls between them.
import * as R from './rules.js'; import SAY from './text.js'; import { clamp, rr } from '../../../../engines/lab/3/kit.js';
const C = 56, RH = 50, Z = 10, X0 = 19, Y0 = 152, BAR = { x: 84, y: 590, w: 262 }, col = c => c % R.W, row = c => c / R.W | 0;
const LAND = { day: ['#7fb0a8', '#e3c48c', '#eed7a4', '#d6c6a6', '#b7c98a', '#94b571'], night: ['#24474d', '#8c7550', '#9d8860', '#857a68', '#64794f', '#4c6a42'] };
const SIDE = { day: ['#5f8f88', '#b28f58', '#bfa06b', '#a08f70', '#8c7a55', '#7d6c4c'], night: ['#173238', '#574729', '#625232', '#524a3c', '#4b4330', '#40392a'] };
const SEA = { day: ['#4db9c4', '#8fe0df', '#ffffff'], night: ['#11424f', '#2b7480', '#bfe9ea'] }, WHO = [{ c: '#c2543a', d: '#7d2f1e', k: '#fff3dd', t: 46, w: 15 }, { c: '#e9a92b', d: '#8d5c0c', k: '#33261a', t: 30, w: 13 }];
const notch = i => BAR.x + BAR.w * i / 3;
function scene(g, b, api) { const nt = api.night, q = g.createLinearGradient(0, b.y, 0, b.y + b.h), S = SEA[nt ? 'night' : 'day']; q.addColorStop(0, nt ? '#0c2f3b' : '#9fdcdc'); q.addColorStop(1, nt ? '#0a2630' : '#56bcc6'); g.fillStyle = q; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = S[2]; g.globalAlpha = nt ? .08 : .3; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = b.x + (i * 137 % 997) / 997 * b.w, y = b.y + (i * 71 % 53) / 53 * b.h, w = 8 + i * 7 % 13; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); } g.globalAlpha = 1; }
function make(api) {
  const { snd } = api; let lv = 0, spin = 0, mv = null, who = 0, glow = null, hold = null, bad = null, near = null, nearK = '', T = 0; const st = () => api.st;
  const h = (c, w = lv) => R.high(st(), c, w), top = c => Y0 + row(c) * RH - h(c) * Z, mid = c => [X0 + (col(c) + .5) * C, top(c) + RH * .43];
  const open = () => { const k = api.s.join() + '/' + who; if (k !== nearK) { nearK = k; near = R.reach(st(), api.s, who); } return near; };
  const no = (cells, word) => { bad = { cells, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2400); api.wake(); };
  const settle = () => { lv = api.s[0]; mv = null; };
  const act = m => { // one move, asked by a finger or by the written answer
    if (m[0] === 'w') { mv = { m, k: 0, w0: lv, w1: m[1], len: .5 + Math.abs(m[1] - lv) * .42 }; snd.cut('creak', { len: .5, vol: .35 }); }
    else { who = m[0]; const p = R.path(st(), api.s, m[0], m[1]); mv = { m, p, k: 0, at: 0 }; } api.wake();
  };
  const done = () => { const { m } = mv; mv = null; api.commit(R.apply(st(), api.s, m)); lv = api.s[0]; if (m[0] !== 'w' && st().goal[m[0]] === m[1]) snd.seal(); };
  const cellAt = (x, y) => { const cx = Math.floor((x - X0) / C); if (cx < 0 || cx >= R.W) return -1; for (let r = R.H - 1; r >= 0; r--) { const c = r * R.W + cx, t = top(c); if (y >= t && y < t + RH) return c; } return -1; };
  const manAt = (x, y) => { let b = -1, bd = 1e9; api.s.slice(1).forEach((c, i) => { const [mx, my] = mid(c), t = WHO[i].t; if (Math.abs(x - mx) < 24 && y > my - t - 12 && y < my + 14) { const d = Math.abs(x - mx) + Math.abs(y - my + t / 2); if (d < bd) { bd = d; b = i; } } }); return b; };
  const draw1 = (g, c, nt) => {
    const s = st(), v = s.land[c], raft = v === 'r', H = raft ? 0 : +v, x = X0 + col(c) * C, y = Y0 + row(c) * RH, t = y - H * Z, P = nt ? 'night' : 'day', sea = SEA[P], up = lv * Z + 5, d = lv - H + .5, z = d > 0;
    g.fillStyle = SIDE[P][H]; g.fillRect(x, t + RH - 1, C, H * Z + 2); if (H) { g.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 1; i < H; i++) g.fillRect(x, t + RH + i * Z - 1, C, 1.5); }
    g.fillStyle = LAND[P][H]; g.fillRect(x - .3, t, C + .6, RH);
    const n = k => { const u = col(c) + R.DX[k], w = row(c) + R.DY[k]; return u < 0 || w < 0 || u >= R.W || w >= R.H ? null : w * R.W + u; };
    if (!raft && H) { // the rim: a thin line at one height of difference, a thick one where nobody climbs
      for (const k of [0, 1, 2, 3]) { const e = n(k), o = e === null ? 0 : s.land[e] === 'r' ? 0 : +s.land[e], D = H - o; if (D <= 0) continue; g.strokeStyle = D > 1 ? (nt ? 'rgba(0,0,0,.6)' : 'rgba(70,45,15,.62)') : 'rgba(255,255,255,.42)'; g.lineWidth = D > 1 ? 3.4 : 2; g.beginPath(); if (k === 0) { g.moveTo(x + 1, t + 1); g.lineTo(x + C - 1, t + 1); } else if (k === 2) { g.moveTo(x, t + RH - 1); g.lineTo(x + C, t + RH - 1); } else { const X = k === 1 ? x + C - 1 : x + 1; g.moveTo(X, t); g.lineTo(X, t + RH); } g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.09)'; const q = c * 37 % 11; g.beginPath(); g.ellipse(x + 13 + q, t + 14 + q, 3, 1.6, 0, 0, 7); g.ellipse(x + 40 - q, t + 37 - q / 2, 2.2, 1.3, 0, 0, 7); g.fill();
    }
    if (z) { const sy = y - up, a = clamp(d * 1.6, 0, 1); g.globalAlpha = a * clamp(.5 + .13 * (lv - H), .5, .92); g.fillStyle = sea[0]; g.fillRect(x - .3, sy, C + .6, RH + (row(c) === R.H - 1 ? up : 0)); g.globalAlpha = a * (nt ? .3 : .6); g.strokeStyle = sea[1]; g.lineWidth = 2; g.lineCap = 'round'; const q = Math.sin(T * 1.3 + c * 1.7) * 3; for (const [a1, b1] of [[12, 15], [32, 34]]) { g.beginPath(); g.moveTo(x + a1 + q, sy + b1); g.quadraticCurveTo(x + a1 + 7 + q, sy + b1 - 4, x + a1 + 14 + q, sy + b1); g.stroke(); }
      for (const k of [0, 1, 3]) { const e = n(k); if (e === null || s.land[e] === 'r' || +s.land[e] <= lv + .3) continue; g.strokeStyle = sea[2]; g.globalAlpha = a * .7; g.lineWidth = 2.4; g.beginPath(); if (k === 0) { g.moveTo(x, sy + 2); g.lineTo(x + C, sy + 2); } else { const X = k === 1 ? x + C - 1.5 : x + 1.5; g.moveTo(X, sy); g.lineTo(X, sy + RH); } g.stroke(); } g.globalAlpha = 1; }
    if (raft) { const ry = y - (lv + 1) * Z; g.fillStyle = 'rgba(0,30,40,.28)'; g.fillRect(x + 5, ry + 13, C - 6, RH - 4); g.fillStyle = nt ? '#4a3018' : '#7c4f25'; rr(g, x + 3, ry + 9, C - 6, RH - 9, 5); g.fill(); g.fillStyle = nt ? '#8a6233' : '#c98f4e'; rr(g, x + 3, ry + 2, C - 6, RH - 9, 5); g.fill(); g.strokeStyle = 'rgba(60,30,5,.5)'; g.lineWidth = 1.6; g.beginPath(); for (const i of [1, 2, 3]) { g.moveTo(x + 5, ry + 2 + i * 10.2); g.lineTo(x + C - 5, ry + 2 + i * 10.2); } g.stroke(); g.strokeStyle = nt ? '#c9b283' : '#f3e2b4'; g.lineWidth = 3; g.beginPath(); for (const i of [13, C - 13]) { g.moveTo(x + i, ry + 3); g.lineTo(x + i, ry + RH - 8); } g.stroke(); }
  };
  const marks = (g, c, nt, now) => {
    const s = st(), [x, y] = mid(c), under = !R.dry(s, c, Math.round(lv)); g.save(); if (under) g.globalAlpha = .55;
    s.goal.forEach((q, i) => { if (q !== c) return; const on = api.s[i + 1] === c && !mv; g.lineWidth = 4.5; g.strokeStyle = nt ? '#10181a' : '#fffaf0'; const f = () => { g.beginPath(); i ? (g.moveTo(x, y - 15), g.lineTo(x + 19, y + 11), g.lineTo(x - 19, y + 11), g.closePath()) : g.ellipse(x, y, 20, 14, 0, 0, 7); }; f(); g.lineWidth = 8; g.stroke(); g.strokeStyle = WHO[i].c; g.lineWidth = 4.5; g.stroke(); if (on) { g.fillStyle = WHO[i].c; g.globalAlpha *= .5; g.fill(); g.globalAlpha /= .5; } });
    if (s.wheels.includes(c)) { const on = api.s.indexOf(c, 1) > 0; g.save(); g.translate(x, y); g.scale(1, .72); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(1, 4, 21, 0, 7); g.fill(); g.strokeStyle = nt ? '#b98a4a' : '#7a4a1d'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.stroke(); g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 23, Math.sin(a) * 23); } g.stroke(); g.fillStyle = on ? '#ffd84d' : '#d8b06a'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); }
    if (s.narrow.includes(c)) { g.fillStyle = nt ? '#6f6757' : '#a3937a'; g.strokeStyle = nt ? '#2a251d' : '#5e5038'; g.lineWidth = 2; for (const k of [-1, 1]) { rr(g, x + (k < 0 ? -26 : 11), y - 26, 15, 36, 5); g.fill(); g.stroke(); } }
    g.restore();
  };
  const ring = (g, c, color, w = 3, r = 0) => { const x = X0 + col(c) * C, y = top(c); g.strokeStyle = color; g.lineWidth = w; rr(g, x + 3 - r, y + 3 - r, C - 6 + r * 2, RH - 6 + r * 2, 9); g.stroke(); };
  const man = (g, i, x, y, hop, nt) => { const q = WHO[i]; g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(0, 3, q.w, 6, 0, 0, 7); g.fill(); g.translate(0, -hop); g.lineWidth = 2.4; g.strokeStyle = nt ? '#0d0b08' : '#3a2414'; const t = q.t; g.fillStyle = q.c; g.beginPath(); g.moveTo(-q.w, 0); g.quadraticCurveTo(-q.w * .8, -t * .62, 0, -t * .7); g.quadraticCurveTo(q.w * .8, -t * .62, q.w, 0); g.quadraticCurveTo(0, 6, -q.w, 0); g.fill(); g.stroke(); g.fillStyle = q.d; g.beginPath(); g.arc(0, -t * .74, 10.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f0c9a0'; g.beginPath(); g.ellipse(0, -t * .74 + 1.5, 7, 7.4, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 2.8, -t * .74 + 1.5, 1.2, 0, 7); g.fill(); } g.restore(); };
  const place = i => { if (!mv || mv.m[0] !== i) return [...mid(api.s[i + 1]), 0]; const n = mv.p.length - 1, f = Math.min(n, mv.k), a = Math.min(n - 1, Math.floor(f)), t = f - a, e = t * t * (3 - 2 * t), A = mid(mv.p[a]), B = mid(mv.p[a + 1]), up = Math.abs(h(mv.p[a]) - h(mv.p[a + 1])) > .5 ? 13 : 5; return [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e, Math.sin(t * Math.PI) * up]; };
  const bar = (g, nt, now) => {
    const on = R.manned(st(), api.s) || mv?.m[0] === 'w', want = hold?.n ?? null, x = BAR.x, y = BAR.y; g.save(); g.fillStyle = nt ? '#14262ce8' : '#fffaf0f2'; rr(g, x - 58, y - 32, BAR.w + 116, 76, 24); g.fill(); g.strokeStyle = on ? '#e2a63a' : nt ? '#ffffff22' : '#00000022'; g.lineWidth = on ? 3.5 : 2; g.stroke(); if (!on) g.globalAlpha = .5;
    g.lineCap = 'round'; g.strokeStyle = nt ? '#2f5560' : '#bfe3e2'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + BAR.w, y); g.stroke(); g.strokeStyle = nt ? '#5cc6bd' : '#1f93a1'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + BAR.w * lv / 3, y); g.stroke();
    for (let i = 0; i < 4; i++) { const nx = notch(i); g.fillStyle = want === i ? '#e2a63a' : i <= lv + .01 ? nt ? '#5cc6bd' : '#1f93a1' : nt ? '#2f5560' : '#bfe3e2'; g.beginPath(); g.arc(nx, y, 11, 0, 7); g.fill(); for (let k = 0; k <= i; k++) { g.strokeStyle = nt ? '#bfe9ea' : '#1f6f7a'; g.lineWidth = 2.6; const yy = y + 34 - k * 5; g.beginPath(); g.moveTo(nx - 10, yy); g.quadraticCurveTo(nx - 5, yy - 4, nx, yy); g.quadraticCurveTo(nx + 5, yy + 4, nx + 10, yy); g.stroke(); } }
    g.fillStyle = '#e2a63a'; g.strokeStyle = nt ? '#10181a' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x + BAR.w * lv / 3, y, 15, 0, 7); g.fill(); g.stroke(); g.restore();
    if (glow?.m[0] === 'w') { g.strokeStyle = '#ffd84d'; g.lineWidth = 4; g.beginPath(); g.arc(notch(glow.m[1]), y, 21 + Math.sin(now / 160) * 3, 0, 7); g.stroke(); }
  };
  return {
    get idle() { return !mv; }, get who() { return who; }, spot: c => mid(c), notch: i => [notch(i), BAR.y],
    sync(all) { settle(); hold = bad = glow = null; nearK = ''; if (all) who = 0; }, rush() { if (mv) done(); glow = null; },
    down(x, y) { if (mv) return; if (y > BAR.y - 36) { const n = clamp(Math.round((x - BAR.x) / BAR.w * 3), 0, 3); hold = { n }; return; } hold = { c: cellAt(x, y), i: manAt(x, y) }; },
    move(x, y) { if (hold?.n !== undefined) hold.n = clamp(Math.round((x - BAR.x) / BAR.w * 3), 0, 3); },
    up() {
      const q = hold; hold = null; if (!q || mv) return; const s = api.s;
      if (q.n !== undefined) { if (q.n === s[0]) return; if (!R.manned(st(), s)) return no(st().wheels, 'wheel'); const w = R.wet(st(), s, q.n); if (w.length) return no(w.map(i => s[i + 1]), 'wet'); glow = null; return act(['w', q.n]); }
      const man = q.i >= 0 ? q.i : q.c >= 0 ? s.indexOf(q.c, 1) - 1 : -1; if (man >= 0 && man !== who) { who = man; glow = null; snd.cut('hit', { len: .1, vol: .2, rate: 1.6 }); return; } const c = q.c; if (c < 0 || c === s[who + 1]) return;
      if (open().has(c)) { if (s.indexOf(c, 1) > 0) return; glow = null; return act([who, c]); }
      if (!R.dry(st(), c, s[0])) return no([c], 'deep'); if (st().narrow.includes(c) && who !== st().small) return no([c], 'slim');
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = col(c) + x, v = row(c) + y; if (u >= 0 && v >= 0 && u < R.W && v < R.H && open().has(v * R.W + u)) return no([c], 'steep'); } no([c], 'far');
    },
    tick(dt) {
      T += dt; let live = !!glow || !!hold;
      if (mv) { live = true; if (mv.m[0] === 'w') { mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k), was = lv; lv = mv.w0 + (mv.w1 - mv.w0) * e; spin += (lv - was) * 2.6; snd.loop('wave', Math.sin(mv.k * Math.PI), { vol: .8, rate: .9 + lv * .08 }); if (mv.k >= 1) { snd.stop('wave'); done(); } }
        else { const n = mv.p.length - 1, a = Math.floor(mv.k), climb = Math.abs(h(mv.p[Math.min(a, n)]) - h(mv.p[Math.min(a + 1, n)])) > .5; mv.k += dt * (climb ? 4.2 : 6.2); if (Math.floor(mv.k) > a) snd.cut('dull', { len: .09, vol: .16, rate: 1.7 + who * .5 }); if (mv.k >= n) done(); } }
      if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { who = m[0] === 'w' ? who : m[0]; api.wake(); await new Promise(q => setTimeout(q, 160)); act(m); while (mv) await new Promise(q => setTimeout(q, 16)); }, glow(m) { glow = { m }; if (m[0] !== 'w') who = m[0]; },
    draw(g, now) {
      const nt = api.night, s = st(), P = [0, 1].map(place), foot = P.map((p, i) => { const r = mv && mv.m[0] === i ? Math.max(row(mv.p[Math.min(mv.p.length - 1, Math.floor(mv.k))]), row(mv.p[Math.min(mv.p.length - 1, Math.floor(mv.k) + 1)])) : row(api.s[i + 1]); return r; }), near = mv ? null : open(), up = hold?.n ?? null;
      for (let r = 0; r < R.H; r++) {
        for (let x = 0; x < R.W; x++) { const c = r * R.W + x; draw1(g, c, nt); marks(g, c, nt, now);
          if (near && near.has(c) && s.goal.length && api.s.indexOf(c, 1) < 0 && !api.busy && !api.over) { const [mx, my] = mid(c); g.fillStyle = nt ? 'rgba(255,240,200,.62)' : 'rgba(255,255,255,.85)'; g.strokeStyle = WHO[who].d; g.lineWidth = 1.4; g.beginPath(); g.ellipse(mx, my + 13, 5, 3.6, 0, 0, 7); g.fill(); g.stroke(); }
          if (up !== null && up !== api.s[0] && s.land[c] !== 'r') { const a = R.dry(s, c, api.s[0]), b = R.dry(s, c, up); if (a !== b) { g.fillStyle = a ? 'rgba(20,110,140,.45)' : 'rgba(255,225,130,.5)'; g.fillRect(X0 + x * C, top(c), C, RH); } }
          if (bad?.cells.includes(c)) { g.globalAlpha = clamp(bad.t * 1.6, 0, 1); ring(g, c, '#e0402b', 4.5); g.globalAlpha = 1; }
          if (glow && glow.m[1] === c && glow.m[0] !== 'w') ring(g, c, '#ffd84d', 4.5, Math.sin(now / 160) * 2); }
        for (const i of [0, 1]) if (foot[i] === r) { const [x, y, hop] = P[i]; if (i === who && !mv && !api.busy) { g.strokeStyle = '#ffd84d'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y + 2, 21, 12, 0, 0, 7); g.stroke(); } man(g, i, x, y, hop, nt); }
      }
      bar(g, nt, now);
    }
  };
}
export default { sounds: ['creak', 'dull', 'hit', 'wave'], color: { day: '#8fd4d6', night: '#0b2a35' }, top: 92, bottom: 638, scene, make };
