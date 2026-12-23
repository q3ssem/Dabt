// A clock and a die the checks hold in their hand: the same seed and the same steps give the same picture, every time.
(() => {
  let T = 10070, t = T / 10, id = 1, raf = new Map(), timers = new Map(), s = 7; const real = setTimeout.bind(self);
  Math.random = () => { s = s + 0x6d2b79f5 | 0; let v = Math.imul(s ^ s >>> 15, 1 | s); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; };
  performance.now = () => t; const D0 = 1.8e12; Date.now = () => D0 + t;
  self.requestAnimationFrame = f => (raf.set(++id, f), id); self.cancelAnimationFrame = i => raf.delete(i);
  self.setTimeout = (f, ms = 0, ...a) => (timers.set(++id, { at: T + Math.max(0, +ms || 0) * 10, f: () => f(...a), n: id }), id); self.clearTimeout = i => timers.delete(i);
  self.setInterval = (f, ms, ...a) => { const n = ++id, go = () => { if (!timers.has(n)) return; f(...a); if (timers.has(n)) timers.set(n, { at: T + ms * 10, f: go, n }); }; timers.set(n, { at: T + ms * 10, f: go, n }); return n; }; self.clearInterval = i => timers.delete(i);
  const soon = () => new Promise(r => real(r, 0));
  self.__seed = v => { s = v; };
  /** run the world for ms, a sixtieth of a second at a time */
  self.__step = async ms => { for (let n = Math.max(1, Math.round(ms * .06)); n--;) { T += 1000 / 6; t = T / 10; for (;;) { const d = [...timers.values()].filter(q => q.at <= T + .01).sort((a, b) => a.at - b.at || a.n - b.n)[0]; if (!d) break; timers.delete(d.n); if (d.f) d.f.length, d.f(); await soon(); } const q = [...raf.values()]; raf.clear(); for (const f of q) f(t); await soon(); } return t; };
})();
