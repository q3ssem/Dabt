// Harbour car park: 6×10 bays, the red car leaves through the gate under the third column.
import { $, clamp, wait, save, snd, buzz, still, scene, el, im, pic, say, tool, muteTool, fx, glow, scale } from './core.js';
const X = 35, Y = 122, C = 60, COL = 2;
const TWO = 'classic_blue_split_window_2u classic_gold_finned_2u utility_blue_pickup_2u classic_ivory_taxi_2u modern_teal_hatch_2u modern_charcoal_sedan_2u utility_olive_camper_2u utility_gold_flower_pickup_2u modern_violet_crossover_2u classic_sand_cabriolet_2u classic_turquoise_rounded_2u modern_blue_fastback_2u classic_lavender_square_2u utility_teal_panel_2u modern_cream_suv_2u classic_olive_wagon_2u modern_gold_coupe_2u classic_slate_sports_2u utility_lavender_minibus_2u modern_sage_sports_2u classic_ochre_wood_wagon_2u utility_tan_canopy_2u classic_teal_open_roadster_2u utility_purple_retro_van_2u'.split(' ');
const THREE = 'long_trucks_cream_box_3u long_trucks_violet_tanker_3u long_trucks_teal_fish_3u long_trucks_gold_long_van_3u long_trucks_blue_coach_3u long_trucks_ochre_covered_3u long_trucks_olive_produce_3u long_trucks_teal_flatbed_3u long_trucks_blue_transporter_3u long_trucks_cream_long_van_3u'.split(' ');
export function dress(cars, i) { let a = i * 5, b = i * 3; return cars.map((c, k) => !k ? 'car_red' : c[2] === 3 ? THREE[b++ % THREE.length] : TWO[a++ % TWO.length]); }

/* rules, shared with the checker */
export const startOf = cars => cars.map(c => c[3] ? c[0] : c[1]);
export function range(cars, p, i) {
  const o = new Int8Array(60).fill(-1); cars.forEach((c, j) => { for (let k = 0; k < c[2]; k++) o[c[3] ? (p[j] + k) * 6 + c[1] : c[0] * 6 + p[j] + k] = j; });
  const c = cars[i], n = c[3] ? 10 : 6, at = k => c[3] ? o[k * 6 + c[1]] : o[c[0] * 6 + k]; let a = 0, b = 0;
  while (p[i] + a > 0 && at(p[i] + a - 1) < 0) a--; while (p[i] + c[2] + b < n && at(p[i] + c[2] + b) < 0) b++; return [a, b, !i && p[i] + c[2] + b === n];
}
export function route(cars, p0) { // shortest solution, breadth first on packed positions
  const n = cars.length, mul = []; let m = 1; for (const c of cars) { mul.push(m); m *= (c[3] ? 10 : 6) - c[2] + 1; }
  const stp = cars.map(c => c[3] ? 6 : 1), base = cars.map(c => c[3] ? c[1] : c[0] * 6), len = cars.map(c => c[2]), max = cars.map(c => (c[3] ? 10 : 6) - c[2]);
  const key = p => { let k = 0; for (let i = 0; i < n; i++) k += p[i] * mul[i]; return k; };
  const P = [Uint8Array.from(p0)], par = [-1], mv = [0], seen = new Set([key(p0)]), o = new Uint8Array(60);
  for (let h = 0; h < P.length; h++) { const p = P[h], K = key(p); o.fill(0); for (let i = 0; i < n; i++) for (let k = 0, q = base[i] + p[i] * stp[i]; k < len[i]; k++, q += stp[i]) o[q] = 1;
    for (let i = 0; i < n; i++) for (const s of [1, -1]) for (let d = 1; ; d++) { const np = p[i] + d * s;
      if (np > max[i]) { if (!i && s > 0) { const r = [[0, d + 1]]; for (let x = h; par[x] >= 0; x = par[x]) r.unshift([mv[x] >> 5, (mv[x] & 31) - 12]); return r; } break; }
      if (np < 0) break; if (o[base[i] + (s > 0 ? np + len[i] - 1 : np) * stp[i]]) break;
      const k = K + d * s * mul[i]; if (seen.has(k)) continue; seen.add(k); const q = p.slice(); q[i] = np; P.push(q); par.push(h); mv.push(i << 5 | (d * s + 12)); } }
  return null;
}

const EDGE = ['s01', 'market', 's03', 's04', 's05', 'flowers', 'rush', 's08', 's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17', 's18', 's19', 's20', 's21', 's22', 's23', 's24', 's25', 's26', 's27', 's28', 's29', 's30']; // the stage's name shown round the paving
export function play(st, idx, ui) {
  const t = scene('parking'), cars = st.cars, skin = dress(cars, idx), dark = t === 'night';
  const ed = EDGE[idx]; if (ed) for (const [k, x, y, w, h] of [['top', 55, 50, 180, 61.67], ['left', 1.67, 738.33, 70, 75], ['right', 295, 738.33, 131.67, 75]]) { const n = k === 'top' && (ed === 's04' || ed === 's10') ? .9 : 1; im(`pe_${ed}_${k}`, x, y + h * (1 - n), w * n, h * n).className = 'ed'; } // the two widest stay clear of the title
  const mid = save.d.mid.parking?.i === idx ? save.d.mid.parking.state : null;
  let p = mid ? mid.p.slice() : startOf(cars), log = mid ? mid.log.slice() : [], busy = false, dead = false, shown = false, raf = 0, last = 0, car = null;
  const leaf = { l: im('pk_leaf_left_closed', 151, 744, 34, 8.67), r: im('pk_leaf_right_closed', 185, 744, 34, 8.67), lo: im('pk_leaf_left_open', 133, 744, 18, 38.67), ro: im('pk_leaf_right_open', 219, 744, 18, 38.67) };
  for (const k in leaf) leaf[k].className = 'leaf ' + k;
  im('pk_pillar_left_' + t, 108.33, 722, 42.67, 38.67).style.zIndex = 5; im('pk_pillar_right_' + t, 219, 722, 42.67, 38.67).style.zIndex = 5;
  let isOpen = null; function gate() { const o = range(cars, p, 0)[2]; if (o === isOpen) return; if (isOpen !== null) { snd.tone(o ? 180 : 240, o ? 260 : 150, .3, 0, 'triangle', .14); snd.air(500, 300, .25, 0, .16); if (o) snd.tone(784, 988, .18, .12, 'sine', .14); } isOpen = o; $('sc').classList.toggle('open', o); }
  const roll = snd.hum('tyre');
  const V = cars.map((c, i) => {
    const e = el('div', 'car' + (i ? '' : ' red')); e.style.cssText = `width:${(c[3] ? 1 : c[2]) * C}px;height:${(c[3] ? c[2] : 1) * C}px`; const b = el('div', 'body', e), m = im('car_' + skin[i], 0, 0, C, c[2] * C, b), face = i && i % 2 ? 0 : 180;
    m.style.cssText = `width:${C}px;height:${c[2] * C}px;left:50%;top:50%;transform:translate(-50%,-50%) rotate(${c[3] ? (i ? face : 180) : face ? 90 : -90}deg)`;
    if (!i) el('i', 'beam', e);
    const v = { e, b, x: p[i], v: 0, n: 0, nv: 0, a: 0, held: null }; let d = null;
    e.onpointerdown = q => { if (busy || d) return; snd.wake(); snd.clip('s_car.mp3'); e.setPointerCapture(q.pointerId); const [a, z, x] = range(cars, p, i); d = { o: (c[3] ? q.clientY : q.clientX) - (v.x - p[i]) * scale * C, a, z: x ? z + 2.4 : z, x, hit: 0 }; v.lim = [p[i] + a, p[i] + d.z]; v.held = v.x; e.style.zIndex = 4; run(); };
    e.onpointermove = q => { if (d) v.held = p[i] + clamp(((c[3] ? q.clientY : q.clientX) - d.o) / scale / C, d.a - .08, d.z + .08); };
    const end = () => { if (!d) return; const q = d; d = null; v.held = null; const off = v.x - p[i] + v.v * .05; if (q.x && off > q.z - 2.4 + .4) { v.lim = null; return leave(); } const n = clamp(Math.round(off), q.a, q.x ? q.z - 2.4 : q.z); v.lim = [p[i] + q.a, p[i] + (q.x ? q.z - 2.4 : q.z)]; if (n) { log.push([i, n]); p[i] += n; note(); } run(); };
    e.onpointerup = e.onpointercancel = end; return v;
  });
  function draw(i) { const c = cars[i], v = V[i], q = v.x * C, s = 1 + clamp(Math.abs(v.v) * .0022, 0, .03), n = v.n; v.e.style.transform = c[3] ? `translate(${X + c[1] * C}px,${Y + q}px)` : `translate(${X + q}px,${Y + c[0] * C}px)`; v.b.style.transform = `translate(${v.nx ? n : 0}px,${v.nx ? 0 : n}px) ` + (c[3] ? `scale(1,${s})` : `scale(${s},1)`); }
  function bump(i, dir, pow) { // the parked neighbour takes the knock and rocks on its springs
    const c = cars[i], lead = dir > 0 ? Math.round(V[i].x) + c[2] : Math.round(V[i].x) - 1; snd.tone(300, 180, .09, 0, 'triangle', clamp(pow * .05, .08, .4)); snd.air(1400, 500, .06, 0, clamp(pow * .04, .06, .3)); buzz(8);
    cars.forEach((o, j) => { if (j === i) return; for (let k = 0; k < o[2]; k++) { const r = o[3] ? p[j] + k : o[0], q = o[3] ? o[1] : p[j] + k; if (c[3] ? q === c[1] && r === lead : r === c[0] && q === lead) { V[j].nx = !c[3]; V[j].nv += dir * clamp(pow * 9, 10, 70); return; } } });
  }
  function run() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function step(now) { raf = 0; if (dead) return; let dt = Math.min(.032, (now - last) / 1000), live = false, sp = 0; last = now;
    for (let h = 0; h < 4; h++) V.forEach((v, i) => { const s = dt / 4, T = v.held ?? p[i], k = v.held != null ? 1500 : 330, z = v.held != null ? 70 : 28; if (v.gone) return; v.v += ((T - v.x) * k - v.v * z) * s; v.x += v.v * s;
      if (v.lim) for (const [e, dir] of [[v.lim[0], -1], [v.lim[1], 1]]) if ((v.x - e) * dir > 0) { const pw = Math.abs(v.v); v.x = e; if (pw > 1.6) bump(i, dir, pw); v.v *= -.22; }
      if (v.n || v.nv) { v.nv += (-v.n * 420 - v.nv * 15) * s; v.n += v.nv * s; if (Math.abs(v.n) + Math.abs(v.nv) < .05) v.n = v.nv = 0; } });
    V.forEach((v, i) => { if (v.gone) return; const mov = v.held != null || Math.abs(v.v) > .02 || Math.abs(p[i] - v.x) > .002 || v.n || v.nv; if (mov) { live = true; sp = Math.max(sp, Math.abs(v.v)); draw(i); v.was = 1; if (Math.abs(v.v) > 9 && Math.random() < .3) { const c = cars[i], back = v.v > 0 ? 0 : c[2] * C; fx.add({ x: X + (c[3] ? c[1] * C + 15 + Math.random() * 30 : v.x * C + back), y: Y + (c[3] ? v.x * C + back : c[0] * C + 15 + Math.random() * 30), r: 3, grow: 2.5, life: .55, a: .32, col: dark ? '#93a0b4' : '#efe6d2' }); } } else if (v.was) { v.x = p[i]; v.v = 0; draw(i); v.was = 0; v.e.style.zIndex = ''; } });
    roll.set(clamp(sp * .012, 0, .22), 320 + sp * 14); if (live) raf = requestAnimationFrame(step); else roll.set(0); }
  function note() { gate(); ui.moves(log.length); save.mid('parking', idx, { p, log }); run(); }
  async function leave() { if (busy) return; busy = true; $('sc').classList.add('open', 'going'); roll.set(0); car = snd.play('s_car.mp3', .6); setTimeout(() => car.then(c => c?.stop(.14)), 1250); // a short pull-away, then quiet
    const v = V[0]; v.gone = true; v.e.style.zIndex = 4; const x = X + COL * C, y = Y + v.x * C, k = (a, b, r) => ({ transform: `translate(${a}px,${b}px) rotate(${r}deg)` });
    const an = v.e.animate([{ ...k(x, y, 0), easing: 'ease-in' }, { ...k(x, 640, 0), offset: .42 }, { ...k(x, 752, 0), offset: .62 }, { ...k(x - 14, 780, 34), offset: .72 }, { ...k(x - 58, 794, 84), offset: .81 }, { ...k(x - 90, 795, 90), offset: .85, easing: 'ease-in' }, k(-330, 795, 90)], { duration: still() ? 700 : 2700, fill: 'forwards' });
    const puff = setInterval(() => { if (dead) return clearInterval(puff); const m = new DOMMatrix(getComputedStyle(v.e).transform); fx.add({ x: m.e + 30, y: m.f + 30, r: 5, grow: 2.5, life: .7, a: .3, col: '#d8d2c6' }); }, 60);
    await an.finished.catch(() => {}); clearInterval(puff); if (dead) return; fx.party(185, 640); ui.win(log.length + 1, st.par, shown); }
  V.forEach((_, i) => draw(i)); gate(); ui.moves(log.length);
  tool('undo', 75, 'تراجع', () => { if (busy || !log.length) return; const [i, n] = log.pop(); p[i] -= n; V[i].lim = null; snd.tap(); note(); });
  tool('reset', 129, 'إعادة', () => { if (busy) return; log = []; p = startOf(cars); V.forEach(v => { v.lim = null; }); snd.tap(); note(); });
  tool('hint', 302, 'تلميح', async () => { if (busy) return; say('لحظة…', 900); await wait(40); const r = route(cars, p); if (!r || dead) return; const [i, d] = r[0]; glow(V[i].e); const v = cars[i][3]; say(!i ? 'الطريق مفتوح، أخرج الحمراء' : `حرّك المضيئة ${v ? (d > 0 ? 'للأسفل' : 'للأعلى') : d > 0 ? 'لليمين' : 'لليسار'}، ويبقى ${r.length}`); });
  muteTool(355);
  return { stop() { dead = true; cancelAnimationFrame(raf); roll.stop(); car?.then(c => c?.stop()); }, get s() { return { p, busy }; }, V,
    async solve() { if (busy) return; busy = shown = true; await wait(60); const r = route(cars, p); for (const [i, n] of r.slice(0, -1)) { if (dead) return; V[i].lim = null; log.push([i, n]); p[i] += n; gate(); ui.moves(log.length); run(); await wait(still() ? 160 : 360); } if (dead) return; busy = false; leave(); } };
}
