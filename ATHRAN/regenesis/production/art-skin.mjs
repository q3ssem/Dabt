// MINDLAB VI Grand Unification — SACRED ALPHA board pieces for the locked B04 station 12 (reversible).
// Adds a verified SACRED ALPHA picture inside existing buttons of the locked workshop views. It never
// changes an engine, a rule, a label, an event or a hit target: pictures are aria-hidden and have
// pointer-events:none, so taps still land on the original button. Remove a line here to roll it back;
// open the preview with ?skin=0 to see the stations without it (used for in-game before/after).
// Sources and hashes: MINDLAB_VI_GRAND_UNIFICATION/SACRED_ALPHA_PROCESSING.json.
const A = name => new URL(`../art/sacred_alpha/${name}.webp`, import.meta.url).href;
export const SKIN = Object.freeze({
  // 12: the carrier and the record are pieces that stand on the drawn ice tiles of the locked B04 board
  ml10_12: [
    {sel: 'button[data-cell][aria-label*="الحامل"]', img: 'ml10_12/record_carrier', tag: 'carrier'},
    {sel: 'button[data-cell][aria-label*="السجل"]', img: 'ml10_12/archive_record', tag: 'record'}]
});
// MINDLAB VI interaction mandate: pictures on text buttons (19, 20, 22) were withdrawn; 20-22 now have a
// production view (view-b07.mjs) and 19 is listed as LEGACY_TEXT_INTERACTION pending its own view.
export function skinEnabled(loc = globalThis.location) {
  try { return new URLSearchParams(loc?.search ?? '').get('skin') !== '0'; } catch { return true; }
}
function apply(root, rules) {
  const want = new Map();
  for (const r of rules) for (const b of root.querySelectorAll(r.sel)) if (!want.has(b)) want.set(b, r);
  // a button that no longer matches (e.g. the carrier moved) loses its picture
  for (const i of root.querySelectorAll('img.gx-skin')) if (!want.has(i.parentElement)) { i.parentElement.classList.remove('gx-skinned'); i.remove(); }
  for (const [b, r] of want) {
    const name = typeof r.img === 'function' ? r.img(b) : r.img;
    const have = b.querySelector(':scope > img.gx-skin');
    if (have && have.dataset.skin === name) continue;
    have?.remove();
    const i = document.createElement('img');
    i.src = A(name); i.alt = ''; i.className = 'gx-skin gx-skin-' + r.tag; i.dataset.skin = name;
    i.setAttribute('aria-hidden', 'true'); i.draggable = false; i.decoding = 'async';
    b.classList.add('gx-skinned'); b.prepend(i);
  }
}
// returns a disposer; the observer is tied to the open station and stopped on close
export function attachSkin(stationId, root) {
  const rules = SKIN[stationId];
  if (!rules || !skinEnabled()) return () => {};
  apply(root, rules);
  const mo = new MutationObserver(() => apply(root, rules));
  mo.observe(root, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'aria-label', 'data-token']});
  return () => mo.disconnect();
}
