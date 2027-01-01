// Ramadan: the quiet way in five places that are dressed for the month, with their own twenty stages and their own tune
import { start as open } from '../../engines/lab/4/kit.js'; import * as rules from './rules.js'; import stages from './ram-stages.js'; import base from './text.js'; import { RAMADAN } from './words.js'; import { icon } from './icons.js';
const text = { ...base, title: 'رمضان', part: (st, i) => (i % 4 ? '' : icon('ramadan', i / 4) + RAMADAN[i / 4]), won: 'خلت الشوارع' };
export const start = async more => { await open({ rules, stages, text, more, tune: 'sfx/ramadan.mp3', cover: 'ramadan', look: () => import('./look-modern.js') }); const g = document.querySelector('.lab .gr'); if (g) g.style.gridTemplateColumns = 'repeat(4,1fr)'; };
