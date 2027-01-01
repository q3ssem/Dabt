import { start } from '../../engines/lab/4/kit.js'; import { album } from '../../engines/lab/4/album.js'; import { voices } from '../../engines/street/1/credits.js';
import * as rules from './rules.js'; import stages from './stages.js'; import text, { CARDS } from './text.js';
/** the album and the names of those who recorded the engines lie with the list of stages */
const more = (sv, put) => { const book = album({ cards: CARDS.map(([p, n]) => [`parts/${p}/art/card.webp`, n]), has: i => [0, 1, 2, 3, 4].every(k => sv.done[i * 5 + k] !== undefined), state: () => sv.cards ||= {}, keep: put }); return { head: () => book.button(), foot() { const p = document.createElement('p'); p.className = 'voices'; p.innerHTML = voices; return p; }, won() { if (book.cheer()) put(); } }; };
start({ rules, stages, text, more, look: () => import('./look-modern.js') });
