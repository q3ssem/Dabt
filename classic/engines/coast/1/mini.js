// coast/1: the little pictures of the stages, drawn on a square of cells.
/** lay a board of w by h cells in the middle of the small canvas */
export const fit = (g, w, h) => { const k = Math.min(156 / w, 196 / h); g.translate((168 - w * k) / 2, (208 - h * k) / 2); g.scale(k, k); };
/** a dot on cell p of a board w cells wide */
export const dot = (g, p, w, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(p % w + .5, (p / w | 0) + .5, r, 0, 7); g.fill(); };
export const soft = n => n ? '#5d7f8c' : '#c6ab7e';
/** still water with a soft shore */
export const pool = (g, w, h, n) => { g.fillStyle = n ? '#21566b' : '#a9dcd2'; g.beginPath(); g.moveTo(1, -.35); g.bezierCurveTo(w * .4, -.6, w * .7, -.1, w - .6, -.3); g.bezierCurveTo(w + .5, 0, w + .1, h * .4, w + .3, h - .8); g.bezierCurveTo(w + .1, h + .5, w * .6, h + .1, w * .4, h + .3); g.bezierCurveTo(-.4, h + .4, -.1, h * .6, -.3, h * .4); g.bezierCurveTo(-.5, .2, 0, -.2, 1, -.35); g.fill(); };
