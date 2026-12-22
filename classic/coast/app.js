// Screens, buttons and the round itself. Each game only knows its own board.
import { $, save, snd, night, pickTheme, setTheme, art, warm, board, wait, home as out, lib, still, buzz, host, sync, find, findAll, file, studio } from './core.js';
import { STAGES } from './stages.js'; import { NAMES, NOTES } from './names.js';
import light from './games/light.js';
import boats from './games/boats.js';
import ropes from './games/ropes.js';
import tide from './games/tide.js';
import mosaic, { clues } from './games/mosaic.js';
import sky from './games/sky.js';
import zellige from './games/zellige.js';
import heart from './games/heart.js'; import { paintRoom } from './games/heart-room.js';
const GAMES = [heart, light, boats, ropes, tide, mosaic, sky, zellige], byId = new Map(GAMES.map(g => [g.id, g]));
// the drawn button strokes shared with the city puzzles: a wide outline under a lighter line
const ICON = { undo: 'M39 20 17 41l22 22 M19 41h34c16 0 25 10 25 22 0 10-8 18-22 18', reset: 'M72 27A30 30 0 1 0 78 59 M77 13v23H54', hint: 'M34 69v-5c0-7-13-12-13-29a27 27 0 0 1 54 0c0 17-13 22-13 29v5 M34 70h28 M38 79h20 M44 87h8', sound: 'M13 38h16l21-16v52L29 58H13z M63 35q14 13 0 26 M73 24q25 24 0 48', mute: 'M13 38h16l21-16v52L29 58H13z M64 37l19 22 M83 37 64 59', back: 'M35 19l30 29-30 29', wait: 'M28 14h40 M28 82h40 M33 14c0 21 30 22 30 34S33 61 33 82 M63 14c0 21-30 22-30 34s30 13 30 34', stone: 'M25 27 67 23 73 67 29 73z', mark: 'M27 27 69 69 M69 27 27 69' };
const svg = (n, dark, s = 38) => `<svg width="${s}" height="${s}" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}" stroke="${dark ? '#f7e9ca' : '#513a2a'}" stroke-width="8.6"/><path d="${ICON[n]}" stroke="${dark ? '#5a3b28' : '#f9edce'}" stroke-width="5.2"/></svg>`;
const b = board($('back'), $('front'));
let G = null, st = 0, R = null, busy = false, shown = false, ended = false, run = 0, sayT = 0;

/* ---------- little drawings of each stage: its real layout, never a stock icon ---------- */
const DOT = { hero: '#d4482f', b1: '#2d5fa6', b2: '#e6a62c' }, ROPE = ['#d8432f', '#2f6fc4', '#e0a520', '#2f9b62', '#8b4fc0', '#f07f2c', '#e86aa4', '#27b0b8', '#a8977a'], BEAM = { 1: '#e2483a', 2: '#e8a91f', 4: '#3f86e0', 3: '#f07f22', 5: '#a656d8', 6: '#3fae58', 7: '#c9b98e' };
function mini(c, id, S, done) {
  c.width = 168; c.height = 208; const g = c.getContext('2d'), fit = (w, h) => { const k = Math.min(156 / w, 196 / h); g.translate((168 - w * k) / 2, (208 - h * k) / 2); g.scale(k, k); }, dot = (p, w, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(p % w + .5, (p / w | 0) + .5, r, 0, 7); g.fill(); }, soft = night() ? '#5d7f8c' : '#c6ab7e';
  if (id === 'light') { fit(7, 9); g.lineWidth = .17; g.lineCap = 'round'; S.mir.forEach(([p], i) => { const x = p % 7 + .5, y = (p / 7 | 0) + .5, s = S.init[i] ? 1 : -1; g.strokeStyle = night() ? '#9fc4c9' : '#7a6240'; g.beginPath(); g.moveTo(x - .32, y - .32 * s); g.lineTo(x + .32, y + .32 * s); g.stroke(); }); S.walls.forEach(p => dot(p, 7, .3, soft)); S.lamps.forEach(([p, k]) => dot(p, 7, .43, BEAM[k])); S.src.forEach(([p, , k]) => { g.fillStyle = BEAM[k]; g.fillRect(p % 7 + .1, (p / 7 | 0) + .1, .8, .8); }); }
  const pool = (w, h) => { g.fillStyle = night() ? '#21566b' : '#a9dcd2'; g.beginPath(); g.moveTo(1, -.35); g.bezierCurveTo(w * .4, -.6, w * .7, -.1, w - .6, -.3); g.bezierCurveTo(w + .5, 0, w + .1, h * .4, w + .3, h - .8); g.bezierCurveTo(w + .1, h + .5, w * .6, h + .1, w * .4, h + .3); g.bezierCurveTo(-.4, h + .4, -.1, h * .6, -.3, h * .4); g.bezierCurveTo(-.5, .2, 0, -.2, 1, -.35); g.fill(); };
  if (id === 'heart') { fit(9.4, 11.2); const ink = night() ? '#c9a45a' : '#8a5a1e', tilt = (Math.max(-1, Math.min(1, (S.init[2] + S.init[3] * 2 - S.init[1] - S.init[0] * 2) / S.lim))) * .09; g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = .3; g.beginPath(); g.moveTo(.3, .8 - tilt * 4.4); g.lineTo(9.1, .8 + tilt * 4.4); g.stroke(); g.fillStyle = night() ? '#f0bf60' : '#b8791a'; g.beginPath(); g.arc(4.7, .8, .34 + S.m * .12, 0, 7); g.fill(); [1.1, 3.1, 6.3, 8.3].forEach((x, i) => { const y = .8 + (x - 4.7) * tilt, h = S.cap[i] * .92, B = 10.6 + (x - 4.7) * tilt; g.strokeStyle = ink; g.lineWidth = .1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, B - h); g.stroke(); g.fillStyle = night() ? '#27465a' : '#dfe9dc'; g.fillRect(x - .66, B - h, 1.32, h); g.fillStyle = night() ? '#f2a838' : '#eda02c'; g.fillRect(x - .66, B - S.init[i] * .92, 1.32, S.init[i] * .92); g.strokeRect(x - .66, B - h, 1.32, h); if (S.goal[i] !== null) { g.strokeStyle = night() ? '#fff0b8' : '#7a2412'; g.lineWidth = .24; g.beginPath(); g.moveTo(x - .85, B - S.goal[i] * .92); g.lineTo(x + .85, B - S.goal[i] * .92); g.stroke(); } }); }
  if (id === 'boats') { fit(8, 11); g.translate(.5, .5); pool(7, 10); S.rocks.forEach(p => dot(p, 7, .4, night() ? '#93a3a5' : '#8c7a66')); S.goal.forEach((p, i) => { g.strokeStyle = i ? DOT.b1 : DOT.hero; g.lineWidth = .17; g.beginPath(); g.arc(p % 7 + .5, (p / 7 | 0) + .5, .38, 0, 7); g.stroke(); }); S.boats.forEach((p, i) => { g.fillStyle = [DOT.hero, DOT.b1, DOT.b2][i]; g.beginPath(); g.ellipse(p % 7 + .5, (p / 7 | 0) + .5, .33, .56, 0, 0, 7); g.fill(); }); }
  if (id === 'ropes') { fit(S.w, S.h); for (let p = 0; p < S.w * S.h; p++) dot(p, S.w, .09, soft); S.ends.forEach((e, i) => e.forEach(p => dot(p, S.w, .42, ROPE[i]))); }
  if (id === 'tide') { fit(6, 9); g.translate(.5, .5); pool(5, 8); S.tide.forEach((m, p) => m && dot(p, 5, m & 1 ? .4 : .2, m === 63 ? '#b3704c' : night() ? '#93a3a5' : '#a08a6c')); S.pearls.forEach(p => { dot(p, 5, .3, '#c9857f'); dot(p, 5, .17, '#fffaf0'); }); }
  if (id === 'mosaic') { fit(10, 14); const K = { r: '#c4502f', b: '#2a5fa3', t: '#2a9097', y: '#e6ad35', w: '#f6eeda', g: '#5a9340', o: '#e07f33', k: '#4b3a33', p: '#e27a9b', s: '#d8b276', l: '#8cc7d6' }; if (done) [...S.art].forEach((v, p) => { g.fillStyle = K[v] || (night() ? '#28434f' : '#dfe3d0'); g.fillRect(p % 10 + .04, (p / 10 | 0) + .04, .92, .92); }); else { const { rows } = clues(S); g.lineCap = 'round'; g.lineWidth = .56; rows.forEach((c, y) => { if (!c) { g.fillStyle = soft; for (const x of [4, 5, 6]) { g.beginPath(); g.arc(x, y + .5, .17, 0, 7); g.fill(); } return; } let x = (10 - c.reduce((a, v) => a + v, c.length - 1)) / 2; for (const n of c) { g.strokeStyle = night() ? '#4fb0b4' : '#1f7a84'; g.beginPath(); g.moveTo(x + .3, y + .5); g.lineTo(x + n - .3, y + .5); g.stroke(); x += n + 1; } }); } }
  if (id === 'sky') { fit(6, 10); for (let p = 0; p < 60; p++) if (S.giv.includes(p)) { dot(p, 6, .43, S.sol[p] ? '#f0a52c' : '#3a64a0'); } else dot(p, 6, .13, soft); S.lk.forEach(([a, z, k]) => { g.fillStyle = k ? '#b98a2c' : '#c8492f'; g.beginPath(); g.arc((a % 6 + z % 6) / 2 + .5, ((a / 6 | 0) + (z / 6 | 0)) / 2 + .5, .17, 0, 7); g.fill(); }); }
  if (id === 'zellige') { fit(5, 6); [...S.goal].forEach((v, p) => { g.fillStyle = ['#2560a8', '#c9522f', '#1f7f74', '#e8a82f', '#22386b'][v]; g.fillRect(p % 5 + .04, (p / 5 | 0) + .04, .92, .92); g.fillStyle = '#fbf0d6'; g.beginPath(); const x = p % 5 + .5, y = (p / 5 | 0) + .5, r = [.3, .22, .26, .2, .24][v]; g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }); }
}
/* ---------- screens ---------- */
const leave = () => { if (host) { G = null; host.leave(); } else if (out) location.href = out; else { location.hash = ''; home(); } };
function screen(n) { for (const s of ['home', 'play']) $(s).hidden = s !== n; if (n !== 'play') { run++; b.close(); R = null; busy = false; } scrollTo(0, 0); }
const top = (t, p, img, back) => `<header class="top" style="background-image:url(${file(`home_${img}${night() ? '_n' : ''}.webp`)})"><div class="r">${back ? `<button class="ic" id="bk" aria-label="رجوع">${svg('back', 0, 28)}</button>` : '<span></span>'}<button id="th">${night() ? 'نهاري' : 'ليلي'}</button></div><h1>${t}</h1><p>${p}</p></header>`;
function show(html, back) { $('home').innerHTML = html; screen('home'); $('th').onclick = () => { setTheme(night() ? 'light' : 'dark'); G ? picker(G) : home(); }; if ($('bk')) $('bk').onclick = back; }
function home() { G = null; show(top('ألغاز الساحل', 'ثمانية ألغاز مرسومة للّعب باليد', 'light') + `<main><div class="rows">${GAMES.map(g => `<button data-g="${g.id}"><img src="${file(`home_${g.id}${night() ? '_n' : ''}.webp`)}" alt=""><span><b>${g.name}</b>${GOAL[g.id]}<br>أنجزت ${save.count(g.id)} من ${STAGES[g.id].length}</span></button>`).join('')}</div></main>`); findAll('[data-g]').forEach(e => e.onclick = () => { location.hash = e.dataset.g; }); }
const GOAL = { heart: 'وازن العارضة حتى يعود النور', light: 'أوصل لكل بلورة لونها', boats: 'أوقف القارب الأحمر على طوقه', ropes: 'اربط كل لونين وغطِّ الألواح', tide: 'اجمع اللآلئ واعبر إلى الشاطئ', mosaic: 'اكشف الصورة المخفية بالأرقام', sky: 'وزّع الشموس والأقمار بالتساوي', zellige: 'حرّك الصفوف حتى يطابق النقش' };
const nameOf = (g, i, open) => g.id === 'mosaic' ? (open ? STAGES.mosaic[i].name : `صورة ${i + 1}`) : NAMES[g.id][i];
function picker(g) {
  G = g; warm(g.id); const done = save.d.done[g.id] || {}, mid = save.d.half?.[g.id]?.s; show(top(g.name, `${GOAL[g.id]}. أنجزت ${save.count(g.id)} من ${STAGES[g.id].length}`, g.id, 1) + '<main><div class="list"></div></main>', leave); const box = find('.list');
  STAGES[g.id].forEach((S, i) => { if (g.rooms && (!i || S.room !== STAGES[g.id][i - 1].room)) { const h = document.createElement('h2'); h.textContent = g.rooms[S.room]; box.append(h); } const best = done[i], e = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'), s = document.createElement('small'); e.dataset.stage = i; if (best !== undefined) e.className = 'ok'; if (mid === i) e.className += ' cur'; mini(c, g.id, S, best !== undefined); n.textContent = nameOf(g, i, best !== undefined); s.textContent = mid === i ? 'أكمل اللعب' : best === undefined ? (g.id === 'mosaic' ? 'مخفية' : i + 1) : ['mosaic', 'sky', 'ropes'].includes(g.id) ? '✓ مكتملة' : `✓ ${num(best, g.id === 'tide' ? 'نبضة' : 'نقلة')}`; e.append(c, n, s); e.onclick = () => play(i); box.append(e); });
}
const api = {
  snd, buzz, get calm() { return still(); }, get night() { return night(); }, busy: () => busy || ended,
  say(t, ms = 2800) { const e = $('say'); e.innerHTML = '<span></span>'; e.firstChild.textContent = t; e.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => e.style.opacity = 0, ms); },
  moves() { count(); keep(); }, retool: tools,
  flash(n) { const e = find(`[data-tool=${n}]`); e?.classList.remove('flash'); void e?.offsetWidth; e?.classList.add('flash'); },
  win(delay) { if (ended) return; ended = true; const id = run; clearTimeout(sayT); $('say').style.opacity = 0; setTimeout(() => { if (id === run) finish(); }, delay); },
  pulse(g, x, y, r, t, col = '#ffd84f') { if (t > 2600) return false; const k = t % 650 / 650; g.strokeStyle = col; g.lineWidth = 4.5; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.globalAlpha = 1 - k; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + k * 15, 0, 7); g.stroke(); g.globalAlpha = 1; return true; },
  arrow(g, x, y, r, a, s = 1) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.globalAlpha = Math.max(0, a); g.fillStyle = '#ffd84f'; g.strokeStyle = '#4a2a10'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -12); g.lineTo(11, 3); g.lineTo(4, 3); g.lineTo(4, 12); g.lineTo(-4, 12); g.lineTo(-4, 3); g.lineTo(-11, 3); g.closePath(); g.stroke(); g.fill(); g.restore(); }
};
const FORMS = { 'نقلة': ['نقلة واحدة', 'نقلتان', 'نقلات'], 'نبضة': ['نبضة واحدة', 'نبضتان', 'نبضات'] };
const num = (n, u = 'نقلة') => { const f = FORMS[u]; return !f ? `${n} ${u}` : n === 1 ? f[0] : n === 2 ? f[1] : n >= 3 && n <= 10 ? `${n} ${f[2]}` : `${n} ${u}`; };
// an unfinished stage waits for the player
function keep() { if (!R || busy || shown || ended) return; const h = save.d.half ||= {}; if (R.moves()) h[G.id] = { s: st, r: R.state() }; else if (h[G.id]?.s === st) delete h[G.id]; save.put(); }
function count() { if (!R) return; $('cnt').textContent = R.count ? `${R.count()} من ${R.par} ${R.unit}` : `${num(R.moves(), R.unit)} · الأقل ${R.par}`; }
const TOOLS = () => [{ k: 'undo', l: 'تراجع', f: () => { if (!busy && !ended) { R.undo(); b.wake(); } } }, { k: 'reset', l: 'إعادة', f: () => { if (!busy) { R.reset(); ended = shown = false; $('win').hidden = true; snd.shutter(); count(); keep(); b.wake(); } } }, ...(R?.tool ? [{ k: 'own', i: R.tool.icon, l: R.tool.label, f: () => R.tool.run() }] : []), { k: 'hint', l: 'تلميح', f: () => { if (!busy && !ended) { b.teach(null); R.hint(); b.wake(); } } }, { k: 'sound', i: save.d.mute ? 'mute' : 'sound', l: 'الصوت', f: () => { save.d.mute = !save.d.mute; save.put(); if (out) lib.put('muted', save.d.mute); tools(); if (!save.d.mute) { snd.wake(); snd.chime(2); } } }];
function tools() { const t = TOOLS(), e = $('tools'), dark = !night() && G.low === 'dark'; e.className = dark ? 'dark' : ''; e.innerHTML = t.map(x => `<button data-tool="${x.k}" aria-label="${x.l}">${svg(x.i || x.k, dark, x.k === 'own' ? 46 : 38)}${x.k === 'own' ? `<span>${x.l}</span>` : ''}</button>`).join(''); [...e.children].forEach((n, i) => n.onclick = () => { snd.wake(); t[i].f(); }); }
async function solve() {
  if (busy) return; const id = run; R.reset(); ended = false; busy = shown = true; count(); b.wake(); await wait(350);
  for (const f of R.solution()) { if (id !== run || ended) break; f(); await wait(R.pace); } if (id === run) busy = false;
}
function finish() {
  snd.win(); buzz([20, 50, 30]); b.cheer(G.sparks); if (save.d.half?.[G.id]?.s === st) { delete save.d.half[G.id]; save.put(); } const S = STAGES[G.id][st], n = R.moves(); if (!shown) save.win(G.id, st, n); $('win').hidden = false; $('wt').textContent = G.id === 'mosaic' ? S.name : shown ? 'هذا هو الحل' : G.won || 'أتممت المرحلة'; title();
  $('ws').textContent = shown ? 'جرّبها الآن بنفسك.' : R.scored === false ? `المرحلة ${st + 1} مكتملة.` : n <= R.par ? `${num(n, R.unit)}، وهو أقل عدد ممكن.` : `${num(n, R.unit)}، وأقل عدد ممكن ${R.par}.`; $('wn').textContent = !shown && NOTES[G.id]?.[st] || ''; $('nx').hidden = st >= STAGES[G.id].length - 1;
}
async function play(i, from) {
  from ||= save.d.half?.[G.id]?.s === i ? structuredClone(save.d.half[G.id].r) : null;
  const id = ++run; st = i; screenPlay(); title(); $('wait').hidden = !!b.pack && b.pack.id === G.id && b.pack.n === night(); let pack; try { pack = await (G === heart ? studio(paintRoom, STAGES.heart[i].room) : art(G.id)); await document.fonts?.load('700 18px T', '١2'); } catch { if (id === run) $('wait').textContent = 'تعذّر تحميل الرسم. ارجع وحاول مرة أخرى.'; return; } if (id !== run) return; pack.id = G.id; pack.n = night(); $('wait').hidden = true;
  busy = ended = shown = false; R = G.create(b, STAGES[G.id][i], api); if (from) try { R.load(from); } catch { R.reset(); } tools(); count(); b.open(pack, R); save.d.last = [G.id, i]; save.put();
  // the first time a finger shows the gesture; later each new element is explained once, in one line
  if (!save.d.seen?.[G.id]) { (save.d.seen ||= {})[G.id] = 1; save.put(); if (R.teach && !from) b.teach(R.teach()); api.say(R.first || G.brief, 6200); return; }
  if (from) { api.say('نكمل من حيث توقفت', 2200); return; } const told = (save.d.tips ||= {})[G.id] ||= [], tip = G.tips?.find(t => !told.includes(t[0]) && t[1](STAGES[G.id][i])); if (tip) { told.push(tip[0]); save.put(); api.say(tip[2], 5600); }
}
function title() { const open = save.d.done[G.id]?.[st] !== undefined || (shown && ended); $('ttl').textContent = G.id === 'mosaic' && !open ? nameOf(G, st) : `${st + 1}. ${nameOf(G, st, open)}`; }
function screenPlay() { $('home').hidden = true; $('play').hidden = false; $('win').hidden = $('how').hidden = true; $('say').style.opacity = 0; }
function help() { $('hn').textContent = G.name; $('ht').replaceChildren(...G.help.map(t => { const p = document.createElement('p'); p.textContent = t; return p; })); $('how').hidden = false; }
$('out').innerHTML = svg('back', 0, 28);
$('out').onclick = () => picker(G); $('ask').onclick = () => { if (!$('win').hidden) return; $('how').hidden ? help() : $('how').hidden = true; }; $('ok').onclick = () => { $('how').hidden = true; }; $('sv').onclick = () => { $('how').hidden = true; solve(); };
$('nx').onclick = () => play(st + 1); $('ag').onclick = () => { $('win').hidden = true; R.reset(); ended = shown = busy = false; title(); count(); b.wake(); };
const route = () => { const g = byId.get(location.hash.slice(1)); if (g) { if (G !== g || $('play').hidden) picker(g); } else out ? leave() : home(); };
if (!host) addEventListener('hashchange', route);
/** a hosting page opens one puzzle's list */
export function openList(id) { sync(); pickTheme(); picker(byId.get(id)); }
new MutationObserver(() => { const n = night(); pickTheme(); if (n !== night() && $('play').hidden) G ? picker(G) : host || home(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
/* ---------- a new version of the page brings the player back to the same move ---------- */
const boot = d => { pickTheme(); const g = d?.g && byId.get(d.g); if (g && Number.isInteger(d.s) && STAGES[g.id][d.s]) { G = g; play(d.s, d.r); } else route(); };
if (!host) { window.claude?.hot?.snapshot?.(() => G && R && !$('play').hidden && !busy ? { g: G.id, s: st, r: R.state() } : {});
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data); }
window.__coast = { play: (id, i) => { G = byId.get(id); return play(i); }, get R() { return R; }, get busy() { return busy; }, get ended() { return ended; }, board: b, STAGES };
