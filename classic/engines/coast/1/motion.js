// Curves with weight. Pure numbers, so the checks can load the games without a browser.
export const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
/** weight: goes from 0 to 1, swings past and comes to rest. t in seconds, f swings a second, z how fast it calms */
export const settle = (t, f = 3, z = .4) => { if (t <= 0) return 0; const w = 6.2832 * f, d = w * Math.sqrt(1 - z * z), k = Math.exp(-z * w * t); return k < .004 ? 1 : 1 - k * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
/** a knock that dies away: starts at 0, kicks to about 1, rings down to 0 */
export const ring = (t, f = 5, z = .16) => { if (t <= 0) return 0; const w = 6.2832 * f, k = Math.exp(-z * w * t); return k < .01 ? 0 : k * Math.sin(w * t); };
