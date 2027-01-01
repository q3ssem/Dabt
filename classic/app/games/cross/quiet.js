// the quiet way: a puzzle of signals, in the house of puzzles
import { start as open } from '../../engines/lab/4/kit.js'; import * as rules from './rules.js'; import stages from './stages.js'; import text from './text.js';
export const start = more => open({ rules, stages, text, more, look: () => import('./look-modern.js') });
