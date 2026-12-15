// OMEGA R02 · CREATIVE FUSION — one scene, one play surface.
// A puzzle view that marks its grid with data-scene-anchor="x,y,w,h" (the grid rectangle in the scene's 430×932
// reference frame) gets the screen's scene scaled and placed so that rectangle lands exactly on the live grid:
// the board is drawn *in* the scene instead of floating on a second copy of it. Display only; no engine access.
export function installSceneAnchor(doc, screen) {
  const win = doc.defaultView; let raf = 0, ro = null, watched = null;
  const clear = () => { ro?.disconnect();ro=null;watched=null;delete screen.dataset.sceneAnchored; screen.style.removeProperty('--om-scene-size'); screen.style.removeProperty('--om-scene-pos'); screen.style.removeProperty('--om-scene-top'); };
  const place = () => {
    raf = 0;
    const host = screen.querySelector('.puzzle-runtime'); const grid = host?.shadowRoot?.querySelector('[data-scene-anchor]');
    if (!grid || screen.dataset.crPage !== 'puzzle') { clear(); return; }
    if (watched !== grid) { ro?.disconnect(); ro = new win.ResizeObserver(schedule); ro.observe(grid); watched = grid; }
    const [x, y, w] = grid.dataset.sceneAnchor.split(',').map(Number);
    const g = grid.getBoundingClientRect(), cs = win.getComputedStyle(grid), sr = screen.getBoundingClientRect();
    const left = g.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth), top = g.top + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth);
    const inner = g.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    if (!(inner > 0)) return;
    const s = inner / w;
    screen.style.setProperty('--om-scene-size', `${(430 * s).toFixed(2)}px auto`);
    screen.style.setProperty('--om-scene-pos', `${(left - sr.left - x * s).toFixed(2)}px ${(top - sr.top + screen.scrollTop - y * s).toFixed(2)}px`);
    const oy = top - sr.top + screen.scrollTop - y * s; screen.style.setProperty('--om-scene-top', `${Math.max(0, oy).toFixed(1)}px`);
    screen.dataset.sceneAnchored = 'true';
  };
  const schedule = () => {
    if (doc.hidden || screen.dataset.crPage !== 'puzzle') {
      if (raf) win.cancelAnimationFrame(raf);
      raf=0;
      if (watched) clear();
      return;
    }
    if (!raf) raf = win.requestAnimationFrame(place); };
  new win.MutationObserver(schedule).observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-cr-page', 'data-uxe'] });
  doc.addEventListener('visibilitychange',schedule);
  win.addEventListener('pagehide',()=>{if(raf)win.cancelAnimationFrame(raf);raf=0;clear()});
  win.addEventListener('pageshow',schedule);
  win.addEventListener('resize', schedule); doc.addEventListener('scroll', schedule, true);
  schedule(); return schedule;
}
