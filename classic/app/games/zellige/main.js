import { start } from '../../engines/coast/1/shell.js';
import stages from './stages.js'; import text from './text.js';
start({ stages, text, look: () => import('./look-modern.js') });
