import { start } from '../../engines/lab/2/kit.js';
import * as rules from './rules.js'; import stages from './stages.js'; import text from './text.js';
start({ rules, stages, text, look: () => import('./look-modern.js') });
