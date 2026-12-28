// The printing house, painted: a sheet for the hand beside the sample to match, and carved blocks on the bench.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as ink from '../../engines/ink/1.js';
import * as paint from '../../engines/ink/2.js';
const { INK, wash, box, keep, set } = ink,
  INKS = ['#b5342b', '#2f63a0', '#1f7a5c', '#8a5296', '#d98a1e', '#4a5470', '#a83e6c', '#6b8a2e', '#7a4a34'],
  PAPER = 186;
const SHEET = [
  [113.4, 303.5],
  [317.8, 303.5]
]; // the sheet of the hand on the left, the sample on the right
const FACE = 0.82; // how much of a block is its cut face
/** a square of printed ink */
const inked = (i, u) => keep(['ink', i, u | 0].join(), u + 2, u + 2, g => paint.pic(g, 'i' + i, 0, 0, u, u));
/** what hides a square of the sample; mark: the word for it */
const lid = (u, mark) =>
  keep(['lid', u | 0].join(), u + 8, u + 8, g => {
    paint.pic(g, 'lid', 0, 0, u, null, { lift: 1 });
    ink.text(g, mark, 0, 0, u * 0.62, '#5a3216');
  });
const square = (st, k, p) => {
  const u = PAPER / st.n;
  return [SHEET[k][0] - PAPER / 2 + ((p % st.n) + 0.5) * u, SHEET[k][1] - PAPER / 2 + (((p / st.n) | 0) + 0.5) * u, u];
};
const bench = st => {
  const n = st.m.length,
    col = n <= 4 ? 2 : 3,
    row = Math.ceil(n / col),
    w = 414 / col,
    h = Math.min(312 / row, 138),
    size = Math.min(w - 8, h - 4, 132);
  return {
    size,
    at: i => {
      const r = (i / col) | 0,
        k = Math.min(col, n - r * col);
      return [215 + ((k - 1) / 2 - (i % col)) * w, 642 + (r - (row - 1) / 2) * h];
    }
  };
};
/** a block: a tray of wood with its figure cut in the squares it prints */
const block = (st, i, z) =>
  keep(['bl', st.n, st.m[i].join('.'), i, z | 0].join(), z + 26, z + 26, g => {
    paint.pic(g, 'tray', 0, 0, z, z, { lift: 5 });
    const u = (z * FACE) / st.n,
      o = (-z * FACE) / 2;
    for (let p = 0; p < st.n * st.n; p++) {
      const x = o + ((p % st.n) + 0.5) * u,
        y = o + (((p / st.n) | 0) + 0.5) * u;
      if (st.m[i].includes(p)) paint.pic(g, 's' + i, x, y, u * 0.98, u * 0.98, { lift: 1.5 });
      else {
        g.fillStyle = 'rgba(255,226,176,.28)';
        g.beginPath();
        g.arc(x, y, 1.5, 0, 7);
        g.fill();
      }
    }
  });
function scene(g, b, api) {
  const st = api.st,
    nt = api.night,
    u = PAPER / st.n,
    B = bench(st);
  paint.ground(g, b, nt);
  // six prints on the drying line
  [33.4, 105, 178.2, 250.4, 324, 396.4].forEach((x, i) =>
    paint.pic(g, 'i' + i, x, i === 0 || i === 5 ? 149.5 : 151.5, 21, null, { night: nt ? 0.12 : 0 })
  );
  // the names of the two sheets, and their squares
  SHEET.forEach(([x], k) => {
    const plate = box(x - 46, 412, 92, 25, 6);
    ink.soft(g, plate, { blur: 4 });
    wash(g, plate, k ? '#17605e' : '#e2c48e', { ink: 1.7, n: 3, seed: k });
    ink.text(g, api.word(k ? 'sample' : 'sheet'), x, 425, 16, k ? '#fff6e3' : INK);
  });
  g.strokeStyle = 'rgba(110,74,40,.36)';
  g.lineWidth = 1.1;
  for (const [x, y] of SHEET)
    for (let i = 0; i <= st.n; i++) {
      g.beginPath();
      g.moveTo(x - PAPER / 2 + i * u, y - PAPER / 2);
      g.lineTo(x - PAPER / 2 + i * u, y + PAPER / 2);
      g.moveTo(x - PAPER / 2, y - PAPER / 2 + i * u);
      g.lineTo(x + PAPER / 2, y - PAPER / 2 + i * u);
      g.stroke();
    }
  // where each block lies on the bench
  st.m.forEach((_, i) => {
    const [x, y] = B.at(i);
    ink.trace(g, box(x - B.size / 2 - 2, y - B.size / 2 - 2, B.size + 4, B.size + 4, 12));
    g.fillStyle = 'rgba(40,16,4,.32)';
    g.fill();
  });
}
function make(api) {
  const { snd } = api;
  let hold = null,
    fly = [],
    wet = [],
    glow = null,
    asked = '',
    n = 0;
  const go = (i, x, y) => {
    glow = null;
    fly.push({ i, x, y, t: 0 });
    api.wake();
  };
  const land = q => {
    if (q.done) return;
    q.done = true;
    snd.cut('hit', { len: 0.24, vol: 0.5, rate: 0.7 });
    snd.cut('dull', { at: 0.02, len: 0.22, vol: 0.5, rate: 0.8 });
    wet.push({ i: q.i, t: 1 });
    api.commit(R.apply(api.st, api.s, q.i));
    if (!api.over && !api.busy && api.s.length === api.st.par) api.say(api.word('off'), 4200);
  };
  return {
    get idle() {
      return !hold && !fly.length;
    },
    bench,
    sync() {
      hold = null;
      fly = [];
      wet = [];
      glow = null;
    },
    rush() {
      const f = fly;
      fly = [];
      f.forEach(q => {
        land(q);
        q.go?.();
      });
      hold = null;
    },
    down(x, y) {
      this.rush();
      if (api.over) return;
      const B = bench(api.st),
        i = api.st.m.findIndex(
          (_, i) => !api.s.includes(i) && Math.max(Math.abs(B.at(i)[0] - x), Math.abs(B.at(i)[1] - y)) < B.size / 2 + 5
        );
      if (i >= 0) {
        const [a, b] = B.at(i);
        hold = { i, dx: a - x, dy: b - y, x: a, y: b, sx: x, sy: y };
        snd.cut('dull', { len: 0.1, vol: 0.22, rate: 1.6 });
      }
    },
    move(x, y) {
      if (hold) {
        hold.x = x + hold.dx;
        hold.y = y + hold.dy - 12;
        if (Math.hypot(x - hold.sx, y - hold.sy) > 9) hold.go = true;
      }
    },
    up() {
      const h = hold;
      hold = null;
      if (h && (!h.go || h.y < 462)) go(h.i, h.x, h.y);
    },
    tick(dt) {
      let live = !!hold || !!glow;
      for (const q of fly) {
        q.t = Math.min(1, q.t + dt / (api.calm.matches ? 0.1 : 0.8));
        if (q.t > 0.56) land(q);
        live = true;
      }
      const d = fly.filter(q => q.t >= 1);
      if (d.length) {
        fly = fly.filter(q => q.t < 1);
        d.forEach(q => q.go?.());
      }
      wet = wet.filter(w => (w.t -= dt * 1.4) > 0);
      return live || wet.length > 0;
    },
    play(i) {
      return new Promise(r => {
        go(i, ...bench(api.st).at(i));
        fly[fly.length - 1].go = r;
      });
    },
    glow(m) {
      const k = R.key(api.s);
      n = asked === k ? n + 1 : 1;
      asked = k;
      if (m.back) return api.say(api.word('back', m.back), 4200);
      if (n === 1) return api.say(api.word('think'), 5000);
      glow = { i: n === 2 ? m.last : m.i };
      api.say(api.word(n === 2 && m.last !== m.i ? 'last' : 'this'), 3600);
    },
    draw(g, now) {
      const st = api.st,
        nt = api.night,
        B = bench(st),
        t = R.print(st, api.s),
        u = PAPER / st.n,
        fresh = new Set(wet.map(w => w.i));
      st.t.forEach((v, p) => {
        const [x, y] = square(st, 1, p);
        if (!R.seen(st, p)) set(g, lid(u, api.word('hidden')), x, y);
        else if (v >= 0) set(g, inked(v, u), x, y);
      });
      t.forEach((v, p) => {
        if (v < 0) return;
        const [x, y] = square(st, 0, p);
        set(g, inked(v, u), x, y);
        if (fresh.has(v)) {
          g.fillStyle = `rgba(255,255,255,${0.3 * wet.find(w => w.i === v).t})`;
          g.fillRect(x - u / 2, y - u / 2, u, u);
        }
      });
      if (api.s.length === st.par && !api.over)
        t.forEach((v, p) => {
          if (R.seen(st, p) && v !== st.t[p]) {
            const [x, y] = square(st, 0, p);
            g.strokeStyle = INK;
            g.lineWidth = 4.6;
            g.strokeRect(x - u / 2 + 2.4, y - u / 2 + 2.4, u - 4.8, u - 4.8);
            g.strokeStyle = '#ff6a4a';
            g.lineWidth = 2.6;
            g.strokeRect(x - u / 2 + 2.4, y - u / 2 + 2.4, u - 4.8, u - 4.8);
          }
        });
      st.m.forEach((_, i) => {
        if (api.s.includes(i) || hold?.i === i || fly.some(q => q.i === i)) return;
        const [x, y] = B.at(i);
        if (glow?.i === i) ink.glow(g, x, y, B.size, 0.7 + 0.25 * Math.sin(now / 180), '#ffe28a');
        set(g, block(st, i, B.size), x, y);
        if (nt) {
          ink.trace(g, box(x - B.size / 2, y - B.size / 2, B.size, B.size, 9));
          g.fillStyle = 'rgba(24,26,74,.2)';
          g.fill();
        }
      });
      if (hold?.go && hold.y < 462) {
        g.fillStyle = ink.fade(INKS[hold.i], 0.3);
        g.strokeStyle = INKS[hold.i];
        g.lineWidth = 2;
        for (const p of st.m[hold.i]) {
          const [x, y] = square(st, 0, p);
          g.fillRect(x - u / 2, y - u / 2, u, u);
          g.strokeRect(x - u / 2, y - u / 2, u, u);
        }
      }
      if (hold) set(g, block(st, hold.i, B.size), hold.x, hold.y, { s: 1.06 });
      // to the sheet, down on it, and up again
      for (const q of fly) {
        const [X, Y] = SHEET[0],
          z = PAPER / (B.size * FACE),
          p = q.t,
          k = ink.ease(Math.min(1, p / 0.42)),
          out = Math.max(0, (p - 0.66) / 0.34),
          s = p < 0.42 ? 1 + (z * 1.12 - 1) * k : p < 0.56 ? z * (1.12 - 0.12 * ((p - 0.42) / 0.14)) : z * (1 + out * 0.16);
        set(g, block(st, q.i, B.size), q.x + (X - q.x) * k, q.y + (Y - q.y) * k - Math.sin(k * Math.PI) * 18 - out * 26, { s, a: 1 - out });
      }
    }
  };
}
export default {
  load: paint.load(MAP),
  rev: 1,
  wait: 900,
  sounds: ['hit', 'dull'],
  color: { day: '#7fa39a', night: '#3a4656' },
  top: 140,
  bottom: 800,
  scene,
  make
};
