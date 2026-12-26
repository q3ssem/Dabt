// محرك الصوت الواحد للقصة كلها. يأتي من التطبيق إن وُجد، وإلا فللقصة محركها. لا يُنشأ إلا من لمسة مكتملة: touchend أو click
let given = null, lone = null, seen = 0, pos = 0;
export const ear = {
  use(e) { given = e || null; }, get ctx() { return given ? given.ctx : lone; },
  wake(fresh) {
    if (given) return given.wake(fresh);
    const t = performance.now(); if (lone && t - seen > 400) { if (lone.state !== 'running' || lone.currentTime === pos) fresh = true; else { seen = t; pos = lone.currentTime; } } if (fresh && lone) { lone.close().catch(() => {}); lone = null; }
    if (!lone) { if (navigator.userActivation?.isActive === false) return null; lone = new (window.AudioContext || window.webkitAudioContext)(); seen = t; pos = lone.currentTime; } if (lone.state !== 'running') lone.resume().catch(() => {}); return lone;
  }
};
