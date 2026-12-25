// The one sound engine of the whole app. Phones let sound begin only from a finished touch, and may leave an engine that began too early silent for good:
// so the engine is made here, by the touch that opens a game, and every game speaks through it.
let ctx = null, seen = 0, pos = 0;
export const ear = self.__ear = {
  get ctx() { return ctx; },
  /** call it from a finished touch (touchend, click, keydown): gives an engine that runs. fresh: the old one is thrown away */
  wake(fresh) {
    const t = performance.now(); if (ctx && t - seen > 400) { if (ctx.state !== 'running' || ctx.currentTime === pos) fresh = true; else { seen = t; pos = ctx.currentTime; } } if (fresh) ear.drop();
    if (!ctx) { if (navigator.userActivation?.isActive === false) return null; /* the end of a scroll is not a touch that may begin sound */ ctx = new (window.AudioContext || window.webkitAudioContext)(); seen = t; pos = ctx.currentTime; const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx;
  },
  drop() { const c = ctx; ctx = null; try { c?.close().catch(() => {}); } catch {} }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) ear.drop(); }); addEventListener('pagehide', () => ear.drop());
