// The house of all mind games: the front page with its worlds, the lists of stages, one round whose level follows the player, and the sheets at the end.
import { $, root, save, pref, night, pickTheme, setTheme, calm, buzz, snd, stage, bits, home, wait, view, clamp } from './core.js';
import { WORLDS, ALL, byId } from './list.js';
import { icon, band } from './icons.js';
import { scene } from './play.js';
import './dress.js';
const C = stage($('cv')), loaded = new Map(), only = root.dataset.only ? root.dataset.only.split(',') : null;
const load = async id => { if (!loaded.has(id)) loaded.set(id, (await import(id === 'palace' ? './palace/game.js' : `./games/${id}.js`)).default); return loaded.get(id); };
const ICON = { undo: 'M39 20 17 41l22 22 M19 41h34c16 0 25 10 25 22 0 10-8 18-22 18', reset: 'M72 27A30 30 0 1 0 78 59 M77 13v23H54', hint: 'M34 69v-5c0-7-13-12-13-29a27 27 0 0 1 54 0c0 17-13 22-13 29v5 M34 70h28 M38 79h20 M44 87h8', sound: 'M13 38h16l21-16v52L29 58H13z M63 35q14 13 0 26 M73 24q25 24 0 48', mute: 'M13 38h16l21-16v52L29 58H13z M64 37l19 22 M83 37 64 59', back: 'M35 19l30 29-30 29' };
const NAME = { undo: 'تراجع', reset: 'من جديد', hint: 'تلميح', sound: 'الصوت' };
const svg = (n, s = 38) => `<svg width="${s}" height="${s}" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}" stroke="#3a2418" stroke-width="13"/><path d="${ICON[n]}" stroke="#f9edce" stroke-width="7"/></svg>`;
let R = null, G = null, M = null, ix = 0, sayT = 0, run = null, dust = bits(), turn = 0;
const later = (ms, f) => { const t = turn; setTimeout(() => t === turn && f(), ms); };
const say = (t, ms = 2900) => { $('say').firstElementChild.textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(hush, ms); }, hush = () => $('say').classList.remove('on');
const stars = n => `<div class="st" aria-label="${n} من 3 نجوم">${[1, 2, 3].map(i => i <= n ? '★' : '<i>★</i>').join('')}</div>`;
function sheet(html, acts) { hush(); $('card').innerHTML = html + `<div class="bt">${acts.map(([t], i) => `<button class="${i ? '' : 'go'}" data-a="${i}">${t}</button>`).join('')}</div>`; $('card').scrollTop = 0; $('veil').hidden = false; $('card').querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { $('veil').hidden = true; snd.tap(); acts[b.dataset.a][1]?.(); }; }); $('card').querySelector('.go').focus({ preventScroll: true }); }

/* ---------- one round: its level rises with every success at first, then after `ups` in a row, and falls with a miss ---------- */
function round(m, g) {
  const c = g.run, lv0 = clamp((save.d.lv?.[m.id] || 1) - (save.d.lv?.[m.id] > 3 ? 1 : 0), 1, g.max || 99);
  const r = { lv: lv0, from: lv0, i: 0, n: c.rounds || 0, secs: c.secs || 0, left: c.secs || 0, good: 0, bad: 0, streak: 0, quick: true, T: [], rt(s) { if (s > .05 && s < 9) r.T.push(s); }, over: false, marks: [],
    mark(ok, quiet) { if (r.over) return true; r.i++; r.marks.push(ok); if (ok) { r.good++; r.streak++; if (r.streak >= (r.quick ? c.first || 1 : c.ups || 2) && r.lv < (g.max || 99)) { r.lv = Math.min(g.max || 99, r.lv + (r.quick && r.good > 1 && r.lv < 10 ? 2 : 1)); r.streak = 0; r.up = 1; } } else { r.bad++; r.streak = 0; if (r.lv > 1) r.lv--; r.quick = false; } if (!quiet) { if (ok) { snd.chime(Math.min(7, r.streak)); buzz(10); } else { snd.no(); buzz([20, 40, 20]); } } pips(); if (r.n && r.i >= r.n) r.finish(); return r.over; },
    tick(dt) { if (r.over || !r.secs || !$('veil').hidden) return r.over; r.left -= dt; const q = Math.max(0, r.left / r.secs); $('pips').firstElementChild.style.transform = `scaleX(${q})`; if (r.left <= 0) r.finish(); return r.over; },
    finish(o = {}) { if (r.over) return; r.over = true; const best = save.d.top?.[m.id] || 0, lv = o.lv || r.lv; (save.d.lv ||= {})[m.id] = lv; (save.d.top ||= {})[m.id] = Math.max(best, lv); (save.d.times ||= {})[m.id] = (save.d.times[m.id] || 0) + 1; let pace = ''; if (r.T.length > 2) { const a = r.T.reduce((n, x) => n + x, 0) / r.T.length, B = save.d.pace ||= {}, b = B[m.id]; if (!b || a < b) B[m.id] = Math.round(a * 100) / 100; pace = `<p class="sub">متوسط سرعتك ${a.toFixed(2)} ثانية${b ? a < b ? `، وهو الأسرع لك (كان ${b.toFixed(2)})` : `، وأسرع متوسط لك ${b.toFixed(2)}` : ''}</p>`; } save.put(); later(o.wait ?? 1500, () => { snd.win(); sheet(`<div class="lv"><small>المستوى</small><b>${lv}</b></div><h3>${o.title || (lv > best && r.good >= r.bad ? 'أعلى مستوى لك' : r.good >= (r.good + r.bad) * .8 ? 'أحسنت' : 'انتهت الجولة')}</h3><p>${o.text || `أصبت ${r.good} من ${r.good + r.bad}.${lv <= best ? ` أعلى مستوى وصلته ${Math.max(best, lv)}.` : ''}`}</p>${pace}`, [['جولة أخرى', () => play(m.id)], ['الألعاب', front]]); }); }
  }; return r;
}
function pips() { const e = $('pips'); if (!run || !run.n && !run.secs) { e.hidden = true; return hud(); } e.hidden = false; if (run.secs) { if (!e.classList.contains('time')) { e.className = 'time'; e.innerHTML = '<i></i>'; } } else { e.className = ''; e.innerHTML = Array.from({ length: run.n }, (_, i) => `<b class="${i < run.marks.length ? run.marks[i] ? 'ok' : 'no' : i === run.marks.length ? 'on' : ''}"></b>`).join(''); } hud(); }
const hud = t => { if (t !== undefined) hud.t = t; $('ttl').lastElementChild.textContent = run ? `المستوى ${run.lv}${hud.t ? ' · ' + hud.t : ''}` : hud.t || ''; };
const api = { snd, get bits() { return dust; }, buzz, say, hush, hud, later, wake: () => C.wake(), first: 0, get run() { return run; }, get lv() { return run?.lv || 1; }, get calm() { return calm(); }, get night() { return night(); }, get paused() { return !$('veil').hidden; },
  win(n, msg) { const had = save.best(M.id, ix); save.win(M.id, ix, n); snd.win(); later(calm() ? 300 : 1100, () => { const last = ix === G.stages.length - 1; sheet(`${stars(n)}<h3>${n === 3 ? G.gold || 'عمل متقن' : n === 2 ? 'أحسنت' : 'وصلت'}</h3><p>${msg || (n === 3 ? 'أنهيت المرحلة بثلاث نجوم.' : had > n ? 'أعلى نتيجة لك ما زالت محفوظة.' : 'أعدها لتحصل على ثلاث نجوم.')}</p>`, last ? [['المراحل', list], ['أعدها', () => play(M.id, ix)]] : [['التالية', () => play(M.id, ix + 1)], ['أعدها', () => play(M.id, ix)]]); }); },
  lose(title = 'انطفأت الشموع', msg = 'المخابئ مفتوحة الآن لترى أين كانت. في المحاولة القادمة تتغير الأغراض.') { later(1500, () => sheet(`<h3>${title}</h3><p>${msg}</p>`, [['حاول من جديد', () => play(M.id, ix)], ['المراحل', list]])); } };
const helpHtml = () => `<h3>${M.name}</h3><ul>${G.help.map(t => `<li>${t}</li>`).join('')}</ul>`, help = () => sheet(helpHtml(), [['فهمت', () => C.wake()]]);

/* ---------- the front page ---------- */
const show = id => { for (const k of ['home', 'play', 'wait']) $(k).hidden = k !== id; };
const mark = h => { try { history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : '')); } catch {} };
function leave() { turn++; C.close(); R = run = null; $('veil').hidden = true; dust = bits(); hush(); }
const tops = (h, title, sub, back) => `<div class="top"><canvas width="860" height="420"></canvas><div class="row">${back ? `<button class="ic" id="out" aria-label="رجوع">${svg('back', 26)}</button>` : '<span></span>'}<span class="rt"><button class="ic" id="sn" aria-label="الصوت">${svg(snd.mute ? 'mute' : 'sound', 24)}</button><button class="pill" id="th">${night() ? 'نهاري' : 'ليلي'}</button></span></div><h1>${title}</h1><p>${sub}</p></div>`;
const wire = (again, back) => { $('th').onclick = () => { setTheme(night() ? 'light' : 'dark'); again(); }; $('sn').onclick = () => { snd.setMute(!snd.mute); snd.tap(); $('sn').innerHTML = svg(snd.mute ? 'mute' : 'sound', 24); }; if ($('out')) $('out').onclick = back; };
function front() {
  leave(); M = G = null; mark(''); show('home'); const W = WORLDS.map(w => ({ ...w, games: w.games.filter(g => !only || only.includes(g.id)) })).filter(w => w.games.length), y = front.y || 0, count = m => m.mode === 'stages' ? (save.count(m.id) ? `${save.count(m.id)} من ${m.n}` : `${m.n} مرحلة`) : save.d.top?.[m.id] ? `المستوى ${save.d.top[m.id]}` : 'جولة';
  $('home').innerHTML = tops(0, 'ألعاب العقل', `${W.reduce((n, w) => n + w.games.length, 0)} لعبة في خمسة عوالم`, home) + `<main>${W.map(w => `<section><canvas class="band" data-w="${w.id}" width="1200" height="260"></canvas><h2>${w.name}</h2><div class="grid">${w.games.map(m => `<button data-g="${m.id}"><canvas width="280" height="220"></canvas><b>${m.name}</b><small>${count(m)}</small></button>`).join('')}</div></section>`).join('')}</main>`;
  band($('home').querySelector('.top canvas'), 'port', night()); wire(front, () => { location.href = home; });
  const see = new IntersectionObserver(a => { for (const e of a) if (e.isIntersecting) { see.unobserve(e.target); const c = e.target; c.dataset.w ? band(c, c.dataset.w, night()) : icon(c, c.parentElement.dataset.g, night()); } }, { rootMargin: '300px' });
  $('home').querySelectorAll('.band, [data-g] canvas').forEach(c => see.observe(c)); $('home').querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { snd.tap(); front.y = scrollY; open(b.dataset.g); }; }); scrollTo(0, y);
}
async function open(id) { M = byId(id); G = await load(id); if (M.mode === 'stages') { front.top = 0; list(); scrollTo(0, 0); } else sheet(helpHtml() + `<p class="sub">${save.d.lv?.[id] > 1 ? `تبدأ من المستوى ${Math.max(1, save.d.lv[id] - (save.d.lv[id] > 3 ? 1 : 0))}` : 'تبدأ من المستوى 1، ويرتفع كلما أصبت'}</p>`, [['ابدأ', () => play(id)], ['رجوع']]); }
function list() {
  leave(); mark(M.id); show('home'); const S = G.stages, per = S.length / G.chapters.length;
  $('home').innerHTML = tops(0, M.name, `${M.brief}. أنجزت ${save.count(M.id)} من ${S.length}`, 1) + `<main>${G.chapters.map((c, j) => `<h2>${c}</h2><div class="grid">${S.slice(j * per, (j + 1) * per).map((s, i) => { const k = j * per + i, n = save.best(M.id, k); return `<button data-i="${k}"><canvas width="280" height="200"></canvas><b>${s.name ? `${k + 1}. ${s.name}` : `المرحلة ${k + 1}`}</b><small>${G.about(s, k)}</small><em>${n ? '★'.repeat(n) : ''}</em></button>`; }).join('')}</div>`).join('')}</main>`;
  const t = $('home').querySelector('.top canvas'); G.cover ? G.cover(t, night()) : band(t, byId(M.id).world, night()); wire(list, front);
  $('home').querySelectorAll('[data-i]').forEach(b => { const g = b.firstElementChild.getContext('2d'); g.scale(2, 2); G.mini(g, S[+b.dataset.i], +b.dataset.i, night()); b.onclick = () => { snd.tap(); play(M.id, +b.dataset.i); }; });
}
async function play(id, i = 0) {
  leave(); const t = turn; M = byId(id); $('ttl').firstElementChild.textContent = M.name; if (!loaded.has(id) || !play.font) { show('wait'); await document.fonts?.load('700 16px T', 'ا').catch(() => {}); play.font = 1; } G = await load(id); if (t !== turn) return; ix = i; hud.t = ''; show('play'); const seen = save.d.seen ||= {}; api.first = !seen[id]; seen[id] = 1; save.put();
  scene.id = id; if (M.mode === 'stages') { const st = G.stages[i]; mark(`${id}/${i + 1}`); $('ttl').firstElementChild.textContent = st.name ? `${i + 1}. ${st.name}` : `المرحلة ${i + 1}`; run = null; pips(); R = G.create(st, api, i); } else { mark(id); run = round(M, G); pips(); R = G.create(null, api); }
  $('say').style.setProperty('--sy', G.sayY || 92); C.open(R); tools();
}
function tools() { const T = G.tools || (M.mode === 'stages' ? ['undo', 'reset', 'hint', 'sound'] : ['reset', 'sound']); $('tools').innerHTML = T.map(k => `<button data-k="${k}" aria-label="${NAME[k]}">${svg(k === 'sound' && snd.mute ? 'mute' : k)}</button>`).join(''); $('tools').querySelectorAll('button').forEach(b => { b.onclick = { undo: () => R?.undo(), reset: () => { snd.tap(); if (M.mode === 'stages' && R?.start) R.start(); else play(M.id, ix); C.wake(); }, hint: () => R?.hint(), sound: () => { snd.setMute(!snd.mute); snd.tap(); tools(); } }[b.dataset.k]; }); }
$('bk').innerHTML = svg('back', 26); $('bk').onclick = () => { snd.tap(); M.mode === 'stages' ? list() : front(); }; $('hp').onclick = help;
new MutationObserver(() => { const n = night(); pickTheme(); if (n !== night()) R ? C.fit() : M && G ? list() : front(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
pickTheme(); { const [id, n] = location.hash.slice(1).split('/'), m = byId(id); if (!m) front(); else { M = m; load(id).then(v => { G = v; m.mode === 'stages' ? n >= 1 && n <= G.stages.length ? play(id, n - 1) : list() : (front(), open(id)); }); } }
self.__mind = { view, play, list, front, get R() { return R; }, get run() { return run; }, api, save };
