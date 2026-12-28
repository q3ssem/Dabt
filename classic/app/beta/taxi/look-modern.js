// The market taxi, painted: roads between the roofs of the market, people and their houses, and a dashboard with the fuel and the seats.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as ink from '../../engines/ink/1.js';
import * as paint from '../../engines/ink/2.js';
import { rr, clamp, wrap } from '../../engines/lab/2/kit.js';
const INK = '#3a281e',
  TONE = ['#c23b2a', '#2467a6', '#2f8443', '#7a479c', '#d07a12'],
  DASH = 670;
/** where things stand on the board of a stage: c one square across, cy one square down */
export const place = st => {
  const c = Math.min(426 / st.n, 84),
    cy = Math.min(464 / st.m, c * 1.1),
    x0 = 215 - (st.n * c) / 2,
    y0 = 420 - (st.m * cy) / 2;
  return { c, cy, x0, y0, xy: p => [x0 + ((p % st.n) + 0.5) * c, y0 + (((p / st.n) | 0) + 0.5) * cy] };
};
/* the five signs, one to a passenger, so that colour alone never tells them apart */
const SHAPE = [
  (g, r) => g.arc(0, 0, r * 0.86, 0, 7),
  (g, r) => {
    g.moveTo(0, -r);
    g.lineTo(r, r * 0.76);
    g.lineTo(-r, r * 0.76);
    g.closePath();
  },
  (g, r) => g.rect(-r * 0.78, -r * 0.78, r * 1.56, r * 1.56),
  (g, r) => {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.48 : r * 1.12;
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
    }
    g.closePath();
  },
  (g, r) => {
    g.arc(0, 0, r, 0.85, -0.85);
    g.quadraticCurveTo(-r * 0.42, 0, Math.cos(0.85) * r, Math.sin(0.85) * r);
    g.closePath();
  }
];
const shape = (g, i, x, y, r, c = '#fff8e6') => {
  g.save();
  g.translate(x, y);
  g.beginPath();
  SHAPE[i](g, r);
  g.fillStyle = c;
  g.fill();
  g.restore();
};
const disc = (g, i, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = TONE[i];
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.stroke();
  shape(g, i, x, y, r * 0.58);
};
/** a passenger with his sign on him */
const guest = i =>
  ink.keep('guest' + i, 60, 76, g => {
    g.fillStyle = 'rgba(20,10,5,.38)';
    g.beginPath();
    g.ellipse(3, 29, 17, 5, 0, 0, 7);
    g.fill();
    paint.pic(g, 'p' + i, 0, -2, null, 66);
  });
const person = (g, i, x, y, s) => ink.set(g, guest(i), x, y, { s });
/** his house, with the same sign; another picture when he is in */
const hut = (i, done, nt) =>
  ink.keep(['hut', i, done, nt].join(), 74, 74, g => {
    g.fillStyle = 'rgba(20,10,5,.35)';
    g.beginPath();
    g.ellipse(3, 27, 28, 5, 0, 0, 7);
    g.fill();
    if (done) paint.pic(g, 'o' + i, 0, -1, null, 64);
    else paint.pic(g, 'h' + i, 0, -1, null, 62, { night: nt ? 0.1 : 0 });
  });
const house = (g, i, x, y, s, done, nt) => ink.set(g, hut(i, done, nt), x, y, { s });
function scene(g, b, api) {
  const st = api.st,
    nt = api.night,
    { c, cy, x0, y0, xy } = place(st),
    W = st.n * c,
    H = st.m * cy,
    free = [...Array(st.n * st.m).keys()].filter(p => !st.w.includes(p)),
    night = nt ? 0.42 : 0;
  paint.ground(g, b, nt);
  // the road as one shape, `e` wider than its squares: every square, what joins it to the next, and the middle of four
  const lay = (e, r) => {
    const h = c / 2 + e,
      v = cy / 2 + e;
    g.beginPath();
    for (const p of free) {
      const [x, y] = xy(p),
        E = R.side(st, p, 1),
        S = R.side(st, p, 2);
      g.roundRect(x - h, y - v, 2 * h, 2 * v, r);
      if (E >= 0) g.rect(x, y - v, c, 2 * v);
      if (S >= 0) g.rect(x - h, y, 2 * h, cy);
      if (E >= 0 && S >= 0 && !st.w.includes(p + st.n + 1)) g.rect(x, y, c, cy);
    }
  };
  // the pavement under everything, its edge in ink
  g.save();
  g.shadowColor = 'rgba(40,20,8,.5)';
  g.shadowBlur = 9 * g.getTransform().a;
  g.shadowOffsetY = 5;
  rr(g, x0 - 1, y0 - 4, W + 2, H + 8, 13);
  g.fillStyle = INK;
  g.fill();
  g.restore();
  rr(g, x0 + 0.8, y0 - 2.2, W - 1.6, H + 4.4, 11.5);
  paint.weave(g, 'stone', 150, night);
  g.fill();
  // the kerb, a line of ink on both its sides, and the road inside it
  g.save();
  rr(g, x0 + 0.8, y0 - 2.2, W - 1.6, H + 4.4, 11.5);
  g.clip();
  lay(0.4, 12);
  g.fillStyle = INK;
  g.fill();
  lay(-1.2, 11);
  g.fillStyle = nt ? '#857a86' : '#f0dcb2';
  g.fill();
  lay(-4.2, 9);
  g.fillStyle = INK;
  g.fill();
  lay(-5.2, 8.5);
  paint.weave(g, 'road', 150, nt ? 0.46 : 0);
  g.fill();
  g.restore();
  for (const p of st.w) paint.pic(g, 'b' + ((p * 5 + ((p / st.n) | 0) * 3 + api.idx) % 8), ...xy(p), c - 5, cy - 4, { night, lift: 3 });
  if (st.home) paint.pic(g, 'stop', ...xy(st.s), c - 9, cy - 9, { night });
}
const pump = (g, x, y, c) => {
  g.save();
  g.translate(x, y);
  g.fillStyle = c;
  rr(g, -7, -9, 11, 18, 2);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(5, -6);
  g.lineTo(9, -3);
  g.lineTo(9, 5);
  g.quadraticCurveTo(7, 8, 5, 5);
  g.lineTo(5, 0);
  g.stroke();
  g.restore();
};
function make(api) {
  const { snd } = api;
  let road = [0],
    u = 0,
    v = 0,
    a = 0,
    hold = null,
    seen = [],
    hop = [],
    low = false,
    blink = 0,
    help = null,
    asked = '',
    grade = 0,
    mine = false,
    thump = 0,
    level = 1,
    held = 0;
  const undo = document.querySelector('[data-k=undo]');
  const end = () => api.s.length - 1,
    face = i => {
      const st = api.st,
        p = road[i],
        q = road[i + 1];
      if (q !== undefined) for (let d = 0; d < 4; d++) if (R.side(st, p, d) === q) return (d * Math.PI) / 2;
      return null;
    },
    rest = () => {
      for (let d = 0; d < 4; d++) if (R.side(api.st, api.st.s, d) >= 0) return (d * Math.PI) / 2;
      return 0;
    };
  const where = i => {
    const r = R.read(api.st, road, i);
    return api.st.a.map((_, k) => ((r.dn >> k) & 1 ? 2 : (r.on >> k) & 1));
  };
  const lamp = loud => {
    const r = R.read(api.st, api.s),
      w = !R.won(api.st, api.s) && R.need(api.st, r) > r.left;
    if (w && !low && loud) {
      blink = 1;
      snd.tone(196, 0.35, 0.16);
      snd.tone(147, 0.6, 0.16, 0.16);
      api.say(api.word(r.left ? 'low' : 'empty'), 3600);
    }
    low = w;
  };
  const back = () => {
      mine = true;
      undo.click();
      mine = false;
    },
    thud = () => {
      if (thump > 0.4) return;
      thump = 1;
      snd.cut('dull', { len: 0.2, vol: 0.5, rate: 0.7 });
    };
  /** one square. Going straight back with nobody in or out takes the last square back */
  const go = q => {
    const st = api.st,
      s = api.s;
    if (api.over || !R.next(st, s[s.length - 1]).includes(q)) return false;
    help = null;
    if (!api.busy && R.idle(st, s, q)) {
      back();
      return true;
    }
    if (s.length > st.par) {
      thud();
      api.say(api.word('empty'), 3000);
      return false;
    }
    u = Math.min(u, end());
    api.commit(R.apply(st, s, q));
    road = api.s.slice();
    lamp(!api.busy);
    api.wake();
    return true;
  };
  /** the taxi goes after the finger, square by square, on the road only */
  const chase = (x, y) => {
    for (let n = 0; n < 6; n++) {
      const st = api.st,
        p = api.s[end()],
        { c, cy, xy } = place(st),
        [px, py] = xy(p),
        dx = (x - px) / c,
        dy = (y - py) / cy,
        X = Math.abs(dx),
        Y = Math.abs(dy),
        h = X > Y,
        far = Math.max(X, Y),
        near = Math.min(X, Y),
        dh = dx > 0 ? 1 : 3,
        dv = dy > 0 ? 2 : 0;
      if (far < 0.62) return;
      const q = R.side(st, p, h ? dh : dv),
        o = R.side(st, p, h ? dv : dh);
      if (q >= 0) {
        if (far - near < 0.15 && far < 0.85 && o >= 0) return;
        if (!go(q)) return;
      } else if (near > 0.62 && o >= 0) {
        if (!go(o)) return;
      } else {
        if (far > 0.75) thud();
        return;
      }
    }
  };
  undo.addEventListener('pointerdown', () => {
    clearInterval(held);
    let n = 0;
    held = setInterval(() => {
      if (++n > 4) back();
    }, 110);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) undo.addEventListener(t, () => clearInterval(held));
  return {
    get idle() {
      return !hold && u === end();
    },
    get u() {
      return u;
    },
    get low() {
      return low;
    },
    get help() {
      return help && { ...help, grade };
    },
    sync(fresh) {
      help = null;
      if (fresh) {
        road = api.s.slice();
        u = end();
        v = 0;
        seen = where(u);
        hop = seen.map(() => 0);
        a = u ? (face(u - 1) ?? 0) : rest();
        hold = null;
        asked = '';
        grade = 0;
        level = 1 - end() / api.st.par;
        low = false;
      }
      lamp(false);
    },
    rush() {
      if (!mine) hold = null;
    },
    down(x, y) {
      const { c, xy } = place(api.st),
        [px, py] = xy(api.s[end()]),
        p =
          [0, 1, 2, 3]
            .map(d => R.side(api.st, api.s[end()], d))
            .find(q => q >= 0 && Math.max(Math.abs(xy(q)[0] - x), Math.abs(xy(q)[1] - y)) < c / 2) ?? -1;
      hold = { x, y, q: p, car: Math.max(Math.abs(px - x), Math.abs(py - y)) < c * 0.56 };
      if (hold.car) hold.q = -1;
      help = null;
    },
    move(x, y) {
      if (!hold) return;
      if (hold.q >= 0 && Math.hypot(x - hold.x, y - hold.y) > 10) {
        hold.car = go(hold.q);
        hold.q = -1;
      }
      if (!hold.car) return;
      const n = Math.ceil(Math.hypot(x - hold.x, y - hold.y) / 6) || 1,
        { x: ox, y: oy } = hold;
      for (let i = 1; i <= n; i++) chase(ox + ((x - ox) * i) / n, oy + ((y - oy) * i) / n);
      if (hold) {
        hold.x = x;
        hold.y = y;
      }
    },
    up() {
      const q = hold ? hold.q : -1;
      hold = null;
      if (q >= 0) go(q);
    },
    tick(dt) {
      const e = end();
      let live = false;
      if (u !== e) {
        live = true;
        if (u < e) {
          const want = Math.min(6.2 + Math.max(0, e - u - 1) * 5, (e - u) * 11 + 1);
          v += (want - v) * Math.min(1, dt * 12);
          u = Math.min(e, u + v * dt);
        } else {
          v = 0;
          u = Math.max(e, u - dt * Math.max(14, (u - e) * 9));
        }
      } else {
        v = 0;
        if (road.length > e + 1) road = api.s.slice();
      }
      const i = Math.min(Math.floor(u), road.length - 2),
        f = i >= 0 ? face(u === i && i > 0 && u >= e ? i - 1 : i) : null;
      if (f !== null) {
        const d = wrap(f - a);
        if (Math.abs(d) > 0.01) {
          a += d * Math.min(1, dt * 15);
          live = true;
        } else a = f;
      }
      const now = where(Math.max(0, Math.floor(u + 0.12)));
      now.forEach((z, k) => {
        if (z === seen[k]) return;
        if (z > seen[k] && u <= e) {
          hop[k] = 1;
          if (z === 1) {
            snd.cut('hit', { len: 0.16, vol: 0.3, rate: 1.5 });
            snd.tone(523, 0.25, 0.08, 0.05);
          } else {
            snd.cut('hit', { len: 0.16, vol: 0.3, rate: 1.3 });
            snd.seal();
          }
        } else hop[k] = 0;
        seen[k] = z;
      });
      hop = hop.map(h => {
        if (h > 0) live = true;
        return Math.max(0, h - dt * 3.2);
      });
      const L = 1 - u / api.st.par;
      if (Math.abs(L - level) > 0.001) {
        level += (L - level) * Math.min(1, dt * 9);
        live = true;
      } else level = L;
      if (blink > 0) {
        blink = Math.max(0, blink - dt * 0.5);
        live = true;
      }
      if (thump > 0) {
        thump = Math.max(0, thump - dt * 4);
        live = true;
      }
      if (help) {
        live = true;
        if (performance.now() - help.t > 6000) help = null;
      }
      v > 0.2 ? snd.loop('car', clamp(v / 9, 0.1, 1), { vol: 0.22, rate: 0.9, low: 2600 }) : snd.stop('car');
      return live;
    },
    async play(q) {
      help = null;
      go(q);
      while (u < end()) await new Promise(r => setTimeout(r, 16));
      await new Promise(r => setTimeout(r, 60));
    },
    /** help in three steps for one errand: the idea in words, then the place, then the next square. m comes from the rules */
    glow(m) {
      const r = R.read(api.st, api.s),
        k = m.way ? [api.idx, r.on, r.dn].join() : 'x' + m.good;
      grade = k === asked ? Math.min(3, grade + 1) : 1;
      asked = k;
      help = { ...m, t: performance.now() };
      if (m.way) {
        if (grade === 1) api.say(api.word(m.why), 5000);
      } else api.say(api.word(grade === 1 ? 'bad' : grade === 2 ? 'mark' : 'back', m.back), 5000);
    },
    draw(g, now) {
      const st = api.st,
        nt = api.night,
        { c, cy, xy } = place(st),
        s = Math.min(c, cy) / 67,
        i = Math.max(0, Math.min(Math.floor(u), road.length - 1)),
        f = u - i,
        A = xy(road[i]),
        B = xy(road[Math.min(i + 1, road.length - 1)]),
        x = A[0] + (B[0] - A[0]) * f,
        y = A[1] + (B[1] - A[1]) * f,
        here = road[Math.round(u)] ?? road[i],
        beat = 0.5 + 0.5 * Math.sin(now / 190);
      // the marks of the wheels, each way on its own side of the road
      g.save();
      g.lineCap = 'round';
      g.lineWidth = 4.5;
      for (let k = 0; k < u; k++) {
        const P = xy(road[k]),
          Q = xy(road[k + 1]),
          e = Math.min(1, u - k),
          nx = (-(Q[1] - P[1]) / c) * 9 * s,
          ny = ((Q[0] - P[0]) / c) * 9 * s,
          wrong = help && !help.way && grade > 1 && k >= help.good;
        g.strokeStyle = wrong ? 'rgba(214,52,30,.9)' : nt ? 'rgba(255,214,120,.55)' : 'rgba(255,205,84,.72)';
        g.beginPath();
        g.moveTo(P[0] + nx, P[1] + ny);
        g.lineTo(P[0] + (Q[0] - P[0]) * e + nx, P[1] + (Q[1] - P[1]) * e + ny);
        g.stroke();
      }
      g.restore();
      if (nt)
        for (const [k, p] of st.b.entries()) {
          const [q, w] = xy(p),
            l = g.createRadialGradient(q, w, 4, q, w, c * 0.75);
          l.addColorStop(0, `rgba(255,206,110,${seen[k] === 2 ? 0.6 : 0.32})`);
          l.addColorStop(1, 'rgba(255,190,90,0)');
          g.fillStyle = l;
          g.fillRect(q - c, w - c, c * 2, c * 2);
        }
      st.b.forEach((p, k) => house(g, k, ...xy(p), s, seen[k] === 2, nt));
      st.a.forEach((p, k) => {
        if (seen[k] === 0) person(g, k, ...xy(p), s);
      });
      if (st.home && seen.every(z => z === 2) && !api.over) {
        const [q, w] = xy(st.s);
        g.strokeStyle = `rgba(255,209,102,${0.55 + 0.45 * beat})`;
        g.lineWidth = 5;
        rr(g, q - c / 2 + 3, w - c / 2 + 3, c - 6, c - 6, 10);
        g.stroke();
      }
      if (nt) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        const l = g.createLinearGradient(0, -30 * s, 0, -96 * s);
        l.addColorStop(0, 'rgba(255,240,180,.55)');
        l.addColorStop(1, 'rgba(255,240,180,0)');
        g.fillStyle = l;
        g.beginPath();
        g.moveTo(-9 * s, -26 * s);
        g.lineTo(-27 * s, -92 * s);
        g.lineTo(27 * s, -92 * s);
        g.lineTo(9 * s, -26 * s);
        g.fill();
        g.restore();
      }
      const px = Math.sin(a) * thump * 3,
        py = -Math.cos(a) * thump * 3;
      paint.pic(g, 'taxi', x + px, y + py, null, 64 * s, { r: a, night: nt ? 0.12 : 0, lift: 4 });
      // who rides is on the roof, and who waits under a full taxi still shows at its corner
      const in_ = seen.map((z, k) => (z === 1 ? k : -1)).filter(k => k >= 0);
      in_.forEach((k, j) => {
        const o = (j - (in_.length - 1) / 2) * 17 * s,
          h = hop[k];
        let X = x - Math.sin(a) * o,
          Y = y + Math.cos(a) * o;
        if (h > 0) {
          const P = xy(st.a[k]);
          X += (P[0] - X) * h;
          Y += (P[1] - Y) * h - Math.sin(h * Math.PI) * 22;
        }
        disc(g, k, X, Y, (h > 0 ? 9 + 5 * h : 9) * s);
      });
      const w = st.a.indexOf(here),
        hb = st.b.indexOf(here);
      if (w >= 0 && seen[w] === 0) disc(g, w, ...xy(here).map((q, j) => q + (j ? -1 : 1) * c * 0.33), 9.5 * s);
      if (hb >= 0 && seen[hb] !== 2) disc(g, hb, ...xy(here).map((q, j) => q + (j ? -1 : 1) * c * 0.33), 9.5 * s);
      seen.forEach((z, k) => {
        if (z === 2 && hop[k] > 0) {
          const P = xy(st.b[k]),
            h = hop[k];
          disc(g, k, x + (P[0] - x) * (1 - h), y + (P[1] - y) * (1 - h) - Math.sin(h * Math.PI) * 22, 11 * s);
        }
      });
      if (low && !api.over) {
        const q = clamp(x + 24 * s, 40, 390),
          e = y - 30 * s;
        g.beginPath();
        g.arc(q, e, 14, 0, 7);
        g.fillStyle = '#d6341e';
        g.fill();
        g.lineWidth = 2.5;
        g.strokeStyle = '#fff3d8';
        g.stroke();
        pump(g, q, e, '#fff3d8');
      }
      if (help && grade > 1) {
        const p = help.way ? help.goal : api.s[help.good],
          [q, e] = xy(p);
        g.strokeStyle = '#3d1d08';
        g.lineWidth = 8;
        g.beginPath();
        g.arc(q, e, c * (0.46 + 0.05 * beat), 0, 7);
        g.stroke();
        g.strokeStyle = '#ffd84d';
        g.lineWidth = 4.5;
        g.stroke();
        if (help.way && grade > 2) {
          const n = help.way[0],
            d = [0, 1, 2, 3].find(d => R.side(st, api.s[end()], d) === n),
            [n1, n2] = xy(n);
          g.save();
          g.translate(n1, n2);
          g.rotate((d * Math.PI) / 2 - Math.PI / 2);
          g.translate(beat * 5 - 4, 0);
          g.fillStyle = '#ffd84d';
          g.strokeStyle = '#3d1d08';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(17, 0);
          g.lineTo(-7, -15);
          g.lineTo(-7, 15);
          g.closePath();
          g.stroke();
          g.fill();
          g.restore();
        }
      }
      dash(g, st, Math.max(0, st.par - Math.round(u)), in_, now);
    }
  };
  /** the painted dashboard: the lamp, the fuel with a mark for every square, and the seats. Its picture has two seats; a third is drawn over from the first */
  function dash(g, st, left, aboard, now) {
    const nt = api.night,
      unit = 0.17854,
      X = 12,
      three = st.cap > 2,
      on = low && !api.over,
      k = on ? (blink > 0 ? 0.5 + 0.5 * Math.cos(now / 90) : 1) : 0;
    g.save();
    paint.pic(g, 'dash', 215, DASH + 35.5, 406, 70.9, { night: nt ? 0.22 : 0, lift: 4 });
    if (three) {
      const image = nt ? paint.tint('dash', 0.22, '16,20,66') : paint.art.dash,
        q = image.width / 2278;
      g.drawImage(image, 1500 * q, 0, 473 * q, image.height, X + 1234 * unit, DASH, 473 * unit, 70.9);
    }
    if (k) ink.glow(g, X + 28.5, DASH + 35.5, 34, 0.85 * k, '#ff7a3a');
    paint.pic(g, on ? 'lampon' : 'lamp', X + 28.5, DASH + 35.5, null, 29);
    // the fuel
    const x = X + 52,
      y = DASH + 18,
      W = three ? 200 : 247,
      H = 36,
      w = Math.max(0, W * level);
    g.save();
    rr(g, x, y, W, H, 17);
    g.clip();
    const fuel = g.createLinearGradient(0, y, 0, y + H);
    fuel.addColorStop(0, on ? '#ef7a4c' : '#ffd467');
    fuel.addColorStop(1, on ? '#a92a18' : '#d9820f');
    g.fillStyle = fuel;
    g.fillRect(x, y, w, H);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect(x, y + 5, w, 4);
    g.strokeStyle = 'rgba(30,14,6,.55)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 1; i < st.par; i++) {
      const q = x + (W * i) / st.par;
      g.moveTo(q, y + H);
      g.lineTo(q, y + H - (i % 5 ? 7 : 13));
    }
    g.stroke();
    g.restore();
    g.font = '700 23px T, Tahoma, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeStyle = '#fff6df';
    g.strokeText(left, x + W / 2, y + 16);
    g.fillStyle = INK;
    g.fillText(left, x + W / 2, y + 16);
    // the seats, the last one filled first
    const seats = three ? [278.6, 326, 373.6] : [326, 373.6];
    for (let i = 0; i < st.cap; i++) {
      const q = X + seats[i],
        who = aboard[st.cap - 1 - i];
      paint.pic(g, 'seat', q, DASH + 37, 32, 43);
      if (who !== undefined) paint.pic(g, 's' + who, q, DASH + 36, null, 47);
    }
    g.restore();
  }
}
export default {
  rev: 1,
  wait: 1100,
  sounds: ['car', 'hit', 'dull'],
  color: { day: '#fbe3b4', night: '#544d60' },
  top: 180,
  bottom: 744,
  load: paint.load(MAP),
  scene,
  make
};
