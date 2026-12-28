// The theatre of the quarter, painted: a wooden stage, heavy cloths on rings, and the town that shows as they go.
import * as R from './rules.js';
import MAP from './pieces.js';
import * as ink from '../../engines/ink/1.js';
import * as paint from '../../engines/ink/2.js';
const { box, nail, keep, set } = ink,
  DYE = ['#b5342b', '#e0a035', '#2f8088', '#7f5596', '#7d9a45'],
  SX = 1.07,
  SY = 1.08,
  X0 = 215 - 179 * SX,
  Y0 = 224,
  RAIL = 208,
  BOARD = 162;
const at = (st, i) => {
  const [x, y, w, h] = st.R[i];
  return [X0 + x * SX, Y0 + y * SY, w * SX, h * SY];
};
const hues = new WeakMap(),
  hue = st => {
    let h = hues.get(st);
    if (!h) {
      h = [];
      for (let a = 0; a < st.n; a++) {
        const near = st.E.filter(e => e.includes(a)).map(e => h[e[0] === a ? e[1] : e[0]]);
        let c = a % 5;
        while (near.includes(c)) c = (c + 1) % 5;
        h[a] = c;
      }
      hues.set(st, h);
    }
    return h;
  };
/** a ring, copper or wood; a: seen through, when its turn is still to come */
const ring = (g, x, y, copper, r = 12, a = 1) => {
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = 'rgba(30,12,6,.82)';
  g.beginPath();
  g.arc(x, y, r * 1.02, 0, 7);
  g.fill();
  g.restore();
  const size = r * 2.15;
  paint.pic(g, copper ? 'copper' : 'wood', x, y, size, null, { a, lift: a < 1 ? 0 : 2 });
  // the wooden one is washed paler, so that the two never look alike
  if (!copper) {
    g.save();
    g.globalAlpha *= 0.5 * a;
    g.drawImage(paint.tint('wood', 1, '250,226,180'), x - r * 1.075, y - r * 1.075, size, size);
    g.restore();
  }
};
/** a heavy cloth: long, square or wide by its shape, one of the five dyes, and its shadow on what lies below */
const cloth = (st, i) => {
  const [, , w, h] = at(st, i),
    dye = hue(st)[i],
    shape = w / h < 0.66 ? 'l' : w / h < 1.28 ? 's' : 'w';
  return keep(['cl', w | 0, h | 0, dye].join(), w + 44, h + 44, g => {
    const x = w / 2 - 1,
      top = -h / 2 + 1,
      foot = h / 2 - 7,
      edge = box(-x, top, w - 2, h - 6, 2);
    ink.soft(g, edge, { x: 6, y: 9, blur: 11, a: 0.75, c: '#120604' });
    ink.soft(g, edge, { x: 0, y: 1, blur: 4, a: 0.7, c: '#120604' });
    paint.pic(g, shape + dye, 0, 0, w, h);
    g.strokeStyle = 'rgba(28,12,6,.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-x, foot);
    g.lineTo(-x, top);
    g.lineTo(x, top);
    g.lineTo(x, foot);
    g.stroke();
  });
};
const scene = (g, b, api) => paint.ground(g, b, api.night);
function make(api) {
  const { snd } = api;
  let hold = null,
    fly = [],
    bad = null,
    glow = null,
    asked = '',
    n = 0;
  const ord = new WeakMap(),
    order = st => {
      if (!ord.has(st)) ord.set(st, R.order(st));
      return ord.get(st);
    };
  const gone = i => !api.st.read && (api.s.includes(i) || fly.some(q => q.i === i)),
    hit = (x, y) => {
      const o = order(api.st);
      for (let k = o.length; k--;) {
        if (gone(o[k])) continue;
        const [a, b, w, h] = at(api.st, o[k]);
        if (x >= a - 2 && x <= a + w + 2 && y >= b - 2 && y <= b + h + 2) return o[k];
      }
      return null;
    };
  const deny = i => {
    const top = R.above(api.st, i).find(j => api.st.read || !api.s.includes(j));
    bad = { i, top, t: 1 };
    snd.cut('dull', { len: 0.2, vol: 0.5, rate: 0.7 });
    api.say(api.word('cover'));
  };
  const take = i => {
    snd.seal();
    api.commit(R.apply(api.st, api.s, i));
    if (!api.over && !api.busy && !api.st.read && !R.moves(api.st, api.s).length) api.say(api.word('stuck', R.turn(api.st, api.s)), 4200);
  };
  const go = (i, dx = 0, dy = 0) => {
    fly.push({ i, dx, dy, t: 0 });
    snd.cut('scrape', { len: 0.5, vol: 0.34, rate: 1.3 });
    snd.cut('click', { at: 0.05, len: 0.2, vol: 0.3 });
    glow = null;
    api.wake();
  };
  return {
    get idle() {
      return !hold && !fly.length;
    },
    at,
    sync() {
      hold = null;
      fly = [];
      bad = null;
      glow = null;
    },
    rush() {
      const f = fly;
      fly = [];
      f.forEach(q => {
        take(q.i);
        q.go?.();
      });
      hold = null;
    },
    down(x, y) {
      this.rush();
      if (api.over) return;
      const st = api.st,
        i = hit(x, y);
      if (i === null) return;
      if (!R.free(st, api.s, i)) return deny(i);
      if (st.read) {
        if (!api.s.includes(i)) take(i);
        return;
      }
      hold = { i, x, y, dx: 0, dy: 0 };
    },
    move(x, y) {
      if (hold) {
        hold.dx = x - hold.x;
        hold.dy = y - hold.y;
      }
    },
    up() {
      const h = hold;
      hold = null;
      if (!h) return;
      const far = Math.hypot(h.dx, h.dy);
      if (R.copper(api.st, h.i) !== R.turn(api.st, api.s)) {
        snd.cut('dull', { len: 0.2, vol: 0.4, rate: 0.8 });
        return api.say(api.word('turn', R.turn(api.st, api.s)));
      }
      if (far > 30) go(h.i, h.dx, h.dy);
      else api.say(api.word('pull'));
    },
    tick(dt) {
      let live = !!hold || !!glow;
      for (const q of fly) {
        q.t = Math.min(1, q.t + dt / (api.calm.matches ? 0.1 : 0.55));
        live = true;
      }
      const d = fly.filter(q => q.t >= 1);
      if (d.length) {
        fly = fly.filter(q => q.t < 1);
        d.forEach(q => {
          take(q.i);
          q.go?.();
        });
      }
      if (bad) {
        live = true;
        if ((bad.t -= dt * 1.3) <= 0) bad = null;
      }
      return live;
    },
    play(i) {
      return new Promise(r => {
        if (api.st.read) {
          take(i);
          setTimeout(r, 350);
        } else {
          go(i);
          fly[fly.length - 1].go = r;
        }
      });
    },
    glow(m) {
      const k = R.key(api.s);
      n = asked === k ? n + 1 : 1;
      asked = k;
      if (m.back) return api.say(api.word('back', m.back), 4200);
      if (n === 1) return api.say(api.word(api.st.read ? 'look' : 'think'), 4600);
      glow = { i: m.i };
    },
    draw(g, now) {
      const st = api.st,
        nt = api.night,
        beat = 0.5 + 0.5 * Math.sin(now / 190);
      if (!st.read)
        for (const i of order(st)) {
          if (gone(i)) continue;
          const [x, y, w] = at(st, i);
          g.strokeStyle = nt ? 'rgba(236,214,170,.5)' : 'rgba(70,40,20,.6)';
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(x + w / 2, 206);
          g.lineTo(x + w / 2, y + 6);
          g.stroke();
        }
      for (const i of order(st)) {
        if (gone(i)) continue;
        const [x, y, w, h] = at(st, i),
          me = hold?.i === i ? hold : null,
          sway = bad?.top === i ? Math.sin(bad.t * 26) * 3 * bad.t : 0,
          dx = me ? Math.max(-46, Math.min(46, me.dx * 0.5)) : 0,
          dy = me ? Math.max(-46, Math.min(20, me.dy * 0.5)) : 0;
        set(g, cloth(st, i), x + w / 2 + dx + sway, y + h / 2 + dy);
        if (!st.read) ring(g, x + w / 2 + dx + sway, y + 19 + dy, R.copper(st, i), 15);
        else {
          nail(g, x + 12 + sway, y + 9, 3.4);
          nail(g, x + w - 12 + sway, y + 9, 3.4);
        }
        if (bad?.top === i) {
          ink.trace(g, box(x + sway, y, w, h, 2));
          g.strokeStyle = `rgba(255,226,120,${bad.t})`;
          g.lineWidth = 5;
          g.stroke();
        }
        if (glow?.i === i) {
          ink.trace(g, box(x, y, w, h, 2));
          g.strokeStyle = `rgba(255,222,96,${0.5 + 0.5 * beat})`;
          g.lineWidth = 6;
          g.stroke();
        }
        if (st.read && api.s.includes(i)) {
          const X = x + w / 2,
            Y = y + 26;
          g.beginPath();
          g.arc(X, Y, 15, 0, 7);
          g.fillStyle = '#2c7a4b';
          g.fill();
          g.lineWidth = 3;
          g.strokeStyle = '#fff6df';
          g.stroke();
          g.lineWidth = 4;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(X - 7, Y);
          g.lineTo(X - 2, Y + 5);
          g.lineTo(X + 7, Y - 5);
          g.stroke();
        }
      }
      // a cloth on its way: gathered up to the rail
      for (const q of fly) {
        const [x, y, w, h] = at(st, q.i),
          p = ink.ease(q.t);
        set(
          g,
          cloth(st, q.i),
          x + w / 2 + q.dx * 0.5 * (1 - p),
          y + (RAIL - y - 12) * p + (h * (1 - p * 0.94)) / 2 + q.dy * 0.5 * (1 - p),
          { s: 1 - p * 0.3, sy: 1 - p * 0.92, a: 1 - Math.max(0, p - 0.7) * 3 }
        );
      }
      // the rings: those taken, and whose turn it is
      if (st.read) {
        const u = 340 / st.par;
        for (let i = 0; i < st.par; i++) {
          const x = 385 - (i + 0.5) * u;
          paint.pic(g, 'hole', x, BOARD, 30);
          if (i < api.s.length) paint.pic(g, 'done', x, BOARD, 24);
        }
      } else {
        const u = 376 / st.n;
        for (let k = 0; k < st.n; k++) {
          const x = 403 - (k + 0.5) * u,
            d = api.s.length,
            r = Math.min(13, u * 0.4);
          if (k === d && !api.over) {
            g.beginPath();
            g.arc(x, BOARD, r * 1.45, 0, 7);
            g.fillStyle = `rgba(255,226,120,${0.55 + 0.35 * beat})`;
            g.fill();
          }
          paint.pic(g, 'hole', x, BOARD, r * 2.1);
          ring(g, x, BOARD, k % 2 === 0, r, k <= d ? 1 : 0.55);
          if (k < d) {
            g.fillStyle = DYE[hue(st)[api.s[k]]];
            g.beginPath();
            g.arc(x, BOARD, r * 0.42, 0, 7);
            g.fill();
          }
        }
      }
    }
  };
}
export default {
  load: paint.load(MAP),
  rev: 1,
  wait: 1500,
  sounds: ['dull', 'scrape', 'click'],
  color: { day: '#a5483c', night: '#3c2740' },
  top: 134,
  bottom: 690,
  scene,
  make
};
