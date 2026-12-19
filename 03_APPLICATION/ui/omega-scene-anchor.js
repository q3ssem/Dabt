// OMEGA R02 · CREATIVE FUSION — one scene, one play surface.
// A puzzle view that marks its grid with data-scene-anchor="x,y,w,h" (the grid rectangle in the scene's 430×932
// reference frame) gets the screen's scene scaled and placed so that rectangle lands exactly on the live grid:
// the board is drawn *in* the scene instead of floating on a second copy of it. Display only; no engine access.
export function installSceneAnchor(doc, screen) {
  const win = doc.defaultView; let raf = 0, ro = null, watched = null;
  const clear = () => { ro?.disconnect();ro=null;watched=null;delete screen.dataset.sceneAnchored; screen.style.removeProperty('--om-scene-size'); screen.style.removeProperty('--om-scene-pos'); screen.style.removeProperty('--om-scene-top'); };
  const findGrid = () => screen.querySelector('.puzzle-runtime')?.shadowRoot?.querySelector('[data-scene-anchor]');
  // setProperty and dataset assignments can invalidate style even if a layout pass
  // produced the same output. Read the inline value, not computed style.
  const write = (name,value) => { if(screen.style.getPropertyValue(name)!==value)screen.style.setProperty(name,value); };
  const place = () => {
    raf = 0;
    const grid = findGrid();
    if (!grid || screen.dataset.crPage !== 'puzzle') { if(watched)clear(); return; }
    if (watched !== grid) { ro?.disconnect(); ro = new win.ResizeObserver(schedule); ro.observe(grid); watched = grid; }
    const [x, y, w] = grid.dataset.sceneAnchor.split(',').map(Number);
    const g = grid.getBoundingClientRect(), cs = win.getComputedStyle(grid), sr = screen.getBoundingClientRect();
    const left = g.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth), top = g.top + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth);
    const inner = g.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    if (!(inner > 0)) return;
    const s = inner / w;
    write('--om-scene-size', `${(430 * s).toFixed(2)}px auto`);
    write('--om-scene-pos', `${(left - sr.left - x * s).toFixed(2)}px ${(top - sr.top + screen.scrollTop - y * s).toFixed(2)}px`);
    const oy = top - sr.top + screen.scrollTop - y * s; write('--om-scene-top', `${Math.max(0, oy).toFixed(1)}px`);
    if(screen.dataset.sceneAnchored!=='true')screen.dataset.sceneAnchored = 'true';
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
  win.addEventListener('resize', schedule); doc.addEventListener('scroll', () => {
    // Most puzzles have no scene anchor. Never queue graphics work for those scrolls;
    // a newly mounted anchor is still discovered even before its first observer callback.
    if (!raf && (watched || (screen.dataset.crPage==='puzzle' && findGrid()))) schedule();
  }, {capture:true,passive:true});
  schedule(); return schedule;
}
