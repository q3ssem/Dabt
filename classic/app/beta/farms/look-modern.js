// The valley seen from above, painted: ploughed squares, stone wells with their numbers, and orchards that grow where a piece of land is right.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as ink from '../../engines/ink/1.js';
import * as paint from '../../engines/ink/2.js';
const { INK, wash, pen, box, keep, set } = ink,
  MID = 460;
/** the land on the glass: cx one square across, cy one square down */
const lay = st => {
  const cx = 410 / st.n,
    cy = 461 / st.n,
    x0 = 215 - (st.n * cx) / 2,
    y0 = MID - (st.n * cy) / 2;
  return {
    cx,
    cy,
    x0,
    y0,
    xy: p => [x0 + ((p % st.n) + 0.5) * cx, y0 + (((p / st.n) | 0) + 0.5) * cy],
    at: (x, y) => {
      const X = Math.floor((x - x0) / cx),
        Y = Math.floor((y - y0) / cy);
      return X < 0 || Y < 0 || X >= st.n || Y >= st.n ? -1 : Y * st.n + X;
    }
  };
};
/** a tree of one of the seven kinds, from above */
const tree = k =>
  keep('tree' + k, 64, 64, g => {
    g.fillStyle = 'rgba(24,30,8,.32)';
    g.beginPath();
    g.ellipse(2, 26, 17, 4.5, 0, 0, 7);
    g.fill();
    paint.pic(g, 't' + k, 0, 0, null, 58);
  });
/** a stone well; its number lies on the water */
const stone = n =>
  keep('well' + n, 64, 64, g => {
    paint.pic(g, 'well', 0, 0, 54, null, { lift: 3 });
    ink.text(g, n, 0, 1, n > 9 ? 23 : 26);
  });
function scene(g, b, api) {
  const st = api.st,
    nt = api.night,
    { cx, cy, x0, y0, xy } = lay(st),
    W = st.n * cx,
    H = st.n * cy,
    night = nt ? 0.42 : 0,
    line = { w: 1.8, c: '#5a2f14', a: 0.8, shut: false, by: 0.6 };
  paint.ground(g, b, nt);
  ink.soft(g, box(x0 - 8, y0 - 8, W + 16, H + 16, 8), { x: 2, y: 7, blur: 11, a: 0.5 });
  // ploughed soil, one square light and the next dark, with lines between them
  for (let p = 0; p < st.n * st.n; p++) {
    const X = p % st.n,
      Y = (p / st.n) | 0;
    g.beginPath();
    g.rect(x0 + X * cx - 0.3, y0 + Y * cy - 0.3, cx + 0.6, cy + 0.6);
    paint.weave(g, 'soil' + ((X + Y) % 2), 116, night);
    g.fill();
  }
  for (let i = 0; i <= st.n; i++) {
    pen(
      g,
      [
        [x0 + i * cx, y0],
        [x0 + i * cx, y0 + H]
      ],
      { ...line, seed: i }
    );
    pen(
      g,
      [
        [x0, y0 + i * cy],
        [x0 + W, y0 + i * cy]
      ],
      { ...line, seed: i + 9 }
    );
  }
  st.ponds.forEach(p => paint.pic(g, 'pond', ...xy(p), cx * 0.94, cy * 0.9, { night: nt ? 0.3 : 0, lift: 2 }));
  paint.pic(g, 'frame', 215, 460, 428, 480, { night });
}
/** the ground of an orchard, w by h and c by r squares, with a fence around it; its middle on zero */
function plot(g, w, h, c, r, k, nt) {
  const night = nt ? 0.4 : 0,
    cw = w / c,
    rh = h / r;
  g.beginPath();
  g.roundRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 6);
  paint.weave(g, k % 2 ? 'bloom' : 'grass', 124, night);
  g.fill();
  for (let i = 0; i < c; i++)
    for (const side of [-1, 1]) paint.pic(g, 'fh', -w / 2 + (i + 0.5) * cw, side * (h / 2 - 5), cw + 3, 14, { night, lift: 2 });
  for (let i = 0; i < r; i++)
    for (const side of [-1, 1]) paint.pic(g, 'fv', side * (w / 2 - 5), -h / 2 + (i + 0.5) * rh, 9.5, rh + 3, { night, lift: 2 });
}
function make(api) {
  const { snd } = api;
  let hold = null,
    first = -1,
    grow = new Map(),
    no = null,
    glow = null,
    asked = '',
    n = 0;
  const id = q => q.join();
  const kind = q => (api.st.sol.findIndex(z => id(z) === id(q)) + 1 || (q[0] * 3 + q[1]) % 7) % 7;
  const put = q => {
    api.commit(R.apply(api.st, api.s, q));
  };
  const lay_ = q => {
    const w = R.why(api.st, api.s, q);
    if (w) {
      const c = R.cells(api.st, q),
        k = c.find(p => api.st.wells[p]);
      no = { q, t: 1 };
      snd.cut('dull', { len: 0.2, vol: 0.45, rate: 0.75 });
      api.say(w === 'more' || w === 'less' ? api.word(w, c.length, api.st.wells[k]) : api.word(w), 2600);
      return false;
    }
    grow.set(id(q), 0);
    snd.cut('dull', { len: 0.2, vol: 0.5, rate: 1.1 });
    [0, 0.08, 0.16].forEach((t, i) => snd.tone([392, 494, 587][i], 0.3, 0.09, t));
    glow = null;
    put(q);
    return true;
  };
  return {
    get idle() {
      return !hold;
    },
    lay,
    sync(fresh) {
      hold = null;
      first = -1;
      no = null;
      glow = null;
      if (fresh) {
        grow = new Map();
      }
      api.s.forEach(q => {
        if (!grow.has(id(q))) grow.set(id(q), 1);
      });
    },
    rush() {
      hold = null;
    },
    down(x, y) {
      const p = lay(api.st).at(x, y);
      if (p < 0) {
        first = -1;
        return;
      }
      hold = { a: p, b: p };
    },
    move(x, y) {
      if (!hold) return;
      const L = lay(api.st),
        p = L.at(Math.max(L.x0 + 1, Math.min(L.x0 + api.st.n * L.cx - 1, x)), Math.max(L.y0 + 1, Math.min(L.y0 + api.st.n * L.cy - 1, y)));
      if (p !== hold.b) {
        hold.b = p;
        hold.go = true;
        snd.cut('dull', { len: 0.06, vol: 0.14, rate: 2 });
      }
    },
    up() {
      const h = hold;
      hold = null;
      if (!h) return;
      if (h.go && h.a !== h.b) {
        first = -1;
        lay_(R.tidy(api.st, [h.a, h.b]));
        return;
      }
      const on = api.s.find(q => R.cells(api.st, q).includes(h.a));
      if (on && first < 0) {
        snd.cut('scrape', { len: 0.3, vol: 0.3 });
        grow.delete(id(on));
        glow = null;
        put(on);
        return;
      }
      if (api.st.ponds.includes(h.a)) return api.say(api.word('pond'));
      if (first < 0) {
        first = h.a;
        return;
      }
      const q = R.tidy(api.st, [first, h.a]);
      first = -1;
      if (q[0] !== q[1]) lay_(q);
    },
    tick(dt) {
      let live = !!hold || !!glow;
      for (const [k, v] of grow)
        if (v < 1) {
          grow.set(k, Math.min(1, v + dt * (api.calm.matches ? 9 : 1.5)));
          live = true;
        }
      if (no) {
        live = true;
        if ((no.t -= dt * 1.2) <= 0) no = null;
      }
      return live;
    },
    async play(q) {
      lay_(q);
      await new Promise(r => setTimeout(r, 420));
    },
    glow(m) {
      const k = R.key(api.s);
      n = asked === k ? n + 1 : 1;
      asked = k;
      if (m.bad) {
        glow = { q: m.bad, c: '#e2482c' };
        return api.say(api.word('bad'), 3600);
      }
      const w = R.cells(api.st, m.next).find(p => api.st.wells[p]);
      glow = n === 1 ? { q: [w, w], c: '#ffd84d' } : { q: m.next, c: '#ffd84d' };
      api.say(api.word(n === 1 ? 'think' : 'this'), 4200);
    },
    draw(g, now) {
      const st = api.st,
        nt = api.night,
        { cx, cy, xy } = lay(st),
        beat = 0.5 + 0.5 * Math.sin(now / 190),
        rect = q => {
          const [a, z] = R.tidy(st, q).map(xy);
          return [a[0] - cx / 2, a[1] - cy / 2, z[0] - a[0] + cx, z[1] - a[1] + cy];
        };
      for (const q of api.s) {
        const [x, y, w, h] = rect(q),
          k = kind(q),
          t = grow.get(id(q)) ?? 1,
          C = R.cells(st, q);
        g.save();
        g.globalAlpha = Math.min(1, t * 2.4);
        set(
          g,
          keep(['orch', w | 0, h | 0, k % 2, nt, st.n].join(), w + 10, h + 10, g =>
            plot(g, w, h, Math.round(w / cx), Math.round(h / cy), k, nt)
          ),
          x + w / 2,
          y + h / 2
        );
        g.restore();
        C.forEach((p, i) => {
          if (st.wells[p]) return;
          const [X, Y] = xy(p),
            e = Math.max(0, Math.min(1, t * 2.2 - 0.25 - i / C.length)),
            s = e <= 0 ? 0 : 1 + Math.sin(e * Math.PI) * 0.22 - (1 - e);
          if (s > 0) set(g, tree(k), X, Y + 1, { s: s * Math.min(1.75, cx / 60) });
        });
      }
      for (const p in st.wells) {
        const [X, Y] = xy(+p);
        set(g, stone(st.wells[p]), X, Y, { s: Math.min(1.5, cx / 60) });
      }
      const rope = (q, col, fill, a = 1) => {
        const [x, y, w, h] = rect(q);
        g.save();
        g.globalAlpha = a;
        g.fillStyle = fill;
        g.fillRect(x, y, w, h);
        g.lineJoin = 'round';
        g.lineWidth = 7.5;
        g.strokeStyle = INK;
        g.strokeRect(x + 3, y + 3, w - 6, h - 6);
        g.lineWidth = 4.4;
        g.strokeStyle = col;
        g.strokeRect(x + 3, y + 3, w - 6, h - 6);
        for (const [X, Y] of [
          [x + 3, y + 3],
          [x + w - 3, y + 3],
          [x + 3, y + h - 3],
          [x + w - 3, y + h - 3]
        ])
          ink.nail(g, X, Y, 6, '#c08a4a');
        g.restore();
      };
      if (glow) rope(glow.q, glow.c, 'rgba(255,226,110,.2)', 0.55 + 0.45 * beat);
      if (no) rope(no.q, '#e2482c', 'rgba(214,52,30,.25)', Math.min(1, no.t * 2));
      if (first >= 0) rope([first, first], '#ffe08a', 'rgba(255,236,150,.35)');
      if (hold?.go || (hold && first < 0 && !api.s.some(q => R.cells(st, q).includes(hold.a)))) {
        const q = R.tidy(st, [hold.a, hold.b]),
          [x, y, w, h] = rect(q),
          m = R.cells(st, q).length;
        rope(q, '#ffe9b0', 'rgba(255,250,214,.3)');
        if (m > 1) {
          const X = Math.max(34, Math.min(396, x + w / 2)),
            Y = Math.max(178, y - 30);
          ink.soft(g, ink.oval(X, Y, 23), { blur: 5 });
          wash(g, ink.oval(X, Y, 23), '#17605e', { ink: 2, n: 2 });
          ink.text(g, m, X, Y, 24, '#fff6e3');
        }
      }
    }
  };
}
export default {
  load: paint.load(MAP),
  rev: 1,
  wait: 1300,
  sounds: ['dull', 'scrape'],
  color: { day: '#e0bd84', night: '#4a4358' },
  top: 212,
  bottom: 708,
  scene,
  make
};
