// The words cross without quarrel, and typing them finishes every stage.
import rules from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js';
export default ok => {
  rules.stages.forEach((s, i) => { const m = new Map(); let bad = ''; for (const [w, r, c, d] of s.p) [...w].forEach((ch, j) => { const k = (r + (d ? j : 0)) * 20 + c + (d ? 0 : j); if (m.has(k) && m.get(k) !== ch) bad = w; m.set(k, ch); }); ok(!bad, `المرحلة ${i + 1}: تعارض في ${bad}`); });
  return stages(rules, ok, { text });
};
