// The postal stamp: pull the handle and hold it, and the brass comes down on the wax. If the wax cracks on the way, lift the finger and it stops.
// Every hand is held against itself: a few lifts at the start of each round tell how quick this hand is on this phone today, and the levels are counted from there.
// The rules alone: no drawing, no sound, no words. Times are in thousandths of a second and come from the clock, never from counted frames.
import { clamp, inBox } from '../../engines/math/1.js';
/* one thing changes with each level. more: the time given beyond the hand's own. gleam: how many of the surprises are only a gleam on whole wax, which must be stamped all the same */
const MORE = [160, 130, 100, 100, 100, 80, 60, 40, 20, 0], GLEAM = [0, 0, 0, .25, .4, .4, .4, .4, .4, .4];
export const LADDER = MORE.map((more, i) => ({ more, gleam: GLEAM[i] })), stepOf = lv => LADDER[clamp(lv, 1, LADDER.length) - 1];
export const TESTS = 12, SHARE = .35, LONG = 8, FALL = 500, EARLY = 100, VARY = 250, GRACE = 60, IN = 300, LIMIT = 900, REST = 620, PULL = 30, TRAVEL = 70, GAP = 60, HUMAN = 80, SWEEP = 220, FIRST = 5, AGAIN = 3, KEPT = 9;
export const KNOB = [215, 650];
export const median = a => { a = [...a].sort((x, y) => x - y); const n = a.length; return n ? n & 1 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2 : null; };
/** how quick this hand is, phone and all: from the crack on the screen to the lift the game hears */
export const own = hand => clamp(median(hand || []) ?? 320, 180, 600);
/** the next letter. since: how many plain ones came before it. Every letter is as likely as the last to hold a surprise, so nothing before it tells */
export function deal(lv, since, hand, rnd) {
  const { more, gleam } = stepOf(lv), test = since >= LONG || rnd() < SHARE, kind = !test ? 'plain' : rnd() < gleam ? 'gleam' : 'crack', lead = Math.round(own(hand) + more - GRACE);
  return { kind, lead, fall: Math.round(Math.max(FALL, lead + EARLY) + rnd() * VARY) };
}
export default {
  id: 'stamp', mode: 'run', max: LADDER.length, run: { rounds: TESTS }, sayY: 92, book: {}, keep() {},
  create(_, api) {
    const { rnd, emit, run } = api, book = this.book, keep = () => this.keep(), clock = () => performance.now(), GO = { x: 215, y: 808, w: 240, h: 62, down: 0 };
    const fresh = !book.hand?.length; let scr = fresh ? 'how' : 'work', ph = '', at = 0, s0 = 0, seen = 0, L = null, grip = null, last = 0, press = false, told = 0, gleamed = 0, since = 0, laid = 0, shown = clock(), M = [], want = fresh ? FIRST : AGAIN, lifts = [];
    const measuring = () => M.length < want;
    function lay(l) { L = l; ph = 'in'; at = clock(); s0 = seen = 0; told = 0; api.wake(); }
    function next() {
      if (measuring()) return lay({ kind: 'look', wait: 900 + rnd() * 1100 });
      if (laid++ < 2) { const l = deal(run.lv, 0, book.hand, rnd); since++; return lay({ ...l, kind: 'plain' }); }
      const l = deal(run.lv, since, book.hand, rnd); since = l.kind === 'plain' ? since + 1 : 0; if (l.kind === 'gleam' && !gleamed) { gleamed = 1; api.say('gleam', 1800); } lay(l);
    }
    /** the letter is over: k says how. good: true, false, or null when it does not count */
    function end(k, good) {
      L.reach = L.kind === 'look' || ph !== 'hold' ? 0 : clamp((clock() - s0) / L.fall, 0, 1); ph = 'done'; at = clock(); L.res = k; L.good = good; emit(k === 'stamp' ? 'stamp' : k === 'held' ? 'held' : k === 'spoilt' ? 'again' : 'miss');
      if (L.kind === 'look') { if (k === 'held' && !measuring()) { book.hand = [...(book.hand || []), ...M].slice(-KEPT); keep(); api.hud(''); api.say('counts', 1500); emit('bell'); } return; }
      /* a plain letter stamped is only the way of things: what is counted is each surprise, and each slip */
      if (good === null || L.kind === 'plain' && good) return; if (good === false && k === 'stamp') emit('broken');
      if (run.mark(good)) { /* a hand that was slow at the measure and quick in the round is held to what it showed */ const m = lifts.length > 3 ? median(lifts) : null; if (m && m < own(book.hand)) { book.hand = book.hand.map(v => Math.min(v, Math.round(m))); keep(); } }
    }
    const begin = now => { ph = 'hold'; s0 = at = now; emit('pull'); api.wake(); };
    if (scr === 'work') { api.hud(api.word('measure')); next(); }
    return {
      /* what the look may see */
      get scr() { return scr; }, get ph() { return ph; }, get L() { return L; }, get shown() { return shown; }, get steps() { return L?.kind === 'look' ? [M.length, want] : null; }, get own() { return own(book.hand); }, GO, idle: true,
      /** how the letter stands now, all in parts of one: the look draws it, and the lesson draws its own by the same names */
      at(now) {
        const v = { in: 0, pull: 0, fall: 0, crack: false, gleam: 0, mark: false, ready: ph === 'ready' }; if (!L) return v; const e = now - at, t = seen ? (now - seen) / SWEEP : 0;
        v.in = ph === 'in' ? clamp(e / IN, 0, 1) : ph === 'done' ? clamp((REST - e) / 180, 0, 1) : 1; v.crack = !!seen && L.kind !== 'gleam'; v.gleam = seen && L.kind === 'gleam' && t < 1 ? Math.max(.01, t) : 0;
        if (grip && (ph === 'hold' || ph === 'ready')) v.pull = clamp((grip.y - grip.y0) / TRAVEL, 0, 1); if (ph === 'hold' && L.kind !== 'look') v.fall = clamp((now - s0) / L.fall, 0, 1);
        if (ph === 'done') { const hit = L.res === 'stamp'; v.fall = hit ? 1 - clamp((e - 200) / 220, 0, 1) : (L.reach || 0) * (1 - clamp(e / 260, 0, 1)); v.mark = hit; }
        return v;
      },
      down(x, y) { if (scr === 'how') { if (inBox(x, y, GO, 8)) { press = true; GO.down = 1; } return; } if (y > 600 && y < 852) grip = { y0: y, y }; },
      move(x, y) { if (press && !inBox(x, y, GO, 24)) { press = false; GO.down = 0; } if (!grip) return; grip.y = y; if (y < grip.y0) grip.y0 = y; if (ph === 'ready' && y - grip.y0 >= PULL) begin(clock()); },
      up(x, y, cancel) {
        if (press) { press = false; GO.down = 0; if (!cancel) { scr = 'work'; emit('tap'); api.hud(api.word('measure')); next(); } return; }
        if (!grip) return; const now = clock(); grip = null; if (ph !== 'hold') return; if (cancel) return end('spoilt', null); const r = seen ? now - seen : 0;
        if (L.kind === 'look') { if (r < HUMAN) return end('early', null); M.push(Math.round(r)); return end('held', null); }
        if (L.kind === 'gleam' && seen) return end('fooled', false); if (r < HUMAN) return end('early', false); lifts.push(r); end('held', true);
      },
      step(dt, paused, now = clock()) {
        const gap = last ? now - last : 0; last = now; if (scr === 'how') return;
        if (paused || api.paused) { if (ph === 'hold' || ph === 'ready') { grip = null; end('spoilt', null); } at = now; return; }
        const e = now - at;
        if (ph === 'in' && e >= IN) { ph = 'ready'; at = now; if (grip) grip.y0 = grip.y; }
        else if (ph === 'ready') { if (L.kind !== 'look' && e > LIMIT) end('idle', false); }
        else if (ph === 'hold') {
          if (gap > GAP) return end('spoilt', null);   /* the screen stood still: nobody could have seen the letter rightly */
          const t = now - s0; if (!seen && L.kind !== 'plain' && t >= (L.kind === 'look' ? L.wait : L.fall - L.lead)) seen = now;
          if (L.kind === 'look') { if (seen && now - seen > 1500) end('spoilt', null); } else if (t >= L.fall + GRACE) end('stamp', L.kind !== 'crack');
        }
        else if (ph === 'done' && e >= REST && !run.over) { if (!grip) next(); else if (e > 1400 && !told) { told = 1; api.say('free', 1600); } }
      },
      probe() { return scr === 'how' ? { tap: [GO.x, GO.y] } : null; }
    };
  }
};
