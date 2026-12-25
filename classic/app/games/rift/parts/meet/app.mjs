// موعد عند الشق: قصة ليان وفادي في اثني عشر فصلًا، لكل فصل لعب مختلف. هنا التوصيل فقط، واللعب في ملف كل فصل.
import * as R from './rules.mjs'; import { STAGES } from './stages.mjs'; import { start } from './kit.mjs'; import { loader } from './art.mjs'; import { CHAPTERS, tell } from './story.mjs'; import { wrap, placeScene } from './place.mjs'; import { houseScene, FRAME, mode } from './house.mjs'; import { timeline, who } from './timeline.mjs'; import { music } from './music.mjs';
import walk from './walk.mjs'; import light from './light.mjs'; import scale, { scene as scaleScene, view as scaleView } from './scale.mjs'; import thread from './thread.mjs'; import photo, { scene as photoScene, view as photoView } from './photo.mjs';
import letters, { scene as lettersScene, view as lettersView } from './letters.mjs'; import dark from './dark.mjs';
const PLAY = { song: [walk], time: [walk], home: [walk], letters: [wrap(letters, lettersView), lettersScene], dark: [dark], box: [walk], echo: [walk], light: [light], scale: [wrap(scale, scaleView), scaleScene], thread: [thread], photo: [wrap(photo, photoView), photoScene], last: [wrap(walk), (g, b, api) => placeScene(g, b, api, 'two')] };
/** ينقل كل نداء من الهيكل إلى لعب الفصل المفتوح، وخط الزمن فوقها كلها */
function make(api) {
  const all = new Map(), T = timeline(api), cur = () => { const m = PLAY[api.st.kind][0]; if (!all.has(m)) all.set(m, m(api)); return all.get(m); };
  return {
    ...Object.fromEntries(['rush', 'play', 'glow'].map(k => [k, (...a) => cur()[k](...a)])), get idle() { return cur().idle && !T.held; },
    ask: () => cur().ask?.(), sync(full) { cur().sync(full); if (full) T.reset(); }, down(x, y) { if (!T.down(x, y)) cur().down(x, y); else if (!cur().idle) cur().rush(); }, move(x, y) { if (!T.held) return cur().move(x, y); const q = T.move(x, y); if (q) { cur().down(q.x, q.y); cur().move(x, y); } }, up(x, y) { if (!T.held) return cur().up(x, y); if (T.up() === 'tap') cur().tap?.(); },
    tick(dt, now) { const a = cur().tick(dt, now), b = T.tick(dt); return a || b; }, draw(g, now) { cur().draw(g, now, () => T.draw(g, now)); T.note(g); }
  };
}
export const DEF = { id: 'meet', rev: 5, redo: [8, [0]], title: 'موعد عند الشق', chapter: i => `${i + 1} ${CHAPTERS[i].name}`, won: i => CHAPTERS[i].won, help: 'خذا الذكريتين، ثم قفا على الشق معًا', stuck: 'لا حل من هنا، تراجع خطوة أو أكثر', unit: 'السحبات', wait: 1900, base: import.meta.url, music, who: (st, a, b) => who(st.kind, a, b), sounds: ['scrape', 'rocks', 'hit', 'dull'], color: { day: '#f3dfc2', night: '#4a4148' }, top: 116, bottom: 692, load: loader(['house', 'home', 'place_warm', 'place_cool', 'place_desk', 'photo', 'letters', 'letter_paper', 'scale_post', 'photo_frame'], []), tale: tell, stages: STAGES, rules: R, frame: st => (mode.on = !!st.set && st.kind !== 'last', FRAME), scene: (g, b, api) => mode.on ? houseScene(g, b, api) : PLAY[api.st.kind][1](g, b, api), make };
export const run = o => start(DEF, o);
/** من اللعبة الواحدة: التعريف نفسه بأسماء تشابتراتها */
export const launch = (more, o) => start({ ...DEF, ...more }, o);
