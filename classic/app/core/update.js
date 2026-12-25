// A new version from inside the app. The keeper of the files (sw.js) does the work; here are its three questions and its progress.
const works = self === top && 'serviceWorker' in navigator, sw = works ? navigator.serviceWorker : null;
/** one question; null when nobody answers. a long download goes on for as long as something moves */
const ask = (what, quiet = 15000, moved) => new Promise(ok => { const to = sw?.controller; if (!to) return ok(null); const c = new MessageChannel(); let t = 0; const wind = () => { clearTimeout(t); t = setTimeout(() => end(null), quiet); }, hear = e => { if (e.data?.of) moved?.(e.data.got / e.data.of); if (e.data?.of || e.data?.moved) wind(); }, end = v => { clearTimeout(t); sw.removeEventListener('message', hear); ok(v); }; sw.addEventListener('message', hear); c.port1.onmessage = e => end(e.data); wind(); to.postMessage({ ask: what }, [c.port2]); });
export const update = {
  works, look: () => ask('look'), /** every game was brought: from now on an update brings every game too */ whole: () => ask('whole'), get: moved => ask('get', 30000, moved),
  /** the new version steps in and the app opens again with it */
  async turn() { const r = await ask('turn'); if (r?.done) location.replace(location.pathname); return r; },
  /** is a version already here, waiting for the next opening? */
  async waits() { if (!sw?.controller) return false; try { return !!await (await caches.open('mind:meta')).match(new URL('./next', location.href).href); } catch { return false; } }
};
