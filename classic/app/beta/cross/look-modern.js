// The quarter from above at the hour of crossing: painted squares and roads, and cars that go their way beat by beat; below, the hours and a card for every car.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as ink from '../../engines/ink/1.js';
import * as paint from '../../engines/ink/2.js';
const { INK, box, keep, set } = ink;
const CAR = ['#c23b2a', '#2f6fb0', '#4a9145', '#8a5aa6', '#e8a92c', '#3aa39c'];
/* the strip of the hours: x its right end */
const RIB = { x: 392, y: 598, w: 354 };
const NIGHT = '16,20,66';
/** a car from above, its nose up */
const car = i => keep('car' + i, 40, 56, g => paint.pic(g, 'c' + i, 0, 0, null, 46, { lift: 3 }));
/** every road once, whichever way it is driven */
const roads = st => {
  const o = new Map();
  st.routes.forEach(r =>
    r.slice(1).forEach((v, k) => {
      const a = Math.min(v, r[k]),
        b = Math.max(v, r[k]);
      o.set(a + ',' + b, [a, b]);
    })
  );
  return [...o.values()];
};
/** the squares some car passes */
const live = st => st.at.map((_, i) => i).filter(i => st.routes.some(r => r.includes(i))),
  tickX = (st, t) => RIB.x - 14 - ((t + 0.5) * (RIB.w - 10)) / R.beats(st),
  colW = st => 414 / st.routes.length,
  colX = (st, i) => 422 - (i + 0.5) * colW(st);
/** where the squares lie on the painted ground: the map of the stage, stretched over it */
const places = new WeakMap();
const spots = st => {
  if (!places.has(st))
    places.set(
      st,
      st.at.map(([x, y]) => [215 + (x - 216) * 1.07, 345 + (y - 348) * 1.17])
    );
  return places.get(st);
};
/** one painted road from a to b; its light always falls the same way */
function road(g, a, b, night) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    h = 34,
    w = (h * 2560) / 380,
    image = night ? paint.tint('road', night, NIGHT) : paint.art.road;
  const upright = Math.abs(b[0] - a[0]) < 1,
    sign = (upright ? b[1] > a[1] : b[0] > a[0]) ? 1 : -1;
  g.save();
  g.translate(...(sign > 0 ? a : b));
  g.rotate(Math.atan2((b[1] - a[1]) * sign, (b[0] - a[0]) * sign));
  g.fillStyle = 'rgba(50,24,8,.30)';
  g.fillRect(0, -h / 2 + 5, length, h);
  g.beginPath();
  g.rect(0, -h / 2, length, h);
  g.clip();
  for (let x = 0; x < length; x += w - 0.3) g.drawImage(image, x, -h / 2, w, h);
  g.restore();
}
function scene(g, b, api) {
  const st = api.st,
    nt = api.night,
    A = spots(st);
  paint.ground(g, b, nt);
  roads(st)
    .sort((p, q) => p[0] * 3 + p[1] - (q[0] * 3 + q[1]))
    .forEach(([a, z]) => road(g, A[a], A[z], nt ? 0.4 : 0));
  for (const i of live(st)) paint.pic(g, 'n' + i, ...A[i], 84, null, { night: nt ? 0.3 : 0, lift: 4 });
  if (nt) for (const i of live(st)) ink.glow(g, A[i][0], A[i][1], 60, 0.14);
}
function make(api) {
  const { snd } = api;
  let T = 0,
    play = true,
    hold = false,
    sel = -1,
    glow = null,
    asked = '',
    n = 0,
    lap = null,
    heard = -1,
    C = [],
    hop = [],
    rest = 0;
  const end = () => R.beats(api.st) - 1 + 0.9,
    look = () => {
      C = R.clashes(api.st, api.s);
    };
  const stop = () => {
    const l = lap;
    lap = null;
    l?.done();
  };
  const run = () => {
    T = 0;
    heard = -1;
    let done;
    const p = new Promise(r => {
      done = r;
    });
    lap = { p, done };
    play = true;
    api.wake();
    return p;
  };
  const put = (i, v, tag) => {
    sel = i;
    glow = null;
    hop[i] = 1;
    snd.cut('click', { len: 0.2, vol: 0.45, rate: 1 + v * 0.06 });
    api.commit(R.apply(api.st, api.s, [i, v]), tag);
    look();
    const c = C.find(c => c.cars.includes(i));
    if (!C.length) run();
    else if (!api.busy) {
      T = Math.max(0, Math.min(api.s[i], (c || C[0]).t) - 0.6);
      rest = 0;
      heard = -1;
      play = !api.calm.matches;
      if (!play && c) T = c.t;
    }
  };
  /** where a car is at an hour: on the map, or waiting at the edge of its first square, or gone from its last */
  const spot = (i, T) => {
    const st = api.st,
      r = st.routes[i],
      k = T - api.s[i],
      A = spots(st),
      edge = (at, to, j) => {
        const a = Math.atan2(A[at][1] - A[to][1], A[at][0] - A[to][0]) + (i - 2) * 0.32,
          x = A[at][0] + Math.cos(a) * j,
          y = A[at][1] + Math.sin(a) * j;
        return [Math.max(16, Math.min(414, x)), y, a];
      };
    const face = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    if (k < -0.2) {
      const e = edge(r[0], r[1], 58),
        f = Math.max(0, Math.min(1, (k + 1) / 0.8)),
        p = ink.ease(k > -1 ? f : 0);
      return { x: e[0] + (A[r[0]][0] - e[0]) * p, y: e[1] + (A[r[0]][1] - e[1]) * p, a: e[2] - Math.PI / 2, wait: k <= -1, o: 1 };
    }
    const L = r.length - 1;
    if (k >= L + 0.2) {
      const e = edge(r[L], r[L - 1], 62),
        p = Math.min(1, (k - L - 0.2) / 0.7);
      return { x: A[r[L]][0] + (e[0] - A[r[L]][0]) * p, y: A[r[L]][1] + (e[1] - A[r[L]][1]) * p, a: e[2] + Math.PI / 2, o: 1 - p };
    }
    const j = Math.max(0, Math.min(L, Math.floor(k + 1e-6))),
      f = Math.max(0, Math.min(1, (k - j - 0.2) / 0.6)),
      a = A[r[j]],
      b = A[r[Math.min(L, j + 1)]],
      p = j >= L ? 0 : ink.ease(f),
      to = j >= L ? face(A[r[L - 1]], a) : face(a, b),
      was = j ? face(A[r[j - 1]], a) : to,
      turn = Math.min(1, Math.max(0, (k - j + 0.05) / 0.3));
    let d = to - was;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    // it keeps to its side of the road, and goes round the middle of a square
    const way = was + d * turn,
      x = a[0] + (b[0] - a[0]) * p + Math.cos(way) * 7,
      y = a[1] + (b[1] - a[1]) * p + Math.sin(way) * 7,
      c = p < 0.5 ? a : b,
      far = Math.hypot(x - c[0], y - c[1]) || 1,
      m = Math.max(1, 29 / far);
    return { x: c[0] + (x - c[0]) * m, y: c[1] + (y - c[1]) * m, a: way, o: 1 };
  };
  return {
    get idle() {
      return !hold && !lap;
    },
    col: (st, i) => [colX(st, i), 690],
    get clock() {
      return T;
    },
    set clock(v) {
      T = v;
      play = false;
    },
    sync(fresh) {
      stop();
      look();
      glow = null;
      hold = false;
      if (fresh) {
        T = 0;
        heard = -1;
        play = !api.calm.matches;
        sel = -1;
        hop = api.st.routes.map(() => 0);
        asked = '';
      }
    },
    rush() {
      stop();
      hold = false;
    },
    finale() {
      return lap ? lap.p : undefined;
    },
    down(x, y) {
      if (lap || api.over) return;
      if (y > 640) {
        const i = Math.floor((422 - x) / colW(api.st));
        if (i >= 0 && i < api.st.routes.length) put(i, (api.s[i] + 1) % (api.st.lim + 1), 'c' + i);
        return;
      }
      if (y > 588) {
        hold = true;
        this.move(x);
        return;
      }
      play = !play;
      if (play && T >= end() - 0.1) T = 0;
    },
    move(x) {
      if (!hold) return;
      play = false;
      const w = (RIB.w - 10) / R.beats(api.st),
        t = Math.max(0, Math.min(end(), (RIB.x - 14 - x) / w - 0.5));
      const r = Math.round(t);
      if (r !== Math.round(T)) {
        snd.cut('click', { len: 0.08, vol: 0.2, rate: 1.5 });
        heard = r;
      }
      T = Math.abs(t - r) < 0.3 ? r : t;
    },
    up() {
      hold = false;
    },
    tick(dt) {
      let on = !!glow || hold;
      hop = hop.map(h => {
        if (h > 0) on = true;
        return Math.max(0, h - dt * 4);
      });
      if (play || lap) {
        on = true;
        if (rest > 0) {
          rest -= dt;
          if (rest <= 0) {
            T = 0;
            heard = -1;
          }
        } else {
          const c = !lap && C.find(c => Math.abs(c.t - T) < 0.24);
          T += dt * (lap ? 2.5 : c ? 0.3 : 0.95);
          const q = Math.floor(T + 0.02);
          if (q !== heard && q >= 0) {
            heard = q;
            const c = C.find(c => c.t === q);
            if (c && !lap) {
              snd.cut('dull', { len: 0.24, vol: 0.32, rate: 0.7 });
            }
          }
          if (T >= end()) {
            T = end();
            if (lap) {
              stop();
              play = false;
              api.finish();
            } else rest = 0.9;
          }
        }
      }
      return on;
    },
    async play([i, v]) {
      while (api.s[i] !== v) {
        put(i, api.s[i] + 1 > api.st.lim ? 0 : api.s[i] + 1, 'c' + i);
        if (lap && api.s[i] !== v) stop();
        await new Promise(r => setTimeout(r, 170));
      }
    },
    glow(m) {
      const k = R.key(api.s);
      n = asked === k ? n + 1 : 1;
      asked = k;
      if (n === 1) {
        T = m.clash.t;
        play = false;
        glow = { at: m.clash.at };
        return api.say(api.word('think'), 4600);
      }
      sel = m.i;
      glow = { i: m.i };
      api.say(api.word(n === 2 ? 'this' : 'set', m.v), 3600);
    },
    draw(g, now) {
      const st = api.st,
        nt = api.night,
        A = spots(st),
        beat = 0.5 + 0.5 * Math.sin(now / 190),
        q = Math.round(T),
        hot = Math.abs(T - q) < 0.24 ? C.filter(c => c.t === q) : [];
      // the way of the car last touched
      if (sel >= 0 && !api.over) {
        const r = st.routes[sel],
          c = CAR[sel];
        g.save();
        g.lineCap = 'round';
        r.slice(1).forEach((v, k) => {
          const a = A[r[k]],
            z = A[v],
            l = Math.hypot(z[0] - a[0], z[1] - a[1]),
            nx = (-(z[1] - a[1]) / l) * 5,
            ny = ((z[0] - a[0]) / l) * 5,
            u = (z[0] - a[0]) / l,
            w = (z[1] - a[1]) / l,
            P = [a[0] + nx + u * 42, a[1] + ny + w * 42],
            Q = [z[0] + nx - u * 46, z[1] + ny - w * 46];
          for (const [W, col] of [
            [7.5, INK],
            [4.4, ink.mix(c, '#ffffff', 0.25)]
          ]) {
            g.strokeStyle = col;
            g.lineWidth = W;
            g.beginPath();
            g.moveTo(...P);
            g.lineTo(...Q);
            g.stroke();
          }
          ink.trace(g, [
            [Q[0] + u * 7, Q[1] + w * 7],
            [Q[0] - u * 5 - w * 8, Q[1] - w * 5 + u * 8],
            [Q[0] - u * 5 + w * 8, Q[1] - w * 5 - u * 8]
          ]);
          g.fillStyle = ink.mix(c, '#ffffff', 0.25);
          g.fill();
          g.strokeStyle = INK;
          g.lineWidth = 1.6;
          g.stroke();
        });
        const [x, y] = A[r[0]];
        g.strokeStyle = INK;
        g.lineWidth = 7.5;
        g.beginPath();
        g.arc(x, y, 43, 0, 7);
        g.stroke();
        g.strokeStyle = ink.mix(c, '#ffffff', 0.25);
        g.lineWidth = 4.4;
        g.stroke();
        g.restore();
      }
      for (const h of hot) {
        const [x, y] = A[h.at];
        g.fillStyle = `rgba(214,44,24,${0.4 + 0.3 * beat})`;
        g.beginPath();
        g.arc(x, y, 41, 0, 7);
        g.fill();
      }
      if (glow?.at !== undefined) {
        const [x, y] = A[glow.at];
        g.strokeStyle = INK;
        g.lineWidth = 9;
        g.beginPath();
        g.arc(x, y, 44 + 3 * beat, 0, 7);
        g.stroke();
        g.strokeStyle = '#ffd84d';
        g.lineWidth = 5;
        g.stroke();
      }
      // a square that is shut wears the number of its beat, and a bar while it lasts
      for (const [t, at] of st.shut) {
        const [x, y] = A[at],
          k = st.shut.filter(q => q[1] === at && q[0] < t).length;
        if (Math.abs(T - t) < 0.5) {
          g.save();
          g.translate(x, y + 17);
          paint.pic(g, 'bar', 0, 4, 50);
          g.restore();
        }
        const X = x + (x > 380 ? -34 : 34),
          Y = y - 26 + k * 28;
        paint.pic(g, 'closed', X, Y, 28, null, { lift: 2 });
        ink.text(g, t + 1, X, Y, 16, '#fff6e3');
      }
      const P = st.routes.map((_, i) => spot(i, T));
      P.forEach((p, i) => {
        if (p.o <= 0) return;
        const h = hot.find(h => h.cars.includes(i)),
          k = h ? h.cars.indexOf(i) - (h.cars.length - 1) / 2 : 0,
          x = p.x + k * 17,
          y = p.y + (h ? 4 : 0);
        if (nt && !p.wait) {
          g.save();
          g.translate(x, y);
          g.rotate(p.a);
          const l = g.createLinearGradient(0, -16, 0, -52);
          l.addColorStop(0, 'rgba(255,238,170,.6)');
          l.addColorStop(1, 'rgba(255,238,170,0)');
          g.fillStyle = l;
          g.globalAlpha = p.o;
          g.beginPath();
          g.moveTo(-6, -16);
          g.lineTo(-16, -52);
          g.lineTo(16, -52);
          g.lineTo(6, -16);
          g.fill();
          g.restore();
        }
        set(g, car(i), x, y, { r: p.a + k * 0.5, s: p.wait ? 0.82 : 0.95, a: p.o * (p.wait ? 0.9 : 1) });
      });
      for (const h of hot) {
        const [x, y] = A[h.at],
          s = 0.9 + 0.1 * beat;
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        paint.pic(g, 'star', 0, 0, 46, null, { lift: 3 });
        ink.text(g, '!', 0, 0, 23, '#a3281c');
        g.restore();
      }
      // the hours: the first on the right
      const B = R.beats(st),
        u = (RIB.w - 10) / B;
      paint.pic(g, 'strip', RIB.x - RIB.w / 2 + 3, RIB.y + 12, RIB.w + 26, 50, { night: nt ? 0.15 : 0, lift: 3 });
      for (let t = 0; t < B; t++) {
        const x = tickX(st, t),
          c = C.some(c => c.t === t),
          sh = st.shut.filter(q => q[0] === t);
        if (c) {
          ink.trace(g, box(x - u / 2 + 2, RIB.y - 6, u - 4, 36, 6));
          g.fillStyle = '#d2452c';
          g.fill();
        }
        ink.text(g, t + 1, x, RIB.y + 7, 17, '#fff3d8');
        g.fillStyle = '#fff3d8';
        if (sh.length) {
          g.fillStyle = c ? '#ffe08a' : '#d2452c';
          g.fillRect(x - 9, RIB.y + 20, 18, 6);
          g.strokeStyle = INK;
          g.lineWidth = 1.2;
          g.strokeRect(x - 9, RIB.y + 20, 18, 6);
        } else {
          g.beginPath();
          g.arc(x, RIB.y + 23, 2.4, 0, 7);
          g.fill();
        }
      }
      {
        const x = tickX(st, Math.min(T, B - 0.55));
        paint.pic(g, 'frame', x, RIB.y + 12, u + 9, 48);
      }
      // a card for every car, and how long it waits
      const W = colW(st),
        top = 642;
      st.routes.forEach((_, i) => {
        const x = colX(st, i),
          h = hop[i] || 0,
          v = api.s[i],
          bad = C.some(c => c.cars.includes(i));
        if (glow?.i === i) ink.glow(g, x, top + 68, 84, 0.8, '#ffe28a');
        paint.pic(g, sel === i ? 'cardon' : 'card', x, top + 67, Math.min(W - 4, 100), 138, { night: nt ? 0.2 : 0, lift: 3 });
        set(g, car(i), x, top + 38 - Math.sin(h * Math.PI) * 5, { s: 1.2 });
        ink.text(g, v, x, top + 86, 27, INK);
        if (bad) {
          ink.nail(g, x + Math.min(W, 104) / 2 - 13, top + 14, 5.5, '#d2452c');
        }
        const L = st.lim,
          d = Math.min(11, (Math.min(W, 104) - 26) / L);
        for (let k = 0; k < L; k++) {
          const X = x + ((L - 1) / 2 - k) * d;
          g.beginPath();
          g.arc(X, top + 113, d * 0.38, 0, 7);
          g.fillStyle = k < v ? CAR[i] : 'rgba(70,36,14,.2)';
          g.fill();
          g.strokeStyle = INK;
          g.lineWidth = 1.3;
          g.stroke();
        }
      });
    }
  };
}
export default {
  load: paint.load(MAP),
  rev: 1,
  wait: 500,
  manual: true,
  sounds: ['click', 'dull'],
  color: { day: '#e6c48d', night: '#4a4056' },
  top: 104,
  bottom: 784,
  scene,
  make
};
