// The room around every mind game: its list of stages, the buttons, the sheets that open at the end.
import { $, root, save, pref, night, pickTheme, setTheme, calm, buzz, snd, stage, bits, home, wait, view } from './core.js';
import palace from './palace/game.js';
const GAMES = { palace }, G = GAMES[root.dataset.game] || palace, dust = bits(), C = stage($('cv'));
const ICON = { undo: 'M39 20 17 41l22 22 M19 41h34c16 0 25 10 25 22 0 10-8 18-22 18', reset: 'M72 27A30 30 0 1 0 78 59 M77 13v23H54', hint: 'M34 69v-5c0-7-13-12-13-29a27 27 0 0 1 54 0c0 17-13 22-13 29v5 M34 70h28 M38 79h20 M44 87h8', sound: 'M13 38h16l21-16v52L29 58H13z M63 35q14 13 0 26 M73 24q25 24 0 48', mute: 'M13 38h16l21-16v52L29 58H13z M64 37l19 22 M83 37 64 59', back: 'M35 19l30 29-30 29' };
const svg = (n, s = 38) => `<svg width="${s}" height="${s}" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}" stroke="#3a2418" stroke-width="13"/><path d="${ICON[n]}" stroke="#f9edce" stroke-width="7"/></svg>`;
let R = null, ix = 0, sayT = 0;
const say = (t, ms = 2900) => { $('say').firstElementChild.textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), ms); };
const stars = n => `<div class="st" aria-label="${n} من 3 نجوم">${[1, 2, 3].map(i => i <= n ? '★' : '<i>★</i>').join('')}</div>`;
function sheet(html, acts) { $('card').innerHTML = html + `<div class="bt">${acts.map(([t], i) => `<button class="${i ? '' : 'go'}" data-a="${i}">${t}</button>`).join('')}</div>`; $('veil').hidden = false; $('card').querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { $('veil').hidden = true; snd.tap(); acts[b.dataset.a][1]?.(); }; }); $('card').querySelector('.go').focus({ preventScroll: true }); }
const api = { snd, bits: dust, buzz, say, wake: () => C.wake(), first: 0, get calm() { return calm(); }, get night() { return night(); }, hud(t) { $('ttl').lastElementChild.textContent = t; },
  win(n) { const had = save.best(G.id, ix); save.win(G.id, ix, n); snd.win(); setTimeout(() => { const last = ix === G.stages.length - 1; sheet(`${stars(n)}<h3>${n === 3 ? 'ذاكرة من ذهب' : n === 2 ? 'أحسنت' : 'وصلت بآخر شمعة'}</h3><p>${n === 3 ? 'لم تخطئ مرة واحدة.' : had >= n && had ? 'أعدها لتحصل على ثلاث نجوم.' : 'أكملت المرحلة. أعدها بلا خطأ لثلاث نجوم.'}</p>`, last ? [['المراحل', list], ['أعدها', () => play(ix)]] : [['التالية', () => play(ix + 1)], ['أعدها', () => play(ix)]]); }, calm() ? 300 : 1100); },
  lose() { setTimeout(() => sheet('<h3>انطفأت الشموع</h3><p>المخابئ مفتوحة الآن لترى أين كانت. في المحاولة القادمة تتغير الأغراض.</p>', [['حاول من جديد', () => play(ix)], ['المراحل', list]]), 1500); } };
const help = () => sheet(`<h3>${G.name}</h3><ul>${G.help.map(t => `<li>${t}</li>`).join('')}</ul>`, [['فهمت']]);

function list() {
  C.close(); R = null; $('play').hidden = true; $('home').hidden = false; $('wait').hidden = true; if (location.hash) history.replaceState(null, '', location.pathname + location.search); const S = G.stages, per = S.length / G.chapters.length;
  $('home').innerHTML = `<div class="top"><canvas width="860" height="420"></canvas><div class="row">${home ? `<button class="ic" id="out" aria-label="رجوع">${svg('back', 26)}</button>` : '<span></span>'}<button class="pill" id="th">${night() ? 'نهاري' : 'ليلي'}</button></div><h1>${G.name}</h1><p>${G.brief}. أنجزت ${save.count(G.id)} من ${S.length}</p></div><main>${G.chapters.map((c, j) => `<h2>${c}</h2><div class="grid">${S.slice(j * per, (j + 1) * per).map((s, i) => { const k = j * per + i, n = save.best(G.id, k); return `<button data-i="${k}"><canvas width="280" height="200"></canvas><b>${k + 1}. ${s.name}</b><small>${G.about(s)}</small><em>${n ? '★'.repeat(n) : ''}</em></button>`; }).join('')}</div>`).join('')}</main>`;
  G.cover?.($('home').querySelector('.top canvas'), night()); $('home').querySelectorAll('[data-i]').forEach(b => { const g = b.firstElementChild.getContext('2d'); g.scale(2, 2); G.mini(g, S[+b.dataset.i], 0, night()); b.onclick = () => { snd.tap(); play(+b.dataset.i); }; }); $('th').onclick = () => { setTheme(night() ? 'light' : 'dark'); list(); }; if ($('out')) $('out').onclick = () => { location.href = home; };
}
async function play(i) {
  ix = i; const st = G.stages[i]; $('home').hidden = true; $('play').hidden = false; $('veil').hidden = true; $('ttl').firstElementChild.textContent = `${i + 1}. ${st.name}`; if (!R) { $('wait').hidden = false; await wait(40); await document.fonts?.load('700 16px T', 'ا').catch(() => {}); }
  const seen = save.d.seen ||= {}; api.first = !seen[G.id]; seen[G.id] = 1; save.put(); R = G.create(st, api); C.open(R); await wait(60); $('wait').hidden = true; tools();
}
function tools() { $('tools').innerHTML = [['undo', 'تراجع'], ['reset', 'من جديد'], ['hint', 'تلميح'], [snd.mute ? 'mute' : 'sound', 'الصوت']].map(([k, t]) => `<button data-k="${k}" aria-label="${t}">${svg(k)}</button>`).join(''); $('tools').querySelectorAll('button').forEach((b, i) => { b.onclick = [() => R?.undo(), () => { snd.tap(); R?.start(); C.wake(); }, () => R?.hint(), () => { snd.setMute(!snd.mute); snd.tap(); tools(); }][i]; }); }
$('bk').innerHTML = svg('back', 26); $('bk').onclick = () => { snd.tap(); list(); }; $('hp').onclick = help;
new MutationObserver(() => { const n = night(); pickTheme(); if (n !== night()) R ? C.wake() : list(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
pickTheme(); const h = +location.hash.slice(1); h >= 1 && h <= G.stages.length ? play(h - 1) : list();
self.__mind = { view, play, list, get R() { return R; }, G };
