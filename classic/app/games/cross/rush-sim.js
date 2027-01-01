// The rush at the crossing: cars, streets, touches, bumps and full streets. No drawing here, so a stage can be played by a finger, by the lesson or by a simulated player.
// Units are those of the painted place: 430 wide. Streets: 0 up, 1 left, 2 right, 3 down. In each street two lanes come in, 0 by the kerb and 1 beside it, and one goes out.
export const BOX = { x0: 173.6, x1: 256, y0: 278.6, y1: 350 };
export const DIR = [[0, -1], [-1, 0], [1, 0], [0, 1]], ROWS = [5, 3, 3, 5], CAP = ROWS.map(r => r * 2);
export const LEN = 36, WID = 20.5, PITCH = 42.5, BACK = 12;
const LX = (BOX.x1 - BOX.x0) / 3, LY = (BOX.y1 - BOX.y0) / 3, X = [0, 1, 2].map(i => BOX.x0 + LX * (i + .5)), Y = [0, 1, 2].map(i => BOX.y0 + LY * (i + .5));
/** the middle line of a lane, across its street. People keep to the right */
export const laneAt = (a, l) => [l ? X[1] : X[0], l ? Y[1] : Y[2], l ? Y[1] : Y[0], l ? X[1] : X[2]][a];
export const outAt = a => [X[2], Y[0], Y[2], X[0]][a], edge = [BOX.y0, BOX.x0, BOX.x1, BOX.y1], FROM = [318, 222, 222, 318];
/** the exits of a lane: by the kerb straight on or to the right, beside it straight on or to the left */
export const AHEAD = [3, 2, 1, 0], RIGHT = [1, 3, 0, 2], LEFT = [2, 0, 3, 1];
export const exits = (a, l) => [AHEAD[a], l ? LEFT[a] : RIGHT[a]];
const pt = (a, across, d) => { const [dx, dy] = DIR[a], e = edge[a] + (dx + dy) * d; return dx ? [e, across] : [across, e]; };
const ways = new Map();
/** the way of a car as near points, two units apart. line: where its middle stands when it waits first; free: where it is out of the crossing */
export function way(a, l, b) {
  const id = a * 100 + l * 10 + b, had = ways.get(id); if (had) return had;
  const p = laneAt(a, l), q = outAt(b), raw = [], put = (x, y) => { const o = raw[raw.length - 1]; if (!o || Math.hypot(o[0] - x, o[1] - y) > .4) raw.push([x, y]); }, A = pt(a, p, FROM[a]); put(...A);
  if (b === AHEAD[a]) { // straight on; from the inner lane it moves over by one lane
    const B = pt(b, q, 420), n = 260, S0 = pt(a, p, 6), S1 = pt(b, q, 12); for (let i = 1; i <= n; i++) { const t = i / n, m = DIR[a][0] ? 0 : 1, v = A[m] + (B[m] - A[m]) * t, k = Math.max(0, Math.min(1, (v - S0[m]) / (S1[m] - S0[m]))), e = k * k * (3 - 2 * k), c = p + (q - p) * e; put(...(m ? [c, v] : [v, c])); }
  } else { // round the corner
    const V = DIR[a][0] ? [q, p] : [p, q], right = !l, r0 = right ? 25 : 48, near = (u, w, r) => { const d = Math.hypot(w[0] - u[0], w[1] - u[1]); return [u[0] + (w[0] - u[0]) * r / d, u[1] + (w[1] - u[1]) * r / d]; }, S = near(V, A, r0), Z = pt(b, q, 420), T = near(V, Z, r0), run = (u, w) => { const n = Math.ceil(Math.hypot(w[0] - u[0], w[1] - u[1]) / 2); for (let i = 1; i <= n; i++) put(u[0] + (w[0] - u[0]) * i / n, u[1] + (w[1] - u[1]) * i / n); };
    run(A, S); for (let i = 1; i <= 24; i++) { const t = i / 24, v = 1 - t; put(v * v * S[0] + 2 * t * v * V[0] + t * t * T[0], v * v * S[1] + 2 * t * v * V[1] + t * t * T[1]); } run(T, Z);
  }
  // even steps, so that a place on the way is found at once
  const D = [0]; for (let i = 1; i < raw.length; i++) D.push(D[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const len = D[D.length - 1], n = Math.floor(len / 2), xs = new Float32Array(n + 1), ys = new Float32Array(n + 1), hs = new Float32Array(n + 1); for (let i = 0, j = 1; i <= n; i++) { while (j < D.length - 1 && D[j] < i * 2) j++; const t = (i * 2 - D[j - 1]) / (D[j] - D[j - 1]); xs[i] = raw[j - 1][0] + (raw[j][0] - raw[j - 1][0]) * t; ys[i] = raw[j - 1][1] + (raw[j][1] - raw[j - 1][1]) * t; }
  for (let i = 0; i <= n; i++) { const u = Math.max(0, i - 3), v = Math.min(n, i + 3); hs[i] = Math.atan2(ys[v] - ys[u], xs[v] - xs[u]); } for (let i = 1; i <= n; i++) { while (hs[i] - hs[i - 1] > Math.PI) hs[i] -= Math.PI * 2; while (hs[i] - hs[i - 1] < -Math.PI) hs[i] += Math.PI * 2; }
  const line = FROM[a] - BACK - LEN / 2; let free = n * 2; for (let i = Math.ceil(line / 2); i <= n; i++) { const d = (xs[i] - (BOX.x0 + BOX.x1) / 2) * DIR[b][0] + (ys[i] - (BOX.y0 + BOX.y1) / 2) * DIR[b][1]; if (d > (DIR[b][0] ? 41 : 36) + LEN / 2) { free = i * 2; break; } }
  let end = n * 2; for (let i = free / 2; i <= n; i++) if (xs[i] < -44 || xs[i] > 474 || ys[i] < -44 || ys[i] > 700) { end = i * 2; break; }
  const w = { id, a, l, b, xs, ys, hs, n, line, free, end }; ways.set(id, w); return w;
}
export function place(w, s, o = {}) { const f = Math.max(0, Math.min(w.n - .001, s / 2)), i = Math.floor(f), t = f - i; o.x = w.xs[i] + (w.xs[i + 1] - w.xs[i]) * t; o.y = w.ys[i] + (w.ys[i + 1] - w.ys[i]) * t; o.h = w.hs[i] + (w.hs[i + 1] - w.hs[i]) * t; return o; }

export const rng = s => () => { s = (s + 0x6d2b79f5) | 0; let v = Math.imul(s ^ (s >>> 15), 1 | s); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
// how each kind pulls away and how fast it runs: red, taxi, small bus, jeep, ambulance
const PULL = [150, 158, 118, 140, 165], TOP = [122, 128, 104, 118, 132], COME = 105, SOFT = 300, KICK = 42, HARD = 900, HL = LEN / 2 - 1.2, HW = WID / 2 - 1;
export const FULL = 7, LIVES = 3, FREEZE = 1.05;
const BIAS = (p, q, m = 0) => { // two turned boxes, the longer look only when they are near
  const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy > 1500) return false; for (const h of [p.h, q.h]) for (const t of [0, Math.PI / 2]) { const c = Math.cos(h + t), s = Math.sin(h + t), d = Math.abs(dx * c + dy * s); let r = m; for (const k of [p.h, q.h]) r += HL * Math.abs(Math.cos(k) * c + Math.sin(k) * s) + HW * Math.abs(-Math.sin(k) * c + Math.cos(k) * s); if (d > r) return false; } return true; };
export const touches = BIAS;
/** a long bus is two bodies on one way, the second a place behind the first */
const hit = (p, q, m = 0) => BIAS(p, q, m) || (p.tail && BIAS(p.tail, q, m)) || (q.tail && BIAS(p, q.tail, m)) || (p.tail && q.tail && BIAS(p.tail, q.tail, m));
export const meet = hit;
const set = c => { place(c.w, c.s, c); if (c.tail) place(c.w, c.s - PITCH, c.tail); return c; }, twin = c => (c.tail ? { ...c, tail: { ...c.tail } } : { ...c }), size = c => (c.tail ? 2 : 1), out = c => c.w.free + (c.tail ? PITCH : 0);
export const HINT = 3, PUSH = 2; // a car kept waiting sounds its horn this long before it goes by itself, and looks this long for a gap before it goes all the same
export const EARLY = .35; // without lights: how much too early a touch may be
export const LATE = 16, WARN = 2.6; // seconds an ambulance has; seconds a crossing of walkers or a closing is told beforehand
const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const P = {};

/** a round of a stage. st: { seed, cars, start: how many stand there at once, gap: [first, last] seconds between cars, streets: weights, kinds: weights, rush: part of the cars that do not stop by themselves } */
export class Round {
  constructor(st, seed = st.seed) {
    this.st = st; this.t = 0; this.cars = []; this.id = 0; this.passed = 0; this.gone = 0; this.lives = st.lives ?? LIVES; this.points = 0; this.over = [0, 0, 0, 0]; this.wait = [[], [], [], []]; this.last = [-9, -9, -9, -9]; this.end = null; this.events = []; this.best = 0; this.clear = new Float32Array(8).fill(1); this.flip = new Float32Array(8).fill(9); this.turn = 0; this.arm = new Float32Array(8); this.gates = []; this.gateAt = 0; this.bells = (st.bells || []).slice(); this.hit50 = 0; this.patience = st.patience ?? (st.plan ? Infinity : 12); this.roll = st.endless ? rng(seed) : null; this.gatePlan = (st.gates || []).slice(); this.plan = st.plan ? st.plan.map(c => ({ ...c })) : st.endless ? [] : schedule(st, seed); if (st.endless) this.feed(); this.total = st.endless ? Infinity : this.plan.length; this.next = 0;
    while (this.next < this.plan.length && this.plan[this.next].t <= 0) this.enter(this.plan[this.next++], true); for (let i = 0; i < 8; i++) this.look(i);
  }
  /** the stage without an end: a stretch of twelve seconds at a time, each a little fuller than the one before. New things come one after another */
  feed() {
    const r = this.roll, n = this.leg = (this.leg ?? -1) + 1, T = n * 12, h = 1 - Math.exp(-n / 9), pick = () => Math.floor(r() * 4), one = (a, t) => ({ a, t, pick: r() < .5 ? 1 : 0, turn: r() < .3 + .2 * h, k: Math.floor(r() * (n < 2 ? 2 : 4)) }), L = [];
    if (!n) [3, 2, 2, 3].forEach((k, a) => { for (let i = 0; i < k; i++) L.push(one(a, 0)); });
    for (let t = T + 1.2; t < T + 12; t += (2.1 - .75 * h) * (.7 + .6 * r())) L.push(one(pick(), t)); const a = pick(), m = Math.round((a % 3 ? .72 : 1) * (4 + 7 * h)), g = .85 - .35 * h; for (let i = 0; i < m; i++) L.push(one(a, T + 3 + i * g)); if (n > 7) { const b = (a + 1 + Math.floor(r() * 3)) % 4, m = Math.round((b % 3 ? .6 : .85) * (2 + 7 * h)); for (let i = 0; i < m; i++) L.push(one(b, T + 7 + i * g)); }
    const free = L.filter(c => c.t > 0), any = () => free[Math.floor(r() * free.length)]; if (n >= 2) { const c = any(); c.rush = true; c.k = r() < .5 ? 0 : 1; } if (n >= 4) for (let i = 0; i < (n > 9 ? 2 : 1); i++) { const c = any(); if (!c.rush) { c.long = true; c.k = 2; } }
    if (n >= 6 && n % 3 === 0) this.gatePlan.push([T + 6, 'walk', r() < .5 ? 0 : 3, 4.4]); if (n >= 8 && n % 3 === 1) this.gatePlan.push([T + 6, 'shut', pick(), 6]); if (n >= 10 && n % 3 === 2) L.push({ ...one(pick(), T + 5), k: 4, amb: true });
    L.sort((p, q) => p.t - q.t); this.plan.push(...L); this.fed = T + 12;
  }
  lane(a, l) { return this.cars.filter(c => c.a === a && c.l === l && c.st === 'in').sort((p, q) => q.s - p.s); }
  count(a) { let n = this.wait[a].length; for (const c of this.cars) if (c.a === a && c.st === 'in') n += size(c); return n; }
  /** a car comes into its street: where fewer stand, unless it is told which lane */
  enter(p, fast) {
    const n = [0, 1].map(l => this.cars.reduce((n, c) => n + (c.a === p.a && c.l === l && c.st === 'in' ? size(c) : 0), 0)), room = l => n[l] + (p.long ? 2 : 1) <= ROWS[p.a]; let l = p.l ?? (n[0] === n[1] ? p.pick : n[0] < n[1] ? 0 : 1); if (!room(l)) l = p.l === undefined && room(1 - l) ? 1 - l : -1; if (l < 0) return false;
    const tail = Math.min(1e9, ...this.cars.filter(c => c.a === p.a && c.l === l && c.st !== 'bump' && c.s < c.w.line + 10).map(c => c.s - (c.tail ? PITCH : 0))); if (!fast && tail < PITCH + 8) return false;
    const w = way(p.a, l, p.b ?? exits(p.a, l)[p.turn ? 1 : 0]), c = { id: ++this.id, a: p.a, l, b: w.b, k: p.k, w, s: fast ? w.line - n[l] * PITCH : 0, v: fast ? 0 : COME, st: 'in', held: false, rush: !!p.rush, wet: !!this.st.wet, age: 0, together: 1, wasIn: false, clearOf(q) { const p = this.s - (this.tail ? PITCH : 0) - LEN / 2; return (q.a !== this.w.b || p > this.w.free - 6) && (q.kind !== 'walk' || q.a !== this.w.a || p > this.w.line + 31); }, x: 0, y: 0, h: 0 }; if (p.long) c.tail = { x: 0, y: 0, h: 0 }; if (p.amb) c.due = LATE; set(c); this.cars.push(c); if (c.due) this.events.push({ e: 'amb', c }); this.last[p.a] = this.t; if (c.rush) this.events.push({ e: 'rush', c }); return true;
  }
  /** the first car of a lane, when it is near enough to be sent */
  front(a, l) { let f = null; for (const c of this.cars) if (c.a === a && c.l === l && c.st === 'in' && (!f || c.s > f.s)) f = c; return f && f.s > f.w.line - 34 ? f : null; }
  send(a, l) { const c = this.front(a, l); if (!c || this.end) return null; c.st = 'go'; c.age = 0; c.v = Math.max(c.v, KICK); this.events.push({ e: 'go', c }); this.look(a * 2 + l); for (let i = 0; i < 8; i++) this.look(i); return c; }
  /** what bars the way of a car: walkers before its street or before the one it goes to, or a street that is closed to those who go in */
  barred(w) { for (const q of this.gates) if (q.on && (q.a === w.b || (q.kind === 'walk' && q.a === w.a))) return q; return null; }
  /** walkers and closings: first told, then no new car is let through, and they begin when the last one has passed */
  gate(dt) {
    while (this.gateAt < this.gatePlan.length && this.gatePlan[this.gateAt][0] - WARN <= this.t) { const [, kind, a, len] = this.gatePlan[this.gateAt++]; if (this.gates.some(q => q.a === a)) continue; this.gates.push({ kind, a, len, pre: WARN, on: false, open: false, t: 0, way: this.gateAt & 1 ? 1 : -1 }); this.events.push({ e: 'gate', q: this.gates.at(-1) }); }
    let was = false; for (const q of this.gates) { if (q.pre > 0) { if ((q.pre -= dt) <= 0) { q.on = true; was = true; } continue; } if (!q.open) { if (!this.cars.some(c => c.st !== 'in' && c.st !== 'done' && !c.clearOf(q))) { q.open = true; this.events.push({ e: 'shut', q }); } else continue; } if ((q.t += dt) >= q.len) { q.over = true; was = true; this.events.push({ e: 'free', q }); } }
    if (was) { this.gates = this.gates.filter(q => !q.over); for (let i = 0; i < 8; i++) this.look(i); }
  }
  /** a finger falls on a lane. Green goes at once. When the light turned as the finger came down, the car waits a moment for its way; one that has long been red goes all the same, at the player's risk. blind: no light was shown. A touch that is a little early is forgiven: the driver waits a moment for the gap, and then goes all the same */
  touch(a, l) { const i = a * 2 + l, c = this.front(a, l); if (!c || this.end || c.rush) return null; const q = this.barred(c.w); if (q) { this.events.push({ e: 'barred', q, c }); return 'barred'; } const shown = this.clear[i], since = this.flip[i]; this.look(i); if (this.clear[i]) return this.send(a, l); if (this.st.blind) { if (!(this.arm[i] > 0)) this.arm[i] = EARLY; return 'wait'; } if (shown || since < .28) { this.arm[i] = .45; return 'wait'; } return this.send(a, l); }
  hold(c, v) { if (c.held !== v) { c.held = v; if (v && c.v > 40) this.events.push({ e: 'brake', c }); } }
  /** pairs that will bump whether or not another car joins them */
  doomed() { if (this.dt_ === this.t && this.set_ && this.nb_ === this.nb()) return this.set_; const S = new Set(), L = this.alive().map(c => { const q = twin(c); if (q.st === 'in') q.st = 'go'; return q; }); if (L.length > 1) for (let t = 0; t < 2.3; t += 1 / 30) { drive(L, 1 / 30, true); for (let p = 0; p < L.length; p++) for (let q = p + 1; q < L.length; q++) if (L[p].st !== 'done' && L[q].st !== 'done' && hit(L[p], L[q], 1.6)) S.add(L[p].id * 1000 + L[q].id); } this.dt_ = this.t; this.nb_ = this.nb(); return this.set_ = S; }
  nb() { let n = 0; for (const c of this.cars) if (c.st === 'go') n++; return n; }
  alive() { return this.cars.filter(c => c.st === 'go' || c.st === 'bump' || (c.rush && c.st === 'in' && !this.barred(c.w) && !this.cars.some(q => q !== c && q.a === c.a && q.l === c.l && q.st === 'in' && q.s > c.s))); }
  /** would the first car of this lane pass now without a bump? The crossing is played on for two seconds with it */
  /** what is left of a car's patience. No two have the same, so that they do not all lose it at once */
  waits(c) { return this.patience + (c.id * .618 % 1) * 5 - (c.idle || 0); }
  look(i) {
    const f = this.front(i >> 1, i & 1); let v = 1; if (f && this.barred(f.w)) v = 0; else if (f) { const L = this.alive().filter(c => c !== f).map(c => { const q = twin(c); if (q.st === 'in') q.st = 'go'; return q; }), m = twin(f); m.st = 'go'; m.v = Math.max(f.v, KICK); L.push(m); const already = this.doomed(); if (L.length > 1) for (let t = 0; t < 2.3 && v; t += 1 / 30) { drive(L, 1 / 30, true); for (let p = 0; p < L.length && v; p++) for (let q = p + 1; q < L.length; q++) { const c = L[p], e = L[q]; if (c.st !== 'done' && e.st !== 'done' && !(c.st === 'bump' && e.st === 'bump') && hit(c, e, 1.6) && (t === 0 || c === m || e === m || !already.has(c.id * 1000 + e.id))) { v = 0; break; } } if (m.s > out(m) + 40) break; } }
    if (this.clear[i] !== v) { this.clear[i] = v; this.flip[i] = 0; }
  }
  step(dt) {
    if (this.end) { for (const c of this.cars) if (c.st === 'in') c.rush = false; drive(this.cars, dt); this.cars = this.cars.filter(c => c.st !== 'done'); return; }
    this.t += dt; for (let i = 0; i < 8; i++) this.flip[i] += dt; if (this.gates.length || this.gatePlan.length) this.gate(dt); if (this.roll && this.fed - this.t < 6) this.feed(); while (this.bells.length && this.bells[0] - 5 <= this.t) { this.bell = this.bells.shift(); this.events.push({ e: 'bell' }); } if (this.bell && this.t >= this.bell) { this.bell = 0; this.events.push({ e: 'strike' }); }
    while (this.next < this.plan.length && this.plan[this.next].t <= this.t) { const p = this.plan[this.next++]; this.wait[p.a].push(p); }
    for (let a = 0; a < 4; a++) {
      const W = this.wait[a]; if (W.length && this.t - this.last[a] > .32 && this.enter(W[0])) W.shift(); const n = [0, 0]; for (const c of this.cars) if (c.a === a && c.st === 'in') n[c.l] += size(c);
      if (W.length && Math.min(n[0], n[1]) + (W[0].long ? 2 : 1) > ROWS[a]) { if (!this.over[a]) { this.events.push({ e: 'full', a }); this.over[a] = .001; } /* it does not count while nobody could let a car out of it */ const F = [this.front(a, 0), this.front(a, 1)].filter(Boolean); if (!F.length || !F.every(c => this.barred(c.w))) this.over[a] += dt; if (this.over[a] >= FULL) { this.end = { why: 'full', a }; this.events.push({ e: 'lost' }); return; } } else if (this.over[a]) { this.over[a] = 0; this.events.push({ e: 'eased', a }); }
    }
    // a car that is kept waiting at the crossing loses its patience: it sounds its horn, then goes by itself. The time stands while walkers or a closed street keep it
    for (let i = 0; i < 8; i++) { const c = this.front(i >> 1, i & 1); if (!c || c.rush || c.due > 0 || c.v > 3 || c.s < c.w.line - 4 || this.barred(c.w)) continue; c.idle = (c.idle || 0) + dt; const left = this.waits(c); if (left < HINT && !c.warned) { c.warned = true; this.events.push({ e: 'honk', c }); } if (left <= 0) { this.look(i); if (this.clear[i] || left < -PUSH) { c.st = 'go'; c.age = 0; c.v = KICK; c.auto = true; this.events.push({ e: 'self', c }); for (let j = 0; j < 8; j++) this.look(j); } } }
    // those that do not stop go on by themselves when none stands before them
    for (const c of this.cars) if (c.rush && c.st === 'in' && c.s > c.w.line - 24 && !this.barred(c.w) && !this.cars.some(q => q !== c && q.a === c.a && q.l === c.l && q.st === 'in' && q.s > c.s)) { c.st = 'go'; c.age = 0; }
    for (const c of this.cars) c.bar = c.rush && c.st === 'in' && !!this.barred(c.w); drive(this.cars, dt);
    const go = this.cars.filter(c => c.st === 'go'), inside = go.filter(c => c.s > c.w.line + 14 && c.s < out(c)); for (const c of inside) { c.together = Math.max(c.together, inside.length); c.wasIn = true; }
    for (let i = 0; i < go.length; i++) for (let j = i + 1; j < go.length; j++) if (go[i].st === 'go' && go[j].st === 'go' && hit(go[i], go[j])) this.bump(go[i], go[j]);
    for (const c of this.cars) {
      if (c.st === 'go' && c.wasIn && !c.paid && c.s >= out(c)) { c.paid = true; this.passed++; this.gone++; const v = c.auto ? 0 : 10 * c.together + (c.due > 0 ? 50 : 0); if (c.due > 0) this.events.push({ e: 'saved', c }); c.due = 0; if (this.st.endless && this.passed % 50 === 0 && this.lives < LIVES) { this.lives++; this.events.push({ e: 'heart' }); } this.points += v; this.best = Math.max(this.best, c.together); this.events.push({ e: 'pass', c, n: c.together, v }); }
      if (c.st === 'bump' && (c.age += dt) > FREEZE) c.st = 'done';
      if (c.due > 0 && c.st !== 'bump' && !(c.st === 'in' && this.barred(c.w)) && (c.due -= dt) <= 0) { c.due = 0; this.lives--; this.events.push({ e: 'late', c }); this.lastHurt = 'late'; }
    }
    this.cars = this.cars.filter(c => c.st !== 'done'); this.look(this.turn = (this.turn + 1) % 8); for (let i = 0; i < 8; i++) if (this.arm[i] > 0) { this.arm[i] -= dt; this.look(i); if (this.clear[i]) { this.arm[i] = 0; this.send(i >> 1, i & 1); } else if (this.arm[i] <= 0) if (this.st.blind) { const c = this.send(i >> 1, i & 1); if (c) this.events.push({ e: 'risk', c }); } else this.events.push({ e: 'kept', a: i >> 1, l: i & 1 }); }
    if (this.lives <= 0) { this.end = { why: this.lastHurt || 'bump' }; this.events.push({ e: 'lost' }); } else if (this.gone >= this.total) { this.end = { why: 'won' }; this.events.push({ e: 'won' }); }
  }
  bump(p, q) { const x = (p.x + q.x) / 2, y = (p.y + q.y) / 2; for (const c of [p, q]) { c.st = 'bump'; c.age = 0; c.v = 0; c.held = false; const d = Math.hypot(c.x - x, c.y - y) || 1; c.px = (c.x - x) / d; c.py = (c.y - y) / d; c.due = 0; this.gone += c.paid ? 0 : 1; } this.lives--; this.lastHurt = 'bump'; this.events.push({ e: 'bump', x, y, p, q }); }
}
/** every car goes a little further: it slows for the one before it, for its line, and for what lies in its way */
export function drive(cars, dt, guess) {
  for (const c of cars) {
    if (c.st === 'bump' || c.st === 'done') { if (guess && c.st === 'bump' && (c.age += dt) > FREEZE) c.st = 'done'; continue; }
    const w = c.w; let stop = 1e9, top = TOP[c.k];
    if (c.st === 'in') { top = COME; if (!c.rush || c.bar) stop = w.line; for (const q of cars) if (q !== c && q.a === c.a && q.l === c.l && q.st !== 'done' && q.s > c.s && q.s - (q.tail ? PITCH : 0) < w.line + PITCH + 30) stop = Math.min(stop, q.s - PITCH * size(q)); if (c.rush && stop > 1e8) top = 96; }
    else {
      if (c.rush) top = 100; c.age += dt; const reach = 40 + c.v * c.v / (2 * SOFT) + 8;
      for (const o of cars) { if (o === c || o.st === 'in' || o.st === 'done') continue; for (let e = 0; e < size(o); e++) { const q = e ? o.tail : o; const dx = q.x - c.x, dy = q.y - c.y; if (dx * dx + dy * dy > (reach + 20) ** 2) continue; for (let u = 10; u <= reach; u += 6) { place(w, c.s + u, P); const ex = q.x - P.x, ey = q.y - P.y; if (ex * ex + ey * ey < 200 && (o.st === 'bump' || near(P.h, q.h) < .62)) { stop = Math.min(stop, c.s + u - PITCH + 4); break; } } } }
    }
    const gap = stop - c.s, want = c.held ? 0 : gap > 1e8 ? top : gap <= 0 ? 0 : Math.min(top, Math.sqrt(2 * SOFT * .82 * gap)), d = want - c.v; /* on a wet street a car that a finger stops slides on a little */ c.v += Math.max(-(c.held ? (c.wet ? 230 : 760) : HARD) * dt, Math.min((c.st === 'in' ? 190 : PULL[c.k]) * dt, d)); if (c.v < .5 && want < .5) c.v = 0; let go = c.v * dt; if (gap < 1e8 && gap >= 0) go = Math.min(go, gap); const was = c.s; c.s += go; set(c); if (go) for (const q of cars) if (q.st === 'bump' && hit(c, q, 1)) { const D = () => Math.min(Math.hypot(c.x - q.x, c.y - q.y), q.tail ? Math.hypot(c.x - q.tail.x, c.y - q.tail.y) : 1e9), n = D(), s = c.s; c.s = was; set(c); if (n < D() || c.tail) { c.v = 0; break; } c.s = s; set(c); } if (c.s - (c.tail ? PITCH : 0) >= w.end) c.st = 'done';
  }
}
/** what is under a finger: { hold: a car that moves } or { send: [street, lane] }. r: how much wider than the car a finger may fall */
export function under(R, x, y, r = 13) {
  const off = (c, x, y) => { const dx = x - c.x, dy = y - c.y, q = Math.cos(c.h), s = Math.sin(c.h), u = Math.max(0, Math.abs(dx * q + dy * s) - LEN / 2), v = Math.max(0, Math.abs(-dx * s + dy * q) - WID / 2); return Math.hypot(u, v); };
  let car = null, dc = r + .01; for (const c of R.cars) { if (c.st !== 'go' || (c.age < .4 && !c.rush && !c.auto)) { if (!(c.rush && c.st === 'in' && c.v > 20)) continue; } const b = place(c.w, c.s - c.v * .1, {}), d = Math.min(off(c, x, y), off(b, x, y), c.tail ? off(c.tail, x, y) : 1e9); if (d < dc) { dc = d; car = c; } }
  let lane = null, dl = 1e9; for (let a = 0; a < 4; a++) { const [dx, dy] = DIR[a], out = dx ? (x - edge[a]) * dx : (y - edge[a]) * dy; if (out < -4) continue; for (let l = 0; l < 2; l++) { const f = R.front(a, l); if (!f) continue; const q = laneAt(a, l), side = [-1, 1, -1, 1][a], e = ((dx ? y : x) - q) * side, half = (dx ? LY : LX) / 2; /* e: towards the kerb */ if (l ? e > half + 1 || e < -half - 12 : e < -half - 1 || e > half + 22) continue; const d = Math.min(off(f, x, y), f.tail ? off(f.tail, x, y) : 1e9); if (d < dl) { dl = d; lane = [a, l]; } } }
  if (car && !(lane && dl <= dc)) return { hold: car }; return lane ? { send: lane } : null;
}
/** when each car comes and whence: the same for a stage every time it is opened. A stage is a thin steady flow (streets, gap) and waves upon it: [second, street, how many, seconds between them] */
export function schedule(st, seed) {
  const r = rng(seed), pick = w => { let v = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((v -= w[i]) < 0) return i; return w.length - 1; }, L = [], one = (a, t) => ({ a, t, pick: r() < .5 ? 1 : 0, turn: r() < (st.turns ?? .45), k: pick(st.kinds) }); let was = -1, t = st.first ?? 1.5; const from = [0, 0, 0, 0], sum = (st.streets || [1, 1, 1, 1]).reduce((a, b) => a + b, 0);
  (st.start || []).forEach((n, a) => { for (let i = 0; i < n; i++) L.push(one(a, 0)); });
  // the street that is most behind its share is the likeliest, so that none is forgotten and none is flooded
  for (let i = 0; i < (st.flow || 0); i++) { const a = pick((st.streets || [1, 1, 1, 1]).map((w, a) => Math.max(0, w / sum * (i + 1.6) - from[a]) ** 2 * (a === was ? .35 : 1))); from[a]++; was = a; L.push(one(a, t)); t += st.gap * (.6 + .8 * r()); }
  for (const [at, a, n, gap] of st.waves || []) for (let i = 0; i < n; i++) L.push(one(a, at + i * gap));
  // long buses: every so many-th car, never where it would find no room at the start
  if (st.long) { let k = 0; L.forEach((c, i) => { if (c.t > 0 && (i + 2) % st.long === 0) { c.long = true; c.k = 2; k++; } }); }
  for (const [at, a] of st.amb || []) L.push({ ...one(a, at), k: 4, amb: true });
  for (const at of st.bells || []) for (let i = 0; i < (st.toll || 3) * 4; i++) L.push(one([0, 1, 3, 2][i % 4], at + .2 + (i >> 2) * .9 + (i % 4) * .12));
  L.sort((p, q) => p.t - q.t);
  // now and then one that does not stop by itself, never two near each other
  let last = -9; const F = L.filter(c => c.t > 4 && !c.long && !c.amb); if (st.rush) F.forEach((c, i) => { if (c.t - last > 6 && i % 3 === 1 && F.length - i > 2 && last < 1e8) { let n = 0; for (const q of L) if (q.rush) n++; if (n < st.rush) { c.rush = true; c.k = r() < .5 ? 0 : 1; last = c.t; } } });
  return L;
}
