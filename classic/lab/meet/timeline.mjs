// خط الزمن بين الكونين. خيط ليان ذهبي وخيط فادي أزرق: يقتربان حين يتحركان معًا، ويفترق خيط من تحرك وحده. السحب إلى الخلف يرجع الزمن.
import { A } from './rules.mjs'; import { halo, text, INK } from './parts.mjs';
export const OWN = ['#ffb84a', '#79d3f2'];
const GOLD = ['255,184,74', '121,211,242'], BACK = 15, STEP = 26;
// رموز النغمات: لون وشكل ثابتان، على البلاط وعلى الخط
export const TINT = ['#e0533f', '#ef9a2c', '#4fae5a', '#3d86d6', '#a45bd0'], NAME = ['دو', 'ري', 'مي', 'فا', 'صول'];
export const sign = (g, p, x, y, z, off) => { g.save(); g.translate(x, y); g.fillStyle = off ? 'rgba(255,240,210,.16)' : TINT[p]; g.strokeStyle = off ? 'rgba(255,240,210,.55)' : INK; g.lineWidth = off ? 1.4 : 1.8; g.lineJoin = 'round'; g.beginPath(); if (p === 0) g.arc(0, 0, z * .86, 0, 7); else if (p === 1) { g.moveTo(0, -z); g.lineTo(z, z * .8); g.lineTo(-z, z * .8); g.closePath(); } else if (p === 2) { g.moveTo(0, -z * 1.1); g.lineTo(z * 1.05, 0); g.lineTo(0, z * 1.1); g.lineTo(-z * 1.05, 0); g.closePath(); } else if (p === 3) { g.arc(0, 0, z * .95, .75, 5.53); g.arc(z * .42, 0, z * .68, 5.2, 1.08, true); g.closePath(); } else for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? z * .5 : z * 1.14; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); if (!off) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-z * .2, -z * .3, z * .24, z * .15, -.6, 0, 7); g.fill(); } g.restore(); };
/** مكان الخط في كل فصل: [يمين، يسار، الارتفاع]. الفصول ذات المشهد الواحد أسفل اللوح */
const SPOT = { box: [386, 44, 396], home: [386, 44, 396], light: [386, 44, 396], dark: [386, 44, 396], echo: [386, 152, 396], thread: [386, 146, 396], song: [386, 44, 396], time: [306, 124, 406], letters: [372, 58, 677], scale: [372, 58, 683], photo: [386, 44, 640], last: [386, 44, 668] };
/** من تحرك بين حالتين: [ليان، فادي] */
const who = (k, a, b) => a.w ? [a.w[0] !== b.w[0], a.w[1] !== b.w[1]] : k === 'thread' ? [0, 1].map(r => (b.p[b.p.length - 1] / A | 0) === r) : k === 'scale' ? [b > a, b < a].map((v, r) => (r ? b > a : b < a)) : [true, true];
export function timeline(api) {
  let grab = null, head = 0, joy = 0, spark = 0; const spot = () => SPOT[api.st.kind], tall = () => api.st.kind === 'song' ? 20 : 14;
  return {
    get held() { return !!grab; }, reset() { grab = null; joy = 0; head = api.count; },
    /** true إذا بدأت اللمسة على الخط. يُحسم بعدها: أفقي يرجع الزمن، ورأسي يعود إلى اللعب */
    down(x, y) { const [R, L, Y] = spot(); if (Math.abs(y - Y) > tall() + 3 || x > R + 20 || x < L - 20) return false; grab = { x, y, n: api.count, k: api.count, on: false }; return true; },
    move(x, y) { if (!grab) return; const dx = x - grab.x, dy = y - grab.y; if (!grab.on) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return; if (Math.abs(dy) > Math.abs(dx)) { const q = grab; grab = null; return q; } if (!grab.n) { api.say('لم يمضِ زمن بعد', 1500); grab = null; return; } grab.on = true; } const k = Math.max(0, Math.min(grab.n, grab.n - Math.round(dx / BACK))); if (k !== grab.k) { const back = k < grab.k; grab.k = k; api.scrub(k); spark = 1; api.snd.tone(back ? 330 + k * 9 : 420 + k * 9, .16, .05); api.snd.cut('dull', { len: .05, vol: .14, rate: back ? 1.1 : 1.7 }); } },
    up() { const q = grab; grab = null; if (!q) return; if (q.on) api.scrub(-1); else return 'tap'; },
    tick(dt) { let on = !!grab; const n = api.count; if (Math.abs(n - head) > .01) { head += (n - head) * Math.min(1, dt * 13); on = true; } else head = n; if (spark > 0) { spark = Math.max(0, spark - dt * 3); on = true; } if (api.over && joy < 1) { joy = Math.min(1, joy + dt * .9); on = true; } else if (!api.over) joy = 0; return on; },
    draw(g, now) {
      const st = api.st, k = st.kind, [R, L, Y] = spot(), log = api.log, n = log.length, per = Math.min(STEP, (R - L - 26) / Math.max(st.par || 10, n, 6)), X = i => R - 8 - i * per, H = tall(), calm = api.calm.matches;
      if (k !== 'time') { const l = { echo: 44, thread: 44 }[k] ?? L; g.fillStyle = 'rgba(12,10,22,.86)'; g.strokeStyle = grab?.on ? '#fff0c0' : 'rgba(226,178,96,.85)'; g.lineWidth = grab?.on ? 2.6 : 1.6; g.beginPath(); g.roundRect(l - 10, Y - H, R - l + 20, H * 2, H); g.fill(); g.stroke(); }
      if (k === 'song' && !grab?.on) return;
      const at = i => i < 1 ? [0, 0] : i > n ? [0, 0] : who(k, log[i - 1], i < n ? log[i] : api.s), off = (r, i) => { const m = at(i), a = i < 1 ? 5 : m[0] && m[1] ? 2 : m[r] ? 8.5 : 4; return (r ? 1 : -1) * a * (1 - joy); }, hx = X(head);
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
