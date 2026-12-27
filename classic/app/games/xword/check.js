// The words cross without quarrel, and typing them finishes every stage.
import rules from './rules.js'; import text from './text.js'; import { stages, hold } from '../../check/play.js';
export default ok => {
  rules.stages.forEach((s, i) => { const m = new Map(); let bad = ''; for (const [w, r, c, d] of s.p) [...w].forEach((ch, j) => { const k = (r + (d ? j : 0)) * 20 + c + (d ? 0 : j); if (m.has(k) && m.get(k) !== ch) bad = w; m.set(k, ch); }); ok(!bad, `المرحلة ${i + 1}: تعارض في ${bad}`); });
  /* the keyboard: every letter of the stages once, and a touch anywhere on a key, up to its edges, is that key */
  const { W } = hold(rules, { text }), all = W.KEYS.flat(); ok(all.length === 30 && new Set(all).size === 30, 'ثلاثون مفتاحًا، كل واحد مرة'); ok(rules.stages.every(s => s.p.every(([w]) => [...w].every(c => all.includes(c)))), 'حرف بلا مفتاح');
  W.KEYS.forEach((r, j) => r.forEach((c, i) => { const x = W.kx(j, i), y = W.KY + j * (W.KH + 8) + W.KH / 2, a = W.KW / 2 - .5, b = W.KH / 2; ok(x - W.KW / 2 >= 0 && x + W.KW / 2 <= 430, `المفتاح ${c} خارج اللوح`); ok([[0, 0], [a, b], [-a, b], [a, -b], [-a, -b]].every(([u, v]) => { W.down(x + u, y + v); const p = W.press; W.up(); return p && W.KEYS[p[0]][p[1]] === c; }), `لمس المفتاح ${c}`); }));
  return stages(rules, ok, { text });
};
