// خط الزمن بين الكونين. خيط ليان ذهبي وخيط فادي أزرق: يقتربان حين يتحركان معًا، ويفترق خيط من تحرك وحده. السحب إلى الخلف يرجع الزمن.
import { A } from './rules.mjs'; import { art, at as img } from './art.mjs'; import { halo, text } from './parts.mjs'; import { STRIP } from './house.mjs';
export const OWN = ['#ffb84a', '#79d3f2'];
const GOLD = ['255,184,74', '121,211,242'], BACK = 15, STEP = 26;
// رموز النغمات: لون وشكل ثابتان، على البلاط وعلى الخط
export const TINT = ['#e0533f', '#ef9a2c', '#4fae5a', '#3d86d6', '#a45bd0'], NAME = ['دو', 'ري', 'مي', 'فا', 'صول'];
export const sign = (g, p, x, y, z, off) => { g.save(); if (off) g.globalAlpha *= .45; img(g, 'note_' + (p + 1), x, y, { s: z / 9 }); g.restore(); };
/** لوح الخط: طرفان مزخرفان ووسط يتمدد. L وR حافتا الوسط */
export const bar = (g, L, R, Y, H, ends = true) => { const i = art.timeline_bar, k = H * 2 / 90, w = 124 * k, y = Y - H - 3 * k, h = 96 * k; g.drawImage(i, 130, 0, 830, 96, L - .5, y, R - L + 1, h); if (ends) { g.drawImage(i, 0, 0, 124, 96, L - w, y, w, h); g.drawImage(i, 968, 0, 124, 96, R, y, w, h); } };
/** من تحرك بين حالتين: [ليان، فادي] */
export const who = (k, a, b) => a.w ? [a.w[0] !== b.w[0], a.w[1] !== b.w[1]] : k === 'thread' ? [0, 1].map(r => (b.p[b.p.length - 1] / A | 0) === r) : k === 'scale' ? [b > a, b < a].map((v, r) => (r ? b > a : b < a)) : [true, true];
export function timeline(api) {
  let grab = null, head = 0, joy = 0, spark = 0; const spot = () => api.st.max || api.st.turn ? [372, 222, 706] : STRIP, tall = () => 7;
  return {
    get held() { return !!grab; }, reset() { grab = null; joy = 0; head = api.count; },
    /** true إذا بدأت اللمسة على الخط. يُحسم بعدها: أفقي يرجع الزمن، ورأسي يعود إلى اللعب */
    down(x, y) { const [R, L, Y] = spot(); if (Math.abs(y - Y) > 15 || x > R + 36 || x < L - 36) return false; grab = { x, y, n: api.count, k: api.count, on: false }; return true; },
    move(x, y) { if (!grab) return; const dx = x - grab.x, dy = y - grab.y; if (!grab.on) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return; if (Math.abs(dy) > Math.abs(dx)) { const q = grab; grab = null; return q; } if (!grab.n) { api.say('لم يمضِ زمن بعد', 1500); grab = null; return; } grab.on = true; } const k = Math.max(0, Math.min(grab.n, grab.n - Math.round(dx / BACK))); if (k !== grab.k) { const back = k < grab.k; grab.k = k; api.scrub(k); spark = 1; api.snd.tone(back ? 330 + k * 9 : 420 + k * 9, .16, .05); api.snd.cut('dull', { len: .05, vol: .14, rate: back ? 1.1 : 1.7 }); } },
    up() { const q = grab; grab = null; if (!q) return; if (q.on) api.scrub(-1); else return 'tap'; },
    tick(dt) { let on = !!grab; const n = api.count; if (Math.abs(n - head) > .01) { head += (n - head) * Math.min(1, dt * 13); on = true; } else head = n; if (spark > 0) { spark = Math.max(0, spark - dt * 3); on = true; } if (api.over && joy < 1) { joy = Math.min(1, joy + dt * .9); on = true; } else if (!api.over) joy = 0; return on; },
    draw(g, now) {
      const st = api.st, k = st.kind, [R, L, Y] = spot(), log = api.log, n = log.length, per = Math.min(STEP, (R - L - 14) / Math.max(st.par || 10, n, 6)), X = i => R - 6 - i * per, H = tall(), calm = api.calm.matches;
      if (k !== 'time') { const l = { echo: 64, thread: 64 }[k] ?? L; if (grab?.on) { g.strokeStyle = 'rgba(255,240,192,.9)'; g.lineWidth = 2; g.beginPath(); g.roundRect(l - 6, Y - H - 2, R - l + 12, H * 2 + 4, 8); g.stroke(); } }
      const at = i => i < 1 ? [0, 0] : i > n ? [0, 0] : who(k, log[i - 1], i < n ? log[i] : api.s), off = (r, i) => { const m = at(i), a = i < 1 ? 5 : m[0] && m[1] ? 2 : m[r] ? 8.5 : 4; return (r ? 1 : -1) * a * (1 - joy) * .6; }, hx = X(head);
      // ما لم يمضِ بعد
      g.strokeStyle = 'rgba(235,225,255,.28)'; g.lineWidth = 1.6; g.setLineDash([2, 7]); g.lineDashOffset = calm ? 0 : now / 60; g.beginPath(); g.moveTo(hx - 6, Y); g.lineTo(L, Y); g.stroke(); g.setLineDash([]);
      for (const r of [0, 1]) { g.lineCap = 'round'; const P = () => { g.beginPath(); g.moveTo(R + 2, Y + off(r, 0)); g.lineTo(X(0), Y + off(r, 0)); for (let i = 1; i <= Math.min(n, Math.ceil(head)); i++) { const x0 = X(i - 1), x1 = Math.max(X(i), hx), m = (x0 + x1) / 2; g.bezierCurveTo(m, Y + off(r, i - 1), m, Y + off(r, i), x1, Y + off(r, i)); } g.stroke(); }; for (const [w, a] of [[6, .22], [2.4, 1]]) { g.strokeStyle = joy > .5 ? `rgba(255,248,220,${a})` : `rgba(${GOLD[r]},${a})`; g.lineWidth = w; P(); } for (let i = 1; i <= n && X(i) >= hx - 1; i++) if (at(i)[r]) { g.fillStyle = joy > .5 ? '#fff8dc' : OWN[r]; g.beginPath(); g.arc(X(i), Y + off(r, i), per < 9 ? 1.8 : 2.8, 0, 7); g.fill(); } }
      // الآن
      const p = calm ? 1 : .8 + .2 * Math.sin(now / 240); { halo(g, hx, Y, 15 * p + spark * 12, '255,246,214', .85); g.fillStyle = '#fff'; g.beginPath(); g.arc(hx, Y, 3.6 + spark * 2, 0, 7); g.fill(); }
      if (joy && joy < 1) halo(g, R + (L - R) * joy, Y, 46, '255,240,190', .9 * (1 - joy));
    },
    /** كم رجع الزمن، فوق كل شيء أثناء السحب */
    note(g) { if (!grab?.on) return; const Y = spot()[2], H = tall(); g.fillStyle = 'rgba(12,10,22,.94)'; g.strokeStyle = '#fff0c0'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(148, Y - H - 36, 134, 29, 14); g.fill(); g.stroke(); text(g, grab.k < grab.n ? `رجع الزمن ${grab.n - grab.k}` : 'الآن', 215, Y - H - 21, 16, '#fff0c0'); }
  };
}
/** يضيف خط الزمن إلى لعب قسم كامل: يُسحب فيرجع الزمن، وما عداه للعب */
export const timed = make => api => { const V = make(api), T = timeline(api); return Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(V), idle: { get: () => V.idle && !T.held },
  sync: { value: full => { V.sync(full); if (full) T.reset(); } }, down: { value: (x, y) => { if (!T.down(x, y)) V.down(x, y); else if (!V.idle) V.rush(); } }, move: { value: (x, y) => { if (!T.held) return V.move(x, y); const q = T.move(x, y); if (q) { V.down(q.x, q.y); V.move(x, y); } } }, up: { value: (x, y) => { if (!T.held) return V.up(x, y); T.up(); } },
  tick: { value: (dt, now) => { const a = V.tick(dt, now), b = T.tick(dt); return a || b; } }, draw: { value: (g, now) => { V.draw(g, now); T.draw(g, now); T.note(g); } } }); };
