// The old radar: ships are seen only as the beam passes; touch the right echoes before they reach the middle.
// The rules alone: no drawing, no sound, no words.
import { TAU, near } from '../../engines/math/1.js';
const C = [215, 452], RR = 186, SH = ['tri', 'square', 'circle', 'cross'];
export { C, RR };
export default {
  id: 'radar', mode: 'run', max: 30, sayY: 196, run: { secs: 75, first: 2, ups: 3 },
  create(_, api) {
    const { run, rnd, emit } = api;
    let a = 0, S = [], goal, nextS = .5, inner = 0, mode = 9, sw = 0, wedge = [];
    const pick = () => ({ k: SH[rnd() * Math.min(4, 3 + (run.lv / 4 | 0)) | 0], c: rnd() * Math.min(3, 2 + (run.lv / 5 | 0)) | 0 }), eq = (a, b) => a.k === b.k && a.c === b.c;
    goal = pick();
    const pos = s => [C[0] + Math.cos(s.a) * s.r, C[1] + Math.sin(s.a) * s.r];
    function spawn() { let q; if (rnd() < .5) q = { ...goal }; else do { q = pick(); if (rnd() < .5) rnd() < .5 ? q.k = goal.k : q.c = goal.c; } while (eq(q, goal)); q.a = rnd() * TAU; if (S.some(o => Math.abs(Math.atan2(Math.sin(o.a - q.a), Math.cos(o.a - q.a))) < .34 && o.r > 110)) return; q.r = RR - 14; q.v = (RR - 20) / Math.max(3.8, 9.8 - run.lv * .28); q.w = (rnd() - .5) * .07; q.good = eq(q, goal); q.seen = 0; S.push(q); }
    const ripe = s => !inner || s.r < RR * .56;
    return {
      /* what the look may see */
      get inner() { return inner; }, get a() { return a; }, S, pos, get goal() { return goal; },
      idle: true,
      down(x, y) { if (run.over) return; const s = near(S.filter(s => s.seen > .05), x, y, 40, pos); if (!s) { emit('tap'); return; } if (s.good && !ripe(s)) { api.say(api.word('waitRing'), 1200); return; } S.splice(S.indexOf(s), 1); const [X, Y] = pos(s); if (s.good) { if (!inner) run.rt((performance.now() - s.at) / 1000); emit('hit', { X, Y }); } else api.say(api.word('notTarget'), 1000); run.mark(s.good); },
      probe() { const s = S.find(s => s.good && ripe(s) && s.seen > .25 && s.r < RR * .9); return s ? { tap: pos(s), rest: 20 } : null; },
      step(dt, paused, now) { const stop = api.paused; if (!stop) { if (!run.over) run.tick(dt); const w = 2.7 + Math.min(2, run.lv * .075), a0 = a; a = (a + w * dt) % TAU; for (const s of S) { s.r -= s.v * dt; s.a += s.w * dt; s.seen = Math.max(0, s.seen - dt * (.6 + run.lv * .02)); let d = (s.a - a0) % TAU; if (d < 0) d += TAU; if (d < w * dt) { s.seen = 1; s.at ??= now; if (s.good) emit('blip'); else emit('tick'); } } for (const s of S.slice()) if (s.r < 17) { S.splice(S.indexOf(s), 1); if (s.good && !run.over) { api.say(api.word('reached'), 1300); run.mark(false); } } nextS -= dt; if (nextS <= 0 && !run.over && S.length < 5 + run.lv * .4) { spawn(); nextS = Math.max(.28, .95 - run.lv * .035); } mode -= dt; if (mode <= 0 && run.lv > 2) { inner = !inner; mode = inner ? 7 : 8; api.say(inner ? api.word('insideRing') : api.word('whole'), 1500); emit('bell'); } } }
    };
  }
};
