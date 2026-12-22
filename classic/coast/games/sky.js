import { ease, settle, ring } from '../motion.js';
// Suns and moons. Equal numbers in every line, never three alike in a row, plus brass links.
const W = 6, H = 10, N = 60, C = 58, X = 41, Y = 124;
export const LINES = [...Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => y * W + x)), ...Array.from({ length: W }, (_, x) => Array.from({ length: H }, (_, y) => y * W + x))];
export function clash(st, m) {
  const bad = new Set(); for (const l of LINES) { for (let i = 0; i < l.length - 2; i++) { const a = m[l[i]]; if (a !== null && a === m[l[i + 1]] && a === m[l[i + 2]]) [0, 1, 2].forEach(k => bad.add(l[i + k])); } for (const v of [0, 1]) { const c = l.filter(p => m[p] === v); if (c.length > l.length / 2) c.forEach(p => bad.add(p)); } }
  for (const [a, b, k] of st.lk) if (m[a] !== null && m[b] !== null && (m[a] === m[b]) !== !!k) { bad.add(a); bad.add(b); } return bad;
}
export function spread(st, m) { // follow the plain rules to the end; false on contradiction
  for (let go = true; go;) { go = false; const put = (p, v) => { if (m[p] === null) { m[p] = v; go = true; } };
    for (const l of LINES) { for (let i = 0; i < l.length - 2; i++) { const t = [l[i], l[i + 1], l[i + 2]], e = t.filter(p => m[p] === null), f = t.filter(p => m[p] !== null); if (e.length === 1 && m[f[0]] === m[f[1]]) put(e[0], 1 - m[f[0]]); } for (const v of [0, 1]) if (l.filter(p => m[p] === v).length === l.length / 2) l.forEach(p => put(p, 1 - v)); }
    for (const [a, b, k] of st.lk) { if (m[a] !== null) put(b, k ? m[a] : 1 - m[a]); if (m[b] !== null) put(a, k ? m[b] : 1 - m[b]); } if (clash(st, m).size) return false; } return true;
}
export default {
  id: 'sky', name: 'شمس وقمر', top: 'dark', low: 'light',
  brief: 'افتح كل نافذة على شمس أو قمر، بالتساوي ومن دون ثلاثة متشابهة متجاورة',
  help: ['المس النافذة لتفتح على شمس، ثم قمر، ثم تُغلق.', 'في كل صف 3 شموس و3 أقمار، وفي كل عمود 5 و5. ولا تتجاور ثلاث نوافذ متشابهة.', 'علامة = بين نافذتين تعني أنهما متشابهتان، وعلامة × تعني أنهما مختلفتان. النوافذ ذات الزوايا النحاسية ثابتة.'],
  tips: [['rows', () => true, 'في كل صف 3 شموس و3 أقمار، وفي كل عمود 5 و5'], ['link', st => st.lk.length > 0, 'علامة = تعني متشابهتين، وعلامة × تعني مختلفتين']],
  create(b, st, api) {
    let m, log, turn, glow, bad, buzzAt = 0; const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, start = () => { m = Array(N).fill(null); st.giv.forEach(p => m[p] = st.sol[p]); log = []; turn = new Map(); glow = null; bad = new Set(); }; start();
    function set(p, v, quiet) { const now = performance.now(), was = bad.size, a = m[p]; turn.set(p, { a, t: now }); m[p] = v; bad = clash(st, m); a === null ? api.snd.hinge(true) : v === null ? api.snd.hinge(false) : api.snd.air(700, 1700, .22, 0, .1, 1.4); if (v !== null) api.snd.chime(v ? 4 : 1, quiet ? .3 : .55); if (bad.size > was) { buzzAt = now; setTimeout(() => bad.size && api.snd.no(), 190); } api.buzz(6); api.moves(m.filter(v => v !== null).length); b.wake(); if (!m.includes(null)) { if (!bad.size) api.win(700); else api.say('بقي تعارض في النوافذ المعلّمة'); } }
    // light falling out of an open window
    const spill = (g, x, y, v, a) => { if (a <= 0) return; const r = g.createRadialGradient(x, y, 16, x, y, 47), c = v ? '255,186,82' : '132,176,255'; r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(x - 47, y - 47, 94, 94); };
    return {
      par: N, unit: 'نافذة', count: () => m.filter(v => v !== null).length, scored: false, moves: () => log.length, reset: start, state: () => ({ m, log }), load(s) { m = s.m; log = s.log; bad = clash(st, m); },
      teach: () => { let p = m.indexOf(null); for (let q = 0; q < N; q++) if (m[q] === null) { const t = m.slice(); t[q] = 1 - st.sol[q]; if (clash(st, t).size) { p = q; break; } } return [[cx(p), cy(p)]]; }, first: 'المس النافذة: مرة للشمس، ومرتين للقمر',
      down(x, y) { if (api.busy()) return; const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); if (c < 0 || r < 0 || c >= W || r >= H) return; const p = r * W + c; glow = null; if (st.giv.includes(p)) { api.snd.wood(.6); api.say('هذه النافذة ثابتة'); turn.set(p, { a: m[p], t: performance.now(), knock: 1 }); b.wake(); return; } log.push([p, m[p]]); set(p, m[p] === null ? 1 : m[p] === 1 ? 0 : null); },
      undo() { if (log.length) { const [p, v] = log.pop(); set(p, v); } },
      hint() {
        const e = m.findIndex((v, p) => v !== null && v !== st.sol[p]); if (e >= 0) { glow = { p: e, t: performance.now(), c: '#e0341f' }; api.say('هذه النافذة ليست في مكانها'); b.wake(); return; } const easy = m.slice(); let p = -1;
        for (let q = 0; q < N && p < 0; q++) if (m[q] === null) { const t = m.slice(); t[q] = 1 - st.sol[q]; if (clash(st, t).size) p = q; } if (p < 0) for (let q = 0; q < N && p < 0; q++) if (easy[q] === null) { const t = m.slice(); t[q] = 1 - st.sol[q]; if (!spread(st, t)) p = q; }
        if (p < 0) p = m.indexOf(null); if (p >= 0) { glow = { p, t: performance.now() }; api.say('هذه النافذة محسومة الآن'); b.wake(); }
      },
      solution: () => st.sol.flatMap((v, p) => st.giv.includes(p) ? [] : [() => { log.push([p, m[p]]); set(p, v, 1); }]), pace: 110,
      draw(g, now) {
        let live = false; const card = v => v ? 'sun' : 'moon', dark = api.night; g.globalCompositeOperation = dark ? 'lighter' : 'source-over';
        for (let p = 0; p < N; p++) if (m[p] !== null) { const t = turn.get(p), k = t && !api.calm ? Math.min(1, (now - t.t) / 420) : 1; spill(g, cx(p), cy(p), m[p], k * (dark ? (m[p] ? .5 : .24) : (m[p] ? .42 : .2))); } g.globalCompositeOperation = 'source-over';
        const q0 = (now - buzzAt) / 1000, shiver = buzzAt && !api.calm && q0 < .6 ? ring(q0, 9, .12) * 2.6 : 0; if (buzzAt && q0 < .6) live = true;
        for (let p = 0; p < N; p++) {
          const x = cx(p) + (bad.has(p) ? shiver : 0), y = cy(p), t = turn.get(p), e = t ? (now - t.t) / 1000 : 9; let v = m[p]; if (t && (api.calm || e > .75)) turn.delete(p); else if (t) live = true;
          if (!t || api.calm || t.knock) { const n = t?.knock ? ring(e, 6, .2) * .05 : 0; if (n) { g.save(); g.translate(x, y); g.rotate(n); b.put(v === null ? 'shut' : card(v), 0, 0, { lit: v !== null }); g.restore(); } else b.put(v === null ? 'shut' : card(v), x, y, { lit: v !== null }); }
          else if (t.a === null || v === null) { // two shutters on their hinges
            const open = t.a === null, f = Math.min(1.08, open ? settle(e, 1.9, .5) : 1 - ease(e / .24)), w = open ? 1 - f : 1 - f, c = Math.cos(Math.max(0, Math.min(1.12, f)) * Math.PI / 2), n = v ?? t.a; if (open || e < .24) b.put(card(n), x, y, { lit: 1 });
            const slam = open ? 0 : e > .24 ? ring(e - .24, 5, .2) * .06 : 0, h = 58 * (1 + (1 - Math.abs(c)) * .07), half = 29 * (open || e < .24 ? Math.abs(c) : 1 - Math.abs(slam)); if (half > .6 && !(open && e > .5)) { g.fillStyle = 'rgba(30,16,8,.3)'; g.fillRect(x - 27 + half, y - 26, 5 * (1 - Math.abs(c)) + 1, 52); b.part('shut', 0, .5, x - 29, y - h / 2, half, h); b.part('shut', .5, 1, x + 29 - half, y - h / 2, half, h); }
          } else { // the sun sets behind the sill and the moon comes up
            const f = ease(e / .34); b.put(card(v), x, y, { lit: 1 }); if (f < 1) { g.save(); g.beginPath(); g.rect(x - 26, y - 26, 52, 52); g.clip(); b.put(card(t.a), x, y + f * 56, { lit: 1 }); g.restore(); }
          }
          if (st.giv.includes(p)) b.put('lock', x, y, { lit: 1 }); if (bad.has(p)) { g.strokeStyle = 'rgba(255,240,214,.9)'; g.lineWidth = 5.5; g.strokeRect(x - 25, y - 25, 50, 50); g.strokeStyle = '#e0341f'; g.lineWidth = 3; g.strokeRect(x - 25, y - 25, 50, 50); }
        }
        for (const [a, c, k] of st.lk) { const s = bad.has(a) && bad.has(c) && shiver ? 1.08 + Math.abs(shiver) * .06 : 1.08; b.put(k ? 'eq' : 'no', (cx(a) + cx(c)) / 2, (cy(a) + cy(c)) / 2, { lit: 1, s }); }
        if (glow) live = api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t, glow.c) || live; return live;
      }
    };
  }
};
