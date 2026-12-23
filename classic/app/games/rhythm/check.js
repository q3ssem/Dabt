// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules from './rules.js'; import text from './text.js'; import { rounds } from '../../check/play.js';
export default ok => rounds(rules, ok, { text, every: 1, hold: 2 });
