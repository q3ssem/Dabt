// The ladder of the tide, painted: terraces seen from above and a little in front, and a sea that rises and falls between them.
import * as R from './rules.js'; import SAY from './text.js'; import { stand, loadHero } from '../crew/crew.js'; import { loadBoard, ground, water, wall, piece, wheel } from './art.js'; import { clamp, rr } from '../../../../engines/lab/3/kit.js'; import { mate, badge, lock, line, disc, pal, folds } from './hand.js';
const C = 56, RH = 50, Z = 10, X0 = 19, Y0 = 152, BAR = { x: 84, y: 590, w: 262 }, col = c => c % R.W, row = c => c / R.W | 0;
const SEA = { day: ['#4db9c4', '#8fe0df', '#ffffff'], night: ['#11424f', '#2b7480', '#bfe9ea'] }, WHO = [{ c: '#c2543a', d: '#7d2f1e', t: 72, w: 15 }, { c: '#e9a92b', d: '#8d5c0c', t: 56, w: 14 }, { c: '#6a5a8c', d: '#3c3157', t: 56, w: 14 }];
const NAMES = ['riwaa', 'nabdh'], look = [1, 1, 1];
let over = 54; // where the glass begins: higher when the later showings let somebody stand on high ground in the first row
const notch = i => BAR.x + BAR.w * i / 3;
function scene(g, b, api) { const nt = api.night; over = api.st.latch ? 14 : 54; water(g, nt); g.fillRect(b.x, b.y, b.w, b.h); const q = g.createLinearGradient(0, b.y, 0, b.y + b.h); q.addColorStop(0, nt ? 'rgba(4,16,34,.35)' : 'rgba(255,248,214,.28)'); q.addColorStop(.5, 'rgba(0,60,80,0)'); q.addColorStop(1, 'rgba(0,40,66,.4)'); g.fillStyle = q; g.fillRect(b.x, b.y, b.w, b.h); g.save(); g.shadowColor = 'rgba(0,30,46,.75)'; g.shadowBlur = 16 * g.getTransform().a; g.shadowOffsetY = 5; g.fillStyle = '#0d5663'; g.fillRect(X0, Y0 - 8, R.W * C, R.H * RH + 8); g.restore(); }
function make(api) {
  const { snd } = api; over = api.st.latch ? 14 : 54; let lv = 0, spin = 0, mv = null, who = 0, glow = null, hold = null, bad = null, near = null, nearK = '', T = 0; const st = () => api.st;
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
    if (H) { wall(g, H, x, t + RH - .5, C + .3, H * Z + 1, nt); const q = g.createLinearGradient(0, t + RH, 0, t + RH + H * Z); q.addColorStop(0, 'rgba(20,8,0,0)'); q.addColorStop(1, 'rgba(20,8,0,.42)'); g.fillStyle = q; g.fillRect(x, t + RH - .5, C + .3, H * Z + 1); }
    if (!raft) { ground(g, H, nt); g.save(); g.translate(0, -H * Z); g.fillRect(x - .3, y, C + .6, RH + .3); g.restore(); } else { water(g, nt); g.fillRect(x - .3, t, C + .6, RH); }
    const n = k => { const u = col(c) + R.DX[k], w = row(c) + R.DY[k]; return u < 0 || w < 0 || u >= R.W || w >= R.H ? null : w * R.W + u; };
    if (!raft && H) { // the rim: a thin line at one height of difference, a thick one where nobody climbs
      for (const k of [0, 1, 2, 3]) { const e = n(k), o = e === null ? 0 : s.land[e] === 'r' ? 0 : +s.land[e], D = H - o; if (D <= 0) continue; g.strokeStyle = D > 1 ? (nt ? 'rgba(0,0,0,.6)' : 'rgba(70,45,15,.62)') : 'rgba(255,255,255,.42)'; g.lineWidth = D > 1 ? 3.4 : 2; g.beginPath(); if (k === 0) { g.moveTo(x + 1, t + 1); g.lineTo(x + C - 1, t + 1); } else if (k === 2) { g.moveTo(x, t + RH - 1); g.lineTo(x + C, t + RH - 1); } else { const X = k === 1 ? x + C - 1 : x + 1; g.moveTo(X, t); g.lineTo(X, t + RH); } g.stroke(); }
    }
    if (z) { const sy = y - up, a = clamp(d * 1.6, 0, 1); g.globalAlpha = a * clamp(.62 + .12 * (lv - H), .62, .95); { const d1 = (T * 5) % 172.8, d2 = Math.sin(T * .5) * 3; water(g, nt); g.save(); g.translate(d1, d2 - up); g.fillRect(x - .3 - d1, y - d2, C + .6, RH + (row(c) === R.H - 1 ? up : 0)); g.restore(); } g.globalAlpha = a * (nt ? .3 : .6); g.strokeStyle = sea[1]; g.lineWidth = 2; g.lineCap = 'round'; const q = Math.sin(T * 1.3 + c * 1.7) * 3; for (const [a1, b1] of [[12, 15], [32, 34]]) { g.beginPath(); g.moveTo(x + a1 + q, sy + b1); g.quadraticCurveTo(x + a1 + 7 + q, sy + b1 - 4, x + a1 + 14 + q, sy + b1); g.stroke(); }
      for (const k of [0, 1, 3]) { const e = n(k); if (e === null || s.land[e] === 'r' || +s.land[e] <= lv + .3) continue; g.strokeStyle = sea[2]; g.globalAlpha = a * .7; g.lineWidth = 2.4; g.beginPath(); if (k === 0) { g.moveTo(x, sy + 2); g.lineTo(x + C, sy + 2); } else { const X = k === 1 ? x + C - 1.5 : x + 1.5; g.moveTo(X, sy); g.lineTo(X, sy + RH); } g.stroke(); } g.globalAlpha = 1; }
    if (raft) { const ry = y - (lv + 1) * Z; g.fillStyle = 'rgba(0,30,40,.28)'; g.fillRect(x + 5, ry + 13, C - 6, RH - 4); g.fillStyle = nt ? '#4a3018' : '#7c4f25'; rr(g, x + 3, ry + 9, C - 6, RH - 9, 5); g.fill(); g.fillStyle = nt ? '#8a6233' : '#c98f4e'; rr(g, x + 3, ry + 2, C - 6, RH - 9, 5); g.fill(); g.strokeStyle = 'rgba(60,30,5,.5)'; g.lineWidth = 1.6; g.beginPath(); for (const i of [1, 2, 3]) { g.moveTo(x + 5, ry + 2 + i * 10.2); g.lineTo(x + C - 5, ry + 2 + i * 10.2); } g.stroke(); g.strokeStyle = nt ? '#c9b283' : '#f3e2b4'; g.lineWidth = 3; g.beginPath(); for (const i of [13, C - 13]) { g.moveTo(x + i, ry + 3); g.lineTo(x + i, ry + RH - 8); } g.stroke(); }
  };
  // The ground and the sea are costly to paint, so each row keeps a sheet of its own; one row is painted anew in a frame, and more while the sea rises. People and marks are drawn over them every frame
  const sheets = [], HI = 60; let sheetKey = '', turn = 0;
  const rows = (g, nt) => {
    const t = g.getTransform(), a = t.a, key = [a, t.e, t.f, nt].join(), all = key !== sheetKey; sheetKey = key;
    for (let r = 0; r < R.H; r++) { const o = sheets[r] ||= { c: document.createElement('canvas'), lv: -9 }; if (all) { o.x = Math.floor((X0 - 2) * a + t.e); o.y = Math.floor((Y0 + r * RH - HI) * a + t.f); o.c.width = Math.ceil((R.W * C + 4) * a) + 2; o.c.height = Math.ceil((RH + HI + 6) * a) + 2; }
      const due = ((r - turn) % R.H + R.H) % R.H < (mv?.m[0] === 'w' ? 3 : 1); if (!all && !due && Math.abs(o.lv - lv) < .3) continue; o.lv = lv; const q = o.c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, o.c.width, o.c.height); q.setTransform(a, 0, 0, a, t.e - o.x, t.f - o.y); for (let x = 0; x < R.W; x++) draw1(q, r * R.W + x, nt); }
    turn = (turn + (mv?.m[0] === 'w' ? 3 : 1)) % R.H;
  };
  /** the second showing: the place that holds the latch, and the cell it opens, both with one sign; a line on the ground leads from the one to the other */
  const latch = (g, c, nt) => { const s = st(), [a, b] = s.latch, C = pal(nt), [x, y] = mid(c), i = api.s.indexOf(a, 1), on = i > 0; if (c === a) { rr(g, x - 20, y - 12, 40, 26, 7); g.fillStyle = on ? '#ffd84d' : C.metal; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.4; g.stroke(); badge(g, 5, x + 19, y - 15, 9, C, on); return; }
    for (const k of [-1, 1]) { const q = on ? 20 : 8; rr(g, x + k * q - 7, y - 25, 14, 38, 4); g.fillStyle = on ? C.leaf : C.coral; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.2; g.stroke(); } if (!on) lock(g, x, y - 7, 9, C); badge(g, 5, x + 19, y - 27, 9, C, on); };
  const marks = (g, c, nt, now) => {
    const s = st(), [x, y] = mid(c), under = !R.dry(s, c, Math.round(lv)); g.save(); if (under) g.globalAlpha = .55;
    if (s.latch?.includes(c)) latch(g, c, nt); s.goal.forEach((q, i) => { if (q !== c) return; if (i > 1) { const C = pal(nt), on = api.s[i + 1] === c && !mv; disc(g, x - 17, y - 14, 9, on ? '#ffd84d' : C.pale, C.ink, 1.8); disc(g, x - 17, y - 14, 3.4, WHO[2].c, C.ink, 1.2); return; } const on = api.s[i + 1] === c && !mv; piece(g, i ? 'wedge' : 'disc', x, y + 1, i ? 40 : 43, nt); if (on) piece(g, 'halo', x, y, 52, false); });
    if (s.wheels.includes(c)) { const on = api.s.indexOf(c, 1) > 0; g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(x + 1, y + 17, 15, 5, 0, 0, 7); g.fill(); if (on) piece(g, 'halo', x, y - 5, 54, false); wheel(g, x, y - 5, 45, spin, nt); }
    if (s.narrow.includes(c)) { g.fillStyle = nt ? '#6f6757' : '#a3937a'; g.strokeStyle = nt ? '#2a251d' : '#5e5038'; g.lineWidth = 2; for (const k of [-1, 1]) { rr(g, x + (k < 0 ? -26 : 11), y - 26, 15, 36, 5); g.fill(); g.stroke(); } }
    g.restore();
  };
  const ring = (g, c, color, w = 3, r = 0) => { const x = X0 + col(c) * C, y = top(c); g.strokeStyle = color; g.lineWidth = w; rr(g, x + 3 - r, y + 3 - r, C - 6 + r * 2, RH - 6 + r * 2, 9); g.stroke(); };
  const man = (g, i, x, y, hop) => { g.save(); g.translate(x, y + 5); g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(0, 0, WHO[i].w, 5.5, 0, 0, 7); g.fill(); g.translate(0, -hop); if (i > 1) mate(g, 0, 0, 4, pal(api.night), { k: 1 }); else stand(g, NAMES[i], WHO[i].t, look[i]); g.restore(); };
  const place = i => { if (!mv || mv.m[0] !== i) return [...mid(api.s[i + 1]), 0]; const n = mv.p.length - 1, f = Math.min(n, mv.k), a = Math.min(n - 1, Math.floor(f)), t = f - a, e = t * t * (3 - 2 * t), A = mid(mv.p[a]), B = mid(mv.p[a + 1]), _ = (look[i] = Math.sign(B[0] - A[0]) || look[i]), up = Math.abs(h(mv.p[a]) - h(mv.p[a + 1])) > .5 ? 13 : 5; return [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e, Math.sin(t * Math.PI) * up]; };
  const bar = (g, nt, now) => {
    const on = R.manned(st(), api.s) || mv?.m[0] === 'w', want = hold?.n ?? null, x = BAR.x, y = BAR.y; g.save(); const W = BAR.w / .69, L = x - W * .153; g.fillStyle = 'rgba(0,24,34,.35)'; rr(g, L + 2, y - 15, W, 42, 9); g.fill(); piece(g, 'bar', L + W / 2, y, W, nt); g.lineCap = 'round'; g.strokeStyle = on ? '#4fd6dc' : 'rgba(79,214,220,.55)'; g.lineWidth = 6; if (lv > .02) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + BAR.w * lv / 3, y); g.stroke(); }
    for (let i = 0; i < 4; i++) { const nx = notch(i); if (want === i && Math.abs(lv - i) > .05) { g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(nx, y, 9, 0, 7); g.fill(); } g.fillStyle = nt ? 'rgba(6,22,40,.8)' : 'rgba(4,54,70,.78)'; rr(g, nx - 17, y + 26, 34, 11 + i * 5, 7); g.fill(); for (let k = 0; k <= i; k++) { g.strokeStyle = '#eafcff'; g.lineWidth = 2.4; const yy = y + 32 + k * 5; g.beginPath(); g.moveTo(nx - 10, yy); g.quadraticCurveTo(nx - 5, yy - 4, nx, yy); g.quadraticCurveTo(nx + 5, yy + 4, nx + 10, yy); g.stroke(); } }
    piece(g, 'knob', x + BAR.w * lv / 3, y, 40, nt); if (on) { g.strokeStyle = '#ffd84d'; g.lineWidth = 3; g.beginPath(); g.arc(x + BAR.w * lv / 3, y, 20.5, 0, 7); g.stroke(); } g.restore();
    if (glow?.m[0] === 'w') { g.strokeStyle = '#ffd84d'; g.lineWidth = 4; g.beginPath(); g.arc(notch(glow.m[1]), y, 21 + Math.sin(now / 160) * 3, 0, 7); g.stroke(); }
  };
  return {
    get idle() { return !mv; }, get who() { return who; }, spot: c => mid(c), notch: i => [notch(i), BAR.y],
    sync(all) { settle(); hold = bad = glow = null; nearK = ''; if (all) who = 0; }, rush() { if (mv) done(); glow = null; },
    down(x, y) { if (mv) return; if (y > BAR.y - 36) { const n = clamp(Math.round((x - BAR.x) / BAR.w * 3), 0, 3); hold = { n }; return; } hold = { c: cellAt(x, y), i: manAt(x, y), x, y }; },
    move(x, y) { if (hold?.n !== undefined) hold.n = clamp(Math.round((x - BAR.x) / BAR.w * 3), 0, 3); else if (hold?.i >= 0 && Math.hypot(x - hold.x, y - hold.y) > 16) { if (who !== hold.i) { who = hold.i; glow = null; } hold.to = cellAt(x, y); api.wake(); } },
    /** one pull of the finger for every move: from him to the cell, or a touch on the gauge */
    way([a, b]) { if (a === 'w') return [[notch(b), BAR.y], [notch(b), BAR.y]]; const [x, y] = mid(api.s[a + 1]), [u, v] = mid(b), t = Math.abs(u - x) < 20 && Math.abs(v - y + WHO[a].t / 2) < 24 ? 4 : WHO[a].t / 2; return [[x, y - t], [(x + u) / 2, (y - t + v) / 2], [u, v]]; },
    up() {
      const q = hold; hold = null; if (!q || mv) return; const s = api.s;
      if (q.n !== undefined) { if (q.n === s[0]) return; if (!R.manned(st(), s)) return no(st().wheels, 'wheel'); const w = R.wet(st(), s, q.n); if (w.length) return no(w.map(i => s[i + 1]), 'wet'); glow = null; return act(['w', q.n]); }
      const pulled = q.to !== undefined, man = pulled ? -1 : q.i >= 0 ? q.i : q.c >= 0 ? s.indexOf(q.c, 1) - 1 : -1; if (man >= 0 && man !== who) { who = man; glow = null; snd.cut('hit', { len: .1, vol: .2, rate: 1.6 }); return; } const c = pulled ? q.to : q.c; if (c < 0) return pulled ? null : api.say(SAY.play, 4600); if (c === s[who + 1]) return pulled ? null : api.say(SAY.play, 4600);
      if (c !== s[who + 1] && R.keeps(st(), s, who)) return no([st().latch[1]], 'keep'); if (open().has(c)) { if (s.indexOf(c, 1) > 0) return no([c], 'busy'); glow = null; return act([who, c]); }
      if (!R.dry(st(), c, s[0])) return no([c], 'deep'); if (st().narrow.includes(c) && who !== st().small) return no([c], 'slim'); if (st().latch && c === st().latch[1] && !R.open(st(), s, who)) return no(st().latch, 'latch');
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = col(c) + x, v = row(c) + y; if (u >= 0 && v >= 0 && u < R.W && v < R.H && open().has(v * R.W + u)) return no([c], 'steep'); } no([c], 'far');
    },
    tick(dt) {
      T += dt; let live = !!glow || !!hold || !api.calm?.matches;
      if (mv) { live = true; if (mv.m[0] === 'w') { mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k), was = lv; lv = mv.w0 + (mv.w1 - mv.w0) * e; spin += (lv - was) * 2.6; snd.loop('wave', Math.sin(mv.k * Math.PI), { vol: .8, rate: .9 + lv * .08 }); if (mv.k >= 1) { snd.stop('wave'); done(); } }
        else { const n = mv.p.length - 1, a = Math.floor(mv.k), climb = Math.abs(h(mv.p[Math.min(a, n)]) - h(mv.p[Math.min(a + 1, n)])) > .5; mv.k += dt * (climb ? 4.2 : 6.2) * Math.max(1, n / 12); if (Math.floor(mv.k) > a) snd.cut('dull', { len: .09, vol: .16, rate: 1.7 + who * .5 }); if (mv.k >= n) done(); } }
      if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { who = m[0] === 'w' ? who : m[0]; api.wake(); await new Promise(q => setTimeout(q, 160)); act(m); while (mv) await new Promise(q => setTimeout(q, 16)); }, glow(m) { glow = { m }; if (m[0] !== 'w') who = m[0]; },
    draw(g, now) {
      const nt = api.night, s = st(), P = api.s.slice(1).map((_, i) => place(i)), foot = P.map((p, i) => { const r = mv && mv.m[0] === i ? Math.max(row(mv.p[Math.min(mv.p.length - 1, Math.floor(mv.k))]), row(mv.p[Math.min(mv.p.length - 1, Math.floor(mv.k) + 1)])) : row(api.s[i + 1]); return r; }), near = mv ? null : open(), up = hold?.n ?? null; rows(g, nt);
      for (let r = 0; r < R.H; r++) {
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheets[r].c, sheets[r].x, sheets[r].y); g.restore();
        for (let x = 0; x < R.W; x++) { const c = r * R.W + x; marks(g, c, nt, now);
          if (near && near.has(c) && !R.keeps(s, api.s, who) && s.goal.length && api.s.indexOf(c, 1) < 0 && !api.busy && !api.over) { const [mx, my] = mid(c); g.fillStyle = nt ? 'rgba(255,240,200,.62)' : 'rgba(255,255,255,.85)'; g.strokeStyle = WHO[who].d; g.lineWidth = 1.4; g.beginPath(); g.ellipse(mx, my + 13, 5, 3.6, 0, 0, 7); g.fill(); g.stroke(); }
          if (up !== null && up !== api.s[0] && s.land[c] !== 'r') { const a = R.dry(s, c, api.s[0]), b = R.dry(s, c, up); if (a !== b) { g.fillStyle = a ? 'rgba(20,110,140,.45)' : 'rgba(255,225,130,.5)'; g.fillRect(X0 + x * C, top(c), C, RH); } }
          if (bad?.cells.includes(c)) { g.globalAlpha = clamp(bad.t * 1.6, 0, 1); ring(g, c, '#e0402b', 4.5); g.globalAlpha = 1; }
          if (glow && glow.m[1] === c && glow.m[0] !== 'w') ring(g, c, '#ffd84d', 4.5, Math.sin(now / 160) * 2); }
        for (let i = 0; i < P.length; i++) if (foot[i] === r) { const [x, y, hop] = P[i]; if (i === who && !mv && !api.busy) { g.strokeStyle = '#ffd84d'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y + 2, 21, 12, 0, 0, 7); g.stroke(); } man(g, i, x, y, hop); }
      }
      bar(g, nt, now);
    }
  };
}
export default { load: () => Promise.all([loadHero(NAMES), loadBoard()]), sounds: ['creak', 'dull', 'hit', 'wave'], color: { day: '#8fd4d6', night: '#0b2a35' }, get top() { return over; }, bottom: 638, scene, make: api => folds(make(api)) };
