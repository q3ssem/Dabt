// round/1: the house of a game that is played in rounds or in a list of stages. It brings the first page, the header, the pips,
// the level that follows the player, the tools and the sheets. The game brings its rules, its looks, its sounds and its words.
import { $, root, night, pickTheme, calm, buzz, snd, stage, bits, wait, view } from '../../paint/1/core.js';
import { scene } from '../../paint/1/play.js';
import { band } from '../../paint/1/icon.js';
import { clamp } from '../../math/1.js';
const door = self.door;
document.body.insertAdjacentHTML('afterbegin', `<div id="home" hidden></div>
<div id="play" hidden><canvas id="cv"></canvas>
<header><button id="bk" class="ic" aria-label="رجوع"></button><div id="ttl"><b></b><small></small></div><i></i><button id="hp" class="ic" aria-label="شرح اللعبة">؟</button></header>
<div id="pips" hidden></div><div id="say" role="status"><span></span></div><footer id="tools"></footer></div>
<div id="veil" hidden><section id="card" role="dialog" aria-modal="true"></section></div>`);
const ICON = { undo: 'M39 20 17 41l22 22 M19 41h34c16 0 25 10 25 22 0 10-8 18-22 18', reset: 'M72 27A30 30 0 1 0 78 59 M77 13v23H54', hint: 'M34 69v-5c0-7-13-12-13-29a27 27 0 0 1 54 0c0 17-13 22-13 29v5 M34 70h28 M38 79h20 M44 87h8', sound: 'M13 38h16l21-16v52L29 58H13z M63 35q14 13 0 26 M73 24q25 24 0 48', mute: 'M13 38h16l21-16v52L29 58H13z M64 37l19 22 M83 37 64 59', back: 'M35 19l30 29-30 29', look: 'M48 15C28 15 14 29 14 48s14 33 34 33c8 0 9-6 6-11s0-11 8-11h9c8 0 13-6 13-14 0-17-16-30-36-30z M32 44h.2 M46 33h.2 M62 38h.2' };
const NAME = { undo: 'تراجع', reset: 'من جديد', hint: 'تلميح', sound: 'الصوت', look: 'غيّر الرسم' };
const svg = (n, s = 38) => `<svg width="${s}" height="${s}" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}" stroke="#3a2418" stroke-width="13"/><path d="${ICON[n]}" stroke="#f9edce" stroke-width="7"/></svg>`;
let C, G, X, D, R = null, W = null, L = null, look = '', LOOKS = {}, ix = 0, sayT = 0, run = null, dust = bits(), turn = 0, t0 = 0, busyLook = 0;
const later = (ms, f) => { const t = turn; setTimeout(() => t === turn && f(), ms); };
/** the words of the shown look first, then the game's own */
const word = (k, ...a) => { const v = X.looks?.[look]?.[k] ?? X[k]; return typeof v === 'function' ? v(...a) : v; };
const say = (t, ms = 2900) => { $('say').firstElementChild.textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(hush, ms); }, hush = () => $('say').classList.remove('on');
const starsRow = n => `<div class="st" aria-label="${n} من 3 نجوم">${[1, 2, 3].map(i => i <= n ? '★' : '<i>★</i>').join('')}</div>`;
function sheet(html, acts) { hush(); $('card').innerHTML = html + `<div class="bt">${acts.map(([t], i) => `<button class="${i ? '' : 'go'}" data-a="${i}">${t}</button>`).join('')}</div>`; $('card').scrollTop = 0; $('veil').hidden = false; $('card').querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { $('veil').hidden = true; snd.tap(); acts[b.dataset.a][1]?.(); }; }); $('card').querySelector('.go').focus({ preventScroll: true }); }

/* ---------- the player's own record: plain data behind the door ---------- */
const best = s => D.done?.[s] || 0, count = () => Object.keys(D.done || {}).length, stages = () => G.mode === 'stages';
const put = () => door.save(D, stages() ? (count() ? `${count()} من ${G.stages.length}` : `${G.stages.length} مرحلة`) : D.top ? `المستوى ${D.top}` : '');

/* ---------- one round: its level rises with every success at first, then after `ups` in a row, and falls with a miss ---------- */
/** the level a round opens at: one below the kept one, to warm up. A game whose level stands still until the round ends (run.keep) opens at the kept one, or it could never climb */
const entry = () => (D.lv || 1) - (D.lv > 3 && !G.run.keep ? 1 : 0);
function round() {
  const c = G.run, max = G.max || 99, lv0 = clamp(entry(), 1, max);
  const r = { lv: lv0, from: lv0, i: 0, n: c.rounds || 0, secs: c.secs || 0, left: c.secs || 0, good: 0, bad: 0, streak: 0, quick: true, T: [], rt(s) { if (s > .05 && s < 9) r.T.push(s); }, over: false, marks: [],
    mark(ok, quiet) { if (r.over) return true; r.i++; r.marks.push(ok); if (ok) { r.good++; r.streak++; if (r.streak >= (r.quick ? c.first || 1 : c.ups || 2) && r.lv < max) { r.lv = Math.min(max, r.lv + (r.quick && r.good > 1 && r.lv < 10 ? 2 : 1)); r.streak = 0; r.up = 1; } } else { r.bad++; r.streak = 0; if (r.lv > 1) r.lv--; r.quick = false; } if (!quiet) { if (ok) { snd.chime(Math.min(7, r.streak)); buzz(10); } else { snd.no(); buzz([20, 40, 20]); } } pips(); if (r.n && r.i >= r.n) r.finish(); return r.over; },
    tick(dt) { if (r.over || !r.secs || !$('veil').hidden) return r.over; r.left -= dt; const q = Math.max(0, r.left / r.secs); $('pips').firstElementChild.style.transform = `scaleX(${q})`; if (r.left <= 0) r.finish(); return r.over; },
    finish(o = {}) {
      if (r.over) return; r.over = true; const top = D.top || 0, lv = o.lv || r.lv, a = r.T.length > 2 ? r.T.reduce((n, x) => n + x, 0) / r.T.length : 0; let pace = '';
      D.lv = lv; D.top = Math.max(top, lv); D.times = (D.times || 0) + 1;
      if (a) { const b = D.pace; if (!b || a < b) D.pace = Math.round(a * 100) / 100; pace = `<p class="sub">متوسط سرعتك ${a.toFixed(2)} ثانية${b ? a < b ? `، وهو الأسرع لك (كان ${b.toFixed(2)})` : `، وأسرع متوسط لك ${b.toFixed(2)}` : ''}</p>`; }
      put(); door.result({ look, lv, from: r.from, good: r.good, bad: r.bad, rt: Math.round(a * 1000) || 0, secs: spent() });
      later(o.wait ?? 1500, () => { snd.win(); sheet(`<div class="lv"><small>المستوى</small><b>${lv}</b></div><h3>${o.title || (lv > top && r.good >= r.bad ? 'أعلى مستوى لك' : r.good >= (r.good + r.bad) * .8 ? 'أحسنت' : 'انتهت الجولة')}</h3><p>${o.text || `أصبت ${r.good} من ${r.good + r.bad}.${lv <= top ? ` أعلى مستوى وصلته ${Math.max(top, lv)}.` : ''}`}</p>${pace}`, [['جولة أخرى', () => play()], ['الألعاب', () => door.exit()]]); });
    }
  }; return r;
}
const spent = () => Math.round((performance.now() - t0) / 100) / 10;
function pips() { const e = $('pips'); if (!run || !run.n && !run.secs) { e.hidden = true; return hud(); } e.hidden = false; if (run.secs) { if (!e.classList.contains('time')) { e.className = 'time'; e.innerHTML = '<i></i>'; } } else { e.className = ''; e.innerHTML = Array.from({ length: run.n }, (_, i) => `<b class="${i < run.marks.length ? run.marks[i] ? 'ok' : 'no' : i === run.marks.length ? 'on' : ''}"></b>`).join(''); } hud(); }
const hud = t => { if (t !== undefined) hud.t = t; $('ttl').lastElementChild.textContent = run ? `المستوى ${run.lv}${hud.t ? ' · ' + hud.t : ''}` : hud.t || ''; };

/** what the rules and the look may use */
const api = {
  snd, buzz, later, hud, hush, rnd: door.rnd, wait, first: 0, get bits() { return dust; }, get run() { return run; }, get lv() { return run?.lv || 1; }, get calm() { return calm(); }, get night() { return night(); }, get paused() { return !$('veil').hidden; }, wake: () => C.wake(),
  /** something happened: the look shows it, then the sound plays it */
  emit(name, v) { L?.on?.[name]?.(v); X.sound[name]?.(snd, v); }, word, say: (k, ms, ...a) => say(word(k, ...a) ?? k, ms),
  win(n, msg) { const had = best(ix), d = D.done ||= {}; d[ix] = Math.max(had, n); put(); door.result({ look, stage: ix, stars: n, moves: W?.moves ?? null, secs: spent() }); snd.win(); later(calm() ? 300 : 1100, () => { const last = ix === G.stages.length - 1; sheet(`${starsRow(n)}<h3>${n === 3 ? word('gold') || 'عمل متقن' : n === 2 ? 'أحسنت' : 'وصلت'}</h3><p>${msg || (n === 3 ? 'أنهيت المرحلة بثلاث نجوم.' : had > n ? 'أعلى نتيجة لك ما زالت محفوظة.' : 'أعدها لتحصل على ثلاث نجوم.')}</p>`, last ? [['المراحل', front], ['أعدها', () => play(ix)]] : [['التالية', () => play(ix + 1)], ['أعدها', () => play(ix)]]); }); },
  lose(title, msg) { later(1500, () => sheet(`<h3>${title}</h3><p>${msg}</p>`, [['حاول من جديد', () => play(ix)], ['المراحل', front]])); }
};

/* ---------- pages ---------- */
const show = id => { for (const k of ['home', 'play']) $(k).hidden = k !== id; };
const quit = () => { if (R && (run ? !run.over && run.i : W?.moves)) door.measure('quit', { look, at: run ? run.i : ix, lv: run?.lv ?? null, secs: spent() }); };
function leave() { turn++; quit(); C.close(); R = W = L = run = null; $('veil').hidden = true; dust = bits(); hush(); }
const chips = () => Object.keys(LOOKS).length > 1 ? `<div class="look" role="group" aria-label="رسم اللعبة">${Object.keys(LOOKS).map(k => `<button data-l="${k}" aria-pressed="${k === look}">${X.lookNames?.[k] || k}</button>`).join('')}</div>` : '';
const tops = (title, sub) => `<div class="top"><canvas width="860" height="420"></canvas><div class="row"><button class="ic" id="out" aria-label="رجوع إلى الألعاب">${svg('back', 26)}</button><span class="rt"><button class="ic" id="sn" aria-label="الصوت">${svg(snd.mute ? 'mute' : 'sound', 24)}</button><button class="pill" id="th">${night() ? 'نهاري' : 'ليلي'}</button></span></div><h1>${title}</h1><p>${sub}</p></div>`;
const about = () => `<ul>${word('help').map(t => `<li>${t}</li>`).join('')}</ul>`, help = () => sheet(`<h3>${word('name')}</h3>${about()}`, [['فهمت', () => C.wake()]]);
/** the small pictures of the stages: those the player sees are drawn at once, the rest a few at a time, nearest first, so that a long list does not hold the door */
function small(all, S, y) {
  const mini = LOOKS[look].mini, one = b => { const g = b.firstElementChild.getContext('2d'); g.scale(2, 2); mini(g, S[+b.dataset.i], +b.dataset.i, night()); }; if (door.hand) return all.forEach(one);
  const far = b => { const r = b.getBoundingClientRect(); return Math.max(0, r.top - y - innerHeight, y - r.bottom); }, L = [...all].map(b => [far(b), b]).sort((a, b) => a[0] - b[0]); while (L.length && !L[0][0]) one(L.shift()[1]);
  const some = () => { const t = performance.now(); do one(L.shift()[1]); while (L.length && performance.now() - t < 6); if (L.length) later(24, some); }; if (L.length) later(300, some);
}
/** the game's first page: its stages, or how to play and a way to begin */
function front() {
  const y = front.y || 0; leave(); show('home');
  if (stages()) { const S = G.stages, ch = word('chapters'), per = S.length / ch.length; $('home').innerHTML = tops(word('name'), `${word('brief')}. أنجزت ${count()} من ${S.length}`) + `<main>${chips()}${ch.map((c, j) => `<h2>${c}</h2><div class="grid">${S.slice(j * per, (j + 1) * per).map((s, i) => { const k = j * per + i, n = best(k); return `<button data-i="${k}"><canvas width="280" height="200"></canvas><b>${s.name ? `${k + 1}. ${s.name}` : `المرحلة ${k + 1}`}</b><small>${word('about', s, k)}</small><em>${n ? '★'.repeat(n) : ''}</em></button>`; }).join('')}</div>`).join('')}</main>`; small($('home').querySelectorAll('[data-i]'), S, y); $('home').querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { snd.tap(); front.y = scrollY; play(+b.dataset.i); }; }); }
  else { const lv = Math.max(1, entry()); $('home').innerHTML = tops(word('name'), word('brief')) + `<main class="intro">${chips()}<div class="lv"><small>المستوى</small><b>${lv}</b></div><p class="sub">${D.top ? `أعلى مستوى وصلته ${D.top}` : 'يرتفع المستوى كلما أصبت'}</p>${about()}<button class="begin" id="go">ابدأ</button></main>`; $('go').onclick = () => { snd.tap(); play(); }; }
  const top = $('home').querySelector('.top canvas'); LOOKS[look].cover ? LOOKS[look].cover(top, night()) : band(top, scene.world, night());
  $('out').onclick = () => { snd.tap(); door.exit(); }; $('th').onclick = () => { snd.tap(); door.set('theme', night() ? 'light' : 'dark'); }; $('sn').onclick = () => { snd.setMute(!snd.mute); snd.tap(); $('sn').innerHTML = svg(snd.mute ? 'mute' : 'sound', 24); };
  $('home').querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { snd.tap(); choose(b.dataset.l); front(); }; }); scrollTo(0, y);
}
function choose(id) { if (!LOOKS[id]) id = Object.keys(LOOKS)[0]; look = id; root.dataset.look = id; if (D.look !== id && Object.keys(LOOKS).length > 1) { D.look = id; put(); } }
/** the same round, drawn another way: the rules do not notice */
function wear() { L?.close?.(); L = LOOKS[look].default(api, W); if (L.body) Object.assign(W.body ||= {}, L.body); $('say').style.setProperty('--sy', L.sayY || G.sayY || 92); }
function swap() { const k = Object.keys(LOOKS); choose(k[(k.indexOf(look) + 1) % k.length]); wear(); title(); C.fit(); tools(); $('cv').animate?.([{ opacity: .25 }, { opacity: 1 }], calm() ? 1 : 260); door.measure('look', { look }); }
const title = () => { const s = stages() && G.stages[ix]; $('ttl').firstElementChild.textContent = !s ? word('name') : s.name ? `${ix + 1}. ${s.name}` : `المرحلة ${ix + 1}`; };
function play(i = 0, first = !D.seen) {
  /* a look may have pictures that only some stages use: the stage waits for them behind the app's own sign, and never shows without them */
  const need = stages() && LOOKS[look].need?.(G.stages[i]); if (need) { const t = ++turn; door.after(need); door.busy(); need.then(() => t === turn && play(i, first), () => {}); return; }
  leave(); ix = i; hud.t = ''; show('play'); api.first = first; if (!D.seen) { D.seen = 1; put(); } title(); door.take(stages() ? { stage: i, first } : { play: 1, first }, look); t0 = performance.now();
  run = stages() ? null : round(); pips(); W = G.create(stages() ? G.stages[i] : null, api, i); wear(); W.begin?.();
  R = { get idle() { return W.idle ?? true; }, get multi() { return W.multi; }, down: (...a) => W.down?.(...a), move: (...a) => W.move?.(...a), up: (...a) => W.up?.(...a), fit: () => L.fit?.(), close: () => { W.close?.(); L.close?.(); }, draw(g, now, dt) { L.back?.(g, now, dt); W.step?.(dt, api.paused, now); const hot = L.draw(g, W, now, dt); return hot === undefined || !!hot; } };
  C.open(R); tools();
}
function tools() { const T = [...(G.tools || (stages() ? ['undo', 'reset', 'hint', 'sound'] : ['reset', 'sound']))]; if (Object.keys(LOOKS).length > 1) T.splice(1, 0, 'look'); $('tools').innerHTML = T.map(k => `<button data-k="${k}" aria-label="${NAME[k]}">${svg(k === 'sound' && snd.mute ? 'mute' : k)}</button>`).join(''); $('tools').querySelectorAll('button').forEach(b => { b.onclick = { undo: () => W?.undo?.(), reset: () => { snd.tap(); if (stages() && W?.start) W.start(); else play(ix); C.wake(); }, hint: () => W?.hint?.(), sound: () => { snd.setMute(!snd.mute); snd.tap(); tools(); }, look: () => { snd.tap(); swap(); } }[b.dataset.k]; }); }

/** begin: rules, words and sounds as they are, looks as { id: module } */
export async function start({ rules, text, sound = {}, looks }) {
  const { save, look: want, card = {}, open, replay } = await door.init, S = door.settings, safe = S.safe || [0, 0]; root.style.setProperty('--sat', `max(env(safe-area-inset-top),${safe[0]}px)`); root.style.setProperty('--sab', `max(env(safe-area-inset-bottom),${safe[1]}px)`);
  G = rules; X = { ...text, sound }; D = save || {}; scene.id = card.id || G.id; scene.world = card.world || 'port'; X.name ??= card.name; X.brief ??= card.brief; X.lookNames = card.looks;
  const ids = card.has?.length ? card.has : Object.keys(looks); for (const id of ids) try { LOOKS[id] = await looks[id](); } catch (e) { if (ids.length === 1) throw e; } if (!Object.keys(LOOKS).length) throw Error('لا يوجد رسم لهذه اللعبة');
  look = LOOKS[want || D.look] ? want || D.look : Object.keys(LOOKS)[0]; root.dataset.look = look; pickTheme(); C = stage($('cv')); $('bk').innerHTML = svg('back', 26); $('bk').onclick = () => { snd.tap(); front(); }; $('hp').onclick = help;
  door.on('settings', v => { const n = night(); pickTheme(); if (n !== night()) R ? C.fit() : front(); if ('calm' in v || 'muted' in v) R && tools(); }); door.on('close', quit);
  await document.fonts?.load('700 16px T', 'ا').catch(() => {}); if (open?.stage !== undefined) play(open.stage, open.first); else if (open?.play) play(0, open.first); else front(); door.ready(); if (!door.hand) setTimeout(() => LOOKS[look].rest?.(), 1200);
  self.__game = { view, play, front, swap, api, get R() { return R; }, get W() { return W; }, get run() { return run; }, get look() { return look; } };
}
