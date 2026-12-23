// موعد عند الشق: قصة ليان وفادي في اثني عشر فصلًا، لكل فصل لعب مختلف. هنا التوصيل فقط، واللعب في ملف كل فصل.
import * as R from './rules.mjs'; import { STAGES } from './stages.mjs'; import { start } from './kit.mjs'; import { loader } from './art.mjs'; import { CHAPTERS, tell } from './story.mjs'; import { rooms, oneRoom } from './parts.mjs';
import walk from './walk.mjs'; import light, { scene as lightScene } from './light.mjs'; import scale, { scene as scaleScene } from './scale.mjs'; import thread, { scene as threadScene } from './thread.mjs'; import photo, { scene as photoScene } from './photo.mjs';
import tape, { scene as tapeScene } from './tape.mjs'; import letters, { scene as lettersScene } from './letters.mjs'; import clocks, { scene as clocksScene } from './clocks.mjs'; import dark, { scene as darkScene } from './dark.mjs'; import room, { scene as roomScene } from './room.mjs';
const PLAY = { tape: [tape, tapeScene], letters: [letters, lettersScene], clocks: [clocks, clocksScene], dark: [dark, darkScene], room: [room, roomScene], box: [walk, rooms], echo: [walk, rooms], light: [light, lightScene], scale: [scale, scaleScene], thread: [thread, threadScene], photo: [photo, photoScene], last: [walk, oneRoom] };
/** ينقل كل نداء من الهيكل إلى لعب الفصل المفتوح */
function make(api) {
  const all = new Map(), cur = () => { const m = PLAY[api.st.kind][0]; if (!all.has(m)) all.set(m, m(api)); return all.get(m); };
  return { get idle() { return cur().idle; }, ...Object.fromEntries(['sync', 'rush', 'down', 'move', 'up', 'tick', 'play', 'glow', 'draw'].map(k => [k, (...a) => cur()[k](...a)])) };
}
export const DEF = { id: 'meet', rev: 3, title: 'موعد عند الشق', chapter: i => `${i + 1} ${CHAPTERS[i].name}`, won: i => CHAPTERS[i].won, help: 'خذا الذكريتين، ثم قفا على الشق معًا', stuck: 'لا حل من هنا، تراجع خطوة أو أكثر', unit: 'السحبات', wait: 1900, base: import.meta.url, sounds: ['scrape', 'rocks', 'hit', 'dull'], color: { day: '#f3dfc2', night: '#4a4148' }, top: 116, bottom: 678, load: loader(['photo', 'letters', 'layan_stand', 'fadi_stand'], ['bg', 'bg_lab', 'bg_garden', 'room_a', 'room_b', 'cover']), tale: tell, stages: STAGES, rules: R, scene: (g, b, api) => PLAY[api.st.kind][1](g, b, api), make };
export const run = o => start(DEF, o);
