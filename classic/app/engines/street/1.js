// street/1: engines, doors and, by day, birds, for the games with cars. Nothing plays behind them: no music and no street. Every sound goes through one gate, which the sound key shuts.
// A recording that goes round carries a little of itself at both ends: [where it begins, how long it is]. So no gap opens, whatever a decoder adds to its head.
const LOOP = { 'taxi-idle': [.15, 3.637938], 'taxi-run': [.15, 3.746583], 'old-idle': [.15, 2.480062], 'diesel-idle': [.15, 2.496771], 'heavy-idle': [.15, 2.183917] };
const MANY = 4, BIRDS = ['bird1', 'bird2', 'bird3', 'bird4', 'bird5', 'bird6'];
export function street(names) {
  const door = self.door; let ctx = null, gate, bus, asked = false, shut = true, playing = false, tree = null, next = 0, last = [], call = null; const raw = {}, buf = {}, want = {}, on = {}, shots = [];
  const loud = () => 1.05 * (door.settings.fx ?? .5) ** 1.6;
  const read = async n => { if (!ctx || !raw[n] || buf[n]) return; const c = ctx; try { const b = await c.decodeAudioData(raw[n].slice(0)); buf[n] ||= b; } catch { return; } voice(n); };
  // one voice that goes round, softly brought to what is wanted of it
  const voice = n => {
    const w = want[n]; let x = on[n]; if (!ctx || !buf[n] || !w || (!x && w.v < .01)) return; const t = ctx.currentTime;
    if (!x) { const s = ctx.createBufferSource(), g = ctx.createGain(), [a, l] = LOOP[n]; s.buffer = buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = a + l; s.playbackRate.value = w.r; g.gain.value = 0; s.connect(g); g.connect(bus); s.start(t, a + Math.random() * l * .9); x = on[n] = { s, g }; }
    x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(w.v, t, w.soft); x.s.playbackRate.setTargetAtTime(w.r, t, .08); if (w.rest !== undefined) x.g.gain.setTargetAtTime(w.rest, t + 3, 1.2);
  };
  const end = (x, len = .05) => { const t = ctx.currentTime; x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, len); try { x.s.stop(t + len * 7); } catch {} };
  // birds: one call, then a silence that is never the same, then another bird. They have a gate of their own
  const heard = () => door.settings.birds !== false && door.settings.theme !== 'dark';
  const sing = first => {
    clearTimeout(next); next = 0; if (!ctx || !playing || !heard()) return; next = setTimeout(() => {
      next = 0; if (!ctx || !playing || !heard()) return; const l = BIRDS.filter(n => buf[n] && !last.includes(n)), n = l[Math.floor(Math.random() * l.length)]; if (!n) return sing(); last = [n, ...last].slice(0, 2);
      const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), r = .95 + .1 * Math.random(); s.buffer = buf[n]; s.playbackRate.value = r; g.gain.value = .2 + .14 * Math.random(); s.connect(g); g.connect(tree); s.start(t); call = { s, g }; sing();
    }, first ? 5000 + Math.random() * 6000 : 11000 + Math.random() ** 1.3 * 19000);
  };
  const quiet = () => { clearTimeout(next); next = 0; if (call && ctx) end(call, .08); call = null; };
  const api = {
    /** the files come after the pictures: the short ones, then the birds */
    async load() { if (asked) return; asked = true; for (const n of [...names, ...BIRDS]) { try { const r = await fetch(new URL(`1/${n}.mp3`, import.meta.url)); if (r.ok) { raw[n] = await r.arrayBuffer(); read(n); } } catch {} } },
    use(e) { if (!e || ctx === e || door.hand || door.settings.muted) return; api.close(); ctx = e; const c = ctx.createDynamicsCompressor(), d = ctx.createDynamicsCompressor(); bus = ctx.createGain(); gate = ctx.createGain(); c.threshold.value = -14; c.ratio.value = 6; d.threshold.value = -6; d.ratio.value = 12; d.attack.value = .002; gate.gain.value = loud(); bus.connect(c); c.connect(gate); tree = ctx.createGain(); tree.connect(gate); gate.connect(d); d.connect(ctx.destination); for (const n of names) buf[n] ? voice(n) : read(n); for (const n of BIRDS) if (!buf[n]) read(n); if (playing) sing(true); },
    /** an engine that goes on: how loud, how fast, and what it sinks to when nothing changes */
    run(n, v, r = 1, { soft = .07, rest } = {}) { if (shut) return; const w = want[n]; if (w && Math.abs(w.v - v) < .004 && Math.abs(w.r - r) < .004 && w.rest === rest) return; want[n] = { v, r, soft, rest }; voice(n); },
    /** a sound that is heard once. The more there are of them, the softer each is */
    shot(n, { vol = .5, rate = 1, at: d = 0 } = {}) {
      if (shut || !ctx || !buf[n] || door.settings.muted) return; const t = ctx.currentTime + d; for (let i = shots.length; i--;) if (shots[i].to < t) shots.splice(i, 1); while (shots.length >= MANY) end(shots.shift(), .06);
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol / Math.sqrt(shots.length + 1); s.connect(g); g.connect(bus); s.start(t); shots.push({ s, g, to: t + buf[n].duration / rate });
    },
    begin() { shut = false; if (!playing) { playing = true; sing(true); } },
    /** the engines fall silent; the birds go on */
    hush() { for (const n in want) delete want[n]; if (ctx) { for (const n in on) end(on[n]); while (shots.length) end(shots.pop()); } for (const n in on) delete on[n]; },
    /** a stage is over, or the game is left */
    end() { api.hush(); shut = true; playing = false; quiet(); },
    /** at once, whatever sounds: the key was pressed, or the page is hidden */
    close() { if (!ctx) return; quiet(); const t = ctx.currentTime; gate.gain.cancelScheduledValues(t); gate.gain.setTargetAtTime(0, t, .012); for (const x of [...Object.values(on), ...shots]) try { x.s.stop(t + .1); } catch {} for (const n in on) delete on[n]; shots.length = 0; ctx = null; }
  };
  door.on('settings', () => { if (ctx && !door.settings.muted) gate.gain.setTargetAtTime(loud(), ctx.currentTime, .05); if (!heard()) quiet(); else if (ctx && playing && !next) sing(true); }); return api;
}
