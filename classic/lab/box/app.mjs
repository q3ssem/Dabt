// الصندوق المائل: الحركة والعرض. القطع تبدأ الانزلاق أثناء الميل، لا بعده.
import * as R from './rules.mjs'; import { STAGES } from './stages.mjs'; import { start, rr, clamp, wrap } from './kit.mjs'; import { art, loader, at as img, cast, backdrop } from './art.mjs';
const C = 50, S = C * R.N, F = 17, MX = 215, MY = 400, Q = Math.PI / 2, TIP = .82, PULL = 1500;
const load = loader(['box_shell', 'magnet_off', 'magnet_on'], ['bg', 'dial']);
function scene(g, b, api) { const d = api.night ? '_night' : '_day'; backdrop(g, 'bg' + d, b); cast(g, 'dial' + d, MX + 6, MY + 14, { a: .5 }); img(g, 'dial' + d, MX, MY); g.strokeStyle = '#4a2f12'; g.lineWidth = 2; g.beginPath(); g.arc(MX, MY, 250.6, 0, 7); g.stroke(); }
// الصندوق وجدرانه وقفله في صورة واحدة تدور كاملة
let wood = {}; function box(st, id) {
  if (wood[id]) return wood[id]; wood = {}; const k = 3, z = S + 2 * F, c = document.createElement('canvas'); c.width = c.height = (z + 4) * k; const g = c.getContext('2d'); g.scale(k, k); g.translate(2, 2); const X = p => F + p % R.N * C, Y = p => F + (p / R.N | 0) * C; g.drawImage(art.box_shell, 0, 0, z, z);
  img(g, 'lock', X(st.lock) + C / 2, Y(st.lock) + C / 2); g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 7 * k; for (const p of st.walls) { g.fillStyle = '#2a1408'; g.fillRect(X(p) + 1, Y(p) + 1, C - 2, C - 2); } g.restore();
  for (const p of st.walls) g.drawImage(art['block_' + (1 + (p * 5 + (p / R.N | 0)) % 4)], X(p), Y(p), C, C); return wood[id] = c;
}
const plate = (g, x, y, on) => { img(g, 'button_off', x, y); if (on > .01) { g.save(); g.globalAlpha = on; img(g, 'button_on', x, y); g.strokeStyle = 'rgba(120,255,232,.8)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 20.5, 0, 7); g.stroke(); g.restore(); } };
function gate(g, x, y, k) { // k من 0 مغلقة إلى 1 مفتوحة: مصراعان ينسحبان داخل الإطار
  img(g, 'gate_frame', x, y); g.save(); g.beginPath(); g.rect(x - 19, y - 19, 38, 38); g.clip(); for (const s of [-1, 1]) g.drawImage(art[s < 0 ? 'gate_left' : 'gate_right'], x + (s < 0 ? -20 : 0) + s * k * 15, y - 20, 20, 40); g.restore(); if (k > .5) { g.strokeStyle = 'rgba(123,240,222,.9)'; g.lineWidth = 2; rr(g, x - 23, y - 23, 46, 46, 5); g.stroke(); }
}
/** المغناطيس: حدوة حمراء في أرض الصندوق. k شدة الالتقاط من 0 إلى 1. رسم مؤقت حتى يصل magnet_off وmagnet_on */
function magnet(g, x, y, k) {
  if (art.magnet_off) { img(g, 'magnet_off', x, y, { s: 1.12 }); if (k > .01) { g.save(); g.globalAlpha = k; img(g, 'magnet_on', x, y, { s: 1.12 }); g.restore(); } } else {
    g.fillStyle = '#1d232b'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.strokeStyle = '#8d6a35'; g.lineWidth = 3; g.stroke(); g.lineCap = 'butt';
    for (const [c, w] of [['#0c0d10', 13], ['#c8382c', 9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - 9, y + 11); g.lineTo(x - 9, y - 2); g.arc(x, y - 2, 9, Math.PI, 0); g.lineTo(x + 9, y + 11); g.stroke(); } g.fillStyle = '#dfe6ea'; for (const s of [-1, 1]) g.fillRect(x + s * 9 - 4.5, y + 6, 9, 6); }
}
const name = (i, w, h, glass) => i === 0 ? 'key' : glass ? 'bottle' : w * h === 1 ? 'ball' : w === h ? 'weight_big' : w > h ? 'weight_h' : 'weight_v';
function make(api) {
  const { snd } = api; let ang = 0, av = 0, held = null, way = 0, drop = null, glow = null, tick = 0, door = 1, shards = [], back = null, hand = null, auto = 0, pull = 0; const mass = i => { const [w, h] = api.st.pieces[i]; return w * h; }, spot = (i, p) => { const [w, h] = api.st.pieces[i]; return [(p % R.N + w / 2) * C - S / 2, ((p / R.N | 0) + h / 2) * C - S / 2]; };
  // way: الربع الجاري بعد تجاوز نقطة الميل. drop: السقوط على مراحله
  const tipOver = m => { way = m; const t = R.turn(api.st, api.s, m); drop = { ...t, n: 0, y: 0, v: 0, hit: t.steps[0].dist.map(d => !d), quiet: 0 }; };
  const land = () => { const d = drop, m = way; drop = null; way = 0; ang = av = 0; if (d.broke) { back = { t: 0, m, fell: d.steps[d.n].at }; return; } const n = { r: d.r, at: d.at }; api.commit(n, null); if (R.won(api.st, n)) { snd.cut('clang', { len: .24, vol: .8, rate: .8 }); snd.cut('clack', { at: .16, len: .38, vol: .8, rate: .8 }); } if (hand !== null) held = { a: hand, raw: 0, t: 0 }; };
  const smash = () => { snd.cut('clang', { len: .2, vol: .9, rate: 2.1, high: 900 }); snd.cut('clang', { at: .05, len: .22, vol: .6, rate: 2.8, high: 1200 }); snd.cut('clack', { len: .2, vol: .8, rate: 1.6, high: 500 }); const p = drop.steps[drop.n].at[api.st.glass], [x, y] = spot(api.st.glass, p); shards = Array.from({ length: 16 }, (_, i) => ({ x, y, u: Math.cos(i * 2.4) * (50 + i * 9), v: Math.sin(i * 2.4) * (50 + i * 9), a: i, s: 3 + i % 4 * 2 })); shards.ox = x; shards.oy = y; api.say('انكسرت القارورة: لا تتحمل أكثر من ثلاث خانات', 3200); };
  const A = (x, y) => Math.atan2(y - MY, x - MX);
  return {
    get idle() { return !drop && !auto && !back && !held; },
    sync() { ang = av = way = auto = 0; held = drop = glow = back = hand = null; shards = []; door = R.opened(api.st, api.s.at) ? 1 : 0; },
    rush() { hand = null; if (auto) { tipOver(auto); auto = 0; } if (drop) land(); back = null; shards = []; held = null; ang = av = 0; },
    down(x, y) { glow = null; hand = A(x, y); if (drop || back) return; held = { a: hand, raw: ang, t: ang }; },
    move(x, y) { if (hand !== null) hand = A(x, y); if (held) { held.raw += wrap(hand - held.a); held.a = hand; held.t = clamp(held.raw, -Q, Q); } },
    up() { hand = null; if (!held) return; const t = held.t; held = null; if (Math.abs(t) > .42 && !drop) auto = t > 0 ? 1 : 3; },
    tick(dt) {
      let live = false; if (back) { // تعود الدورة ثقيلة إلى الوضع السابق
        back.t += dt; for (const q of shards) { q.x += q.u * dt; q.y += q.v * dt; q.u *= 1 - dt * 3; q.v *= 1 - dt * 3; } if (back.t > 1.5) { back = null; shards = []; if (hand !== null) held = { a: hand, raw: 0, t: 0 }; } return true; }
      const m = way || auto, to = m === 1 ? Q : m === 3 ? -Q : held ? held.t : 0, gap = to - ang;
      if (Math.abs(gap) > .008 || Math.abs(av) > .05) { live = true; const max = api.calm.matches ? 8 : 2.35, w = clamp(gap * 7, -max, max); av += (w - av) * Math.min(1, dt * (Math.abs(w) > Math.abs(av) ? 2.8 : 9)); ang += av * dt; snd.loop('creak', Math.min(1, Math.abs(av) / 2.1), { vol: 1, rate: .74, low: 6500 }); if (Math.abs(ang - tick) > .262) { tick = ang; snd.cut('click', { len: .08, vol: .35, rate: .65 }); } } else { snd.stop('creak'); ang = to; av = 0; }
      if (!drop && Math.abs(ang) > TIP) { const w = ang > 0 ? 1 : 3; held = null; auto = 0; tipOver(w); }
      if (drop) {
        live = true; const s = drop.steps[drop.n], full = Math.max(...s.dist) * C, slope = Math.sin(Math.min(Q, Math.abs(ang)));
        if (drop.quiet > 0) drop.quiet -= dt; else if (drop.y < full) { drop.v += PULL * slope * dt; drop.y += drop.v * dt; s.dist.forEach((d, i) => { if (drop.hit[i] || drop.y < d * C) return; drop.hit[i] = true; const v = Math.min(1, .35 + d * .13), k = mass(i); if (s.held.includes(i) && !(drop.n && drop.steps[drop.n - 1].held.includes(i))) { snd.cut('clang', { len: .3, vol: .75, rate: .95 }); snd.tone(196, .5, .05); pull = 1; api.bump(.35); return; } if (i === api.st.glass) { if (d > R.SAFE) smash(); else snd.cut('clang', { len: .16, vol: .3 + v * .25, rate: 1.9, high: 700 }); } else if (i) { snd.cut('dull', { len: .22, vol: .55 + v * .4, rate: .55 / k ** .25 }); snd.cut('hit', { len: .45, vol: v * .8, rate: .75 / k ** .2 }); api.bump(v * .5 * Math.sqrt(k)); } else snd.cut('clang', { len: .24, vol: .5 * v + .2, rate: 1.1 }); }); }
        else if (drop.n < drop.steps.length - 1) { drop.n++; drop.y = drop.v = 0; drop.quiet = .28; drop.hit = drop.steps[drop.n].dist.map(d => !d); snd.cut('clack', { len: .4, vol: .8, rate: .55 }); snd.cut('clang', { len: .24, vol: .35, rate: .6 }); }
        else if (Math.abs(to - ang) < .02) { snd.stop(); snd.cut('clack', { len: .3, vol: .6, rate: .6 }); snd.cut('hit', { len: .4, vol: .6, rate: .65 }); api.bump(.3); land(); }
      }
      { const want = drop ? drop.steps[drop.n].open : R.opened(api.st, api.s.at), w = want ? 1 : 0; if (Math.abs(w - door) > .01) { if (api.st.gate !== undefined && !drop && Math.abs(w - door) > .97) { snd.cut('clack', { len: .4, vol: .8, rate: .55 }); snd.cut('clang', { len: .24, vol: .35, rate: .6 }); } door += clamp(w - door, -dt * 4.2, dt * 4.2); live = true; } else door = w; }
      if (api.st.mag !== undefined) { const on = drop ? drop.steps[drop.n].held.some(i => drop.hit[i]) : R.onMag(api.st, api.s.at).length > 0 && !way; const w = on ? 1 : 0; if (Math.abs(w - pull) > .01) { pull += clamp(w - pull, -dt * 3, dt * 5); live = true; } else pull = w; if (pull > .01 && !api.calm.matches) live = true; }
      if (glow) { live = true; if (performance.now() - glow.t > 3200) glow = null; } return live;
    },
    async play(m) { auto = m; api.wake(); while (auto || drop) await new Promise(q => setTimeout(q, 16)); }, glow(m) { glow = { m, t: performance.now() }; },
    draw(g, now) {
      const st = api.st, z = S + 2 * F, home = back ? ease(clamp((back.t - .55) / .9, 0, 1)) : 1, sw = back ? Q * (back.m === 1 ? 1 : -1) * (1 - home) : ang, a = api.s.r * Q + sw, k = 1 - .1 * Math.sin(2 * sw) ** 2, sg = drop ? drop.steps[drop.n] : null, at = sg ? sg.from : api.s.at, dir = R.G[drop ? drop.r : 0];
      g.save(); g.translate(MX, MY); g.scale(k, k); cast(g, 'box_shell', 4, 13, { r: a, a: .6 }); g.rotate(a); g.drawImage(box(st, api.idx), -z / 2 - 2, -z / 2 - 2, z + 4, z + 4);
      if (st.gate !== undefined) { const px = p => (p % R.N + .5) * C - S / 2, py = p => ((p / R.N | 0) + .5) * C - S / 2; plate(g, px(st.plate), py(st.plate), door); gate(g, px(st.gate), py(st.gate), door); }
      if (st.mag !== undefined) magnet(g, (st.mag % R.N + .5) * C - S / 2, ((st.mag / R.N | 0) + .5) * C - S / 2, pull);
      const c = Math.cos(-a), s = Math.sin(-a), list = at.map((p, i) => { const [w, h] = st.pieces[i]; let [x, v] = spot(i, p); if (sg) { const o = Math.min(drop.y, sg.dist[i] * C); x += dir[0] * o; v += dir[1] * o; } else if (back && i !== st.glass) { const [u, q] = spot(i, back.fell[i]); x = u + (x - u) * home; v = q + (v - q) * home; } return { i, w, h, x, v }; }).filter(q => !(q.i === st.glass && ((back && back.t < .55) || drop && drop.broke && drop.n === drop.steps.length - 1 && drop.hit[q.i])));
      const won = !drop && R.won(st, api.s); if (won) { const x = (st.lock % R.N + .5) * C - S / 2, y = ((st.lock / R.N | 0) + .5) * C - S / 2, q = g.createRadialGradient(x, y, 12, x, y, 62); q.addColorStop(0, 'rgba(255,224,120,.95)'); q.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = q; g.fillRect(x - 62, y - 62, 124, 124); img(g, 'lock_open', x, y, { s: 1.12 }); }
      if (shards.length) { g.save(); g.globalAlpha = back ? clamp(1 - back.t / 1.2, 0, 1) : 1; img(g, 'spill', shards.ox, shards.oy, { r: -a, s: .8 }); g.restore(); }
      for (const { i, w, h, x, v } of list) { const glass = i === st.glass, n = name(i, w, h, glass), o = glass ? { r: -a, ax: 25, ay: 31 } : i ? {} : { s: 1.12 }; cast(g, n, x + 2 * c - 5 * s, v + 2 * s + 5 * c, { ...o, a: .55 }); img(g, n, x, v, o); }
      if (st.mag !== undefined && pull > .01) { const x = (st.mag % R.N + .5) * C - S / 2, y = ((st.mag / R.N | 0) + .5) * C - S / 2; g.save(); g.strokeStyle = '#96e1ff'; g.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const e = api.calm.matches ? .3 : (now / 1100 + i / 2) % 1; g.globalAlpha = (1 - e) * pull * .9; g.beginPath(); g.arc(x, y, 16 + e * 22, 0, 7); g.stroke(); } g.restore(); }
      for (const q of shards) { g.save(); g.globalAlpha = back ? clamp(1 - back.t / 1.1, 0, 1) : 1; img(g, 'shard_' + (1 + q.a % 6), q.x, q.y, { r: q.a, s: .4 + q.s * .07 }); g.restore(); }
      g.restore();
      cast(g, 'pointer', MX + 1, MY - 249, { ax: 15, ay: 26 }); img(g, 'pointer', MX, MY - 252, { ax: 15, ay: 26 });
      if (glow) { const e = (now - glow.t) / 900 % 1, sd = glow.m === 1 ? 1 : -1, r0 = 222, a0 = -Q - sd * .55 + sd * e * .5; for (const [q, w] of [['#3d1d08', 13], ['#ffd84d', 8]]) { g.strokeStyle = g.fillStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(MX, MY, r0, a0, a0 + sd * .8, sd < 0); g.stroke(); const b = a0 + sd * .86, x = MX + Math.cos(b) * r0, y1 = MY + Math.sin(b) * r0, t = b + sd * Q; g.beginPath(); const n = w + 9; g.moveTo(x + Math.cos(t) * n, y1 + Math.sin(t) * n); g.lineTo(x + Math.cos(t + 2.3) * n, y1 + Math.sin(t + 2.3) * n); g.lineTo(x + Math.cos(t - 2.3) * n, y1 + Math.sin(t - 2.3) * n); g.fill(); } }
    }
  };
}
const ease = t => t * t * (3 - 2 * t);
export const DEF = { id: 'box', rev: 3, title: 'الصندوق المائل', won: 'دخل المفتاح في القفل', help: 'أدر الصندوق حتى يستقر المفتاح على القفل', unit: 'الدورات', base: import.meta.url, sounds: ['creak', 'click', 'clack', 'clang', 'dull', 'hit'], color: { day: '#f0d9b0', night: '#5b371d' }, top: 122, bottom: 678, load, stages: STAGES, rules: R, scene, make };
export const run = o => start(DEF, o);
