// Screens, buttons and the round itself. Each game only knows its own board.
import { $, save, snd, night, pickTheme, art, warm, board, wait, home as out, lib, still, buzz } from './core.js';
import { STAGES } from './stages.js';
import light from './games/light.js';
import boats from './games/boats.js';
import ropes from './games/ropes.js';
import tide from './games/tide.js';
import mosaic from './games/mosaic.js';
import sky from './games/sky.js';
import zellige from './games/zellige.js';
const GAMES = [light, boats, ropes, tide, mosaic, sky, zellige], byId = new Map(GAMES.map(g => [g.id, g]));
const ICON = { back: 'M9 5l7 7-7 7', undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2', reset: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5', hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z', solve: 'M7 4.5v15l12-7.5z', wait: 'M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9', stone: 'M5 6l13-1 1 13-13 1z', mark: 'M6 6l12 12M18 6L6 18', ask: 'M9 9a3 3 0 1 1 4.6 2.5c-1 .7-1.6 1.2-1.6 2.5M12 18v.1', sound: 'M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', mute: 'M4 9.5h4L13 5v14l-5-4.5H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4', moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z' };
const svg = (n, s = 28) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const b = board($('back'), $('front'));
let G = null, st = 0, R = null, busy = false, shown = false, ended = false, run = 0, sayT = 0;

/* ---------- little drawings of each stage: its real layout, never a stock icon ---------- */
const DOT = { hero: '#d4482f', b1: '#2d5fa6', b2: '#e6a62c' }, ROPE = ['#d8432f', '#2f6fc4', '#e0a520', '#2f9b62', '#8b4fc0', '#f07f2c', '#e86aa4', '#27b0b8', '#a8977a'], BEAM = { 1: '#e2483a', 2: '#e8a91f', 4: '#3f86e0', 3: '#f07f22', 5: '#a656d8', 6: '#3fae58', 7: '#c9b98e' };
function mini(c, id, S, done) {
  c.width = 168; c.height = 208; const g = c.getContext('2d'), fit = (w, h) => { const k = Math.min(156 / w, 196 / h); g.translate((168 - w * k) / 2, (208 - h * k) / 2); g.scale(k, k); }, dot = (p, w, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(p % w + .5, (p / w | 0) + .5, r, 0, 7); g.fill(); }, soft = night() ? '#5d7f8c' : '#c6ab7e';
  if (id === 'light') { fit(7, 9); g.lineWidth = .17; g.lineCap = 'round'; S.mir.forEach(([p], i) => { const x = p % 7 + .5, y = (p / 7 | 0) + .5, s = S.init[i] ? 1 : -1; g.strokeStyle = night() ? '#9fc4c9' : '#7a6240'; g.beginPath(); g.moveTo(x - .32, y - .32 * s); g.lineTo(x + .32, y + .32 * s); g.stroke(); }); S.walls.forEach(p => dot(p, 7, .3, soft)); S.lamps.forEach(([p, k]) => dot(p, 7, .43, BEAM[k])); S.src.forEach(([p, , k]) => { g.fillStyle = BEAM[k]; g.fillRect(p % 7 + .1, (p / 7 | 0) + .1, .8, .8); }); }
  const pool = (w, h) => { g.fillStyle = night() ? '#21566b' : '#a9dcd2'; g.beginPath(); g.moveTo(1, -.35); g.bezierCurveTo(w * .4, -.6, w * .7, -.1, w - .6, -.3); g.bezierCurveTo(w + .5, 0, w + .1, h * .4, w + .3, h - .8); g.bezierCurveTo(w + .1, h + .5, w * .6, h + .1, w * .4, h + .3); g.bezierCurveTo(-.4, h + .4, -.1, h * .6, -.3, h * .4); g.bezierCurveTo(-.5, .2, 0, -.2, 1, -.35); g.fill(); };
  if (id === 'boats') { fit(8, 11); g.translate(.5, .5); pool(7, 10); S.rocks.forEach(p => dot(p, 7, .4, night() ? '#93a3a5' : '#8c7a66')); S.goal.forEach((p, i) => { g.strokeStyle = i ? DOT.b1 : DOT.hero; g.lineWidth = .17; g.beginPath(); g.arc(p % 7 + .5, (p / 7 | 0) + .5, .38, 0, 7); g.stroke(); }); S.boats.forEach((p, i) => { g.fillStyle = [DOT.hero, DOT.b1, DOT.b2][i]; g.beginPath(); g.ellipse(p % 7 + .5, (p / 7 | 0) + .5, .33, .56, 0, 0, 7); g.fill(); }); }
  if (id === 'ropes') { fit(S.w, S.h); for (let p = 0; p < S.w * S.h; p++) dot(p, S.w, .09, soft); S.ends.forEach((e, i) => e.forEach(p => dot(p, S.w, .42, ROPE[i]))); }
  if (id === 'tide') { fit(6, 9); g.translate(.5, .5); pool(5, 8); S.tide.forEach((m, p) => m && dot(p, 5, m & 1 ? .4 : .2, m === 63 ? '#b3704c' : night() ? '#93a3a5' : '#a08a6c')); S.pearls.forEach(p => { dot(p, 5, .3, '#c9857f'); dot(p, 5, .17, '#fffaf0'); }); }
  if (id === 'mosaic') { fit(10, 14); const K = { r: '#c4502f', b: '#2a5fa3', t: '#2a9097', y: '#e6ad35', w: '#f6eeda', g: '#5a9340', o: '#e07f33', k: '#4b3a33', p: '#e27a9b', s: '#d8b276', l: '#8cc7d6' }; if (done) [...S.art].forEach((v, p) => { g.fillStyle = K[v] || (night() ? '#28434f' : '#dfe3d0'); g.fillRect(p % 10 + .04, (p / 10 | 0) + .04, .92, .92); }); else for (let p = 0; p < 140; p++) dot(p, 10, .2 + (p * 7 % 5) * .035, (p * 13 + S.passes) % 7 ? soft : '#1f7a84'); }
  if (id === 'sky') { fit(6, 10); for (let p = 0; p < 60; p++) if (S.giv.includes(p)) { dot(p, 6, .43, S.sol[p] ? '#f0a52c' : '#3a64a0'); } else dot(p, 6, .13, soft); S.lk.forEach(([a, z, k]) => { g.fillStyle = k ? '#b98a2c' : '#c8492f'; g.beginPath(); g.arc((a % 6 + z % 6) / 2 + .5, ((a / 6 | 0) + (z / 6 | 0)) / 2 + .5, .17, 0, 7); g.fill(); }); }
  if (id === 'zellige') { fit(5, 6); [...S.goal].forEach((v, p) => { g.fillStyle = ['#2560a8', '#c9522f', '#1f7f74', '#e8a82f', '#22386b'][v]; g.fillRect(p % 5 + .04, (p / 5 | 0) + .04, .92, .92); g.fillStyle = '#fbf0d6'; g.beginPath(); const x = p % 5 + .5, y = (p / 5 | 0) + .5, r = [.3, .22, .26, .2, .24][v]; g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }); }
}
/* ---------- screens ---------- */
function screen(n) { for (const s of ['home', 'pick', 'play']) $(s).hidden = s !== n; if (n !== 'play') { run++; b.close(); R = null; busy = false; } scrollTo(0, 0); }
function home() { screen('home'); G = null; $('theme').innerHTML = svg(night() ? 'sun' : 'moon', 30); $('list').innerHTML = GAMES.map(g => `<button class="go" data-g="${g.id}" style="background-image:url(art/home_${g.id}${night() ? '_n' : ''}.webp)"><b>${g.name}</b><span>${g.brief}</span><i>${save.count(g.id) ? save.count(g.id) + ' من 12' : ''}</i></button>`).join(''); document.querySelectorAll('.go').forEach(e => e.onclick = () => { location.hash = e.dataset.g; }); }
function picker(g) {
  G = g; screen('pick'); warm(g.id); const head = document.querySelector('#pick header'); head.style.backgroundImage = `url(art/home_${g.id}${night() ? '_n' : ''}.webp)`; head.querySelector('h2').textContent = g.name; head.querySelector('p').textContent = g.brief; const box = $('stages'); box.replaceChildren();
  STAGES[g.id].forEach((S, i) => { const best = save.d.done[g.id]?.[i], e = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'), s = document.createElement('small'); e.dataset.stage = i; mini(c, g.id, S, best !== undefined); n.textContent = i + 1; s.textContent = save.d.half?.[g.id]?.s === i ? 'لم تكتمل' : best === undefined ? '' : g.id === 'mosaic' ? S.name : g.id === 'sky' ? 'مكتملة' : g.id === 'ropes' ? 'مكتملة' : `${best}، والأقل ${parOf(g, S)}`; e.append(c, n, s); e.onclick = () => play(i); box.append(e); });
}
const parOf = (g, S) => g.id === 'light' ? S.sol.filter((v, i) => v !== S.init[i]).length : S.par;
const api = {
  snd, get calm() { return still(); }, get night() { return night(); }, busy: () => busy || ended,
  say(t, ms = 2800) { const e = $('say'); e.innerHTML = '<span></span>'; e.firstChild.textContent = t; e.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => e.style.opacity = 0, ms); },
  moves() { count(); keep(); }, retool: tools,
  flash(n) { const e = document.querySelector(`[data-tool=${n}]`); e?.classList.remove('flash'); void e?.offsetWidth; e?.classList.add('flash'); },
  win(delay) { if (ended) return; ended = true; const id = run; clearTimeout(sayT); $('say').style.opacity = 0; setTimeout(() => { if (id === run) finish(); }, delay); },
  pulse(g, x, y, r, t, col = '#ffd84f') { if (t > 2600) return false; const k = t % 650 / 650; g.strokeStyle = col; g.lineWidth = 4.5; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.globalAlpha = 1 - k; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + k * 15, 0, 7); g.stroke(); g.globalAlpha = 1; return true; },
  arrow(g, x, y, r, a, s = 1) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.globalAlpha = Math.max(0, a); g.fillStyle = '#ffd84f'; g.strokeStyle = '#4a2a10'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -12); g.lineTo(11, 3); g.lineTo(4, 3); g.lineTo(4, 12); g.lineTo(-4, 12); g.lineTo(-4, 3); g.lineTo(-11, 3); g.closePath(); g.stroke(); g.fill(); g.restore(); }
};
const FORMS = { 'نقلة': ['نقلة واحدة', 'نقلتان', 'نقلات'], 'نبضة': ['نبضة واحدة', 'نبضتان', 'نبضات'] };
const num = (n, u = 'نقلة') => { const f = FORMS[u]; return !f ? `${n} ${u}` : n === 1 ? f[0] : n === 2 ? f[1] : n >= 3 && n <= 10 ? `${n} ${f[2]}` : `${n} ${u}`; };
// an unfinished stage waits for the player
function keep() { if (!R || busy || shown || ended) return; const h = save.d.half ||= {}; if (R.moves()) h[G.id] = { s: st, r: R.state() }; else if (h[G.id]?.s === st) delete h[G.id]; save.put(); }
function count() { if (!R) return; $('cnt').textContent = R.count ? `${R.count()} من ${R.par} ${R.unit}` : `${num(R.moves(), R.unit)}، والأقل ${R.par}`; }
const TOOLS = () => [{ k: 'undo', l: 'تراجع', f: () => { if (!busy && !ended) { R.undo(); b.wake(); } } }, { k: 'reset', l: 'إعادة', f: () => { if (!busy) { R.reset(); ended = shown = false; $('win').hidden = true; snd.shutter(); count(); keep(); b.wake(); } } }, ...(R?.tool ? [{ k: 'own', i: R.tool.icon, l: R.tool.label, f: () => R.tool.run() }] : []), { k: 'hint', l: 'تلميح', f: () => { if (!busy && !ended) { R.hint(); b.wake(); } } }, { k: 'solve', l: 'الحل', f: solve }];
function tools() { const t = TOOLS(), e = $('tools'); e.className = 'bar ' + G.low; e.innerHTML = t.map(x => `<button data-tool="${x.k}" class="${x.i === 'mark' ? 'on' : ''}">${svg(x.i || x.k, x.k === 'own' ? 34 : 28)}<span>${x.l}</span></button>`).join(''); [...e.children].forEach((n, i) => n.onclick = t[i].f); }
async function solve() {
  if (busy) return; const id = run; R.reset(); ended = false; busy = shown = true; count(); b.wake(); await wait(350);
  for (const f of R.solution()) { if (id !== run || ended) break; f(); await wait(R.pace); } if (id === run) busy = false;
}
function finish() {
  snd.win(); buzz([20, 50, 30]); b.cheer(); if (save.d.half?.[G.id]?.s === st) { delete save.d.half[G.id]; save.put(); } const S = STAGES[G.id][st], n = R.moves(); if (!shown) save.win(G.id, st, n); $('win').hidden = false; $('win').querySelector('h3').textContent = G.id === 'mosaic' ? S.name : shown ? 'هذا هو الحل' : 'أتممت المرحلة';
  $('win').querySelector('p').textContent = shown ? 'جرّبها الآن بنفسك.' : R.scored === false ? `المرحلة ${st + 1} مكتملة.` : n <= R.par ? `${num(n, R.unit)}، وهو أقل عدد ممكن.` : `${num(n, R.unit)}، وأقل عدد ممكن ${R.par}.`; $('nx').hidden = st >= STAGES[G.id].length - 1;
}
async function play(i, from) {
  from ||= save.d.half?.[G.id]?.s === i ? structuredClone(save.d.half[G.id].r) : null;
  const id = ++run; st = i; screenPlay(); $('wait').hidden = !!b.pack && b.pack.id === G.id && b.pack.n === night(); let pack; try { pack = await art(G.id); await document.fonts?.load('700 18px T', '١2'); } catch { if (id === run) $('wait').textContent = 'تعذّر تحميل الرسم. ارجع وحاول مرة أخرى.'; return; } if (id !== run) return; pack.id = G.id; pack.n = night(); $('wait').hidden = true;
  busy = ended = shown = false; R = G.create(b, STAGES[G.id][i], api); if (from) try { R.load(from); } catch { R.reset(); } $('ttl').textContent = `${G.name} ${i + 1}`; $('hud').className = 'bar ' + G.top; tools(); count(); b.open(pack, R); save.d.last = [G.id, i]; save.put();
  if (!save.d.seen?.[G.id]) { (save.d.seen ||= {})[G.id] = 1; save.put(); help(); } else api.say(from ? 'نكمل من حيث توقفت' : G.brief, 3400);
}
function screenPlay() { for (const s of ['home', 'pick', 'play']) $(s).hidden = s !== 'play'; $('win').hidden = $('how').hidden = true; $('say').style.opacity = 0; $('mute').innerHTML = svg(save.d.mute ? 'mute' : 'sound'); }
function help() { $('ht').replaceChildren(...G.help.map(t => { const p = document.createElement('p'); p.textContent = t; return p; })); $('how').hidden = false; }
$('out').innerHTML = $('pb').innerHTML = svg('back', 32); $('ask').innerHTML = svg('ask', 30);
$('out').onclick = $('ls').onclick = () => picker(G); $('pb').onclick = () => { if (out) location.href = out; else { location.hash = ''; home(); } }; $('ask').onclick = () => { $('how').hidden ? help() : $('how').hidden = true; }; $('ok').onclick = () => { $('how').hidden = true; };
$('nx').onclick = () => play(st + 1); $('ag').onclick = () => { $('win').hidden = true; R.reset(); ended = shown = busy = false; count(); b.wake(); };
$('mute').onclick = () => { save.d.mute = !save.d.mute; save.put(); if (out) lib.put('muted', save.d.mute); $('mute').innerHTML = svg(save.d.mute ? 'mute' : 'sound'); if (!save.d.mute) { snd.wake(); snd.glass(); } };
$('theme').onclick = () => { save.d.theme = night() ? 'day' : 'night'; save.put(); pickTheme(); home(); };
const route = () => { const g = byId.get(location.hash.slice(1)); if (g) { if (G !== g || $('play').hidden) picker(g); } else out ? location.replace(out) : home(); };
addEventListener('hashchange', route);
new MutationObserver(() => { const n = night(); pickTheme(); if (n !== night() && $('play').hidden) (G ? picker(G) : out || home()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
/* ---------- a new version of the page brings the player back to the same move ---------- */
const boot = d => { pickTheme(); const g = d?.g && byId.get(d.g); if (g && Number.isInteger(d.s) && STAGES[g.id][d.s]) { G = g; play(d.s, d.r); } else route(); };
window.claude?.hot?.snapshot?.(() => G && R && !$('play').hidden && !busy ? { g: G.id, s: st, r: R.state() } : {});
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
window.__coast = { play: (id, i) => { G = byId.get(id); return play(i); }, get R() { return R; }, get busy() { return busy; }, get ended() { return ended; }, board: b, STAGES };
