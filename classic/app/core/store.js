// The one place that writes on this phone. If the phone refuses, the app goes on and keeps things until it is closed.
const mem = new Map(), P = 'app:v1:'; let ok = true; try { localStorage.setItem(P + 'try', '1'); localStorage.removeItem(P + 'try'); } catch { ok = false; }
const spare = []; // what may be thrown away when the phone is full
export const store = {
  get safe() { return ok; }, spare(f) { spare.push(f); },
  read(k, or = null) { try { const v = ok ? localStorage.getItem(P + k) : mem.get(k); return v == null ? or : JSON.parse(v); } catch { return or; } },
  write(k, v) { const s = JSON.stringify(v); if (!ok) { mem.set(k, s); return true; } try { localStorage.setItem(P + k, s); return true; } catch { for (const f of spare) f(); try { localStorage.setItem(P + k, s); return true; } catch { return false; } } },
  drop(k) { mem.delete(k); try { localStorage.removeItem(P + k); } catch {} },
  /** a key left by an earlier version of the app: read, never changed */
  old(k) { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : null; } catch { return null; } },
  keys(from) { if (!ok) return [...mem.keys()].filter(k => k.startsWith(from)); const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + from)) o.push(k.slice(P.length)); } return o; }
};
