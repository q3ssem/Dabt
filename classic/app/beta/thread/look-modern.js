// The weaver's room, painted: a loom that holds the cloth, a ruler with the mark to reach, and the strips on the table.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as ink from '../../engines/ink/1.js';
import * as paint from '../../engines/ink/2.js';
const { box, keep, set } = ink;
/* the cloth on the loom: eight cells to a row, C one cell, X0 the right end where every row begins */
const COLS = 8,
  C = 44,
  GAP = 9,
  X0 = 215 + (COLS * C) / 2;
/** one cell of cloth; its letter names its pattern */
const cell = c =>
  keep('cell' + c, C + 2, C + 2, g => {
    paint.pic(g, 'cell' + c, 0, 0, C, C);
    g.strokeStyle = 'rgba(50,22,8,.8)';
    g.lineWidth = 1.4;
    g.strokeRect(-C / 2 + 0.7, -C / 2 + 0.7, C - 1.4, C - 1.4);
  });
const at = i => [X0 - ((i % COLS) + 0.5) * C, 0 + ((i / COLS) | 0) * (C + GAP) + C / 2];
/** a strip lying by itself, its beginning on the right, with threads at both ends */
const strip = b =>
  keep('strip' + b, b.length * C + 34, C + 16, g => {
    const w = b.length * C;
    ink.soft(g, box(-w / 2, -C / 2, w, C, 2), { x: 3, y: 5, blur: 5, a: 0.45 });
    paint.pic(g, 'endl', -w / 2 - 2.5, 0, 25, C - 3);
    paint.pic(g, 'endr', w / 2 + 2.5, 0, 25, C - 3);
    [...b].forEach((c, i) => set(g, cell(c), w / 2 - (i + 0.5) * C, 0));
  });
const most = st => st.strips.join('').length,
  rows = st => Math.ceil(most(st) / COLS),
  top = st => 302 - (rows(st) * (C + GAP) - GAP) / 2,
  HOME = i => [i % 2 ? 112 : 318, 528 + ((i / 2) | 0) * 61];

function scene(g, b, api) {
  const st = api.st,
    T = top(st),
    n = most(st),
    unit = 368 / n;
  paint.ground(g, b, api.night);
  // the places the cloth may take: as many as the mark allows, and past it in another colour
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i),
      past = i >= st.target;
    paint.pic(g, past ? 'over' : 'slot', x, y + T, C - 2, C - 2, { a: past ? 0.62 : 0.9 });
  }
  // the ruler, its divisions and the mark
  for (let i = 0; i <= n; i++) {
    const x = 399 - i * unit;
    ink.pen(
      g,
      [
        [x, 429],
        [x, 429 + (i % 5 ? 8 : 14)]
      ],
      { w: i % 5 ? 1.3 : 2, shut: false, by: 0.1 }
    );
    if (i % 5 === 0 && i && Math.abs(i - st.target) > 2.4) ink.text(g, i, x, 455, 17);
  }
  const mark = 399 - st.target * unit;
  paint.pic(g, 'limit', mark, 449, 34, 50);
  ink.text(g, st.target, mark, 450, 17, '#fff6df');
  // where each strip lies on the table
  st.strips.forEach((q, i) => {
    const [x, y] = HOME(i);
    ink.trace(g, box(x - (q.length * C) / 2 - 4, y - C / 2 - 2, q.length * C + 8, C + 4, 6));
    g.fillStyle = 'rgba(30,12,4,.3)';
    g.fill();
  });
}
function make(api) {
  const { snd } = api;
  let hold = null,
    fly = [],
    shown = 0,
    glow = null,
    asked = '',
    n = 0,
    mark = 0,
    beat = {},
    flash = [];
  const put = i => {
    snd.cut('dull', { len: 0.2, vol: 0.5, rate: 1.2 });
    snd.cut('scrape', { len: 0.22, vol: 0.2, rate: 1.7 });
    const k = R.lies(api.st, [...api.s, i]).pop();
    api.commit(R.apply(api.st, api.s, i));
    if (k[1]) {
      flash.push({ a: k[0], n: k[1], t: 1 });
      snd.tone(523, 0.3, 0.1, 0.08);
    }
    if (!api.over && !api.busy && api.s.length === api.st.strips.length) {
      snd.tone(170, 0.4, 0.14);
      api.say(api.word('long'), 4200);
    }
  };
  const go = (i, x, y) => {
    glow = null;
    const [a] = R.lies(api.st, [...api.s, i]).pop();
    fly.push({ i, x, y, a, t: 0 });
    api.wake();
  };
  const spot = (a, l) => {
    const [x, y] = at(a);
    return [x - ((Math.min(l, COLS - (a % COLS)) - 1) * C) / 2, y + top(api.st)];
  };
  return {
    get idle() {
      return !hold && !fly.length;
    },
    home: HOME,
    sync(fresh) {
      hold = null;
      fly = [];
      glow = null;
      flash = [];
      if (fresh) {
        mark = 0;
        asked = '';
      }
    },
    rush() {
      const f = fly;
      fly = [];
      f.forEach(q => {
        put(q.i);
        q.go?.();
      });
      hold = null;
    },
    down(x, y) {
      this.rush();
      if (api.over) return;
      const i = api.st.strips.findIndex(
        (b, i) => !api.s.includes(i) && Math.abs(HOME(i)[0] - x) < (b.length * C) / 2 + 14 && Math.abs(HOME(i)[1] - y) < 32
      );
      if (i >= 0) {
        const [a, b] = HOME(i);
        hold = { i, dx: a - x, dy: b - y, x: a, y: b, sx: x, sy: y, up: 0 };
        snd.cut('dull', { len: 0.1, vol: 0.2, rate: 1.8 });
      }
    },
    move(x, y) {
      if (hold) {
        hold.x = x + hold.dx;
        hold.y = y + hold.dy - 14;
        if (Math.hypot(x - hold.sx, y - hold.sy) > 9) hold.go = true;
      }
    },
    up(x, y) {
      const h = hold;
      hold = null;
      if (h && (!h.go || h.y < 492)) go(h.i, h.x, h.y);
      else if (h) snd.cut('dull', { len: 0.12, vol: 0.2 });
    },
    tick(dt) {
      let live = !!hold || !!glow;
      for (const q of fly) {
        q.t = Math.min(1, q.t + dt / (api.calm.matches ? 0.08 : 0.42));
        live = true;
      }
      const d = fly.filter(q => q.t >= 1);
      if (d.length) {
        fly = fly.filter(q => q.t < 1);
        d.forEach(q => {
          put(q.i);
          q.go?.();
        });
      }
      const L = R.join(api.st, api.s).length;
      if (Math.abs(L - mark) > 0.01) {
        mark += (L - mark) * Math.min(1, dt * 9);
        live = true;
      } else mark = L;
      flash = flash.filter(f => (f.t -= dt * 1.1) > 0);
      return live || flash.length > 0;
    },
    play(i) {
      return new Promise(r => {
        go(i, ...HOME(i));
        fly[fly.length - 1].go = r;
      });
    },
    glow(m) {
      const k = R.key(api.s);
      n = asked === k ? n + 1 : 1;
      asked = k;
      if (m.back) return api.say(api.word('back', m.back), 4200);
      if (n === 1) return api.say(api.word('think'), 5200);
      api.say(api.word('this'), 2600);
      glow = { i: m.i };
    },
    draw(g, now) {
      const st = api.st,
        nt = api.night,
        T = top(st),
        t = R.join(st, api.s),
        L = R.lies(st, api.s),
        twice = new Set();
      L.forEach(([a, k]) => {
        for (let i = 0; i < k; i++) twice.add(a + i);
      });
      for (let i = 0; i < t.length; i += COLS) {
        const w = Math.min(COLS, t.length - i) * C;
        ink.soft(g, box(X0 - w, T + (i / COLS) * (C + GAP), w, C, 2), { x: 2, y: 3, blur: 4, a: 0.4 });
      }
      [...t].forEach((c, i) => {
        const [x, y] = at(i);
        set(g, cell(c), x, y + T);
        if (i >= st.target) {
          g.strokeStyle = '#d6341e';
          g.lineWidth = 3.4;
          g.strokeRect(x - C / 2 + 2, y + T - C / 2 + 2, C - 4, C - 4);
        }
      });
      // gold stitches where two strips lie on one another
      for (const i of twice) {
        const [x, y] = at(i),
          f = flash.find(f => i >= f.a && i < f.a + f.n);
        g.save();
        g.setLineDash([5, 3.4]);
        g.lineCap = 'round';
        g.lineWidth = 4.6;
        g.strokeStyle = '#3a1d0a';
        g.strokeRect(x - C / 2 + 4, y + T - C / 2 + 4, C - 8, C - 8);
        g.lineWidth = 2.6;
        g.strokeStyle = '#ffd566';
        g.strokeRect(x - C / 2 + 4, y + T - C / 2 + 4, C - 8, C - 8);
        g.restore();
        if (f) ink.glow(g, x, y + T, 46, 0.7 * f.t, '#ffe08a');
      }
      // the slide on the ruler
      {
        const u = 368 / most(st),
          x = 399 - mark * u;
        paint.pic(g, 'mark', x, 417, 21, null, { lift: 2 });
      }
      st.strips.forEach((b, i) => {
        if (api.s.includes(i) || hold?.i === i || fly.some(q => q.i === i)) return;
        const [x, y] = HOME(i);
        if (glow?.i === i) ink.glow(g, x, y, 130, 0.55 + 0.25 * Math.sin(now / 180), '#ffe08a');
        set(g, strip(b), x, y);
        if (nt) {
          g.fillStyle = 'rgba(24,26,66,.16)';
          g.fillRect(x - (b.length * C) / 2, y - C / 2, b.length * C, C);
        }
      });
      for (const q of fly) {
        const p = ink.ease(q.t),
          b = st.strips[q.i],
          [x, y] = spot(q.a, b.length);
        set(g, strip(b), q.x + (x - q.x) * p, q.y + (y - q.y) * p - Math.sin(p * Math.PI) * 26, { s: 1 + 0.08 * Math.sin(p * Math.PI) });
      }
      if (hold) set(g, strip(st.strips[hold.i]), hold.x, hold.y, { s: 1.07 });
    }
  };
}
export default {
  load: paint.load(MAP),
  rev: 1,
  wait: 900,
  sounds: ['dull', 'scrape'],
  color: { day: '#dba36f', night: '#4b3f56' },
  top: 150,
  bottom: 742,
  scene,
  make
};
