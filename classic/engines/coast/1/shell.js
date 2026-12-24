// coast/1: the house of one coast puzzle. Its list of stages, the header, the tools, the sheets and the kept half-played stage.
import { root, $, find, findAll, night, pickTheme, still, wait, buzz, board } from './base.js';
import { snd } from './voices.js';
const door = self.door;
document.body.insertAdjacentHTML('afterbegin', `<div id="home" hidden></div>
<div id="play" hidden><canvas id="back"></canvas><canvas id="front"></canvas>
<div class="hd"><div><button id="out" aria-label="رجوع إلى المراحل"></button><span><b id="ttl"></b><small id="cnt"></small></span></div><button id="ask" aria-label="طريقة اللعب">؟</button></div>
<div id="say" role="status"></div><div id="tools"></div>
<div class="sheet" id="win" hidden><b id="wt"></b><p id="wn"></p><p id="ws"></p><div class="bs"><button class="btn" id="nx">المرحلة التالية</button><button class="btn two" id="ag">إعادة اللعب</button></div></div>
<div class="sheet" id="how" hidden><b id="hn"></b><div id="ht"></div><div class="bs"><button class="btn" id="ok">فهمت</button><button class="btn two" id="sv">شاهد الحل</button></div></div>
<div id="wait">جارٍ فرش الألوان…</div></div>`);
// the drawn button strokes shared with the city puzzles: a wide outline under a lighter line
const ICON = { undo: 'M39 20 17 41l22 22 M19 41h34c16 0 25 10 25 22 0 10-8 18-22 18', reset: 'M72 27A30 30 0 1 0 78 59 M77 13v23H54', hint: 'M34 69v-5c0-7-13-12-13-29a27 27 0 0 1 54 0c0 17-13 22-13 29v5 M34 70h28 M38 79h20 M44 87h8', sound: 'M13 38h16l21-16v52L29 58H13z M63 35q14 13 0 26 M73 24q25 24 0 48', mute: 'M13 38h16l21-16v52L29 58H13z M64 37l19 22 M83 37 64 59', back: 'M35 19l30 29-30 29', wait: 'M28 14h40 M28 82h40 M33 14c0 21 30 22 30 34S33 61 33 82 M63 14c0 21-30 22-30 34s30 13 30 34', stone: 'M25 27 67 23 73 67 29 73z', mark: 'M27 27 69 69 M69 27 27 69' };
const svg = (n, dark, s = 38) => `<svg width="${s}" height="${s}" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}" stroke="${dark ? '#f7e9ca' : '#513a2a'}" stroke-width="8.6"/><path d="${ICON[n]}" stroke="${dark ? '#5a3b28' : '#f9edce'}" stroke-width="5.2"/></svg>`;
const b = board($('back'), $('front'));
let G, X, D, STAGES, st = 0, R = null, busy = false, shown = false, ended = false, run = 0, sayT = 0, t0 = 0;
const count = () => Object.keys(D.done).length, put = () => door.save(D, count() ? `${count()} من ${STAGES.length}` : `${STAGES.length} مرحلة`), spent = () => Math.round((performance.now() - t0) / 100) / 10;

/* ---------- screens ---------- */
function screen(n) { for (const s of ['home', 'play']) $(s).hidden = s !== n; if (n !== 'play') { quit(); run++; b.close(); R = null; busy = false; } }
const quit = () => { if (R && !ended && R.moves()) door.measure('quit', { at: st, moves: R.moves(), secs: spent() }); };
function picker() {
  screen('home'); G.warm?.(night(), STAGES[D.half?.s ?? 0]); const mid = D.half?.s; $('home').innerHTML = `<header class="top" style="background-image:url(${door.url(`art/cover${night() ? '-n' : ''}.webp`)})"><div class="r"><button class="ic" id="bk" aria-label="رجوع إلى الألعاب">${svg('back', 0, 28)}</button><button id="th">${night() ? 'نهاري' : 'ليلي'}</button></div><h1>${X.name}</h1><p>${X.goal}. أنجزت ${count()} من ${STAGES.length}</p></header><main><div class="list"></div></main>`;
  $('th').onclick = () => door.set('theme', night() ? 'light' : 'dark'); $('bk').onclick = () => door.exit(); const box = find('.list');
  STAGES.forEach((S, i) => { if (X.rooms && (!i || S.room !== STAGES[i - 1].room)) { const h = document.createElement('h2'); h.textContent = X.rooms[S.room]; box.append(h); } const best = D.done[i], e = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'), s = document.createElement('small'); e.dataset.stage = i; if (best !== undefined) e.className = 'ok'; if (mid === i) e.className += ' cur'; c.width = 168; c.height = 208; G.mini(c.getContext('2d'), S, night(), best !== undefined); n.textContent = nameOf(i, best !== undefined); s.textContent = mid === i ? 'أكمل اللعب' : best === undefined ? X.secret || i + 1 : G.scored === false ? '✓ مكتملة' : `✓ ${num(best)}`; e.append(c, n, s); e.onclick = () => { picker.y = scrollY; play(i); }; box.append(e); }); scrollTo(0, picker.y || 0);
}
/** some stages keep their name to themselves until they are done */
const nameOf = (i, open) => X.hidden && !open ? X.hidden(i) : X.names[i];
/** what a puzzle may use */
const api = {
  snd, buzz, rnd: door.rnd, get calm() { return still(); }, get night() { return night(); }, busy: () => busy || ended, word: (k, ...a) => typeof X[k] === 'function' ? X[k](...a) : X[k],
  say(t, ms = 2800) { const e = $('say'); e.innerHTML = '<span></span>'; e.firstChild.textContent = t; e.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => e.style.opacity = 0, ms); },
  moves() { tally(); keep(); }, retool: tools,
  flash(n) { const e = find(`[data-tool=${n}]`); e?.classList.remove('flash'); void e?.offsetWidth; e?.classList.add('flash'); },
  win(delay) { if (ended) return; ended = true; const id = run; clearTimeout(sayT); $('say').style.opacity = 0; setTimeout(() => { if (id === run) finish(); }, delay); },
  pulse(g, x, y, r, t, col = '#ffd84f') { if (t > 2600) return false; const k = t % 650 / 650; g.strokeStyle = col; g.lineWidth = 4.5; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.globalAlpha = 1 - k; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + k * 15, 0, 7); g.stroke(); g.globalAlpha = 1; return true; },
  arrow(g, x, y, r, a, s = 1) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.globalAlpha = Math.max(0, a); g.fillStyle = '#ffd84f'; g.strokeStyle = '#4a2a10'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -12); g.lineTo(11, 3); g.lineTo(4, 3); g.lineTo(4, 12); g.lineTo(-4, 12); g.lineTo(-4, 3); g.lineTo(-11, 3); g.closePath(); g.stroke(); g.fill(); g.restore(); }
};
const FORMS = { 'نقلة': ['نقلة واحدة', 'نقلتان', 'نقلات'], 'نبضة': ['نبضة واحدة', 'نبضتان', 'نبضات'] };
const num = (n, u = X.unit || 'نقلة') => { const f = FORMS[u]; return !f ? `${n} ${u}` : n === 1 ? f[0] : n === 2 ? f[1] : n >= 3 && n <= 10 ? `${n} ${f[2]}` : `${n} ${u}`; };
// an unfinished stage waits for the player
function keep() { if (!R || busy || shown || ended) return; if (R.moves()) D.half = { s: st, r: R.state() }; else if (D.half?.s === st) delete D.half; put(); }
function tally() { if (R) $('cnt').textContent = R.count ? `${R.count()} من ${R.par} ${X.unit}` : `${num(R.moves())} · الأقل ${R.par}`; }
const TOOLS = () => [{ k: 'undo', l: 'تراجع', f: () => { if (!busy && !ended) { R.undo(); b.wake(); } } }, { k: 'reset', l: 'إعادة', f: () => { if (!busy) { R.reset(); ended = shown = false; $('win').hidden = true; snd.shutter(); tally(); keep(); b.wake(); } } }, ...(R?.tool ? [{ k: 'own', i: R.tool.icon, l: R.tool.label, f: () => R.tool.run() }] : []), { k: 'hint', l: 'تلميح', f: () => { if (!busy && !ended) { b.teach(null); R.hint(); b.wake(); } } }, { k: 'sound', i: snd.mute ? 'mute' : 'sound', l: 'الصوت', f: () => { snd.setMute(!snd.mute); tools(); if (!snd.mute) snd.chime(2); } }];
function tools() { const t = TOOLS(), e = $('tools'), dark = !night() && G.low === 'dark'; e.className = dark ? 'dark' : ''; e.innerHTML = t.map(x => `<button data-tool="${x.k}" aria-label="${x.l}">${svg(x.i || x.k, dark, x.k === 'own' ? 46 : 38)}${x.k === 'own' ? `<span>${x.l}</span>` : ''}</button>`).join(''); [...e.children].forEach((n, i) => n.onclick = () => { snd.wake(); t[i].f(); }); }
async function solve() {
  if (busy) return; const id = run; R.reset(); ended = false; busy = shown = true; tally(); b.wake(); await wait(350);
  for (const f of R.solution()) { if (id !== run || ended) break; f(); await wait(R.pace); } if (id === run) busy = false;
}
function finish() {
  snd.win(); buzz([20, 50, 30]); b.cheer(G.sparks); if (D.half?.s === st) delete D.half; const n = R.moves(); if (!shown) { if (!(D.done[st] <= n)) D.done[st] = n; door.result({ stage: st, moves: n, par: R.par, secs: spent() }); } put();
  $('win').hidden = false; $('wt').textContent = X.hidden ? X.names[st] : shown ? 'هذا هو الحل' : X.won || 'أتممت المرحلة'; title();
  $('ws').textContent = shown ? 'جرّبها الآن بنفسك.' : G.scored === false ? `المرحلة ${st + 1} مكتملة.` : n <= R.par ? `${num(n)}، وهو أقل عدد ممكن.` : `${num(n)}، وأقل عدد ممكن ${R.par}.`; $('wn').textContent = !shown && X.notes?.[st] || ''; $('nx').hidden = st >= STAGES.length - 1;
}
async function play(i, again) {
  const from = again ? again.from : D.half?.s === i ? structuredClone(D.half.r) : null;
  quit(); const id = ++run; st = i; R = null; $('home').hidden = true; $('play').hidden = false; $('play').classList.toggle('high', !!G.high); $('win').hidden = $('how').hidden = true; $('say').style.opacity = 0; title(); const key = G.packKey?.(STAGES[i], night()); $('wait').hidden = b.pack?.key === key;
  let pack = b.pack?.key === key ? b.pack : null; if (!pack) { try { const come = door.after(G.pack(STAGES[i], night())); door.busy(); pack = await come; pack.key = key; await document.fonts?.load('700 18px T', '١2'); } catch { if (id === run) $('wait').textContent = 'تعذّر تحميل الرسم. ارجع وحاول مرة أخرى.'; return; } if (id !== run) return; } $('wait').hidden = true;
  if (again?.carry) G.carry?.(again.carry); busy = ended = shown = false; door.take({ stage: i, from, carry: G.carry?.() }, 'modern'); t0 = performance.now(); R = G.create(b, STAGES[i], api); if (from) try { R.load(from); } catch { R.reset(); } tools(); tally(); b.open(pack, R); setTimeout(() => id === run && STAGES[i + 1] && G.warm?.(night(), STAGES[i + 1]), 1500); // the next stage's pictures come while this one is played
  // the first time a finger shows the gesture; later each new element is explained once, in one line
  if (!D.seen) { D.seen = 1; put(); if (R.teach && !from) b.teach(R.teach()); api.say(X.first || X.brief, 6200); return; }
  if (from) { api.say('نكمل من حيث توقفت', 2200); return; } const told = D.tips ||= [], tip = X.tips?.find(t => !told.includes(t[0]) && t[1](STAGES[i])); if (tip) { told.push(tip[0]); put(); api.say(tip[2], 5600); }
}
const title = () => { const open = D.done[st] !== undefined || (shown && ended); $('ttl').textContent = X.hidden && !open ? nameOf(st) : `${st + 1}. ${nameOf(st, true)}`; };
function help() { $('hn').textContent = X.name; $('ht').replaceChildren(...X.help.map(t => { const p = document.createElement('p'); p.textContent = t; return p; })); $('how').hidden = false; }
$('out').innerHTML = svg('back', 0, 28); $('out').onclick = picker; $('ask').onclick = () => { if (!$('win').hidden) return; $('how').hidden ? help() : $('how').hidden = true; }; $('ok').onclick = () => { $('how').hidden = true; }; $('sv').onclick = () => { $('how').hidden = true; solve(); };
$('nx').onclick = () => play(st + 1); $('ag').onclick = () => { $('win').hidden = true; R.reset(); ended = shown = busy = false; title(); tally(); b.wake(); };

/** begin: the puzzle (create, mini, pack), its stages, words and voices */
export async function start({ look, stages, text, sound }) {
  const { save, card = {}, open } = await door.init, safe = door.settings.safe || [0, 0]; root.style.setProperty('--sat', `max(env(safe-area-inset-top),${safe[0]}px)`); root.style.setProperty('--sab', `max(env(safe-area-inset-bottom),${safe[1]}px)`);
  Object.assign(snd, sound || {}); STAGES = stages; X = { name: card.name, ...text }; G = (await look()).default; D = save || {}; D.done ||= {}; pickTheme();
  door.on('settings', () => { const n = night(); pickTheme(); if (n === night()) return R && tools(); if ($('play').hidden) picker(); else if (R && !busy) { const at = R.moves() ? R.state() : null; play(st, { from: at }); } }); door.on('close', quit);
  await document.fonts?.load('700 16px T', 'ا').catch(() => {}); if (open?.stage !== undefined) await play(open.stage, open); else picker(); door.ready();
  self.__game = { play, picker, board: b, get R() { return R; }, get busy() { return busy; }, get ended() { return ended; } };
}
