// The meeting at the crack: a story in twelve chapters, each with its own way to play. Here the parts are only joined; each way to play has its own file.
import * as R from './rules.js'; import { loader } from '../../engines/lab/2/art.js'; import PIECES from './art/pieces.js'; import THINGS from './art/things.js'; import { tell } from './tale.js'; import { rooms, oneRoom } from './parts.js'; import { timeline, who } from './timeline.js'; import { music } from './music.js';
import walk from './walk.js'; import light, { scene as lightScene } from './light.js'; import scale, { scene as scaleScene } from './scale.js'; import thread, { scene as threadScene } from './thread.js'; import photo, { scene as photoScene } from './photo.js';
import letters, { scene as lettersScene } from './letters.js'; import dark, { scene as darkScene } from './dark.js';
const PLAY = { song: [walk, rooms], time: [walk, rooms], home: [walk, rooms], letters: [letters, lettersScene], dark: [dark, darkScene], box: [walk, rooms], echo: [walk, rooms], light: [light, lightScene], scale: [scale, scaleScene], thread: [thread, threadScene], photo: [photo, photoScene], last: [walk, oneRoom] };
/** hands every call of the frame to the open chapter, with the time line above them all */
function make(api) {
  const all = new Map(), T = timeline(api), cur = () => { const m = PLAY[api.st.kind][0]; if (!all.has(m)) all.set(m, m(api)); return all.get(m); };
  return {
    ...Object.fromEntries(['rush', 'play', 'glow'].map(k => [k, (...a) => cur()[k](...a)])), get idle() { return cur().idle && !T.held; },
    sync(full) { cur().sync(full); if (full) T.reset(); }, down(x, y) { if (!T.down(x, y)) cur().down(x, y); else if (!cur().idle) cur().rush(); }, move(x, y) { if (!T.held) return cur().move(x, y); const q = T.move(x, y); if (q) { cur().down(q.x, q.y); cur().move(x, y); } }, up(x, y) { if (!T.held) return cur().up(x, y); if (T.up() === 'tap') cur().tap?.(); },
    tick(dt, now) { const a = cur().tick(dt, now), b = T.tick(dt); return a || b; }, draw(g, now) { cur().draw(g, now, () => T.draw(g, now)); T.note(g); }
  };
}
export default { rev: 4, wait: 1900, music, who: (st, a, b) => who(st.kind, a, b), sounds: ['scrape', 'rocks', 'hit', 'dull'], color: { day: '#f3dfc2', night: '#4a4148' }, top: 116, bottom: 692, load: loader({ pieces: PIECES, things: THINGS }, ['photo', 'letters', 'letter_paper', 'scale_post', 'photo_frame'], ['bg', 'bg_lab', 'bg_garden', 'room_a', 'room_b', 'bg_scale']), tale: tell, scene: (g, b, api) => PLAY[api.st.kind][1](g, b, api), make };
