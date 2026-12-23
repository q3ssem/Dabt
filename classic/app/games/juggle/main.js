import { start } from '../../engines/round/1/round.js';
import rules from './rules.js'; import text from './text.js'; import sound from './sound.js';
start({ rules, text, sound, looks: { modern: () => import('./look-modern.js'), classic: () => import('./look-classic.js') } });
