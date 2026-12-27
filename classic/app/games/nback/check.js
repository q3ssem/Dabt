// Played without a screen: right answers are always counted right, the round ends, and a wild hand breaks nothing.
import rules from './rules.js'; import text from './text.js'; import { rounds } from '../../check/play.js';
export default async ok => { ok(rules.run.keep, 'مستوى الجولة ثابت حتى آخرها، فيجب أن تبدأ من المحفوظ (run.keep)'); await rounds(rules, ok, { text }); };
