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
  create(b, st, api) {
    let m, log, turn, glow, bad; const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, start = () => { m = Array(N).fill(null); st.giv.forEach(p => m[p] = st.sol[p]); log = []; turn = new Map(); glow = null; bad = new Set(); }; start();
    function set(p, v) { turn.set(p, { a: m[p], t: performance.now() }); m[p] = v; bad = clash(st, m); api.snd.shutter(); api.moves(m.filter(v => v !== null).length); b.wake(); if (!m.includes(null)) { if (!bad.size) api.win(420); else api.say('بقي تعارض في النوافذ المعلّمة'); } }
    return {
      par: N, unit: 'نافذة', count: () => m.filter(v => v !== null).length, scored: false, moves: () => log.length, reset: start, state: () => ({ m, log }), load(s) { m = s.m; log = s.log; bad = clash(st, m); },
      down(x, y) { if (api.busy()) return; const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); if (c < 0 || r < 0 || c >= W || r >= H) return; const p = r * W + c; glow = null; if (st.giv.includes(p)) { api.snd.no(); api.say('هذه النافذة ثابتة'); return; } log.push([p, m[p]]); set(p, m[p] === null ? 1 : m[p] === 1 ? 0 : null); },
      undo() { if (log.length) { const [p, v] = log.pop(); set(p, v); } },
      hint() {
        const e = m.findIndex((v, p) => v !== null && v !== st.sol[p]); if (e >= 0) { glow = { p: e, t: performance.now(), c: '#e0341f' }; api.say('هذه النافذة ليست في مكانها'); b.wake(); return; } const easy = m.slice(); let p = -1;
        for (let q = 0; q < N && p < 0; q++) if (m[q] === null) { const t = m.slice(); t[q] = 1 - st.sol[q]; if (clash(st, t).size) p = q; } if (p < 0) for (let q = 0; q < N && p < 0; q++) if (easy[q] === null) { const t = m.slice(); t[q] = 1 - st.sol[q]; if (!spread(st, t)) p = q; }
        if (p < 0) p = m.indexOf(null); if (p >= 0) { glow = { p, t: performance.now() }; api.say('هذه النافذة محسومة الآن'); b.wake(); }
      },
      solution: () => st.sol.flatMap((v, p) => st.giv.includes(p) ? [] : [() => { log.push([p, m[p]]); set(p, v); }]), pace: 90,
      draw(g, now) {
        let live = false; const face = v => v === null ? 'shut' : v ? 'sun' : 'moon';
        for (let p = 0; p < N; p++) {
          const x = cx(p), y = cy(p), t = turn.get(p), k = t ? Math.min(1, (now - t.t) / (api.calm ? 1 : 210)) : 1; let f = face(m[p]), w = 1; if (k < 1) { live = true; w = Math.abs(Math.cos(k * Math.PI)); if (k < .5) f = face(t.a); } else turn.delete(p);
          if (w < 1) { g.save(); g.translate(x, y); g.scale(Math.max(.04, w), 1); b.put(f, 0, 0, { lit: f !== 'shut' }); g.restore(); } else b.put(f, x, y, { lit: f !== 'shut' }); if (st.giv.includes(p)) b.put('lock', x, y, { lit: 1 });
          if (bad.has(p)) { g.strokeStyle = '#e0341f'; g.lineWidth = 3; g.strokeRect(x - 25, y - 25, 50, 50); }
        }
        for (const [a, c, k] of st.lk) b.put(k ? 'eq' : 'no', (cx(a) + cx(c)) / 2, (cy(a) + cy(c)) / 2, { lit: 1, s: 1.08 });
        if (glow) live = api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t, glow.c) || live; return live;
      }
    };
  }
};
