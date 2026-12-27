import { start } from '../../engines/round/1/round.js';
import rules from './rules.js'; import text from './text.js'; import sound from './sound.js';
/* the quickness of the player's own hand is kept in the game's own save, beside what round/1 keeps there: the same object, saved through the same door */
const door = self.door, init = await door.init; init.save ||= {}; rules.book = init.save; rules.keep = () => door.save(init.save, init.save.top ? `المستوى ${init.save.top}` : '');
start({ rules, text, sound, looks: { modern: () => import('./look-modern.js') } });
