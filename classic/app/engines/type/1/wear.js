// type/1: what the player chose for the words of every page: the letters, their size and weight, how clear they stand, and how the buttons lie.
const root = document.documentElement, at = f => `url(${new URL(`./${f}.woff2`, import.meta.url)})`, MORE = { readex: ['more/readex', 'more/readex-latin', '96%'], naskh: ['more/naskh', 'more/naskh-latin', '112%'] }, OLD = ['tajawal', 'tajawal-latin', '100%'], LATIN = 'U+0000-00FF'; let worn = [], key = '';
/** the family is always T, on a page or on a canvas: other letters step in under the same name, brought to the same width */
async function letters(font, heavy) {
  const k = `${font}${heavy ? '+' : ''}`; if (k === key) return; key = k; for (const f of worn) document.fonts.delete(f); worn = []; if (!MORE[font] && !heavy) return;
  const [ar, la, sizeAdjust] = MORE[font] || OLD, make = (f, weight, more) => new FontFace('T', at(f), { weight, sizeAdjust, display: 'block', ...more }), l = [make(`${ar}-${heavy ? 700 : 400}`, '400'), make(`${ar}-700`, '700'), make(`${la}-${heavy ? 700 : 400}`, '400', { unicodeRange: LATIN }), make(`${la}-700`, '700', { unicodeRange: LATIN })];
  await Promise.all(l.map(f => f.load().catch(() => null))); if (k !== key) return; worn = l.filter(f => f.status === 'loaded'); worn.forEach(f => document.fonts.add(f));
}
export async function wear(s) {
  const z = s.size || 1; root.style.setProperty('--fs', z); root.style.setProperty('--fs2', Math.min(z, 1.2)); root.dataset.size = z > 1.2 ? 'big' : '';
  root.dataset.tone = s.tone || ''; root.dataset.dim = s.dim || ''; root.toggleAttribute('data-clear', !!s.clear); root.toggleAttribute('data-big', !!s.big); root.toggleAttribute('data-left', !!s.left); await letters(s.font, s.heavy);
}
