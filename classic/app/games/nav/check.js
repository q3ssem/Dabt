// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules from './rules.js'; import text from './text.js'; import { rounds, hold } from '../../check/play.js';
/** the level the help names is the one where the cards go away with the first move */
const hides = lv => { const { W } = hold(rules, { lv, text }), p = W.probe().drag; W.down(...p[0]); W.move(...p[1]); W.up(); for (let i = 0; i < 60; i++) W.step(1 / 60); return W.open < .01; };
export default ok => { const n = +text.help.join(' ').match(/المستوى (\d+)/)[1]; ok(!hides(n - 1) && hides(n), `الشرح يقول المستوى ${n}`); return rounds(rules, ok, { text }); };
