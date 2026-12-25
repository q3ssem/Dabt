import stages from './stages.js'; import text from './text.js';
const T = text, door = self.door, init = await door.init, safe = door.settings.safe || [0, 0];
document.documentElement.style.setProperty('--sat', `max(env(safe-area-inset-top),${safe[0]}px)`); document.documentElement.style.setProperty('--sab', `max(env(safe-area-inset-bottom),${safe[1]}px)`);
document.body.insertAdjacentHTML('afterbegin', `<canvas id="c"></canvas><div id="ld">${T.wait}</div>
<header><div class="plate"><span id="t"></span><small id="n"></small></div><button id="hm" aria-label="${T.home}"></button><button id="ls" aria-label="${T.stages}"></button><button id="th" aria-label="${T.theme}"></button><button id="mu" aria-label="${T.sound}"></button></header>
<div id="say" role="status"></div><footer id="f" class="tray"></footer>
<div id="pk" hidden><header><button id="cl">${T.close}</button><h2 id="pt"></h2><p id="pn"></p></header><div id="gr"></div></div>
<div id="win" hidden><b>${T.won}</b><p id="wp"></p><div><button id="nx">${T.next}</button><button id="ag">${T.again}</button></div></div>`);
(await import('./look-modern.js')).default(stages, text, init);
