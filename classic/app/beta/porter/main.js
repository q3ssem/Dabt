import { start } from '../../engines/round/1/round.js';
import rules from './rules.js'; import text from './text.js'; import sound from './sound.js';
/* the card says whether this is a trial of the owner's: only then is the age of a forgotten load told */
const { card } = await self.door.init; rules.trial = !!card?.beta;
start({ rules, text, sound, looks: { modern: () => import('./look-modern.js') } });
