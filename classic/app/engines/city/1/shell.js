// city/1: the house of one city puzzle. Its list of stages, the header, the sheets, the kept half-played stage.
import { $, sc, snd, fit, night, pickTheme, fx, pic } from './base.js'; import { key } from '../../keys/1.js'; import { icon } from './marks.js';
const door = self.door, root = document.documentElement;
document.body.insertAdjacentHTML('afterbegin', `<div id="home" hidden></div>
<div id="play" hidden><div id="back"></div>
<div class="hd"><div><button id="out" aria-label="رجوع إلى المراحل"></button><span class="plate"><b id="ttl"></b><small id="mv"></small></span></div><button id="q" aria-label="طريقة اللعب">${key('help', '')}</button></div>
<div class="sheet" id="win" hidden><b id="wt"></b><p id="ws"></p><div class="bs"><button class="btn" id="next">المرحلة التالية</button><button class="btn two" id="again">إعادة اللعب</button></div></div>
<div class="sheet" id="help" hidden><b id="ht"></b><p id="hp"></p><div class="bs"><button class="btn" id="hok">فهمت</button><button class="btn two" id="solve">شاهد الحل</button></div></div></div>`);
$('back').after(sc);
let G, X, D, STAGES, map = false, R = null, ix = 0, n0 = 0, over = false, t0 = 0;
const back = key('back', ''), count = () => Object.keys(D.done).length, put = () => door.save(D, count() ? `${count()} من ${STAGES.length}` : `${STAGES.length} مرحلة`), spent = () => Math.round((performance.now() - t0) / 100) / 10;
const word = (k, ...a) => typeof X[k] === 'function' ? X[k](...a) : X[k], moved = n => X.count ? X.count(n) : `${n} ${X.unit} · الأقل ${STAGES[ix].par}`;
function leave() { if (R && !over && n0) door.measure('quit', { at: ix, moves: n0, secs: spent() }); R?.stop(); R = null; }

/* ---------- the list of stages ---------- */
function list() {
  leave(); pickTheme(); if (G.home) { /* a journey: its map stands where the list of stages would be */ map = true; $('out').setAttribute('aria-label', 'رجوع إلى الألعاب'); over = false; $('home').hidden = true; $('play').hidden = false; $('win').hidden = $('help').hidden = true; $('sc').className = X.id; $('ttl').textContent = X.name; $('mv').textContent = X.brief || `أنجزت ${count()} من ${STAGES.length}`; R = G.home({ D, put, play, stages: STAGES, word }); door.busy(); return fit(); }
  const mid = D.mid?.i; $('play').hidden = true; $('home').hidden = false;
  $('home').innerHTML = `<header class="top" style="background-image:url(${door.url(`art/cover${night() ? '-n' : ''}.webp`)})"><div class="r"><button class="ic" id="bk" aria-label="رجوع إلى الألعاب">${back}</button><button class="ic" id="th" aria-label="${night() ? 'نهاري' : 'ليلي'}">${key(night() ? 'sun' : 'moon', '')}</button></div><h1>${X.name}</h1><p>${X.goal}. أنجزت ${count()} من ${STAGES.length}</p></header><main><div class="list">${STAGES.map((s, i) => `<button data-i="${i}" class="${D.done[i] ? 'ok' : ''}${mid === i ? ' cur' : ''}">${icon(s.mark)}<span>${X.names[i]}</span><small>${mid === i ? 'أكمل اللعب' : D.done[i] ? `✓ ${D.done[i]} ${X.unit}` : i + 1}</small></button>`).join('')}</div></main>`;
  $('th').onclick = () => door.set('theme', night() ? 'light' : 'dark'); $('bk').onclick = () => { snd.tap(); door.exit(); }; $('home').querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { list.y = scrollY; play(+b.dataset.i); }; }); scrollTo(0, list.y || 0);
}
/* ---------- one stage ---------- */
function play(i) {
  leave(); pickTheme(); map = false; $('out').setAttribute('aria-label', 'رجوع إلى المراحل'); ix = i; n0 = 0; over = false; $('home').hidden = true; $('home').textContent = ''; $('play').hidden = false; $('win').hidden = $('help').hidden = true; $('sc').className = X.id; $('ttl').textContent = `${i + 1}. ${X.names[i]}`; scrollTo(0, 0);
  const st = STAGES[i]; door.take({ stage: i }, 'modern'); t0 = performance.now();
  R = G.create(st, i, {
    word, rnd: door.rnd, mid: D.mid?.i === i ? structuredClone(D.mid.state) : null,
    keep(state) { D.mid = { i, state: JSON.parse(JSON.stringify(state)) }; put(); },
    /** a yes or no the puzzle remembers for itself: read it, or set it */
    flag(k, v) { if (v === undefined) return !!D[k]; if (v) D[k] = 1; else delete D[k]; put(); return v; },
    moves(n) { n0 = n; $('mv').textContent = moved(n); },
    win(n, par, shown) { over = true; snd.win(); delete D.mid; if (!shown) { if (!(D.done[i] <= n)) D.done[i] = n; door.result({ stage: i, moves: n, par: st.par ?? null, secs: spent() }); } put(); $('wt').textContent = !shown && X.after?.[i] || X.won; $('win').classList.toggle('told', !!X.after); $('ws').textContent = shown ? 'هذا عرض الحل. جرّبها بنفسك.' : X.score ? X.score(n) : n <= par ? `${n}، وهو أقل عدد ممكن!` : `${n}، وأقل عدد ممكن ${par}.`; $('next').hidden = !G.home && i >= STAGES.length - 1; if (G.home) $('next').textContent = word(STAGES[i + 1]?.stop === st.stop ? 'nextOne' : 'onward'); $('win').hidden = false; }
  }); door.busy(); fit(); const me = R; setTimeout(() => { if (R === me && STAGES[i + 1]) for (const n of G.ahead?.(STAGES[i + 1], i + 1) || []) new Image().src = pic(n); }, 1500); const kind = G.helps?.(st) || 'seen'; if (!D[kind]) { D[kind] = 1; put(); help(); }
}
function help() { $('ht').textContent = X.name; $('hp').textContent = !map && G.helps ? word(G.helps(STAGES[ix])) : X.help; $('solve').hidden = map; $('help').hidden = false; }
$('out').innerHTML = back; $('out').onclick = () => { if (map) { snd.tap(); door.exit(); } else list(); }; $('q').onclick = () => { if ($('win').hidden) help(); }; $('hok').onclick = () => { $('help').hidden = true; }; $('solve').onclick = () => { $('help').hidden = true; R?.solve(); };
$('next').onclick = () => G.home && STAGES[ix + 1]?.stop !== STAGES[ix].stop ? list() : play(ix + 1); $('again').onclick = () => { delete D.mid; play(ix); };

/** begin: the puzzle (cover, create), its stages and its words */
export async function start({ look, stages, text }) {
  const { save, card = {}, open } = await door.init, safe = door.settings.safe || [0, 0]; root.style.setProperty('--sat', `max(env(safe-area-inset-top),${safe[0]}px)`); root.style.setProperty('--sab', `max(env(safe-area-inset-bottom),${safe[1]}px)`);
  STAGES = stages; X = { id: card.id, name: card.name, ...text }; D = save || {}; if (X.set && D.set !== X.set) { /* the puzzle has new stages: what was done in the old ones is put aside */ const old = D.done && Object.keys(D.done).length ? D.done : D.first; D = { set: X.set, done: {} }; if (old) D.first = old; if (save) put(); } D.done ||= {}; pickTheme(); G = (await look()).default;
  door.on('settings', () => { const n = night(); pickTheme(); if (n === night()) return; if ($('play').hidden || map) list(); else if (R && !over) play(ix); }); door.on('close', leave);
  await document.fonts?.load('700 16px T', 'ا').catch(() => {}); if (open?.stage !== undefined) play(open.stage); else list(); door.ready();
  self.__game = { play, list, fx, get R() { return R; }, get D() { return D; } };
}
