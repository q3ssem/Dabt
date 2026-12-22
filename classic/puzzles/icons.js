// Stage pictures: two code-drawn line motifs per stage, taken from the approved named-icon set.
import motifs from './motifs.js';
export function icon(pair) { const [a, b] = pair.split(' '); return `<svg viewBox="0 0 44 36" aria-hidden="true"><path d="${motifs[a]}" transform="translate(2 1) scale(1.72)"/>${b ? `<path class="d" d="${motifs[b]}" transform="translate(27 16) scale(.8)"/>` : ''}</svg>`; }
