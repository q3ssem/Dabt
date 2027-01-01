// One card, two ways of playing: the quiet one and the rush. Here one is chosen; the way home from either leads back to this choice. Each keeps its own progress, side by side in the one save of the game.
import T from './words.js'; import { album } from '../../engines/lab/4/album.js'; import { voices } from '../../engines/street/1/credits.js'; import { drop } from '../../engines/lab/4/art.js';
import { start as quiet } from './quiet.js'; import { start as rush } from './rush-game.js';
const door = self.door, real = { on: door.on, save: door.save, take: door.take, exit: door.exit, ready: door.ready }, OF = { cross: 40, rush: 30 }, SUM = OF.cross + OF.rush, SIGN = { cross: 'q', rush: 'r' };
const today = () => { const t = new Date(); return t.getFullYear() * 1e4 + (t.getMonth() + 1) * 100 + t.getDate(); };
const ICON = {
  day: '<svg viewBox="0 0 50 50"><path d="M6 11q19-2.5 38 0l-1 33q-18 2-36 0z" fill="#fffaf0" stroke="#3a281e" stroke-width="2.6" stroke-linejoin="round"/><path d="M6 11q19-2.5 38 0l-.4 9q-19 1.6-37.2 0z" fill="#d8432c" stroke="#3a281e" stroke-width="2.2"/><path d="M15 5v9M35 5v9" stroke="#3a281e" stroke-width="3.4" stroke-linecap="round"/><path d="M25 23.5l2.6 5.4 5.9.7-4.4 4 1.3 5.9-5.4-3-5.2 3 1.1-5.9-4.3-4 5.8-.8z" fill="#f0b42c" stroke="#3a281e" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  cross: '<svg viewBox="0 0 50 50"><rect x="15" y="3" width="20" height="44" rx="7" fill="#3a281e"/><circle cx="25" cy="15" r="7" fill="#8a4a3a"/><circle cx="25" cy="34" r="7.5" fill="#46d05a"/></svg>',
  rush: '<svg viewBox="0 0 50 50"><g stroke="#3a281e" stroke-width="2.4"><rect x="4" y="4" width="17" height="19" rx="5" fill="#f0b42c"/><rect x="28" y="4" width="17" height="19" rx="5" fill="#d8432c"/><rect x="4" y="27" width="17" height="19" rx="5" fill="#fff"/><rect x="28" y="27" width="17" height="19" rx="5" fill="#7d8a45"/></g><g fill="#3a281e"><path d="M12.5 8l4.5 6h-3v5h-3v-5h-3zM36.5 8l4.5 6h-3v5h-3v-5h-3zM12.5 31l4.5 6h-3v5h-3v-5h-3zM36.5 31l4.5 6h-3v5h-3v-5h-3z"/></g></svg>'
};
(async () => {
  const init = await door.init, sv = init.save && typeof init.save === 'object' ? init.save : {}; sv.set = 1; sv.done ||= {}; sv.cards ||= {}; if (sv.birds === false) door.settings.birds = false;
  // what is done in both ways lies in one list, q0… of the quiet one and r0… of the rush, so that the app can count it and join it with the progress of another phone
  const count = m => Object.keys(sv.done).filter(k => !m || k[0] === SIGN[m]).length, put = () => { const n = count(); real.save(sv, n ? T.label(n, SUM) : ''); };
  const own = m => { const done = {}; for (const k in sv.done) if (k[0] === SIGN[m]) done[k.slice(1)] = sv.done[k]; return sv[m] ? { ...structuredClone(sv[m]), done, birds: sv.birds } : null; };
  const book = album({ cards: T.cards.map((n, i) => [`parts/p${i + 1}/art/card.webp`, n]), has: i => Object.values(SIGN).some(s => [0, 1, 2, 3, 4].every(k => sv.done[s + (i * 5 + k)] !== undefined)), state: () => sv.cards, keep: put });
  const el = document.createElement('main'); el.className = 'modes'; document.body.append(el); let mode = null, offs = [], ends = [], up = false, begun = null;
  for (const [k, i, p] of [['--sat', 0, 'top'], ['--sab', 1, 'bottom']]) document.documentElement.style.setProperty(k, `max(env(safe-area-inset-${p}),${(door.settings.safe || [0, 0])[i]}px)`);
  const dark = () => door.settings.theme === 'dark', paint = () => {
    el.classList.toggle('night', dark()); el.innerHTML = `<header style="background-image:linear-gradient(#0b2a3000 40%,#0b2a3099 90%),url(${door.url(`art/cover${dark() ? '-n' : ''}.webp`)})"><button class="home" aria-label="${T.home}">${T.back}</button><h1>${T.title}</h1><p>${T.pick}</p></header><div class="list">${Object.keys(SIGN).map(m => { const n = count(m), best = m === 'rush' && sv.rush?.best; return `<button class="mode" data-mode="${m}"><i>${ICON[m]}</i><span><b>${T[m][0]}</b><small>${T[m][1]}</small>${n ? `<small class="n">${T.done(n, OF[m])}${best ? `، ${T.best(best)}` : ''}</small>` : ''}</span></button>`; }).join('')}<button class="mode day" data-day><i>${ICON.day}</i><span><b>${T.day[0]}</b><small>${T.day[1]}</small>${sv.rush?.day?.d === today() ? `<small class="n">${T.dayBest(sv.rush.day.best)}</small>` : ''}</span></button></div><p class="voices">${voices}</p>`;
    el.querySelector('.list').append(book.button()); el.querySelector('.home').onclick = () => real.exit(); el.querySelectorAll('[data-mode]').forEach(b => { b.onclick = () => enter(b.dataset.mode); }); el.querySelector('[data-day]').onclick = () => enter('rush', { stage: 31 });
  };
  const enter = (m, open) => { if (mode) return; mode = m; el.hidden = true; book.close(); door.init = Promise.resolve({ ...init, open, save: own(m) }); door.home = T.modes; begun = (m === 'rush' ? rush : quiet)(() => ({ menu: () => book.button() })); return begun; };
  const leave = async () => { const m = mode; if (!m) return real.exit(); await begun; if (mode !== m) return; for (const f of ends) f(); for (const f of offs) f(); offs = []; ends = []; document.querySelectorAll('.lab').forEach(e => e.remove()); drop(); mode = null; paint(); el.hidden = false; };
  Object.assign(door, {
    on(type, f) { const off = real.on(type, f); if (mode) { offs.push(off); if (type === 'close') ends.push(f); } return off; },
    save(data) { if (!mode) return; const { done = {}, birds, ...rest } = data, s = SIGN[mode]; for (const k in sv.done) if (k[0] === s) delete sv.done[k]; for (const k in done) sv.done[s + k] = done[k]; sv[mode] = rest; if (birds !== undefined) sv.birds = birds; book.cheer(); put(); },
    take(open, look) { real.take({ mode, ...open }, look); }, exit() { leave(); }, ready() { if (!up) { up = true; real.ready(); } }
  });
  real.on('settings', () => { if (!mode && el.classList.contains('night') !== dark()) paint(); });
  if (init.open?.mode) { enter(init.open.mode, init.open); return; }
  paint(); await document.fonts?.load('700 16px T', 'ا').catch(() => {}); door.ready(); self.__game = self.__modes = { enter, leave, get mode() { return mode; } };
})();
