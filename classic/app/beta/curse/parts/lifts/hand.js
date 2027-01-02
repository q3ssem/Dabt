// hand.js: the finger and the plain marks of the kinds of the 96. One source, lab/curse/k96/tools/hand.js, copied beside each kind by tools/copy.mjs; change it there.
// A kind gives frame({ R, SAY, H, pose, handles, tells, draw, scene, hear }) and gets a look for engines/lab/3.
//   pose(st, s): numbers by name, all that is drawn and may move; a name that begins with ~ is an angle. They glide to the next state by themselves
//   handles(st, s): what a finger can take: { id, x, y, w, h, to: [{ m, x, y, bx, by }], tap: m, free, say, also, touch }. touch: where a tapped one meets what stops it; to: where each move lets go, allowed or not; free: the thing follows the finger, as pose[id + '.x'] and pose[id + '.y']; bx, by: where it would touch
//   tells(st, s): [x, y, w, h, word, …more boxes that belong to it], said when it is touched
//   draw(g, { st, s, p, c, night, now, hold, grab, aim }): hold is the id in the hand (a handle with stay acts only if the finger is still on it when it is lifted), grab the one under the finger before it is pulled too, aim the move that would be made by letting go here, pull { m, f } the move that is being pulled and how far · scene(g, { st, c, night }): what never moves · hear(m): its sound
import { rr, clamp } from '../../../../engines/lab/3/kit.js';
export { rr, clamp };
export const INK = '#33241a', LIT = '#ffe14d', CREAM = '#fff1d2', TAU = Math.PI * 2;
const DAY = { ground: '#d2b78a', ground2: '#b8976a', board: '#f0e1bf', board2: '#e3cfa4', edge: '#8a6840', line: '#6b4d2e', ink: INK, wood: '#c48f52', wood2: '#8d5c30', metal: '#8b989c', metal2: '#566469', shine: '#d4dcdb', sea: '#4b9aa6', sea2: '#256672', stone: '#bdb29c', stone2: '#877b67', gold: '#e3ac34', coral: '#cf5f45', leaf: '#648f52', hole: '#5b422b', hole2: '#3d2a1a', text: INK, pale: CREAM },
  NIGHT = { ground: '#151d2e', ground2: '#0e1422', board: '#2a3750', board2: '#212c42', edge: '#0c111c', line: '#7f8fae', ink: '#0d1220', wood: '#8a6643', wood2: '#523a25', metal: '#6c7b8b', metal2: '#3b4756', shine: '#a9b8c6', sea: '#2f7890', sea2: '#184a60', stone: '#5d687b', stone2: '#3c465a', gold: '#dfae42', coral: '#c4664f', leaf: '#64906a', hole: '#101726', hole2: '#090d17', text: '#f4ead3', pale: CREAM };
export const pal = night => night ? NIGHT : DAY;
/* ---------- plain shapes ---------- */
export const box = (g, x, y, w, h, r, fill, line, lw = 2) => { rr(g, x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
/** a box by its middle */
export const mid = (g, x, y, w, h, ...a) => box(g, x - w / 2, y - h / 2, w, h, ...a);
export const disc = (g, x, y, r, fill, line, lw = 2) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
export const path = (g, pts, fill, line, lw = 2, shut = true) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (shut) g.closePath(); g.lineJoin = g.lineCap = 'round'; if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
export const line = (g, pts, c, lw = 2, dash) => { if (dash) g.setLineDash(dash); path(g, pts, null, c, lw, false); if (dash) g.setLineDash([]); };
/** the ground and the board on it. T, B: where the board begins and ends */
export const back = (g, b, night, T = 6, B = 560, L = 8) => { const c = pal(night), q = g.createLinearGradient(0, b.y, 0, b.y + b.h); q.addColorStop(0, c.ground); q.addColorStop(1, c.ground2); g.fillStyle = q; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = 'rgba(0,0,0,.18)'; rr(g, L + 2, T + 5, 430 - L * 2, B - T, 20); g.fill(); box(g, L, T, 430 - L * 2, B - T, 20, c.board, c.edge, 3); };
/** a beam of wood, by its corner, with two veins */
export const beam = (g, x, y, w, h, c, r = 5) => { box(g, x, y, w, h, r, c.wood, c.ink, 2.2); g.strokeStyle = c.wood2; g.globalAlpha *= .55; g.lineWidth = 1.4; g.beginPath(); if (w >= h) { for (const k of [.34, .68]) { g.moveTo(x + 6, y + h * k); g.lineTo(x + w - 6, y + h * k); } } else for (const k of [.34, .68]) { g.moveTo(x + w * k, y + 6); g.lineTo(x + w * k, y + h - 6); } g.stroke(); g.globalAlpha /= .55; };
/** eight signs that no one takes for another: triangle, moon, square, hourglass, ring, cross, drop, star */
export const sign = (g, n, x, y, r, c) => {
  g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = c; g.lineWidth = r * .46; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (n === 0) { g.moveTo(0, -r); g.lineTo(r, r * .8); g.lineTo(-r, r * .8); g.closePath(); g.fill(); } else if (n === 1) { g.arc(0, 0, r, .9, 5.4); g.arc(r * .5, 0, r * .72, 5.1, 1.2, true); g.closePath(); g.fill(); } else if (n === 2) { g.rect(-r * .82, -r * .82, r * 1.64, r * 1.64); g.fill(); }
  else if (n === 3) { g.moveTo(-r * .85, -r); g.lineTo(r * .85, -r); g.lineTo(-r * .85, r); g.lineTo(r * .85, r); g.closePath(); g.fill(); } else if (n === 4) { g.arc(0, 0, r * .7, 0, TAU); g.stroke(); } else if (n === 5) { const k = r * .72; g.moveTo(-k, -k); g.lineTo(k, k); g.moveTo(k, -k); g.lineTo(-k, k); g.stroke(); }
  else if (n === 6) { g.moveTo(0, -r * 1.1); g.bezierCurveTo(r * .5, -r * .3, r * .85, 0, r * .8, r * .35); g.arc(0, r * .3, r * .8, 0, Math.PI); g.bezierCurveTo(-r * .85, 0, -r * .5, -r * .3, 0, -r * 1.1); g.fill(); } else { for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5, k = i % 2 ? r * .45 : r * 1.08; g.lineTo(Math.sin(q) * k, -Math.cos(q) * k); } g.closePath(); g.fill(); }
  g.restore();
};
/** a small plate with a sign, or with a number */
export const plate = (g, x, y, r, c, on) => disc(g, x, y, r, on ? LIT : c.ink === INK ? INK : '#0d1220', on ? INK : '#f3dca6', 1.6);
export const badge = (g, n, x, y, r, c, on) => { plate(g, x, y, r, c, on); sign(g, n, x, y, r * .56, on ? INK : CREAM); };
export const word = (g, t, x, y, px, c, al = 'center') => { g.font = `700 ${px}px T,"Geeza Pro",Tahoma,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y + px * .06); };
export const num = (g, n, x, y, r, c, on) => { plate(g, x, y, r, c, on); word(g, String(n), x, y, Math.max(14, r * 1.35), on ? INK : CREAM); };
/** a count, 1 to 4, as dots on a small plate */
export const pips = (g, n, x, y, c, on) => { mid(g, x, y, 8 + Math.max(1, n) * 8, 15, 7.5, on ? LIT : c.ink === INK ? INK : '#0d1220', on ? INK : '#f3dca6', 1.4); for (let i = 0; i < n; i++) disc(g, x + (i - (n - 1) / 2) * 8, y, 2.7, on ? INK : CREAM); };
/** an arrow head that points along r, its point at x, y */
export const head = (g, x, y, r, k, fill, edge) => { g.save(); g.translate(x, y); g.rotate(r); path(g, [[0, 0], [-k * 1.25, -k], [-k * 1.25, k]], fill, edge, 2); g.restore(); };
export const arrow = (g, x0, y0, x1, y1, c, lw = 4, k = 7) => { const r = Math.atan2(y1 - y0, x1 - x0); line(g, [[x0, y0], [x1 - Math.cos(r) * k, y1 - Math.sin(r) * k]], c, lw); head(g, x1, y1, r, k, c); };
export const lock = (g, x, y, k, c, fill = c.gold) => { g.strokeStyle = c.ink; g.lineWidth = k * .3; g.beginPath(); g.arc(x, y - k * .25, k * .48, Math.PI, 0); g.stroke(); mid(g, x, y + k * .35, k * 1.5, k * 1.1, 3, fill, c.ink, 1.6); disc(g, x, y + k * .3, k * .18, c.ink); };
/** a mate, seen from the front. n: the sign on the chest. x, y: between the feet */
export const mate = (g, x, y, n, c, { k = 1, on, arm } = {}) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 0, 15, 4.5, 0, 0, TAU); g.fill(); const coat = [c.coral, c.sea, c.leaf, c.gold, c.wood][n % 5];
  box(g, -8, -14, 6.5, 14, 2.5, c.line === '#7f8fae' ? '#3a4560' : '#5a4330', c.ink, 1.6); box(g, 1.5, -14, 6.5, 14, 2.5, c.line === '#7f8fae' ? '#3a4560' : '#5a4330', c.ink, 1.6); if (arm !== undefined) { g.save(); g.translate(0, -29); g.rotate(arm); box(g, 4, -3.5, 19, 7, 3.5, coat, c.ink, 1.8); disc(g, 24, 0, 4, '#d9a679', c.ink, 1.6); g.restore(); }
  path(g, [[-10, -37], [10, -37], [13, -11], [-13, -11]], coat, on ? LIT : c.ink, on ? 3 : 2); disc(g, 0, -45, 9.5, '#d9a679', c.ink, 2); g.fillStyle = '#3d2a1d'; g.beginPath(); g.arc(0, -47, 9.5, Math.PI, 0); g.fill(); disc(g, -3.3, -43.5, 1.2, INK); disc(g, 3.3, -43.5, 1.2, INK); sign(g, n, 0, -23, 5, CREAM); g.restore();
};
/** water from y down */
export const sea = (g, x, y, w, h, c, now = 0, a = .8) => { g.save(); g.globalAlpha *= a; g.fillStyle = c.sea; g.beginPath(); g.moveTo(x, y + h); for (let i = 0; i <= w; i += 6) g.lineTo(x + Math.min(i, w), y + Math.sin(i / 17 + now / 700) * 1.6); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.restore(); g.strokeStyle = c.pale; g.globalAlpha *= .8; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= w; i += 6) { const u = x + Math.min(i, w), v = y + Math.sin(i / 17 + now / 700) * 1.6; i ? g.lineTo(u, v) : g.moveTo(u, v); } g.stroke(); g.globalAlpha /= .8; };
/** the two keys of the tide. up, down: where they stand; off: which of them is at its end */
export const tideKey = (g, x, y, up, c, off) => { g.save(); if (off) g.globalAlpha *= .4; disc(g, x, y, 23, c.sea2, c.ink, 2.6); const z = up ? -1 : 1; path(g, [[x, y + z * 13], [x - 10, y], [x + 10, y]], c.pale); line(g, [[x - 11, y - z * 8], [x - 5, y - z * 5], [x + 1, y - z * 8], [x + 7, y - z * 5], [x + 11, y - z * 7]], c.pale, 2.6); g.restore(); };
/** the sentence above folds away as soon as the finger pulls, or touches something else; what is refused on the way is said after that */
const hush = () => { const e = globalThis.document?.querySelector?.('.lab .say'); if (e) e.style.opacity = 0; };
export const folds = V => { const { down, move, up } = V; let at = null; V.down = (x, y) => { at = [x, y]; down(x, y); }; V.move = (x, y) => { if (at && Math.hypot(x - at[0], y - at[1]) > 8) { at = null; hush(); } move(x, y); }; V.up = (x, y) => { if (at) { at = null; hush(); } up(x, y); }; return V; };
/* ---------- marks of the finger ---------- */
const spark = (g, x, y, t) => { const a = Math.min(1, t * 2.2), k = 1 + (1 - t) * .35; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; for (const [c, w] of [['#fff6e0', 7], ['#c8281a', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 7, 0, 7); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + .3; g.moveTo(Math.cos(q) * 12, Math.sin(q) * 12); g.lineTo(Math.cos(q) * 17, Math.sin(q) * 17); } g.stroke(); } g.restore(); };
const ring = (g, x, y, w, h, now, r = 12) => { const p = 2 + Math.sin(now / 170) * 2; for (const [c, l] of [['rgba(40,16,0,.75)', 7], [LIT, 3.6]]) { g.strokeStyle = c; g.lineWidth = l; rr(g, x - w / 2 - p, y - h / 2 - p, w + p * 2, h + p * 2, r); g.stroke(); } };
const ways = (g, x, y, r, d, on) => { g.save(); g.translate(x, y); g.rotate(r); for (const z of on) path(g, [[z * (d + 10), 0], [z * d, -7.5], [z * d, 7.5]], LIT, INK, 2.2); g.restore(); };
/** a touch, not a pull: a ring, and the tip of a finger that comes down on it */
const tap = (g, x, y) => { disc(g, x, y, 9, null, INK, 6.4); disc(g, x, y, 9, null, LIT, 3); g.save(); g.translate(x, y); g.rotate(-.5); box(g, -4, -3, 8, 19, 4, CREAM, INK, 1.8); line(g, [[-1.6, .4], [1.6, .4]], INK, 1.2); g.restore(); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), turned = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const frame = K => ({ sounds: ['creak', 'dull', 'hit', 'wave'], color: { day: DAY.ground, night: NIGHT.ground }, top: -32, bottom: K.H || 566, wait: 1000, make: api => folds(make(K, api)), scene(g, b, api) { K.back ? K.back(g, b, api.night) : back(g, b, api.night, 6, (K.H || 566) - 6); K.scene?.(g, { st: api.st, c: pal(api.night), night: api.night }); } });
function make(K, api) {
  const { R, SAY } = K, { snd } = api; let P = {}, hold = null, bad = null, nudge = null, glow = null, tip = null, off = null, slow = 0, kept = null, pull = null, of = null, was = null;
  const hs = () => { if (of !== api.s || was !== api.st) { of = api.s; was = api.st; kept = K.handles(api.st, api.s).map(h => ({ w: 44, h: 44, to: [], tap: null, ...h })); } return kept; };
  const can = m => !R.why(api.st, api.s, m), rest = () => K.pose(api.st, api.s), blend = (m, f) => { const a = rest(), b = K.pose(api.st, R.apply(api.st, api.s, m)); for (const k in a) if (k in b) a[k] += (k[0] === '~' ? turned(a[k], b[k]) : b[k] - a[k]) * f; return a; };
  const no = (m, x, y) => { const w = R.why(api.st, api.s, m); if (!w || w === 'same') return; bad = { x, y, t: 1 }; nudge = { m, t: 0 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[w] || SAY.play, 2900); api.wake(); };
  const tell = (w, boxes) => { tip = { boxes, t: 1 }; api.say(SAY[w] || SAY.play, 4600); api.wake(); };
  const act = (m, h, t) => { if (!can(m)) return no(m, t?.bx ?? h.touch?.[0] ?? ((t?.x ?? h.x) + h.x) / 2, t?.by ?? h.touch?.[1] ?? ((t?.y ?? h.y) + h.y) / 2); const a = api.s, n = R.apply(api.st, a, m); glow = null; slow = 0; const k = K.hear?.(m, a, n) || 'hit'; snd.cut(k, k === 'wave' ? { len: .9, vol: .35 } : k === 'creak' ? { len: .3, vol: .25 } : { len: .16, vol: .35, rate: .9 }); api.commit(n); K.after?.(api, m, a, n); api.wake(); };
  const pick = (x, y) => { let b = null, e = 1e9; for (const h of hs()) { const w = Math.max(44, h.w) / 2, v = Math.max(44, h.h) / 2, u = Math.abs(x - h.x), z = Math.abs(y - h.y); if (u > w || z > v) continue; const d = Math.hypot(u / w, v && z / v) + (u > h.w / 2 || z > h.h / 2 ? .6 : 0) + (h.under || 0); if (d < e) { e = d; b = h; } } return b; };
  /** a key that is held: the finger may rest on it, and nothing is done when it slides off first */
  const over = ({ h, x, y, dx, dy }) => Math.abs(x + dx - h.x) <= Math.max(44, h.w) / 2 + 8 && Math.abs(y + dy - h.y) <= Math.max(44, h.h) / 2 + 6;
  /** the place a pulled thing would go to, and how far along it is */
  const aim = () => { const { h, dx, dy } = hold; let b = null, e = 1e9; for (const t of h.to) { const vx = t.x - h.x, vy = t.y - h.y, L = vx * vx + vy * vy || 1, dot = (vx * dx + vy * dy) / L; if (!h.free && dot <= .02) continue; const q = Math.hypot(vx - dx, vy - dy) + (h.free ? 0 : Math.abs(vx * dy - vy * dx) / Math.sqrt(L) * .6); if (q < e) { e = q; b = { t, f: clamp(dot, 0, 1), q, raw: dot }; } } return b; };
  const V = {
    get idle() { return true; }, rush() { glow = null; }, sync(hard) { hold = bad = nudge = glow = tip = off = null; slow = 0; if (hard) P = rest(); },
    way(m) { for (const h of hs()) { if (h.tap && same(h.tap, m)) return [[h.x, h.y], [h.x, h.y]]; const t = h.to.find(t => same(t.m, m)); if (t) return [[h.x, h.y], [(h.x + t.x) / 2, (h.y + t.y) / 2], [t.x, t.y], [t.x, t.y]]; } throw Error('no finger for ' + JSON.stringify(m)); },
    down(x, y) { tip = null; const h = pick(x, y); off = [x, y]; hold = h ? { h, x, y, dx: 0, dy: 0, px: P[h.id + '.x'], py: P[h.id + '.y'] } : null; },
    move(x, y) { if (!hold) return; hold.dx = x - hold.x; hold.dy = y - hold.y; if (!hold.on && Math.hypot(hold.dx, hold.dy) < 8) return; if (!hold.h.to.length) return; if (!hold.on) { hold.on = true; glow = nudge = null; } if (!hold.h.free) { const a = aim(); hold.a = a; if (a && a.raw > .6 && !can(a.t.m) && hold.told !== a.t) { hold.told = a.t; const { h } = hold; no(a.t.m, a.t.bx ?? (a.t.x + h.x) / 2, a.t.by ?? (a.t.y + h.y) / 2); nudge = null; } } },
    up(x, y) {
      const q = hold; if (!q) { if (off && Math.hypot(x - off[0], y - off[1]) < 14) { const l = (K.tells?.(api.st, api.s) || []).filter(([a, b, w, h]) => Math.abs(x - a) <= Math.max(w, 40) / 2 && Math.abs(y - b) <= Math.max(h, 40) / 2).sort((a, b) => a[2] * a[3] - b[2] * b[3])[0]; l ? tell(l[4], [l.slice(0, 4), ...l.slice(5)]) : tell('play', []); } off = null; return; }
      hold.dx = x - hold.x; hold.dy = y - hold.y; const h = q.h; if (!q.on) { hold = null; if (h.stay ? !over(q) : Math.hypot(q.dx, q.dy) > 14) return; if (h.tap) return act(h.tap, h); return tell(h.say || 'play', [[h.x, h.y, h.w, h.h], ...(h.also || [])]); }
      const a = aim(); hold = null; if (!a) return; if (h.free ? a.q < Math.min(a.t.r || 60, Math.hypot(q.dx, q.dy)) : a.raw >= .5) { if (q.told !== a.t) act(a.t.m, h, a.t); }
    },
    tick(dt) {
      let T = null, live = !!glow; pull = null; const held = hold?.on ? hold : null; if (held && !held.h.free && held.a) { const f = can(held.a.t.m) ? held.a.f : Math.min(held.a.f, .18); T = blend(held.a.t.m, f); pull = { m: held.a.t.m, f }; } else if (nudge) { nudge.t += dt * 3.4; live = true; if (nudge.t >= 1) nudge = null; else { const f = Math.sin(nudge.t * Math.PI) * .16; T = blend(nudge.m, f); pull = { m: nudge.m, f }; } } T ||= rest();
      const k = 1 - Math.exp(-dt * (slow || (held ? 30 : 13))); for (const n in P) if (!(n in T)) delete P[n]; for (const n in T) { if (!(n in P)) { P[n] = T[n]; continue; } const d = n[0] === '~' ? turned(P[n], T[n]) : T[n] - P[n]; if (Math.abs(d) < .004) P[n] = T[n]; else { P[n] += d * k; live = true; } }
      if (held?.h.free) { P[held.h.id + '.x'] = held.px + held.dx; P[held.h.id + '.y'] = held.py + held.dy; live = true; } if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .8; live = true; if (bad.t <= 0) bad = null; } const more = typeof K.alive === 'function' ? K.alive(dt) : !!K.alive; return live || more;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)), h = hs().find(h => same(h.tap, m) || h.to.some(t => same(t.m, m))); act(m, h || { x: 215, y: 280 }); slow = 7; api.wake(); await W(620); slow = 0; }, glow(m) { glow = m; },
    draw(g, now) {
      const { night, st, s } = api; g.save(); K.draw(g, { st, s, p: P, c: pal(night), night, now: api.calm.matches ? 0 : now, hold: hold?.on ? hold.h.id : null, grab: hold && (!hold.h.stay || over(hold)) ? hold.h.id : null, aim: hold?.on && hold.h.free ? (a => a && a.q < (a.t.r || 60) ? a.t.m : null)(aim()) : null, pull, over: api.over }); g.restore();
      if (hold?.on && hold.h.free) { const a = aim(); if (a && a.q < (a.t.r || 60)) ring(g, a.t.x, a.t.y, a.t.w || 40, a.t.h || 40, 0, 20); }
      if (api.count === 0 && !hold && !glow && !tip && !api.busy && !bad) for (const h of hs()) { if (h.mark === false) continue; const x = h.x + (h.ax || 0), y = h.y + (h.ay || 0); if (h.tap) tap(g, x, y); else if (h.to.length) { const r = h.free ? h.r ?? 0 : Math.atan2(h.to[0].y - h.y, h.to[0].x - h.x), two = h.free || h.to.some(t => Math.cos(Math.atan2(t.y - h.y, t.x - h.x) - r) < -.5); ways(g, x, y, r, h.d ?? 11, two ? [-1, 1] : [1]); } }
      if (glow) { const h = hs().find(h => same(h.tap, glow) || h.to.some(t => same(t.m, glow))); if (h) { ring(g, h.x, h.y, h.w, h.h, now); const t = h.to.find(t => same(t.m, glow)); if (t && !same(h.tap, glow)) { const r = Math.atan2(t.y - h.y, t.x - h.x), d = Math.hypot(t.x - h.x, t.y - h.y), a = Math.min(d * .3, 20); for (const [c, w, k] of [[INK, 9, 12], [LIT, 5, 9]]) arrow(g, h.x + Math.cos(r) * a, h.y + Math.sin(r) * a, t.x, t.y, c, w, k); } } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h] of tip.boxes) ring(g, x, y, w, h, now); g.globalAlpha = 1; } if (bad) spark(g, bad.x, bad.y, bad.t);
    }
  };
  return V;
}
