// قبل الموعد: ستة فصول، كل فصل ثلاثة مشاهد. هنا التوصيل فقط: القواعد في rules، والحركة والرسم في play، والنص في story.
// الهيكل والشخصيتان والأصوات من مجلد «موعد» المجاور، فهما قصة واحدة.
import * as R from './rules.mjs'; import { STAGES } from './stages.mjs'; import { start } from '../meet/kit.mjs'; import { load } from './art.mjs'; import { music } from '../meet/music.mjs'; import { chap, part, tell, sound } from './story.mjs'; import { scene, make } from './play.mjs'; import { wrap, FRAME } from '../meet/place.mjs';
const tune = (...a) => { const t = music(...a); sound.quiet = v => t.hush(v); return t; }, stages = STAGES.map((s, i) => ({ ...s, tip: chap(i).tip[part(i)], unit: s.kind === 'crack' ? 'الخطوات' : 'السحبات' }));
export const DEF = { id: 'before', rev: 1, redo: [3, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]], title: 'قبل الموعد', chapter: i => `${i / 3 + 1 | 0} ${chap(i).name}${part(i) ? ` · ${part(i) + 1}` : ''}`, won: i => chap(i).won[part(i)], help: chap(0).tip[0], stuck: 'لا حل من هنا، تراجع خطوة أو أكثر', unit: 'السحبات', wait: 1500, base: new URL('../meet/app.mjs', import.meta.url).href, music: tune, who: (st, a, b) => [0, 1].map(r => a.w[r] !== b.w[r]), sounds: ['scrape', 'rocks', 'hit', 'dull'], color: { day: '#f3dfc2', night: '#4a4148' }, top: 116, bottom: 640, load, tale: tell, stages, rules: R, frame: () => FRAME, scene, make: wrap(make) };
export const run = o => start(DEF, o);
/** من اللعبة الواحدة: التعريف نفسه بأسماء تشابتراتها */
export const launch = (more, o) => start({ ...DEF, ...more }, o);
