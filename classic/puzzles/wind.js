// Wind postman: turn the vanes, collect both stamps, enter the post house from below.
import { $, clamp, wait, save, snd, buzz, still, scene, el, im, pic, say, tool, muteTool, fx, glow } from './core.js';
const X = 35, Y = 122, C = 60, D = [[-1, 0], [0, 1], [1, 0], [0, -1]], cx = q => X + (q % 6 + .5) * C, cy = q => Y + ((q / 6 | 0) + .5) * C;
// The first `spin` vanes turn a quarter clockwise after every pass.
export function fly(s, h) { h = h.slice(); let q = s.start, d = 0, m = 0; const seen = new Set, path = [{ q, d, m }];
  for (;;) { const v = s.vanes.indexOf(q); if (v >= 0) d = h[v]; path[path.length - 1].out = d; const k = q * 4 + d + ':' + m + ':' + h.slice(0, s.spin).join(''); if (v >= 0 && v < s.spin) h[v] = (h[v] + 1) % 4; if (seen.has(k)) return { path, end: 'loop' }; seen.add(k);
    const r = (q / 6 | 0) + D[d][0], c = q % 6 + D[d][1], n = r * 6 + c; if (r < 0 || c < 0 || r > 9 || c > 5) return { path, end: 'edge' }; if (s.walls.includes(n)) return { path, end: 'wall' };
    if (n === s.goal) { if (d) return { path, end: 'side' }; if (m !== 3) return { path, end: 'miss' }; path.push({ q: n, d, m }); return { path, end: 'win' }; }
    const w = s.stamps.indexOf(n); if (w >= 0) m |= 1 << w; path.push({ q: n, d, m }); q = n; } }
export function play(st, idx, ui) {
  const t = scene('wind'), mid = save.d.mid.wind?.i === idx ? save.d.mid.wind.state : null, NS = 'http://www.w3.org/2000/svg';
  let h = (mid ? mid.h : st.init).slice(), ang = h.map(x => x * 90), av = h.map(() => 0), aa = ang.slice(), ex = h.map(() => 0), log = [], tries = mid?.tries || 0, busy = false, dead = false, shown = false, boost = 1, raf = 0, last = 0;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 430 932'); svg.setAttribute('class', 'trail'); svg.innerHTML = '<path id="t1"/><path id="t2"/>'; $('sc').append(svg);
  const z = (e, v) => (e.style.zIndex = v, e);
  z(im('w_launch', cx(st.start) - 31, cy(st.start) - 31, 62, 62), 2).className = 'nt';
  st.walls.forEach((q, i) => z(im(i % 2 ? 'w_chimney_round' : 'w_chimney_square', cx(q) - 28, cy(q) - 31, 56, 56), 3).className = 'nt');
  const stamps = st.stamps.map((q, i) => z(im(`w_stamp_${i ? 'moon' : 'sun'}_active`, cx(q) - 25, cy(q) - 25, 50, 50), 2));
  const hx = X + st.goal % 6 * C, hy = Y + C - 93.33; z(im('w_mail_interior_' + t, hx, hy, 60, 93.33), 4); const door = z(im('w_mail_doors_closed_' + t, hx, hy, 60, 93.33), 6); door.className = 'door'; z(im('w_mail_front_' + t, hx, hy, 60, 93.33), 7);
  const shade = z(im('w_plane', 0, 0, 44, 54), 5); shade.className = 'shade'; const plane = z(im('w_plane', 0, 0, 44, 54), 8);
  const vs = st.vanes.map((q, i) => { const b = el('button', 'vane'); b.style.cssText = `left:${cx(q) - 30}px;top:${cy(q) - 30}px`; b.ariaLabel = 'دوّارة'; im('w_vane_base', 0, 0, 60, 60, b); if (i < st.spin) { b.classList.add('spin'); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 60"><path d="M30 3.500A26.500 26.500 0 0 1 56.500 30M30 56.500A26.500 26.500 0 0 1 3.500 30"/><path class="h" d="M51 27h11l-5.500 8zM-2 33h11l-5.500-8z"/></svg>'); } im('w_vane_arrow_north', 0, 0, 60, 60, b);
    b.onclick = () => { if (busy) { boost = 2.4; return; } snd.wake(); log.push(i); turn(i, 1); snd.tone(560, 500, .05, 0, 'triangle', .22); snd.tone(1250, 1050, .04, .035, 'sine', .1); snd.air(900, 1500, .12, .01, .08); buzz(6); reset(); keep(); }; return b; });
  const keep = () => shown || save.mid('wind', idx, { h, tries });
  function turn(i, n) { h[i] = (h[i] + n + 4) % 4; ang[i] += n * 90; run(); }
  // arrows are weighted: they swing past and settle
  function run() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(spin); } }
  function spin(now) { raf = 0; if (dead) return; const dt = Math.min(.03, (now - last) / 1000); last = now; let live = false; for (let i = 0; i < h.length; i++) { const e = ang[i] + ex[i] * 90 - aa[i]; if (Math.abs(e) + Math.abs(av[i]) > .3) { for (let k = 0; k < 3; k++) { av[i] += ((ang[i] + ex[i] * 90 - aa[i]) * 520 - av[i] * 24) * dt / 3; aa[i] += av[i] * dt / 3; } live = true; } else { aa[i] = ang[i] + ex[i] * 90; av[i] = 0; } vs[i].lastChild.style.transform = `rotate(${aa[i]}deg)`; } if (live) raf = requestAnimationFrame(spin); }
  vs.forEach((b, i) => { b.lastChild.style.transform = `rotate(${aa[i]}deg)`; });
  function pose(x, y, a, s = 1, alt = 1, bank = 0, o = 1) { plane.style.transform = `translate(${x - 22}px,${y - 27 - alt * 7}px) rotate(${a}deg) scale(${s * (1 - Math.abs(bank) * .28)},${s}) skewY(${bank * 9}deg)`; plane.style.opacity = o; shade.style.transform = `translate(${x - 22 + alt * 6}px,${y - 27 + alt * 9}px) rotate(${a}deg) scale(${s * .92 * (1 - Math.abs(bank) * .28)},${s * .92})`; shade.style.opacity = o * .3; }
  const trail = d => { $('t1').setAttribute('d', d); $('t2').setAttribute('d', d); };
  function reset() { pose(cx(st.start), cy(st.start), 0, 1, .15); trail(''); ex.fill(0); run(); door.classList.remove('up'); stamps.forEach((s, i) => { s.src = pic(`w_stamp_${i ? 'moon' : 'sun'}_active`); s.style.transform = ''; }); }
  reset(); ui.moves(tries, 'محاولة'); if (st.spin && !save.d.seen.spin) { save.d.seen.spin = 1; save.put(); setTimeout(() => { if (!dead) say('الدوّارة ذات الحلقة الذهبية تلف ربع دورة بعد كل مرور', 5200); }, 500); }
  function track(P, end) { // rounded flight line: points every ~2 units with heading and the cell index reached
    const pts = []; let a0 = 0; const add = (x, y, a, i) => pts.push([x, y, a, i]); const e = P[P.length - 1];
    for (let i = 0; i < P.length; i++) { const { q, out } = P[i], x = cx(q), y = cy(q), inn = i ? P[i].d : 0, o = out ?? inn, di = D[inn], dq = D[o], R = 23;
      if (i) for (let k = R + 14; k >= R; k -= 2) add(x - di[1] * k, y - di[0] * k, inn, i);
      if (i === P.length - 1 && end === 'win') { for (let k = R; k > -2; k -= 2) add(x - di[1] * k, y - di[0] * k, inn, i); break; }
      if (!i) { add(x, y, 0, 0); if (o !== 0) add(x, y, o, 0); for (let k = 0; k < R; k += 2) add(x + dq[1] * k, y + dq[0] * k, o, 0); continue; }
      const ax = x - di[1] * R, ay = y - di[0] * R, bx = x + dq[1] * R, by = y + dq[0] * R; for (let k = 0; k <= 22; k++) { const u = k / 22, w = 1 - u; add(w * w * ax + 2 * w * u * x + u * u * bx, w * w * ay + 2 * w * u * y + u * u * by, null, i); } }
    if (end !== 'win' && end !== 'loop') { const d = D[e.out], n = end === 'edge' ? 26 : 12, x = cx(e.q) + d[1] * 23, y = cy(e.q) + d[0] * 23; for (let k = 2; k <= n; k += 2) add(x + d[1] * k, y + d[0] * k, e.out, P.length - 1); }
    return pts; }
  async function launch() { if (busy) return; reset(); busy = true; boost = 1; tries++; ui.moves(tries, 'محاولة'); keep(); $('sc').classList.add('fly'); const hum = snd.hum('wind'); snd.air(500, 2600, .5, 0, .42); snd.tone(300, 520, .2, 0, 'triangle', .14); fx.burst(cx(st.start), cy(st.start) + 14, 12, { v: 50, r: 4, grow: 2, life: .6, a: .45, col: '#fff1dd' });
    const f = fly(st, h), P = f.path, T = track(P, f.end); let s = 0, ha = 0, hv = 0, got = 0, cell = 0, dstr = `M${T[0][0]} ${T[0][1]}`, lp = 0, alt = .15, prev = performance.now(), bank = 0;
    await new Promise(done => { const go = now => { if (dead) return done(); const dt = Math.min(.04, (now - prev) / 1000); prev = now; alt = Math.min(1, alt + dt * 2.2); const v = 72 * boost * (still() ? 1.8 : 1) * (.55 + alt * .45) * (1 - Math.min(.28, Math.abs(bank) * .3)); s = Math.min(T.length - 1, s + v * dt);
      const i = s | 0, u = s - i, A = T[i], B = T[Math.min(T.length - 1, i + 1)], x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u; let want = Math.hypot(B[0] - A[0], B[1] - A[1]) > .01 ? Math.atan2(B[0] - A[0], A[1] - B[1]) * 57.296 : ha; want = ha + ((want - ha + 540) % 360 + 360) % 360 - 180;
      hv += ((want - ha) * 420 - hv * 36) * dt; ha += hv * dt; bank += (clamp(hv / 420, -1, 1) - bank) * Math.min(1, dt * 12); const goalLeg = f.end === 'win' && A[3] === P.length - 1, near = goalLeg ? clamp(1 - Math.hypot(cx(st.goal) - x, cy(st.goal) - y) / 34, 0, 1) : 0;
      pose(x, y + near * 10, ha, 1 - near * .45, alt * (1 - near * .8) + Math.sin(now / 160) * .12, bank); hum.set(.05 + Math.abs(bank) * .16, 620 + boost * 160 + Math.abs(bank) * 500);
      if (i - lp > 2) { for (let k = lp + 1; k <= i; k++) dstr += `L${T[k][0].toFixed(1)} ${T[k][1].toFixed(1)}`; lp = i; trail(dstr); if (Math.random() < .3) fx.add({ x, y: y - 4, r: 2, grow: 2, life: .7, a: .4, col: '#fff7e4' }); }
      if (A[3] !== cell) cell = A[3]; const c = P[cell]; if (Math.hypot(x - cx(c.q), y - cy(c.q)) < 14) { if (c.m !== got && c.m) { const w = (c.m ^ got) === 1 ? 0 : 1; got = c.m; stamps[w].src = pic(`w_stamp_${w ? 'moon' : 'sun'}_collected`); stamps[w].animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 360); fx.burst(cx(c.q), cy(c.q), 16, { v: 90, r: 3, life: .7, col: w ? ['#cfc4ff', '#fff'] : ['#ffd367', '#fff3c4'] }); snd.tone(w ? 990 : 784, w ? 1320 : 1047, .18, 0, 'sine', .26); snd.tone(300, 210, .07, 0, 'triangle', .3); buzz(10); if (got === 3) { door.classList.add('up'); snd.tone(240, 330, .3, .15, 'triangle', .16); snd.air(600, 350, .3, .15, .14); } }
        const v = st.vanes.indexOf(c.q); if (v >= 0 && c.k !== 1) { c.k = 1; if (v < st.spin) { ex[v]++; snd.tone(480, 620, .09, 0, 'triangle', .2); } else av[v] += 260; run(); snd.tone(700, 640, .05, 0, 'triangle', .1); } }
      s < T.length - 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); }); hum.set(0); hum.stop(); if (dead) return;
    if (f.end === 'win') { pose(cx(st.goal), cy(st.goal) - 4, 0, .4, 0, 0, 0); snd.tone(420, 300, .1, 0, 'triangle', .3); fx.party(cx(st.goal), cy(st.goal) + 10); await wait(500); if (!dead) ui.win(tries, 1, shown); return; }
    const E = T[T.length - 1]; say({ edge: 'خرجت الطائرة عن السطح', wall: 'اصطدمت بمدخنة', loop: 'دخلت في دائرة لا تنتهي', miss: 'الباب مغلق: ينقصك ختم', side: 'ادخل البيت من الأسفل' }[f.end]); snd.tone(420, 190, .35, 0, 'triangle', .28); buzz(20); fx.burst(E[0], E[1], 14, { v: 80, r: 3, grow: 1, life: .6, a: .6, col: f.end === 'wall' ? '#6b6660' : '#fff1dd' });
    const t0 = performance.now(); await new Promise(r => { const g = n => { if (dead) return r(); const k = Math.min(1, (n - t0) / 750); pose(E[0] + Math.sin(k * 9) * 7 * (1 - k), E[1] + k * 16, ha + Math.sin(k * 11) * 26 * (1 - k * .4), 1 - k * .15, 1 - k, Math.sin(k * 9) * .5, 1 - Math.max(0, k - .75) * 3); k < 1 ? requestAnimationFrame(g) : r(); }; requestAnimationFrame(g); }); if (dead) return; const keepLine = dstr; await wait(350); if (dead) return; reset(); trail(keepLine); busy = false; $('sc').classList.remove('fly'); }
  $('sc').onpointerdown = () => { if (busy) boost = 2.4; };
  tool('undo', 75, 'تراجع', () => { if (busy || !log.length) return; turn(log.pop(), -1); snd.tap(); reset(); keep(); });
  tool('reset', 129, 'إعادة', () => { if (busy) return; log = []; h.forEach((v, i) => turn(i, (st.init[i] - v + 5) % 4 - 1)); snd.tap(); reset(); keep(); });
  tool('launch', 215, 'أطلق الطائرة', launch, false, 1);
  tool('hint', 302, 'تلميح', () => { if (busy) return; const f = fly(st, h).path, bad = i => st.sol[i] >= 0 && h[i] !== st.sol[i], i = f.map(o => st.vanes.indexOf(o.q)).find(i => i >= 0 && bad(i)) ?? h.findIndex((_, j) => bad(j)); if (i < 0) return say('الطريق جاهز، أطلق الطائرة'); glow(vs[i]); say('راجع اتجاه الدوّارة المضيئة'); });
  muteTool(355);
  return { stop() { dead = true; cancelAnimationFrame(raf); $('sc').onpointerdown = null; $('sc').classList.remove('fly'); }, get s() { return { h, busy }; },
    async solve() { if (busy) return; shown = true; reset(); for (let i = 0; i < h.length; i++) if (st.sol[i] >= 0 && h[i] !== st.sol[i]) { turn(i, (st.sol[i] - h[i] + 5) % 4 - 1); snd.tap(); await wait(130); if (dead) return; } await wait(300); if (!dead) launch(); } };
}
