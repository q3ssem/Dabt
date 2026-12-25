// keys/1: the painted buttons every puzzle shares: round keys, the wooden tray under them and the plate of the title. The engines say where they stand, keys.css how they look.
const url = n => self.door.url(new URL(`./1/${n}.webp`, import.meta.url).href), root = document.documentElement;
for (const n of ['tray', 'title']) root.style.setProperty('--' + n, `url("${url(n)}")`);
const WORD = { undo: 'تراجع', reset: 'إعادة', hint: 'تلميح', solve: 'الحل', sound: 'الصوت', mute: 'الصوت', water: 'الماء', launch: 'أطلق', wait: 'انتظر', stone: 'حجر', cross: 'علامة' };
/** one painted key; w: the word under it, none when it is empty */
export const key = (n, w = WORD[n]) => `<img class="key" src="${url(n)}" alt="" draggable="false">${w ? `<span>${w}</span>` : ''}`;
/** another picture for a key that is there: the sound on or off */
export const turn = (b, n) => { b.querySelector('.key').src = url(n); };
