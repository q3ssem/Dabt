// door/1: the only way between a game and the app. Rule of this file: add to it, never change what is already here.
// It also keeps the black box: the seed, the clock and every touch of the running round, so that a fault can be played again exactly.
(() => {
  'use strict'; const HERE = document.currentScript.src;
  const R = { now: performance.now.bind(performance), raf: requestAnimationFrame.bind(self), set: setTimeout.bind(self), clear: clearTimeout.bind(self), rnd: Math.random, date: Date.now.bind(Date) };
  const q = new URLSearchParams(location.search), hand = q.has('hand'), one = q.has('one'), born = R.now(), day = R.date() - R.now(), top = parent === self;
  let T = Math.round(R.now() * 10), t0 = T, driven = false, dead = false, seed = 0, base = 0, fid = 1, tid = 1, booked = 0, log = [], size = 0, full = false, take = null, init = null, saved = null, told = null;
  const pace = { frames: 0, slow: 0, first: 0 }, calls = {}, b36 = n => n.toString(36);
  const send = (type, body = {}) => { if (!top) try { parent.postMessage({ door: 1, type, ...body }, '*'); } catch {} };
  const note = t => { if (!take || driven || full) return; log.push(t); size += t.length + 1; if (size > 4e5) { full = true; log = []; } };
  /** the clock moves once at the start of each task and then stands still until the next one */
  const clock = () => { if (driven) return 0; const n = Math.max(T, Math.round(R.now() * 10)), d = n - T; T = n; return d; };
  const die = s => () => { s = s + 0x6d2b79f5 | 0; let v = Math.imul(s ^ s >>> 15, 1 | s); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; };
  let a = die(R.rnd() * 2 ** 32 | 0), b = die(R.rnd() * 2 ** 32 | 0);
  Math.random = () => a(); performance.now = () => T / 10; Date.now = () => Math.round(day + T / 10);

  /* ---------- pictures and sounds the app already holds in memory come from there, not from the network ---------- */
  const held = p => { if (top) return null; try { return parent.__held?.(new URL(p, location.href).href) || null; } catch { return null; } };
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), want = new WeakMap(), net = self.fetch.bind(self);
  /* what is still on its way: pictures asked for, and whatever the game said it cannot begin without */
  const pend = new Set(), owed = new Set(), lost = new Set(), track = i => { lost.delete(i); if (pend.has(i)) return; pend.add(i); const off = e => { if (!pend.delete(i)) return; came++; if (e.type === 'error') lost.add(i); }; i.addEventListener('load', off, { once: true }); i.addEventListener('error', off, { once: true }); };
  /** a picture brought early for the stage after this one stands nowhere and nobody listens to it: this stage does not wait for it */
  const needed = i => i.isConnected || i.onload || i.ours, some = s => [...s].some(needed); let came = 0;
  const life = () => { try { return came + (top ? 0 : parent.__bytes || 0); } catch { return came; } };
  /** true when everything asked for has come, false when nothing at all has moved for twenty seconds. Time asleep in the background is not counted */
  const drawn = () => new Promise(ok => { let calm = 0, still = 0, t = R.now(), seen = life(); const look = () => { const n = R.now(), l = life(); still = l === seen ? still + Math.min(n - t, 100) : 0; t = n; seen = l; calm = some(pend) || owed.size ? 0 : calm + 1; if (calm > 2) ok(true); else if (still > 20000) ok(false); else R.set(look, 16); }; look(); });
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { track(this); const h = held(v); if (h && h.then) { want.set(this, v); h.then(u => { if (want.get(this) === v) src.set.call(this, u || v); }, () => src.set.call(this, v)); } else { want.delete(this); src.set.call(this, h || v); } } });
  self.fetch = (p, o) => { const h = (typeof p === 'string' || p instanceof URL) && !o ? held(p) : null; return h ? Promise.resolve(h).then(u => net(u || p)) : net(p, o); };

  /* ---------- frames and timers, one at a time and in a known order ---------- */
  const frames = new Map(), timers = new Map(), guard = f => { if (dead) return; try { f(); } catch (e) { fail(e); } };
  self.requestAnimationFrame = f => { frames.set(++fid, f); if (!driven && !dead) booked ||= R.raf(onFrame); return fid; };
  self.cancelAnimationFrame = i => { frames.delete(i); };
  /* saving the battery: half the frames and a coarser picture */
  let eco = false, dpr = 9, seenF = 0; const own = Object.getOwnPropertyDescriptor(self, 'devicePixelRatio') || {}; Object.defineProperty(self, 'devicePixelRatio', { configurable: true, get: () => Math.min(own.get ? own.get.call(self) : own.value || 1, dpr) });
  const thrift = v => { eco = v.sharp === 'save'; dpr = { save: 1.5, mid: 2 }[v.sharp] || 9; };
  function onFrame() { booked = 0; if (driven || dead) return; if (eco && R.now() - seenF < 26) { booked = R.raf(onFrame); return; } seenF = R.now(); const d = clock(); note('f' + b36(d)); if (take) { pace.frames++; if (d > 340 && !document.hidden) pace.slow++; } runFrame(); }
  function runFrame() { const l = [...frames.values()], t = T / 10; frames.clear(); if (init?.fault && take && T - t0 > 30000) { init.fault = 0; return fail(Error('عطل تجريبي مقصود من لوحة المالك')); } for (const f of l) guard(() => f(t)); }
  const book = (f, ms, x, every) => { if (typeof f !== 'function') return 0; const n = ++tid, o = { f: () => f(...x), n, at: T + Math.max(0, +ms || 0) * 10, every }; timers.set(n, o); if (!driven) o.real = R.set(() => fire(n), ms); return n; };
  self.setTimeout = (f, ms, ...x) => book(f, ms, x, 0); self.setInterval = (f, ms, ...x) => book(f, ms, x, Math.max(4, +ms || 0));
  self.clearTimeout = self.clearInterval = n => { const o = timers.get(n); if (o) { R.clear(o.real); timers.delete(n); } };
  function fire(n) { if (driven || dead || !timers.has(n)) return; note(`t${b36(clock())}.${b36(n - base)}`); runTimer(n); }
  function runTimer(n) { const o = timers.get(n); if (!o) return; if (o.every) { o.at = T + o.every * 10; if (!driven) o.real = R.set(() => fire(n), o.every); } else timers.delete(n); guard(o.f); }

  /* ---------- what the hand does: heard here before the game hears it ---------- */
  const where = el => { let s = ''; for (; el && el !== document.documentElement && el.parentElement; el = el.parentElement) { if (el.id) return el.id + s; s = '/' + [...el.parentElement.children].indexOf(el) + s; } return s; };
  const find = p => { const [i, ...r] = p.split('/'); let el = i ? document.getElementById(i) : document.documentElement; for (const n of r) el = el?.children[n]; return el; };
  const num = v => String(v).replace('.', '_'), val = s => +s.replace('_', '.'), KIND = { pointerdown: 'd', pointermove: 'm', pointerup: 'u', pointercancel: 'x' }, NAME = { d: 'pointerdown', m: 'pointermove', u: 'pointerup', x: 'pointercancel' };
  const hear = (type, f) => addEventListener(type, e => { if (dead) return e.stopImmediatePropagation(); if (driven) { if (e.isTrusted) e.stopImmediatePropagation(); return; } f(e, clock()); }, { capture: true, passive: true });
  for (const type in KIND) hear(type, (e, d) => { if (type !== 'pointermove' || e.buttons) note(`p${b36(d)}.${KIND[type]}${e.pointerId}.${num(e.clientX)}.${num(e.clientY)}.${where(e.target)}`); });
  hear('click', (e, d) => note(`c${b36(d)}.${where(e.target)}`));
  hear('keydown', (e, d) => note(`k${b36(d)}.${encodeURIComponent(e.key)}`));

  /* ---------- faults ---------- */
  const box = () => take && { door: 1, seed, t0, view: [innerWidth, innerHeight, devicePixelRatio], ...take, log: full ? '' : log.join(), full };
  function fail(e, kind = 'error') {
    if (dead) return; dead = true; const r = { kind, text: String(e?.message || e || 'خطأ غير معروف').slice(0, 400), stack: String(e?.stack || '').replaceAll(location.origin, '').slice(0, 1600), sec: take ? Math.round((T - t0) / 100) / 100 : 0 };
    for (const o of timers.values()) R.clear(o.real); timers.clear(); frames.clear(); driven && take ? send('replayed', { fault: r }) : send('error', { ...r, box: box() }); calls.close?.forEach(f => { try { f(); } catch {} }); if (top) R.set(() => { throw e; });
  }
  addEventListener('error', e => { if (e.target && e.target !== self && e.target.tagName) { if (e.target.tagName === 'SCRIPT' || e.target.tagName === 'LINK') fail(Error('لم يصل ملف: ' + (e.target.src || e.target.href || '').split('/').slice(-2).join('/')), 'missing'); return; } fail(e.error || e.message); }, true);
  addEventListener('unhandledrejection', e => fail(e.reason));

  /* ---------- playing a round again: the kept tokens drive the same clock, dice and touches ---------- */
  const soon = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const touch = (k, n, x, y, p) => { const el = find(p) || document.body, o = { bubbles: true, cancelable: true, pointerId: n, clientX: x, clientY: y, isPrimary: true, pointerType: 'touch', buttons: k === 'u' || k === 'x' ? 0 : 1, pressure: k === 'u' || k === 'x' ? 0 : .5 }; el.dispatchEvent(new PointerEvent(NAME[k], o)); };
  const waits = [];
  async function again(tokens, speed) {
    await Promise.all(waits); await soon(); const w0 = R.now(), c0 = T; for (const s of tokens) {
      if (dead) return; const [h, ...v] = s.split('.'), d = parseInt(h.slice(1), 36) || 0; if (speed) while ((T + d - c0) / 10 > (R.now() - w0) * speed) await new Promise(r => R.raf(r)); T += d;
      if (h[0] === 'f') runFrame(); else if (h[0] === 't') { const n = base + parseInt(v[0], 36); for (let i = 0; i < 40 && !timers.has(n); i++) await soon(); runTimer(n); }
      else if (h[0] === 'p') touch(v[0][0], +v[0].slice(1), val(v[1]), val(v[2]), v.slice(3).join('.')); else if (h[0] === 'c') find(v.join('.'))?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); else if (h[0] === 'k') document.dispatchEvent(new KeyboardEvent('keydown', { key: decodeURIComponent(v[0]), bubbles: true })); else if (h[0] === 's') settle(JSON.parse(decodeURIComponent(v.join('.'))));
      await soon();
    }
    if (!dead) send('replayed', { fault: null });
  }
  /** for the checks: let the world run for ms, a sixtieth of a second at a time */
  async function step(ms) { for (let n = Math.max(1, Math.round(ms * .06)); n-- && !dead;) { T += 1000 / 6; for (;;) { const o = [...timers.values()].filter(o => o.at <= T + .01).sort((x, y) => x.at - y.at || x.n - y.n)[0]; if (!o) break; runTimer(o.n); await soon(); } runFrame(); await soon(); } return T / 10; }

  /* ---------- what a game may ask of the app ---------- */
  const tell = (type, v) => calls[type]?.slice().forEach(f => guard(() => f(v)));
  const plain = v => !v.font && !v.heavy && !v.clear && !v.big && !v.left && !v.tone && !v.dim && (v.size || 1) === 1; let worn = null;
  /** letters, sizes and buttons as the player chose them; a page with the usual choices loads nothing for it */
  const wear = async v => { thrift(v); if (!worn && plain(v)) return; try { worn ||= import(new URL('../type/1/wear.js', HERE)); await (await worn).wear(v); } catch {} };
  const settle = v => { Object.assign(door.settings, v); wear(door.settings); tell('settings', v); };
  const copy = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
  const lone = { ctx: null, wake(fresh) { if (fresh || this.ctx?.state === 'closed') this.drop(); this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state !== 'running') this.ctx.resume(); return this.ctx; }, drop() { const c = this.ctx; this.ctx = null; try { c?.close(); } catch {} } };
  const door = self.door = {
    v: 1, hand, top, settings: { theme: matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light', muted: hand, fx: .5, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, haptics: true, safe: [0, 0] },
    /** the game's own dice: the drawing never touches them, so another look gives the same round */
    rnd: () => one ? a() : b(),
    get saved() { return saved; }, get driven() { return driven; }, get taken() { return take; },
    /** keep the player's progress: data is the game's own business, label is what the front page shows */
    save(data, label) { saved = copy(data); send('save', { data: saved, label }); },
    set(k, v) { door.settings[k] = v; send('set', { k, v }); tell('settings', { [k]: v }); },
    /** pictures a round cannot begin without: a round played again waits for them, as the player did */
    after(p) { const w = Promise.resolve(p).catch(() => {}); waits.push(w); owed.add(w); w.then(() => owed.delete(w)); return p; },
    /** the game stands ready behind its door */
    ready() { const go = () => { up = true; send('ready', { ms: Math.round(R.now() - born) }); }, all = came => (came && !some(lost)) || top || driven || hand ? go() : fail(Error('لم تصل كل صور اللعبة'), 'late'); some(pend) || owed.size ? drawn().then(all) : all(true); },
    /** a stage was opened: if its pictures take more than a moment, the app shows the game's sign until they are all here. If one of them cannot come, the app says so and offers to open the game again: a stage is never shown with a hole in it */
    busy() {
      if (!up || top || driven) return; const n = ++turnNo; lost.clear();
      R.set(async () => { if (n !== turnNo) return; let came = true; if (some(pend) || owed.size) { if (!signed) { signed = true; send('busy', { v: true }); } came = await drawn(); } if (n !== turnNo) return; if (!came || some(lost)) return fail(Error('لم تصل كل صور المرحلة'), 'late'); if (signed) { signed = false; send('busy', { v: false }); } }, 140);
    },
    /** a round or a stage begins: new dice, a fresh page in the black box. open is all that is needed to begin it again */
    take(open = {}, look) {
      const r = init?.replay; if (hand && !driven) { driven = true; Element.prototype.setPointerCapture = () => {}; /* a finger played back is not one the phone knows */ T = r ? r.t0 : 10070; } else clock();
      seed = r && !told ? r.seed : hand ? +q.get('seed') || 11 : (R.rnd() * 2 ** 32) >>> 0; told = 1; t0 = T; a = die(seed); b = die(seed ^ 0x9e3779b9); base = tid; log = []; size = 0; full = false;
      take = { open: copy(open), save: saved, settings: copy(door.settings), look: look || null, ver: init?.card?.ver || '', ...init?.fault ? { fault: 1 } : {} }; if (r && r.log !== undefined && !r.on) { r.on = 1; R.set(() => again(r.log ? r.log.split(',') : [], r.speed ?? 1), 30); }
    },
    result(v) { send('result', { v: copy(v) }); }, /** a picture for a style: from memory when it is there */ url(p) { const h = held(p); if (typeof h === 'string') return h; const i = new Image(); i.ours = 1; i.src = p; /* counted among what is on its way */ return p; }, measure(name, v) { send('measure', { name, v: copy(v) }); }, exit() { send('exit'); },
    /** the app's one sound engine; a game that stands alone has its own */
    get ear() { try { if (!top && parent.__ear) return parent.__ear; } catch {} return lone; },
    /** gives the way to stop hearing it */ on(type, f) { (calls[type] ||= []).push(f); return () => { const l = calls[type], i = l.indexOf(f); if (i >= 0) l.splice(i, 1); }; }, step: hand ? step : undefined, get box() { return box(); }, get pace() { return { ...pace }; },
    init: null
  };
  let up = false, turnNo = 0, signed = false, open; door.init = new Promise(r => { open = v => { if (init) return; init = v; saved = copy(v.save); Object.assign(door.settings, v.settings, hand ? { muted: true, haptics: false } : {}); wear(door.settings).then(() => r(v)); }; });
  const solo = async () => { let card = {}; try { card = await (await fetch('card.json')).json(); } catch {} const given = k => { try { return hand && JSON.parse(q.get(k)); } catch { return null; } }; open({ save: given('save'), settings: given('set') || {}, open: given('open') || undefined, look: q.get('look') || undefined, card, alone: true }); };
  addEventListener('message', e => { const m = e.data; if (e.source !== parent || top || !m || m.core !== 1) return; if (m.type === 'init') open(m); else if (m.type === 'settings') { if (!driven) { note(`s${b36(clock())}.${encodeURIComponent(JSON.stringify(m.v))}`); settle(m.v); } } else if (m.type === 'pause' || m.type === 'resume') tell(m.type); else if (m.type === 'close') { tell('close'); send('bye', { pace: { ...pace } }); } });
  if (top) solo(); else { send('hello'); R.set(() => { if (!init) solo(); }, 4000); }
})();
