// The kept answer turns the first stacks into the wanted ones, never too high, in the stated least number of moves.
import rules from './rules.js'; import text from './text.js'; import { stages, hold } from '../../check/play.js';
/** the hint is asked again and again, from the start or after a few careless moves: it always answers and leads to the picture */
function led(ok, stage, wild) {
  const { W, api, rnd } = hold(rules, { stage, seed: stage + 1, text }), rest = () => { for (let i = 0; i < 900 && W.busy; i++) W.step(1 / 60); }, tap = i => { W.down(W.X(i), 620); rest(); }; let n = 0;
  for (let k = 0; k < wild && !api.won; k++) { const a = rnd() * W.N | 0, b = (a + 1 + (rnd() * (W.N - 1) | 0)) % W.N; if (W.S[a].length && W.S[b].length < W.st.cap) { tap(a); tap(b); } }
  while (!api.won && n < 40) { W.hint(); const m = W.plan?.m; if (!m) break; m.forEach(tap); n++; } ok(api.won && (wild || n === W.st.min), `المرحلة ${stage + 1}: التلميح لا يوصل إلى الحل`);
}
export default ok => {
  rules.stages.forEach((_, i) => { led(ok, i, 0); led(ok, i, 12); });
  rules.stages.forEach((s, i) => { const t = s.a.map(v => v.slice()); let high = false; for (const [a, b] of s.sol) { t[b].push(t[a].pop()); high ||= t[b].length > s.cap; } ok(!high && JSON.stringify(t) === JSON.stringify(s.b) && s.sol.length === s.min, `المرحلة ${i + 1}: الحل المكتوب`); });
  return stages(rules, ok, { text });
};
