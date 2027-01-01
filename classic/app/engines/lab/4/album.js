// lab/4: the album of postcards: a place's card is won when its stages are done, and once won it stays. Shared by the games that have places.
const LOCK = '<svg viewBox="0 0 30 30" fill="none" stroke="#7a5638" stroke-width="2.6" stroke-linejoin="round"><path d="M9 14V9.5a6 6 0 0 1 12 0V14"/><rect x="5.5" y="14" width="19" height="12.5" rx="3" fill="#f6e2ba"/><path d="M15 18.5v3.5" stroke-linecap="round"/></svg>';
const SIGN = '<svg viewBox="0 0 54 44"><g stroke="#3a281e" stroke-width="2"><rect x="9" y="4" width="40" height="27" rx="2" fill="#f0c98a" transform="rotate(7 29 17)"/><rect x="4" y="11" width="42" height="29" rx="2" fill="#fdeccd"/><rect x="8" y="15" width="34" height="16" fill="#3c9a94"/><path d="M8 31l10-9 7 5 6-4 11 8z" fill="#e0a13c"/></g></svg>';
/** cards: [picture, name, how it is won] of each place; has(i): its stages are done; state(): what is kept of the cards, 1 won and not looked at, 2 seen; keep(): writes it down */
export function album({ cards, has, state, keep }) {
  const make = (c, html) => { const e = document.createElement('div'); e.className = c; e.innerHTML = html; document.body.append(e); return e; };
  const won = () => { const W = state(); let n = 0; cards.forEach((_, i) => { if (!W[i] && has(i)) { W[i] = 1; n++; } }); return n; };
  const face = ([src, name], fresh) => `<img src="${src}" alt="" decoding="async"><b>${name}</b>${fresh ? '<i>جديدة</i>' : ''}`; let hide = 0, note = null, book = null;
  const api = {
    /** the key that opens it */
    button() { won(); const W = Object.values(state()), b = document.createElement('button'); b.className = 'albumkey'; b.innerHTML = `${SIGN}<span><b>ألبوم البطاقات</b><small>${W.length ? `جمعت ${W.length} من ${cards.length}` : 'أكمل مراحل مكان واربح بطاقته'}</small></span>${W.includes(1) ? '<em>جديد</em>' : ''}`; b.onclick = () => api.open(b); return b; },
    open(from) {
      won(); const W = state(); book = make('book', `<div class="in"><div class="top"><h2>ألبوم البطاقات</h2><button class="shutbook">رجوع</button></div><div class="cards">${cards.map((c, i) => W[i] ? `<button class="pc" data-c="${i}">${face(c, W[i] === 1)}</button>` : `<div class="pc shut">${LOCK}<span>${c[2] || `أكمل المراحل ${i * 5 + 1} إلى ${i * 5 + 5}`}</span></div>`).join('')}</div></div>`); book.setAttribute('role', 'dialog'); book.setAttribute('aria-label', 'ألبوم البطاقات');
      for (const i in W) W[i] = 2; keep(); book.querySelector('.shutbook').onclick = () => { api.close(); from?.replaceWith(api.button()); };
      book.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { const big = make('bigcard', `<div class="pc">${face(cards[b.dataset.c])}</div><button>إغلاق</button>`); big.onclick = () => big.remove(); }; });
    },
    close() { book?.remove(); book = null; },
    /** after a stage is won: says so when it brought a card */
    cheer() { if (!won()) return false; clearTimeout(hide); note?.remove(); note = make('wonCard', 'ربحت بطاقة جديدة. تجدها في ألبوم البطاقات'); note.setAttribute('role', 'status'); hide = setTimeout(() => note.remove(), 5200); return true; }
  }; return api;
}
