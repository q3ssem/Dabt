// The rule detective: a strongbox lights green for some tiles and red for others. Try, think, then sort new ones.
// The rules alone: no drawing, no sound, no words.
import { spring, trail, shuffle, inBox, near } from '../../engines/math/1.js';
const CO = [0, 1, 2, 3], BOX = [215, 262], ALLT = [];
for (const s of [0, 1, 2, 3]) for (const c of CO) for (const n of [1, 2, 3]) for (const o of [0, 1]) ALLT.push({ s, c, n, o });
export { BOX };
export default {
  id: 'deduce', mode: 'run', max: 18, run: { rounds: 5 }, sayY: 338,
  create(_, api) {
    const { run, rnd, emit } = api;
    const CN = [api.word('red'), api.word('blue'), api.word('yellow'), api.word('green')], SN = [api.word('circle'), api.word('square'), api.word('triangle'), api.word('star')];
    const RULES = L => { const r = []; if (L < 5) { for (const c of CO) r.push([api.word('allColour', CN[c]), t => t.c === c]); for (const s of [0, 1, 2, 3]) r.push([api.word('allShape', SN[s]), t => t.s === s]); } if (L > 1 && L < 8) { for (const n of [1, 2, 3]) r.push([[api.word('one'), api.word('two'), api.word('three')][n - 1], t => t.n === n]); r.push([api.word('hollow'), t => t.o === 1], [api.word('full'), t => !t.o]); for (const c of CO) r.push([api.word('except', CN[c]), t => t.c !== c]); for (const s of [0, 1, 2, 3]) r.push([api.word('except', SN[s]), t => t.s !== s]); }
  if (L > 4) for (const c of CO) for (const s of [0, 1, 2, 3]) { r.push([api.word('or', CN[c], SN[s]), t => t.c === c || t.s === s]); if (L > 6) r.push([api.word('orFull', CN[c]), t => t.c === c || !t.o], [api.word('orMany', SN[s]), t => t.s === s || t.n > 1]); } if (L > 5) for (const a of CO) for (const b of CO) if (a < b) r.push([api.word('or', CN[a], CN[b]), t => t.c === a || t.c === b]); if (L > 9) { for (const c of CO) for (const s of [0, 1, 2, 3]) r.push([api.word('xor', CN[c], SN[s]), t => (t.c === c) !== (t.s === s)]); for (const c of CO) r.push([api.word('iff', CN[c]), t => (t.c === c) === (t.o === 1)]); } return r; };
    let rule, pool, test, tried, phase, hand = null, over = 0, lampOn = 0, lampC = 0, shake = 0, btn = { x: 215, y: 826, w: 230, h: 50, t: api.word('know') }, ans = '', eat = null, slot = { v: 0 };
    const key = t => `${t.s}${t.c}${t.n}${t.o}`;
    function next() { const L = run.lv + 1, R = RULES(L); for (let g = 0; g < 500; g++) { const r = R[rnd() * R.length | 0], yes = shuffle(ALLT.filter(r[1]), rnd), no = shuffle(ALLT.filter(t => !r[1](t)), rnd), k = Math.min(5, yes.length >> 1); if (yes.length < 6 || no.length < 6) continue; const p = shuffle([...yes.slice(0, k), ...no.slice(0, 10 - k)], rnd), a = 2 + (rnd() * 3 | 0), T = shuffle([...yes.slice(k, k + a), ...no.slice(10 - k, 16 - k - a)], rnd); if (T.length < 6 || !T.some(r[1]) || T.every(r[1])) continue; const alike = R.filter(q => q !== r && p.every(t => q[1](t) === r[1](t))); if (alike.some(q => T.some(t => q[1](t) !== r[1](t))) && g < 400) continue; rule = r; pool = p; test = T.map(t => ({ ...t, a: null, f: 0 })); break; } pool = pool.map((t, i) => { const x = 215 + (2 - i % 5) * 80, y = 624 + (i / 5 | 0) * 98; return { ...t, x, y, tx: x, ty: y, hx: x, hy: y, r: 0 }; }); tried = []; phase = 'try'; ans = ''; lampOn = 0; hand = eat = null; api.hud(''); api.wake(); }
    next();
    const rack = (ok, k) => { const L = tried.filter(q => q.ok === ok), i = L.indexOf(k); return [ok ? 392 - i * 37 : 38 + i * 37, 474, L.length]; };
    function feed(p) { p.used = 1; p.ok = rule[1](p); eat = { p, t: 0 }; }
    const at = i => [215 + (1 - i % 3) * 116, 628 + (i / 3 | 0) * 104];
    function check() { phase = 'end'; let ok = true; test.forEach(t => { t.good = t.a === rule[1](t); ok &&= t.good; }); ans = rule[0]; if (ok) test.forEach((_, i) => emit('spark', { at, i })); if (!run.mark(ok)) api.later(3600, next); }
    return {
      /* what the look may see */
      get shake() { return shake; }, get eat() { return eat; }, slot, get lampC() { return lampC; }, get lampOn() { return lampOn; }, get tried() { return tried; }, rack, get phase() { return phase; }, get pool() { return pool; }, get hand() { return hand; }, get test() { return test; }, at, btn, get ans() { return ans; }, key,
      idle: true,
      down(x, y) { if (inBox(x, y, btn)) { btn.down = 1; return; } if (phase === 'try' && !eat) { const p = near(pool.filter(p => !p.used), x, y, 46); if (p) { hand = p; p.tx = x; p.ty = y - 30; emit('take'); } } else if (phase === 'test') { const i = test.findIndex((_, i) => { const [X, Y] = at(i); return Math.abs(x - X) < 56 && Math.abs(y - Y) < 50; }); if (i >= 0) { const t = test[i]; t.a = t.a === null ? true : !t.a; t.f = 1; emit('mark', { t }); } } },
      move(x, y) { if (hand) { hand.tx = x; hand.ty = y - 30; over = Math.abs(x - BOX[0]) < 130 && y - 30 < 400; } },
      up(x, y) { if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 14) && btn.on !== false) { if (phase === 'try') { phase = 'test'; emit('press'); api.say(api.word('markEach'), 2000); } else if (phase === 'test') check(); } return; } if (hand) { const p = hand; hand = null; if (over) feed(p); else { p.tx = p.hx; p.ty = p.hy; } over = 0; } },
      probe() { if (phase === 'try') { if (eat) return null; const p = pool.find(p => !p.used); return p && tried.length < 5 ? { drag: [[p.x, p.y], [BOX[0], BOX[1] + 60]], n: 5, hold: 60 } : { tap: [btn.x, btn.y] }; } if (phase !== 'test') return null; const i = test.findIndex(t => t.a !== rule[1](t)); return i >= 0 ? { tap: at(i), rest: 40 } : { tap: [btn.x, btn.y] }; },
      step(dt) { spring(slot, over || eat ? 1 : 0, dt, 160, 18, api.calm); lampOn = Math.max(0, lampOn - dt * .45); shake = Math.max(0, shake - dt * 2.4); if (eat) { eat.t += dt * 2.2; if (eat.t >= 1) { const p = eat.p; eat = null; tried.push(p); lampC = p.ok ? 1 : -1; lampOn = 1.2; shake = p.ok ? 0 : .8; if (p.ok) emit('accept'); else { emit('reject'); } const [x, y] = rack(p.ok, p); p.x = BOX[0]; p.y = BOX[1] + 40; } } btn.t = phase === 'try' ? api.word('know') : api.word('verify'); btn.on = phase === 'try' ? tried.length > 1 : phase === 'test' && test.every(t => t.a !== null); if (hand) { trail(hand, dt, 17, api.calm); } }
    };
  }
};
