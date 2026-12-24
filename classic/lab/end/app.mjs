// الخاتمة: التوصيل فقط. القواعد في rules، والحركة والرسم في play، والنص في story. الهيكل والشخصيتان والأصوات من «موعد»
import * as R from './rules.mjs'; import { STAGES } from './stages.mjs'; import { start } from '../meet/kit.mjs'; import { load } from './art.mjs'; import { music } from '../meet/music.mjs'; import { chap, part, tell } from './story.mjs'; import { scene, make } from './play.mjs';
const UNIT = { pair: 'الدفعات', tape: 'طول الشريط' }, stages = STAGES.map((s, i) => ({ ...s, tip: chap(i).tip[part(i)], unit: UNIT[s.kind] || 'السحبات' }));
export const DEF = { id: 'end', rev: 1, title: 'الخاتمة', chapter: i => `${chap(i).n} ${chap(i).name}${part(i) ? ' · 2' : ''}`, won: i => chap(i).won[part(i)], help: chap(0).tip[0], stuck: 'لا حل من هنا، تراجع خطوة أو أكثر', unit: 'السحبات', wait: 1500, base: new URL('../meet/app.mjs', import.meta.url).href, music, who: (st, a, b) => [0, 1].map(r => a.w[r] !== b.w[r]), sounds: ['scrape', 'rocks', 'hit', 'dull'], color: { day: '#f3dfc2', night: '#4a4148' }, top: 116, bottom: 640, load, tale: tell, stages, rules: R, scene, make };
export const run = o => start(DEF, o);
export const launch = (more, o) => start({ ...DEF, ...more }, o);
