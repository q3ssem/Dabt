// A page to try the kinds of the first door: a list of the kinds, the boards of each by number, and the board itself in the frame of the story. What was solved, and a board left in the middle, are kept until the page is closed.
import KINDS from './kinds.js'; import { play, book } from '../../../app/engines/lab/3/kit.js'; import { key, turn } from '../../../app/engines/keys/1.js';
const door = self.door, A = '../../../app/beta/curse/', night = () => door.settings.theme === 'dark'; await door.init;
const all = await Promise.all(KINDS.map(async ([id, from]) => ({ id, text: (await import(`${A}parts/${id}/text.js`)).default, boards: (await import(`../${from}/${id}/boards.js`)).default })));
const B = book({}, Object.fromEntries(all.map(k => [k.id, 1])), Object.fromEntries(all.flatMap(k => k.boards.map((_, n) => [`${k.id}.${n}`, k.id]))));
const css = document.createElement('style'); css.textContent = `body{background:#efe3c8}.try{position:fixed;inset:0;overflow-y:auto;box-sizing:border-box;padding:calc(env(safe-area-inset-top) + 14px) 16px calc(env(safe-area-inset-bottom) + 24px);background:#efe3c8;color:#2a2119;font:700 16px/1.4 T,"Geeza Pro",Tahoma,sans-serif}.try.night{background:#17202b;color:#f1ead9}.try *{box-sizing:border-box}.try header{display:flex;align-items:center;max-width:520px;margin:0 auto 6px}.try h1{flex:1;margin:0;font-size:23px}.try button{font:inherit;color:inherit;border:0;padding:0;background:none;cursor:pointer;touch-action:manipulation}.try .th{width:48px;height:48px}.try .key{width:100%}
.try section{max-width:520px;margin:0 auto 12px;padding:12px 14px 14px;border-radius:18px;background:#fffaf0;box-shadow:0 2px 8px #0002}.try.night section{background:#263240}.try h2{margin:0 0 8px;font-size:18px}.try section div{display:flex;gap:10px;flex-wrap:wrap}.try section button{flex:1 0 56px;max-width:92px;height:56px;border-radius:14px;font-size:20px;background:#0e6a74;color:#fff}.try.night section button{background:#5cc6bd;color:#10202a}.try small{display:block;font-size:14px;line-height:1.1}.try [hidden]{display:none}`; document.head.append(css);
const el = document.createElement('main'); el.className = 'try'; document.body.append(el); let now = null;
const list = () => {
  el.classList.toggle('night', night()); el.innerHTML = `<header><h1>ألغاز الباب الأول</h1><button class="th" aria-label="فاتح أو داكن">${key(night() ? 'sun' : 'moon', '')}</button></header>` + all.map(k => `<section><h2>${k.text.name}</h2><div>${k.boards.map((b, n) => { const at = `${k.id}.${n}`, d = B.done(at); return `<button data-at="${at}" aria-label="${k.text.name}، اللوح ${n + 1}">${n + 1}${d ? `<small>${d <= b.par ? '★' : '✓'} ${d}</small>` : B.half(at) ? '<small>…</small>' : ''}</button>`; }).join('')}</div></section>`).join('');
  el.querySelector('.th').onclick = () => door.set('theme', night() ? 'light' : 'dark'); el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => enter(b.dataset.at));
};
async function enter(at) {
  if (now) return; now = true; const [id, n] = at.split('.'), k = all.find(k => k.id === id); el.inert = true;
  try {
    const [rules, look] = await Promise.all([import(`${A}parts/${id}/rules.js`), import(`${A}parts/${id}/look-modern.js`)]), more = +n + 1 < k.boards.length;
    now = await play({ rules, look: { ...look.default, sfx: A + 'sfx/' }, stage: k.boards[n], at, name: `${k.text.name} ${+n + 1}`, text: { ...k.text, next: more ? 'اللوح التالي' : 'إلى القائمة' }, half: B.half(at), onHalf: h => B.keep(at, h), onWin: v => { B.win(at, v.moves); }, onLeave: ({ won }) => { now = null; el.inert = false; list(); if (won && more) enter(`${id}.${+n + 1}`); } });
  } catch (e) { now = null; el.inert = false; throw e; }
}
door.on('settings', () => { if (now) el.classList.toggle('night', night()); else list(); }); list(); door.ready?.(); self.__try = { enter, get now() { return now; } };
