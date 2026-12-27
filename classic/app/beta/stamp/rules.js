// The postal stamp: a letter lies under a brass stamp. Once the hand has begun, the wax may crack, and then the stamp must not fall.
// A trial of two ways to stop, side by side: 1 lifts the finger to stop, 2 lifts it to stamp and stops by not lifting.
// The rules alone: no drawing, no sound, no words. Times are in thousandths of a second and come from the clock, never from counted frames.
import { clamp, inBox, shuffle } from '../../engines/math/1.js';
/** from the start of the pull to the stamp on the paper: a steady fall in way 1, one turn of the bead in way 2 */
export const FALL = [0, 500, 1000];
/** the ladder: how long before the paper the wax cracks. In way 1 this is a crack 60 to 300 after the start, 30 at a step, beginning at 180 */
export const TOP = 9, FIRST = 5, LEAD = lv => 440 - 30 * (clamp(lv, 1, TOP) - 1);
export const LETTERS = 32, IN = 300, LIMIT = 800, REST = 620, PULL = 30, TRAVEL = 70, OPEN = 130, STAY = 300, GAP = 60, HUMAN = 80, GRACE = 50, BACK = 12;
export const KNOB = [215, 650], BEATS = 6, LOOKS = 5;
export const median = a => { a = [...a].sort((x, y) => x - y); const n = a.length; return n ? n & 1 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2 : null; }, mean = a => a.length ? a.reduce((n, x) => n + x, 0) / a.length : null;
/** one round: 32 letters, 7 to 9 of them crack. The number itself is drawn, so nobody can count his way to the last one. The first two never crack, and no three crack in a row */
export function deal(rnd) { const n = 7 + (rnd() * 3 | 0); let a; do a = shuffle(Array.from({ length: LETTERS }, (_, i) => i < n), rnd); while (a[0] || a[1] || a.some((v, i) => v && a[i + 1] && a[i + 2])); return a; }
/** the time a player needs to stop, from the places where the ladder went up and down. The first three only bring it near */
export const needOf = (leads, next) => mean([...leads.slice(3), next]);
const B = (x, y, w, h) => ({ x, y, w, h, down: 0 });
export default {
  id: 'stamp', mode: 'run', max: TOP, run: {}, sayY: 92, tools: ['reset', 'sound'], book: {}, lags: [], keep() {},
  create(_, api) {
    const { rnd, emit, run } = api, book = this.book, lags = this.lags, keep = () => this.keep();
    let scr = 'desk', way = 0, ph = '', at = 0, s0 = 0, crack = 0, L = null, q = [], T = null, grip = null, last = 0, gap = 0, lv = FIRST, warm = 0, M = null, note = '', press = null, told = 0, shown = 0;
    const BT = { gauge: B(82, 192, 116, 56), 1: B(82, 322, 116, 56), 2: B(82, 452, 116, 56), go: B(215, 808, 240, 62) }, clock = () => performance.now();
    const grace = () => clamp(book.dev?.d ?? GRACE, 0, 120), open = k => k === 'go' ? scr === 'how' : scr === 'desk';
    const say = k => { note = k; };
    /* ---------- one letter ---------- */
    function lay(l) { L = l; ph = 'in'; at = clock(); s0 = crack = 0; note = ''; told = 0; api.wake(); }
    function begin(now) { ph = 'hold'; s0 = at = now; crack = 0; emit('pull'); api.wake(); }
    /** the letter is over: k says how. good: true, false, or null when it does not count */
    function end(k, good) { ph = 'done'; at = clock(); L.res = k; L.good = good; note = k; emit(k === 'stamp' ? 'stamp' : k === 'held' ? 'held' : k === 'spoilt' ? 'again' : 'miss'); if (good === false && k === 'stamp') emit('broken'); count(k, good); }
    /* a letter that did not count comes back at a place nobody can tell, a dozen times at most, or a hand that always lifts would never be done */
    const again = () => { if (++T.back > BACK) return; const i = Math.min(q.length, 1 + (rnd() * q.length | 0)); q.splice(i, 0, L.stop); };
    function count(k, good) {
      if (scr === 'gauge') return; if (L.warm) return; if (k === 'spoilt') { T.spoilt++; return again(); }
      if (k === 'early') T.early++; if (k === 'idle') T.idle++; if (k === 'late') T.late++;
      if (!L.stop) { T.goN++; if (good) T.go++; return; }
      if (k === 'early' || k === 'idle') return again();   /* the crack was never seen: the ladder stays */
      T.stopN++; if (good) T.stop++; T.leads.push(FALL[way] - (crack - s0)); T.floor += lv === TOP && good ? 1 : 0; lv = clamp(lv + (good ? 1 : -1), 1, TOP); run.lv = lv;
    }
    function next() {
      if (scr === 'gauge') return beat();
      if (warm > 0) { const stop = warm === 2; warm--; return lay({ way, stop, lead: 440, warm: 1, limit: 2600 }); }
      if (warm === 0) { warm = -1; api.say('counts', 1500); emit('bell'); }
      if (!q.length) return finish(); lay({ way, stop: q.shift(), lead: LEAD(lv), limit: LIMIT });
    }
    function finish() {
      const b = book['w' + way] || { n: 0 }, need = T.leads.length > 3 ? needOf(T.leads, LEAD(lv)) : null;
      book['w' + way] = { n: b.n + 1, lv, go: T.go, goN: T.goN, stop: T.stop, stopN: T.stopN, early: T.early, late: T.late, idle: T.idle, spoilt: T.spoilt, off: T.off.length ? Math.round(median(T.off)) : null, end: T.floor > 1 ? 'low' : lv === 1 ? 'high' : '',
        /* way 1 is over only when the lift is heard, so the phone's own delay is part of the time it gives */ need: need === null ? null : Math.round(need + (way === 1 ? grace() : 0)) };
      keep(); scr = 'desk'; L = null; ph = ''; api.hud(api.word('desk')); emit('end');
    }
    /* ---------- the measure: six lifts on the mark, then five lifts at a crack ---------- */
    function beat() {
      if (M.off.length < BEATS) return lay({ way: 2, kind: 'sync' }); if (M.r.length < LOOKS) return lay({ way: 1, kind: 'look', wait: 900 + rnd() * 1100, stop: true });
      book.dev = { d: Math.round(median(M.off.slice(1))), r: Math.round(median(M.r)), fps: Math.round(1000 / (median(M.f) || 17)), worst: Math.round(Math.max(...M.f, 0)), lag: lags.length ? Math.round(median(lags) * 10) / 10 : null };
      keep(); scr = 'desk'; L = null; ph = ''; api.hud(api.word('desk')); emit('end');
    }
    function tap(k) {
      emit('tap'); if (k === 'gauge') { scr = 'gauge'; M = { off: [], r: [], f: [] }; lags.length = 0; api.hud(api.word('gauge')); at = clock(); beat(); }
      else if (k === 'go') { scr = 'work'; q = deal(rnd); warm = 4; T = { go: 0, goN: 0, stop: 0, stopN: 0, early: 0, late: 0, idle: 0, spoilt: 0, back: 0, leads: [], off: [], floor: 0 }; next(); }
      else { way = +k; scr = 'how'; shown = clock(); lv = book['w' + way]?.lv || FIRST; run.lv = lv; api.hud(api.word('way', way)); }
      api.wake();
    }
    api.hud(api.word('desk'));
    return {
      /* what the look may see */
      get scr() { return scr; }, get way() { return L ? L.way : way; }, get ph() { return ph; }, get L() { return L; }, get note() { return note; }, get book() { return book; }, get warm() { return !!L?.warm; }, BT, idle: true,
      /** the step the player has not done yet */ get want() { return !book.dev ? 'gauge' : !book.w1 ? '1' : !book.w2 ? '2' : ''; }, get steps() { return M && scr === 'gauge' ? [M.off.length, M.r.length] : null; }, get grace() { return grace(); }, get shown() { return shown; },
      /** how the letter stands now, all in parts of one: the look draws it, and the lesson draws its own by the same names */
      at(now) {
        const v = { way: L?.way || way, in: 1, pull: 0, fall: 0, turn: null, crack: !!crack, mark: null, ready: ph === 'ready' }; if (!L) return v; const e = now - at;
        if (ph === 'in') v.in = clamp(e / IN, 0, 1); if (ph === 'done') v.in = clamp((REST - e) / 180, 0, 1);
        if (grip && (ph === 'hold' || ph === 'ready')) v.pull = clamp((grip.y - grip.y0) / TRAVEL, 0, 1); const f = (now - s0) / FALL[L.way];
        if (ph === 'hold') { if (L.kind !== 'look') { if (L.way === 1) v.fall = clamp(f, 0, 1); else v.turn = clamp(f, 0, 1); } }
        if (ph === 'done') { const hit = L.res === 'stamp'; v.fall = hit ? (e < 90 ? L.way === 2 ? e / 90 : 1 : 1 - clamp((e - 200) / 220, 0, 1)) : (L.reach || 0) * (1 - clamp(e / 260, 0, 1)); v.mark = hit && e > 80 ? 1 : null; }
        return v;
      },
      down(x, y) {
        if (scr === 'desk' || scr === 'how') { for (const k in BT) if (open(k) && inBox(x, y, BT[k], 8)) { press = k; BT[k].down = 1; } return; }
        if (y > 600 && y < 852) grip = { y0: y, y };
      },
      move(x, y) { if (press && !inBox(x, y, BT[press], 24)) { BT[press].down = 0; press = null; } if (!grip) return; grip.y = y; if (y < grip.y0) grip.y0 = y; if (ph === 'ready' && y - grip.y0 >= PULL) begin(clock()); },
      up(x, y, cancel) {
        if (press) { const k = press; press = null; BT[k].down = 0; if (!cancel) tap(k); return; }
        if (!grip) return; const now = clock(); grip = null; if (ph !== 'hold') return; if (cancel) return end('spoilt', null);
        const f = now - s0 - FALL[L.way]; L.reach = L.way === 1 && L.kind !== 'look' ? clamp((now - s0) / FALL[1], 0, 1) : 0;
        if (L.kind === 'sync') { if (Math.abs(f) < 400) M.off.push(f); return end('stamp', null); }
        if (L.kind === 'look') { const r = now - crack; if (!crack || r < HUMAN) return end('early', null); M.r.push(r); return end('held', null); }
        if (L.way === 1) return !crack || now - crack < HUMAN ? end('early', false) : end('held', true);
        if (crack) return end('stamp', false); const o = f - grace(); if (!L.stop && !L.warm) T.off.push(o); end(o < -OPEN ? 'early' : o > OPEN ? 'late' : 'stamp', !L.stop && Math.abs(o) <= OPEN);
      },
      step(dt, paused, now = clock()) {
        gap = last ? now - last : 0; last = now; if (scr === 'desk' || scr === 'how') return;
        if (paused || api.paused) { if (ph === 'hold' || ph === 'ready') { grip = null; end('spoilt', null); } at = now; return; }
        const e = now - at; if (scr === 'gauge' && gap > 2 && gap < 400) M.f.push(gap);
        if (ph === 'in' && e >= IN) { ph = 'ready'; at = now; if (grip) grip.y0 = grip.y; }
        else if (ph === 'ready') { if (L.limit && e > L.limit) end('idle', false); }
        else if (ph === 'hold') {
          if (gap > GAP) return end('spoilt', null);   /* the screen stood still: nobody could have seen the letter rightly */
          const t = now - s0, F = FALL[L.way]; if (L.stop && !crack) { const due = L.kind === 'look' ? L.wait : F - L.lead; if (t >= due) crack = now; }
          if (L.kind === 'look') { if (crack && now - crack > 1500) end('spoilt', null); }
          else if (L.kind === 'sync') { if (t > F + 600) end('late', null); }
          else if (L.way === 1) { if (t >= F + grace()) { L.reach = 1; end('stamp', !L.stop); } }
          else if (t > F + grace() + STAY) end(L.stop ? 'held' : 'late', !!L.stop);
        }
        else if (ph === 'done' && e >= REST) { if (!grip) next(); else if (e > 1400 && !told) { told = 1; api.say('free', 1600); } }
      },
      probe() { if (scr === 'desk') { const b = BT[this.want || '1']; return { tap: [b.x, b.y] }; } if (scr === 'how') return { tap: [BT.go.x, BT.go.y] }; return null; }
    };
  }
};
