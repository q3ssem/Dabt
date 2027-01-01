// lab/4: the list that opens when a game is paused. All that is not a move lies here, so that the glass is left to the game.
import { key } from '../../keys/1.js';
/** the key that stops the game */
export const PAUSE = key('pause', '');
/** o: { stage: has stages to choose, lesson, solve, again, birds } */
export const menu = o => `<div class="mn" hidden role="dialog" aria-modal="true" aria-label="توقف"><div class="sheet"><h2></h2><p></p><button class="go">أكمل اللعب</button><div class="rows"><button class="ls">${key('stages', '')}<span>المراحل</span></button>${o.again ? `<button class="re">${key('reset', '')}<span>من البداية</span></button>` : ''}${o.solve ? `<button class="sl">${key('solve', '')}<span>الحل</span></button>` : ''}${o.lesson ? `<button class="ho">${key('help', '')}<span>كيف ألعب؟</span></button>` : ''}</div><div class="togs"><button class="mu">${key('sound', '')}<span></span></button>${o.birds ? `<button class="bd">${key('bird', '')}<span></span></button>` : ''}<button class="th">${key('moon', '')}<span></span></button></div><div class="extra_"></div><button class="hm">${key('home', '')}<span>${self.door.home || 'القائمة الرئيسية'}</span></button></div></div>`;
/** an answer is not shown by a touch that fell there: it is asked for twice */
export const twice = (b, f) => { const s = b.querySelector('span'), was = s.textContent; let t = 0; b.onclick = () => { if (t) { clearTimeout(t); t = 0; s.textContent = was; return f(); } s.textContent = 'متأكد؟ المس ثانية'; t = setTimeout(() => { t = 0; s.textContent = was; }, 3000); }; };
