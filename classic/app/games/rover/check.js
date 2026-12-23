// The kept plan reaches every stage's end, and it fits in the slots the stage gives.
import rules from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js';
export default ok => {
  rules.stages.forEach((s, i) => ok(s.sol[0].length <= s.m && s.sol[1].length <= s.p, `المرحلة ${i + 1}: الخطة أطول من الخانات`));
  return stages(rules, ok, { text });
};
