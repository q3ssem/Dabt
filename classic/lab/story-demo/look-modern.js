// The story itself: a map, a word before the stage, the book. The frame of the stages is lab/3. Everything that may wait stands in parts/ and is asked for when the player reaches it.
import { play, book } from '../../engines/lab/3/kit.js'; import { KINDS, DOORS, STAGES } from './rules.js'; import T from './text.js';
const door = self.door, el = document.createElement('div'); let B, now = null, turn = 0;
const css = 'position:fixed;inset:0;display:grid;place-content:center;gap:10px;text-align:center;font:700 19px T;background:#0d3b43;color:#fff';
const opened = i => !i || DOORS[i - 1].stages.every((k, n) => B.done(`${DOORS[i - 1].id}.${n}`) !== undefined);
function map() {
  now = null; el.innerHTML = `<h1>${T.title}</h1>` + DOORS.map((d, i) => `<div>${d.stages.map((k, n) => { const at = `${d.id}.${n}`; return `<button data-at="${at}" ${opened(i) ? '' : 'disabled'} style="font:inherit;min-width:92px;min-height:52px;margin:4px">${opened(i) ? `${i + 1}-${n + 1} ${B.done(at) ?? ''}` : T.shut}</button>`; }).join('')}</div>`).join('') + `<button data-out style="font:inherit;min-height:48px">${T.out}</button>`;
  el.querySelectorAll('[data-at]').forEach(b => { b.onclick = () => enter(b.dataset.at); }); el.querySelector('[data-out]').onclick = () => door.exit();
}
function leaf() { const p = document.createElement('div'); p.style.cssText = css + ';z-index:9'; p.innerHTML = `<p>${T.page(B.story.pages || 0)}</p><button style="font:inherit;min-height:48px">${T.close}</button>`; p.querySelector('button').onclick = () => p.remove(); document.body.append(p); }
async function enter(at, from) {
  const id = ++turn, [d, n] = at.split('.'), kind = STAGES[at];
  // the door's words and stages, and the kind of play, come together; if they are slow the app shows its sign
  const all = door.after(Promise.all([import(`./parts/${kind}/rules.js`), import(`./parts/${kind}/look-modern.js`), import(`./parts/${d}/stages.js`), import(`./parts/${d}/text.js`)])); door.busy();
  const [rules, look, stages, text] = await all; if (id !== turn) return; now?.close();
  now = await play({
    rules, look: look.default, stage: stages.default[n], at, name: T.name(text.default.name, +n), text: T.kinds[kind], half: from || B.half(at),
    more: { key: 'help', label: T.book, go: leaf },
    onHalf: h => B.keep(at, h), onWin: v => { B.story.pages = (B.story.pages || 0) + 1; B.win(at, v.moves); }, onLeave: map
  });
}
export default async function open() {
  const init = await door.init; el.style.cssText = css; document.body.append(el); B = book(init.save, KINDS, STAGES); map();
  if (init.open?.stage) await enter(init.open.stage, init.open.from); door.ready(); self.__game = { play: n => enter(Object.keys(STAGES)[n]), enter, map, get book() { return B; }, get stage() { return now; } };
}
