import { start } from '../../engines/round/1/round.js';
import rules from './rules.js'; import text from './text.js'; import sound from './sound.js';
/* what was measured is kept in the game's own save, beside what round/1 keeps there: it is the same object, saved through the same door */
const door = self.door, init = await door.init; init.save ||= {}; rules.book = init.save.trial ||= {}; rules.keep = () => door.save(init.save, '');
/* how long the phone held a lift before the game heard of it: the door has just moved the clock to this event */
addEventListener('pointerup', e => { if (e.isTrusted) rules.lags.push(performance.now() - e.timeStamp); }, { capture: true, passive: true });
start({ rules, text, sound, looks: { modern: () => import('./look-modern.js') } });
