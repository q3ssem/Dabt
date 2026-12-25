// The container crane: one box at a time, from the top only, until the yard matches the picture.
// The rules alone: no drawing, no sound, no words.
import { clamp } from '../../engines/math/1.js';
import stages from './stages.js';
const RAIL = 312, FLOOR = 742, BH = 46;
export { RAIL, FLOOR, BH };
export default {
  id: 'crane', mode: 'stages', stages, sayY: 180,
  create(st, api) {
    const { emit } = api;
    const N = st.a.length, GAP = N === 3 ? 122 : 100, X = i => 215 + (i - (N - 1) / 2) * GAP, BW = GAP - 14;
    let S, held, tr, rope, log, moves, hints, won, busy, plan;
    function start() { S = st.a.map(t => t.slice()); held = null; tr = { x: X(0), tx: X(0), sw: 0, sv: 0 }; rope = { v: 40, to: 40 }; log = []; moves = 0; hints = 0; won = 0; busy = null; hud(); api.wake(); }
    const hud = () => api.hud(api.word('tally', moves, st.min)), topY = i => FLOOR - S[i].length * BH - BH / 2 - 4, eq = () => S.every((t, i) => t.join() === st.b[i].join());
    start();
    const act = (i, f) => { busy = { i, f, ph: 'go' }; tr.tx = X(i); };
    function tap(i) { if (won || busy) return; if (held === null) { if (!S[i].length) return emit('no'); act(i, 'up'); } else { if (S[i].length >= st.cap) { api.say(api.word('full', st.cap), 1500); return emit('no'); } act(i, 'down'); } emit('hoist'); }
    const drop = i => { const c = held.c; S[i].push(c); if (held.from !== i) { moves++; log.push([held.from, i]); } held = null; emit('land'); api.buzz(12); emit('dust', { X, i, S }); hud(); if (eq()) { won = 1; for (let k = 0; k < N; k++) emit('spark', { X, k }); const x = moves - st.min; api.win(hints ? Math.max(1, 2 - (hints > 1)) : x <= 0 ? 3 : x <= 2 ? 2 : 1, x <= 0 && !hints ? api.word('least') : api.word('tallyEnd', moves, st.min)); } };
    /** the first move of a shortest way. Every move can be taken back, so the search walks from here and from the picture until they meet */
    const solve = () => { const key = s => s.map(t => t.join('')).join('|'), A = new Map([[key(S), null]]), B = new Map([[key(st.b), null]]); let fa = [S], fb = [st.b.map(t => t.slice())];
      while (fa.length && fb.length) { const fwd = fa.length <= fb.length, mine = fwd ? A : B, other = fwd ? B : A, z = []; for (const t of fwd ? fa : fb) { const f = mine.get(key(t)); for (let a = 0; a < N; a++) if (t[a].length) for (let b = 0; b < N; b++) if (a !== b && t[b].length < st.cap) { const u = t.slice(); u[a] = t[a].slice(0, -1); u[b] = [...t[b], t[a].at(-1)]; const k = key(u); if (mine.has(k)) continue; const m = fwd ? f || [a, b] : null; mine.set(k, m); if (other.has(k)) return fwd ? m : A.get(k) || [b, a]; z.push(u); } } if (fwd) fa = z; else fb = z; } return null; };
    return {
      /* what the look may see */
      N, get S() { return S; }, st, X, get held() { return held; }, get busy() { return busy; }, topY, BW, get plan() { return plan; }, get tr() { return tr; }, get rope() { return rope; },
      idle: true,
      start,
      get probe() { return () => { if (won || busy) return null; const k = held ? st.sol[log.length][1] : st.sol[log.length][0]; return { tap: [X(k), 620], rest: 60 }; }; },
      undo() { if (won || busy) return emit('no'); if (held) { act(held.from, 'down'); return; } if (!log.length) return emit('no'); const [a, b] = log.pop(); S[a].push(S[b].pop()); moves--; hud(); emit('undo'); },
      hint() { if (won || busy || held) return; const m = solve(); if (!m) return; hints++; plan = { m, t: 4 }; api.say(hints > 1 ? api.word('oneStar') : api.word('hinted')); },
      down(x, y) { if (y < 270 || y > 850) return; let b = 0; for (let i = 0; i < N; i++) if (Math.abs(x - X(i)) < Math.abs(x - X(b))) b = i; tap(b); },
      step(dt) { const o = tr.x; const sp = api.calm ? 9 : 7; tr.x += clamp((tr.tx - tr.x) * Math.min(1, dt * sp), -1250 * dt, 1250 * dt); if (Math.abs(tr.tx - tr.x) < .4) tr.x = tr.tx; const vx = (tr.x - o) / (dt || .016); tr.sv += (-tr.sw * 34 - tr.sv * 3.4 - (vx - (tr.pv || 0)) * .11) * dt; tr.pv = vx; tr.sw = api.calm ? 0 : clamp(tr.sw + tr.sv * dt, -.4, .4); if (busy) { const b = busy; if (b.ph === 'go' && Math.abs(tr.x - tr.tx) < 5) { b.ph = 'dn'; rope.to = topY(b.i) + (b.f === 'up' ? BH : 0) - RAIL - BH / 2 - 8; emit('swing'); } else if (b.ph === 'dn' && Math.abs(rope.v - rope.to) < 2) { if (b.f === 'up') { held = { c: S[b.i].pop(), from: b.i }; emit('clank'); } else drop(b.i); b.ph = 'up'; rope.to = 40; } else if (b.ph === 'up' && rope.v < (b.f === 'up' ? 110 : 160)) busy = null; } rope.v += clamp((rope.to - rope.v) * Math.min(1, dt * 9), -1150 * dt, 1150 * dt); if (plan) plan.t -= dt; if (!(plan && plan.t > 0 && !busy)) { if (plan?.t <= 0) plan = null; } }
    };
  }
};
