import { start } from '../../engines/coast/1/shell.js';
import stages from './stages.js'; import text from './text.js'; import sound from './sound.js';
start({ stages, text, sound, look: () => import('./look-modern.js') });
