// Screens and routing. #parking opens the stage list, #parking-7 opens stage 7.
import { $, save, snd, fit, night, pickTheme, setTheme, home, pic } from './core.js';
import { STAGES, NAMES } from './stages.js'; import { icon } from './icons.js';
import * as parking from './parking.js'; import * as wind from './wind.js'; import * as pipes from './pipes.js'; import * as river from './river.js';
const G = {
  parking: { n: 'موقف الميناء', img: 'car_car_red', m: parking, d: 'أخرج الحمراء إلى الشارع', w: 'خرجت الحمراء إلى الشارع', h: 'اسحب المركبات للأمام والخلف حتى يُفتح طريق السيارة الحمراء، ثم اسحبها من البوابة.' },
  wind: { n: 'ساعي الرياح', img: 'w_plane', m: wind, d: 'وصّل الرسالة إلى بيت البريد', w: 'وصل البريد', h: 'المس الدوّارات لتوجيه الطائرة. مُرّ على ختم الشمس وختم القمر، ثم ادخل بيت البريد من الأسفل. الدوّارة ذات الحلقة الذهبية تلف ربع دورة بعد كل مرور. اضغط أثناء الطيران لتسريعه.' },
  pipes: { n: 'ماء إلى البيوت', img: 'h_blue_wet', m: pipes, d: 'اسقِ البيوت كلها بلا تسرّب', w: 'وصل الماء إلى البيوت', h: 'المس القطع لتدور حتى يصل الماء إلى كل البيوت بلا تسرّب. بعض القطع خادعة، ولا يلزم أن يمر الماء فيها كلها.' },
  river: { n: 'معدّية الحبل', img: 'r_fox_calm', m: river, d: 'اعبر بالجميع إلى الضفة البعيدة', w: 'وصل الجميع بسلام', h: 'أركب الركاب بالسحب أو اللمس، ثم اسحب الطوف على الحبل. النقاط هي الوزن: لا تتجاوز حد الطوف، ووازن بين يمينه ويساره. الأعداء في الأعلى لا يتجاورون على الطوف، ولا يبقون معًا بدونك. لمس المقبض يُنزل الجميع.' }
};
// puzzles that are pages of their own, with their own saves: folder, name, line, number of stages
const LAB = [['statues', 'قاعة التماثيل', 'ادفع التماثيل حتى تقع ظلالها على النقوش', 15], ['gears', 'خزنة التروس', 'ركّب التروس حتى تنفتح الخزنة', 15]];
const labDone = k => { try { return Object.keys(JSON.parse(localStorage.getItem(`lab-${k}:v1`))?.done || {}).length; } catch { return 0; } };
let R = null, cur = null, ix = 0;
const bar = (t, sub, back, art) => `<header class="top" style="background-image:url(${pic(`${art === 'river' ? 'r_far' : art}_${night() ? 'night' : 'day'}`)})"><div class="r">${back ? '<button class="ic" id="bk" aria-label="رجوع"><img src="art/c_back.svg" width="28" height="28" alt="" style="transform:scaleX(-1)"></button>' : '<span></span>'}<button id="th">${night() ? 'نهاري' : 'ليلي'}</button></div><h1>${t}</h1><p>${sub}</p></header>`;
function screen(html, back) { $('home').innerHTML = html; $('home').hidden = false; $('play').hidden = true; scrollTo(0, 0); $('th').onclick = () => { setTheme(night() ? 'light' : 'dark'); route(); }; if ($('bk')) $('bk').onclick = back; }
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
function cover() { screen(bar('ألغاز المدينة', 'ستة ألغاز، من 15 إلى 30 مرحلة في كل واحد', !!home, 'parking') + `<main><div class="trio">${Object.entries(G).map(([k, g]) => `<button data-g="${k}"><img src="${pic(g.img)}" alt=""${k === 'parking' ? ' style="transform:rotate(90deg);height:140px;margin:-11px 0"' : ''}><span><b style="color:var(--ink)">${g.n}</b>${g.d}<br>أنجزت ${save.count(k)} من 30</span></button>`).join('')}${LAB.map(([k, n, d, c]) => `<button data-lab="${k}"><img src="../lab/${k}/art/icon.webp" alt=""><span><b style="color:var(--ink)">${n}</b>${d}<br>أنجزت ${labDone(k)} من ${c}</span></button>`).join('')}</div></main>`, () => { location.href = home; });
  document.querySelectorAll('[data-lab]').forEach(b => { b.onclick = () => { location.href = `../lab/${b.dataset.lab}/`; }; }); document.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => go(b.dataset.g); }); }
function list(k) { const done = save.d.done[k] || {}, mid = save.d.mid[k]?.i, unit = k === 'wind' ? 'محاولة' : k === 'pipes' ? 'تدويرة' : k === 'river' ? 'رحلة' : 'حركة';
  screen(bar(G[k].n, `${G[k].d}. أنجزت ${save.count(k)} من 30`, true, k) + `<main><div class="list">${NAMES[k].map(([n, p], i) => `<button data-i="${i}" class="${done[i] ? 'ok' : ''}${mid === i ? ' cur' : ''}">${icon(p)}<span>${n}</span><small>${mid === i ? 'أكمل اللعب' : done[i] ? `✓ ${done[i]} ${unit}` : i + 1}</small></button>`).join('')}</div></main>`, () => { if (home && !history.state?.in) location.href = home; else go(''); });
  document.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => go(`${k}-${+b.dataset.i + 1}`); }); }
function open(k, i) { cur = k; ix = i; $('home').hidden = true; $('home').textContent = ''; $('play').hidden = false; $('win').hidden = $('help').hidden = true; $('sc').className = k; $('ttl').textContent = `${i + 1}. ${NAMES[k][i][0]}`; const st = STAGES[k][i];
  R = G[k].m.play(st, i, {
    moves(n, u = 'حركة') { $('mv').textContent = k === 'wind' ? (n ? `${u} ${n}` : 'جاهزة للإطلاق') : `${n} ${u} · الأقل ${st.par}`; },
    win(n, par, shown) { snd.win(); if (!shown) save.win(k, i, n); else { delete save.d.mid[k]; save.put(); } $('wt').textContent = G[k].w; $('ws').textContent = shown ? 'هذا عرض الحل. جرّبها بنفسك.' : k === 'wind' ? (n === 1 ? 'من أول محاولة!' : `من المحاولة ${n}.`) : n <= par ? `${n}، وهو أقل عدد ممكن!` : `${n}، وأقل عدد ممكن ${par}.`; $('next').hidden = i >= 29; $('win').hidden = false; }
  }); fit(); if (!save.d.seen[k]) { save.d.seen[k] = 1; save.put(); help(); } }
function help() { $('ht').textContent = G[cur].n; $('hp').textContent = G[cur].h; $('help').hidden = false; }
function route() { R?.stop(); R = null; pickTheme(); const [k, n] = location.hash.slice(1).split('-'); if (!G[k]) return cover(); const i = +n - 1; if (n && STAGES[k][i]) return open(k, i); list(k); }
$('out').onclick = () => go(cur); $('q').onclick = () => { if ($('win').hidden) help(); }; $('hok').onclick = () => { $('help').hidden = true; }; $('solve').onclick = () => { $('help').hidden = true; R?.solve(); };
$('next').onclick = () => go(`${cur}-${ix + 2}`); $('again').onclick = () => { delete save.d.mid[cur]; route(); };
addEventListener('hashchange', route); route();
window.__p = { get R() { return R; }, STAGES, parking };
