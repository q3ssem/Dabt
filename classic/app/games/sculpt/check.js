// Every statue can be told from its three shadows: the game's own answer finishes every stage.
import rules from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js';
export default ok => {
  return stages(rules, ok, { text });
};
