// The quarter from above: two springs, their water in dug channels, and wooden boards that drop into them.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as paint from '../../engines/ink/2.js';
const { art } = paint;
/* the middle of the board, and the tray the boards wait in */
const MID = [215, 405],
  RACK = { x: 215, y: 702, w: 408, h: 66 },
  INK = '#3a281e',
  TAU = Math.PI * 2;
/** where each place of the stage lies: ux and uy between neighbours, u the smaller of the two */
const lay = st => {
  const ux = st.w > 4 ? 90 : 108,
    uy = Math.min(400 / (st.h - 1), ux * 1.1),
    x0 = MID[0] - ((st.w - 1) * ux) / 2,
    y0 = MID[1] - ((st.h - 1) * uy) / 2;
  return { u: Math.min(ux, uy), ux, uy, xy: p => [x0 + (p % st.w) * ux, y0 + ((p / st.w) | 0) * uy] };
};
const bridge = (st, i) => st.over?.find(o => o[1] === i || o[2] === i);
/** where a board stands in a channel: its middle, or before the bridge; q: how far along the way */
const spot = (st, L, i, q = bridge(st, i) ? 0.25 : 0.5) => {
  const [a, b] = st.ways[i].map(L.xy);
  return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
};
const flat = (st, i) => {
  const [a, b] = st.ways[i];
  return ((a / st.w) | 0) === ((b / st.w) | 0);
};
/* ---------- colours of the water: 0 the first spring, 1 the second, between them it is muddy ---------- */
const DAY = [
    [38, 146, 178],
    [104, 84, 52],
    [206, 74, 48]
  ],
  NIGHT = [
    [70, 186, 222],
    [112, 94, 74],
    [240, 112, 78]
  ];
const tone = (c, nt, a = 1) => {
  const P = nt ? NIGHT : DAY,
    i = c < 0.5 ? 0 : 1,
    k = c < 0.5 ? c * 2 : c * 2 - 1,
    v = [0, 1, 2].map(j => Math.round(P[i][j] + (P[i + 1][j] - P[i][j]) * k));
  return `rgba(${v},${a})`;
};
const wob = (i, n) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
/* a line drawn by hand: a little off the straight, the same way every time */
function strip(g, a, b, w, seed) {
  const n = 5,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy) || 1,
    nx = -dy / l,
    ny = dx / l;
  g.beginPath();
  for (const s of [1, -1])
    for (let j = 0; j <= n; j++) {
      const k = s > 0 ? j / n : 1 - j / n,
        o = s * (w / 2 + wob(seed, j * s) * 1.3);
      const x = a[0] + dx * k + nx * o,
        y = a[1] + dy * k + ny * o;
      j || s < 0 ? g.lineTo(x, y) : g.moveTo(x, y);
    }
  g.closePath();
}
const disc = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
};
const box = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, r);
};
/** makes ready to fill with water of one colour: painted when it is clear or fully muddy, plain while it turns */
const wet = (g, c, nt) => {
  const name = c < 0.02 ? 'water_a' : c > 0.98 ? 'water_b' : Math.abs(c - 0.5) < 0.02 ? 'mud' : null;
  if (name) paint.weave(g, name, 74, nt ? 0.22 : 0);
  else g.fillStyle = tone(c, nt);
};
/* ---------- what never moves: the ground, yards, channels, catches, the tray ---------- */
function scene(g, b, api) {
  const st = api.st,
    L = lay(st),
    nt = api.night,
    night = nt ? 0.42 : 0,
    springOrHouse = p => st.a.includes(p) || st.b.includes(p);
  paint.ground(g, b, nt);
  const size = Math.min(L.ux, L.uy) - 39;
  for (let y = 0; y < st.h - 1; y++)
    for (let x = 0; x < st.w - 1; x++) {
      const [X, Y] = L.xy(y * st.w + x);
      paint.pic(g, 'yard' + ((x * 2 + y * 3 + api.idx) % 6), X + L.ux / 2, Y + L.uy / 2, size, size, { night, lift: 3 });
    }
  st.ways.forEach(way => {
    const [A, B] = way.map(L.xy);
    paint.pic(g, 'channel', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.hypot(B[0] - A[0], B[1] - A[1]), 43, {
      r: Math.atan2(B[1] - A[1], B[0] - A[0]),
      night,
      lift: 3
    });
  });
  for (const p of new Set(st.ways.flat())) if (!springOrHouse(p)) paint.pic(g, 'node', ...L.xy(p), 55, 58, { night, lift: 3 });
  // two catches where a board may stand; none by a channel under stone
  st.ways.forEach((_, i) => {
    if (!R.free(st, i)) return;
    const [x, y] = spot(st, L, i),
      across = flat(st, i);
    for (const side of [-1, 1])
      paint.pic(g, 'catch', across ? x : x + side * 23, across ? y + side * 23 : y, 17, null, {
        r: across ? (side < 0 ? Math.PI : 0) : side < 0 ? Math.PI / 2 : -Math.PI / 2,
        night
      });
  });
  paint.pic(g, 'tray', RACK.x, RACK.y, RACK.w, RACK.h, { night: nt ? 0.25 : 0, lift: 5 });
  // by night a warm light around the springs and the houses
  if (nt)
    for (const p of [...st.a, ...st.b]) {
      const [x, y] = L.xy(p),
        light = g.createRadialGradient(x, y, 6, x, y, 66);
      light.addColorStop(0, 'rgba(255,196,104,.42)');
      light.addColorStop(1, 'rgba(255,196,104,0)');
      g.fillStyle = light;
      g.fillRect(x - 66, y - 66, 132, 132);
    }
}
/* ---------- pictures made once: houses lit and dull, the board by night ---------- */
const kept = new Map();
function dim(n, a, c = '20,26,62') {
  const k = n + a + c;
  let q = kept.get(k);
  if (!q) {
    const i = art[n];
    q = document.createElement('canvas');
    q.width = i.width;
    q.height = i.height;
    const h = q.getContext('2d');
    h.drawImage(i, 0, 0);
    h.globalCompositeOperation = 'source-atop';
    h.fillStyle = `rgba(${c},${a})`;
    h.fillRect(0, 0, q.width, q.height);
    kept.set(k, q);
  }
  return q;
}
const pic = (g, i, x, y, w, h = (w * i.height) / i.width, r = 0) => {
  g.save();
  g.translate(x, y);
  if (r) g.rotate(r);
  g.drawImage(i, -w / 2, -h / 2, w, h);
  g.restore();
};

function make(api) {
  const { snd } = api;
  let st,
    L,
    W = [],
    hold = null,
    fly = [],
    glow = null,
    told = { at: -1, k: '', n: 0, seen: [] },
    stood = new Map(),
    warn = null,
    full = false,
    clock = 0;
  const shut = () => {
    const s = api.s.filter(i => !(hold?.from === i && hold.up));
    return s;
  };
  const used = () => [...new Set(st.ways.flat())];
  /** where each water goes now. It sets out from the spring and comes to each place in its turn */
  function water(first) {
    const s = shut(),
      a = R.reach(st, s, st.a[0]),
      b = R.reach(st, s, st.b[0]);
    if (first) W = [];
    for (const p of used()) {
      const w = (W[p] ||= { c: 0.5, v: 0, wait: 0 }),
        da = a[p],
        db = b[p],
        to = da < 0 && db < 0 ? null : db < 0 ? 0 : da < 0 ? 1 : da === db ? 0.5 : da < db ? 0 : 1;
      const d = Math.min(da < 0 ? 99 : da, db < 0 ? 99 : db);
      w.d = d === 99 ? -1 : d;
      if (first || w.to !== to) {
        w.to = to;
        w.wait = to === null ? 0.25 : first ? 0.1 + d * 0.11 : 0.05 + Math.min(d, 7) * 0.07;
      }
      w.meets = da >= 0 && da === db;
      if (st.a.includes(p)) w.own = da >= 0;
      else if (st.b.includes(p)) w.own = db >= 0;
      w.right = w.own && w.to === (st.a.includes(p) ? 0 : 1);
    }
    api.wake();
  }
  const slots = () => {
    const n = st.par,
      step = Math.min(46, (RACK.w - 74) / n);
    return Array.from({ length: n }, (_, i) => [RACK.x + (i - (n - 1) / 2) * step, RACK.y]);
  };
  const left = () => st.par - api.s.length - (hold && hold.from < 0 && hold.up ? 1 : 0) - fly.filter(f => f.m[0] < 0).length;
  const reachOf = (x, y, r, any) => {
    let best = null,
      d = r;
    st.ways.forEach((_, i) => {
      if (!any && !R.free(st, i)) return;
      for (const q of bridge(st, i) ? [0.25, 0.75] : [0.5]) {
        const [X, Y] = spot(st, L, i, q),
          e = Math.hypot(X - x, Y - y);
        if (e < d) {
          d = e;
          best = i;
        }
      }
    });
    return best;
  };
  const inRack = (x, y, m = 0) => Math.abs(x - RACK.x) < RACK.w / 2 + m && y > RACK.y - RACK.h / 2 - 8 - m;
  const settle = m => {
    if (m[0] === m[1]) return;
    if (m[1] >= 0) {
      stood.set(m[1], 0);
      snd.cut('hit', { len: 0.24, vol: 0.5, rate: 0.72 });
      snd.cut('dull', { at: 0.02, len: 0.2, vol: 0.45, rate: 0.7 });
      const [x, y] = spot(st, L, m[1]);
      api.puff(x, y, 5, api.night ? '150,180,210' : '205,225,230');
    } else snd.cut('dull', { len: 0.2, vol: 0.4, rate: 0.95 });
    api.commit(R.apply(st, api.s, m));
    water();
    if (!api.over && !api.busy && api.s.length === st.par) {
      const a = R.reach(st, api.s, st.a[0]);
      if (a[st.b[0]] >= 0 && !full) {
        full = true;
        api.say(api.word('still'), 3200);
      }
    }
  };
  const send = (m, from) => {
    const S = slots();
    fly.push({
      m,
      t: 0,
      a: from || (m[0] < 0 ? S[Math.max(0, left() - 1)] : spot(st, L, m[0])),
      b: m[1] < 0 ? S[Math.min(st.par - 1, left())] : spot(st, L, m[1]),
      go: null
    });
    snd.cut('dull', { len: 0.14, vol: 0.25, rate: 1.3 });
    api.wake();
  };
  /** three steps of help, and never where a board goes: what is wrong, then which board; or whose water runs through a place */
  function tellOf(h) {
    const k = R.key(api.s);
    if (told.at !== api.idx) told = { at: api.idx, k: '', n: 0, seen: [] };
    if (told.k !== k) {
      told.k = k;
      told.n = 0;
    }
    const n = told.n++;
    if (h.dry.length && (n === 0 || !h.wrong.length)) {
      api.say(api.word('dry'), 3400);
      return { ring: h.dry.slice(0, 1) };
    }
    if (h.wrong.length) {
      if (n === 0) {
        api.say(api.word('stray'), 3400);
        return {};
      }
      api.say(api.word('cutBy'), 3400);
      return { way: h.wrong[0] };
    }
    if (told.seen.length >= 3) {
      api.say(api.word('enough'), 4200);
      return {};
    }
    const p = h.places.find(p => !told.seen.includes(p));
    told.seen.push(p);
    api.say(api.word('node'), 4200);
    return { ring: [p] };
  }
  function up(x, y, end) {
    const h = hold;
    if (!h) return;
    hold = null;
    if (!h.up) {
      if (end) {
        if (h.from >= 0) send([h.from, -1]);
        else if (h.tap !== null && h.tap !== undefined) {
          if (!R.free(st, h.tap)) {
            api.say(api.word('stone'));
            warn = { i: h.tap, t: 1 };
          } else if (left() > 0) send([-1, h.tap]);
          else api.say(api.word('none'));
        }
      }
      api.wake();
      return;
    }
    const to = end ? (h.aim ?? -1) : h.from;
    const m = [h.from, to];
    if (m[0] === m[1]) {
      if (to >= 0) stood.set(to, 0.4);
      snd.cut('dull', { len: 0.16, vol: 0.3 });
      water();
      return;
    }
    settle(m);
  }
  return {
    get idle() {
      return !hold && !fly.length;
    },
    sync(first) {
      st = api.st;
      L = lay(st);
      hold = null;
      fly = [];
      glow = null;
      if (first) {
        stood = new Map();
        full = false;
        if (told.at !== api.idx) told = { at: api.idx, k: '', n: 0, seen: [] };
      }
      water(first);
    },
    rush() {
      const f = fly;
      fly = [];
      for (const q of f) {
        settle(q.m);
        q.go?.();
      }
      if (hold) {
        hold = null;
        water();
      }
    },
    down(x, y) {
      glow = null;
      if (fly.length) this.rush();
      if (api.over) return;
      if (inRack(x, y)) {
        if (left() > 0) hold = { from: -1, x, y, X: x, Y: y, sx: x, sy: y, vx: 0, vy: 0 };
        return;
      }
      const i = reachOf(x, y, L.u * 0.4, true);
      if (i === null) return;
      hold = api.s.includes(i)
        ? { from: i, x, y, X: spot(st, L, i)[0], Y: spot(st, L, i)[1], sx: x, sy: y, vx: 0, vy: 0 }
        : { from: -2, tap: i, sx: x, sy: y };
    },
    move(x, y) {
      if (!hold) return;
      hold.x = x;
      hold.y = y;
      const d = Math.hypot(x - hold.sx, y - hold.sy);
      if (hold.from === -2) {
        if (d > 16) hold = null;
        return;
      }
      if (!hold.up && d > 7) {
        hold.up = true;
        const S = slots();
        if (hold.from < 0) [hold.X, hold.Y] = S[Math.max(0, left())];
        snd.cut('dull', { len: 0.15, vol: 0.3, rate: 1.25 });
        if (hold.from >= 0) water();
      }
      if (hold.up) {
        const aim = inRack(x, y - 34) ? null : reachOf(x, y - 34, L.u * 0.46);
        const ok = aim !== null && (aim === hold.from || !api.s.includes(aim)) ? aim : null;
        if (ok !== null && ok !== hold.aim) snd.cut('dull', { len: 0.08, vol: 0.16, rate: 1.6 });
        hold.aim = ok;
      }
    },
    up(x, y) {
      up(x, y, true);
    },
    tick(dt) {
      clock += dt;
      let live = !api.calm.matches;
      for (const w of W) {
        if (!w) continue;
        if (w.wait > 0) {
          w.wait -= dt;
          live = true;
          continue;
        }
        const v = w.to === null ? 0 : 1;
        if (w.to !== null) {
          if (w.v < 0.05) w.c = w.to;
          const e = w.to - w.c;
          if (Math.abs(e) > 0.004) {
            w.c += e * Math.min(1, dt * 5);
            live = true;
          } else w.c = w.to;
        }
        if (Math.abs(v - w.v) > 0.004) {
          w.v += (v - w.v) * Math.min(1, dt * (v ? 6 : 2.2));
          live = true;
        } else w.v = v;
      }
      for (const [i, t] of stood) {
        const n = t + dt * 3.2;
        live = true;
        if (n >= 1) stood.delete(i);
        else stood.set(i, n);
      }
      if (warn && (warn.t -= dt * 0.8) <= 0) warn = null;
      if (hold?.up) {
        live = true;
        const A = hold.aim !== null && hold.aim !== undefined ? spot(st, L, hold.aim) : null,
          tx = A ? A[0] : hold.x,
          ty = A ? A[1] - 10 : hold.y - 40;
        for (const [k, v, t] of [
          ['X', 'vx', tx],
          ['Y', 'vy', ty]
        ]) {
          hold[v] += (260 * (t - hold[k]) - 27 * hold[v]) * dt;
          hold[k] += hold[v] * dt;
        }
        const flatAim = hold.aim !== null && hold.aim !== undefined ? flat(st, hold.aim) : true,
          r = flatAim ? Math.PI / 2 : 0;
        hold.r = (hold.r ?? Math.PI / 2) + (r - (hold.r ?? Math.PI / 2)) * Math.min(1, dt * 14);
      }
      for (const f of [...fly]) {
        f.t += dt * 2.3;
        live = true;
        if (f.t >= 1) {
          fly.splice(fly.indexOf(f), 1);
          settle(f.m);
          f.go?.();
        }
      }
      if (glow) {
        live = true;
        if (performance.now() - glow.t > 4200) glow = null;
      }
      return live;
    },
    async play(m) {
      await new Promise(go => {
        send(m);
        fly[fly.length - 1].go = go;
      });
    },
    glow(h) {
      glow = { ...tellOf(h), t: performance.now() };
    },
    draw(g) {
      const nt = api.night,
        now = clock * 1000,
        s = shut(),
        side = 19,
        set = new Set(s),
        xy = L.xy,
        home = p => st.a.includes(p) || st.b.includes(p);
      g.lineCap = 'butt';
      const pour = i => {
        const [a, b] = st.ways[i],
          A = xy(a),
          B = xy(b),
          wa = W[a],
          wb = W[b],
          q = bridge(st, i) ? 0.25 : 0.5,
          M = spot(st, L, i, q),
          run = (P, Q, w) => {
            if (w.v < 0.02) return;
            g.globalAlpha = w.v;
            wet(g, w.c, nt);
            strip(g, P, Q, side, i);
            g.fill();
            g.globalAlpha = 1;
          };
        const D = Math.hypot(B[0] - A[0], B[1] - A[1]),
          ux = (B[0] - A[0]) / D,
          uy = (B[1] - A[1]) / D;
        if (set.has(i)) {
          run(A, [M[0] - ux * 5, M[1] - uy * 5], wa);
          run([M[0] + ux * 5, M[1] + uy * 5], B, wb);
        } else if (Math.abs(wa.c - wb.c) < 0.02 && wa.v > 0.98 && wb.v > 0.98) {
          wet(g, wa.c, nt);
          strip(g, A, B, side, i);
          g.fill();
        } else {
          const e = g.createLinearGradient(...A, ...B),
            mix = wa.v > 0.3 && wb.v > 0.3,
            mid = mix ? (wa.c + wb.c) / 2 : wa.v > wb.v ? wa.c : wb.c;
          e.addColorStop(0.18, tone(wa.v > 0.02 ? wa.c : wb.c, nt, wa.v));
          e.addColorStop(0.38, tone(wa.v > 0.02 ? wa.c : wb.c, nt, wa.v));
          e.addColorStop(0.5, tone(mid, nt, (wa.v + wb.v) / 2));
          e.addColorStop(0.62, tone(wb.v > 0.02 ? wb.c : wa.c, nt, wb.v));
          e.addColorStop(0.82, tone(wb.v > 0.02 ? wb.c : wa.c, nt, wb.v));
          g.fillStyle = e;
          strip(g, A, B, side, i);
          g.fill();
        }
        // the run of the water: short light strokes, away from the spring
        g.strokeStyle = nt ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.55)';
        g.lineWidth = 1.7;
        g.lineCap = 'round';
        const go = (P, Q, w, o) => {
          if (w.v < 0.5) return;
          g.setLineDash([7, 17]);
          g.lineDashOffset = (-now / 34) * o + i * 5;
          g.beginPath();
          g.moveTo(P[0] - uy * 3.4, P[1] + ux * 3.4);
          g.lineTo(Q[0] - uy * 3.4, Q[1] + ux * 3.4);
          g.stroke();
          g.lineDashOffset = (-now / 40) * o + i * 9 + 12;
          g.beginPath();
          g.moveTo(P[0] + uy * 3.6, P[1] - ux * 3.6);
          g.lineTo(Q[0] + uy * 3.6, Q[1] - ux * 3.6);
          g.stroke();
          g.setLineDash([]);
        };
        const cut = 21,
          A1 = [A[0] + ux * cut, A[1] + uy * cut],
          B1 = [B[0] - ux * cut, B[1] - uy * cut];
        if (set.has(i) || Math.abs(wa.c - wb.c) > 0.3) {
          go(A1, [M[0] - ux * 13, M[1] - uy * 13], wa, set.has(i) ? 0 : 1);
          go(B1, [M[0] + ux * 13, M[1] + uy * 13], wb, set.has(i) ? 0 : 1);
        } else if (wa.d <= wb.d) go(A1, B1, wa, wa.d === wb.d ? 0 : 1);
        else go(B1, A1, wa, 1);
        g.lineCap = 'butt';
      };
      /** where the two waters meet: mud that turns */
      const mud = (x, y, k) => {
        g.save();
        g.translate(x, y);
        const q = g.createRadialGradient(0, 0, 2, 0, 0, 23);
        q.addColorStop(0, `rgba(84,64,36,${0.95 * k})`);
        q.addColorStop(0.6, `rgba(96,76,44,${0.8 * k})`);
        q.addColorStop(1, 'rgba(96,76,44,0)');
        g.fillStyle = q;
        disc(g, 0, 0, 23);
        g.fill();
        g.rotate(now / 620);
        paint.pic(g, 'swirl', 0, 0, 34, null, { a: k });
        g.restore();
      };
      const top = new Set((st.over || []).map(o => o[1]));
      st.ways.forEach((_, i) => {
        if (!top.has(i)) pour(i);
      });
      for (const p of used()) {
        const w = W[p],
          [x, y] = xy(p);
        if (w.v < 0.02) continue;
        g.globalAlpha = w.v;
        wet(g, w.c, nt);
        home(p) ? box(g, x, y, 44, 44, 13) : disc(g, x, y, 17.4);
        g.fill();
        if (!home(p)) {
          g.strokeStyle = 'rgba(255,255,255,.35)';
          g.lineWidth = 1.5;
          const e = (now / 1900 + p * 0.37) % 1;
          g.globalAlpha = w.v * (1 - e);
          disc(g, x, y, 3 + e * 11);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      // a bridge: a stone back over the lower channel, the upper water on it
      for (const o of st.over || []) {
        const [x, y] = xy(o[0]),
          l = L.u * 0.62;
        g.fillStyle = 'rgba(20,10,4,.42)';
        g.fillRect(x - l / 2, y - 18, l, 44);
        paint.pic(g, 'channel', x, y, l, 43, { night: nt ? 0.42 : 0 });
        pour(o[1]);
      }
      // stone over the channels that take no board
      for (const i of st.stone || []) {
        const [x, y] = spot(st, L, i),
          k = warn?.i === i ? warn.t : 0;
        paint.pic(g, 'cap', x, y, 40, null, { night: nt ? 0.42 : 0, lift: 3 });
        if (k) {
          g.strokeStyle = `rgba(255,200,70,${k})`;
          g.lineWidth = 5;
          box(g, x, y, 42, 42, 6);
          g.stroke();
        }
      }
      // where they meet
      st.ways.forEach(([a, b], i) => {
        if (set.has(i)) return;
        const p = W[a],
          q = W[b],
          k = Math.min(p.v, q.v) * Math.abs(p.c - q.c);
        if (k > 0.55 && p.to !== 0.5 && q.to !== 0.5) mud(...spot(st, L, i, 0.5), k);
      });
      for (const p of used()) if (W[p].meets) mud(...xy(p), W[p].v);
      // springs and houses
      const beat = 0.5 + 0.5 * Math.sin(now / 330);
      for (const [k, T] of [st.a, st.b].entries())
        T.forEach((p, n) => {
          const [x, y] = xy(p),
            w = W[p];
          if (!n) {
            paint.pic(g, k ? 'spring_b' : 'spring_a', x, y, 68, null, { night: nt ? 0.2 : 0, lift: 4 });
            g.strokeStyle = 'rgba(255,255,255,.75)';
            for (const o of [0, 0.5]) {
              const e = (now / 1500 + o) % 1;
              g.globalAlpha = 1 - e;
              g.lineWidth = 2;
              disc(g, x, y, 3 + e * 15);
              g.stroke();
            }
            g.globalAlpha = 1;
            g.fillStyle = 'rgba(255,255,255,.85)';
            disc(g, x, y, 3.4);
            g.fill();
            return;
          }
          const well = w.right && w.wait <= 0,
            i = art[k ? 'home_b' : 'home_a'],
            z = 56;
          if (well) {
            const q = g.createRadialGradient(x, y, 14, x, y, 42);
            q.addColorStop(0, nt ? 'rgba(255,206,110,.85)' : 'rgba(255,236,150,.95)');
            q.addColorStop(1, 'rgba(255,214,120,0)');
            g.fillStyle = q;
            g.fillRect(x - 42, y - 42, 84, 84);
          }
          pic(
            g,
            well
              ? nt
                ? dim(k ? 'home_b' : 'home_a', 0.22)
                : i
              : dim(k ? 'home_b' : 'home_a', nt ? 0.62 : 0.42, nt ? '16,20,48' : '58,50,46'),
            x,
            y,
            z
          );
          if (!w.own) {
            /* its own water does not come here */ g.strokeStyle = tone(k, nt, 0.55 + 0.45 * beat);
            g.lineWidth = 3.6;
            g.setLineDash([9, 7]);
            disc(g, x, y, 37 + beat * 2.5);
            g.stroke();
            g.setLineDash([]);
            g.save();
            g.translate(x, y);
            g.scale(1.15, 1.15);
            g.fillStyle = nt ? '#f2e7cf' : '#fff8e6';
            disc(g, 0, 0, 13);
            g.fill();
            g.strokeStyle = INK;
            g.lineWidth = 2;
            g.stroke();
            g.fillStyle = tone(k, false);
            g.beginPath();
            g.moveTo(0, -9);
            g.bezierCurveTo(3, -4, 6, -1, 6, 3);
            g.arc(0, 3, 6, 0, Math.PI);
            g.bezierCurveTo(-6, -1, -3, -4, 0, -9);
            g.fill();
            g.strokeStyle = INK;
            g.lineWidth = 2.8;
            g.beginPath();
            g.moveTo(-8, 8);
            g.lineTo(8, -8);
            g.stroke();
            g.restore();
          }
        });
      // what a hint has told of a place stays until the stage is left
      const all = told.seen.length ? R.sides(st) : null;
      if (told.at === api.idx)
        for (const p of told.seen) {
          const [x, y] = xy(p);
          g.fillStyle = '#fff6df';
          disc(g, x, y, 9.5);
          g.fill();
          g.strokeStyle = INK;
          g.lineWidth = 1.8;
          g.stroke();
          g.fillStyle = tone(all[p], false);
          disc(g, x, y, 6.2);
          g.fill();
        }
      // boards
      const wood = nt ? dim('plank', 0.24) : art.plank,
        board = (x, y, r, k = 1, lift = 0) => {
          if (lift) {
            g.globalAlpha = 0.3;
            pic(g, dim('plank', 1, '20,10,4'), x + lift * 0.5, y + lift, 54 * k, 22.4 * k, r);
            g.globalAlpha = 1;
          } else {
            g.globalAlpha = 0.45;
            pic(g, dim('plank', 1, '20,10,4'), x + 2, y + 3, 54 * k, 22.4 * k, r);
            g.globalAlpha = 1;
          }
          pic(g, wood, x, y, 54 * k, 22.4 * k, r);
        };
      for (const i of api.s) {
        if ((hold?.up && hold.from === i) || fly.some(f => f.m[0] === i)) continue;
        const t = stood.get(i),
          k = t === undefined ? 1 : 1 + 0.22 * Math.exp(-t * 5) * Math.cos(t * 15);
        board(...spot(st, L, i), flat(st, i) ? Math.PI / 2 : 0, k);
      }
      {
        const S = slots(),
          n = left();
        for (let i = 0; i < n; i++) board(...S[i], Math.PI / 2, 0.98);
      }
      if (glow) {
        const e = 1 + Math.sin(performance.now() / 170) * 0.06;
        g.strokeStyle = '#ffd84d';
        g.lineWidth = 4.5;
        const ring = (x, y, r) => {
          g.strokeStyle = 'rgba(50,24,6,.75)';
          g.lineWidth = 7.5;
          disc(g, x, y, r * e);
          g.stroke();
          g.strokeStyle = '#ffd84d';
          g.lineWidth = 4;
          g.stroke();
        };
        for (const p of glow.ring || []) ring(...xy(p), home(p) ? 38 : 25);
        if (glow.way !== undefined && api.s.includes(glow.way)) ring(...spot(st, L, glow.way), 31);
      }
      for (const f of fly) {
        const t = f.t,
          k = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2,
          h = Math.sin(Math.PI * t),
          r0 = f.m[0] < 0 || flat(st, f.m[0]) ? Math.PI / 2 : 0,
          r1 = f.m[1] < 0 || flat(st, f.m[1]) ? Math.PI / 2 : 0;
        board(f.a[0] + (f.b[0] - f.a[0]) * k, f.a[1] + (f.b[1] - f.a[1]) * k - h * 26, r0 + (r1 - r0) * k, 1 + h * 0.25, 4 + h * 18);
      }
      if (hold?.up) {
        if (hold.aim !== null && hold.aim !== undefined) {
          const [x, y] = spot(st, L, hold.aim);
          g.globalAlpha = 0.5 + 0.2 * beat;
          g.strokeStyle = '#ffe28a';
          g.lineWidth = 5;
          const h = flat(st, hold.aim);
          h ? box(g, x, y, 24, 54, 8) : box(g, x, y, 54, 24, 8);
          g.stroke();
          g.globalAlpha = 1;
        }
        board(hold.X, hold.Y, hold.r ?? Math.PI / 2, 1.28, 14);
      }
    }
  };
}
export default {
  rev: 1,
  sounds: ['hit', 'dull'],
  color: { day: '#ecd9b4', night: '#26294a' },
  top: 164,
  bottom: 740,
  wait: 1700,
  load: paint.load(MAP),
  scene,
  make
};
