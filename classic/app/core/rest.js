// A kind word after a while. It never stops a round: it waits until one ends, or until the player is back on the front page.
import { settings } from './settings.js';
let played = 0, away = 0, last = performance.now(), due = false; const GAP = 5 * 60e3;
/** ten seconds at a time, and only while the screen is lit; five minutes away count as a rest */
export function rest(tell) {
  const beat = () => { const n = performance.now(), d = n - last; last = n; if (document.hidden || d > 60e3) { away += d; if (away >= GAP) { played = 0; due = false; } return; } away = 0; played += d; const m = settings.get('rest'); due = !!m && played >= m * 60e3; };
  setInterval(beat, 10e3); document.addEventListener('visibilitychange', beat); settings.on(() => { due = false; });
  return { /** a good moment: a round has just ended, or the front page is open */ moment() { beat(); if (!due) return; due = false; const m = Math.round(played / 60e3); played = 0; tell(m); }, get played() { return played; }, set played(v) { played = v; } };
}
