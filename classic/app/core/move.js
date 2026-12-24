// Progress travels: from this phone, or from the browser to the icon on the home screen, as one text. Loaded only when it is asked for.
import { store } from './store.js'; import { sheet, tap, esc } from './ui.js';
const $ = id => document.getElementById(id), many = n => n === 1 ? 'لعبة واحدة' : n === 2 ? 'لعبتان' : n < 11 ? n + ' ألعاب' : n + ' لعبة', MAX = 4e6;
/** a text to take out: copy it, or hand it over as a file */
export function take(title, note, name, text) {
  const file = () => new File([text], name, { type: 'text/plain' }); let share = false; try { share = !!navigator.canShare?.({ files: [file()] }); } catch {}
  sheet(`<h3>${title}</h3><p>${note}</p><textarea id="out" readonly dir="ltr" rows="4"></textarea><div class="more"><button id="cp">انسخ</button><button id="fl">${share ? 'أرسله أو احفظه' : 'احفظ ملفًا'}</button></div>`, [['تم']]); $('out').value = text;
  $('cp').onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { $('out').select(); try { ok = document.execCommand('copy'); } catch {} } tap(); $('cp').textContent = ok ? 'نُسخ' : 'حدّد النص وانسخه'; };
  $('fl').onclick = async () => { tap(); if (share) { try { await navigator.share({ files: [file()] }); } catch {} return; } const a = document.createElement('a'); a.href = URL.createObjectURL(file()); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
}
/** what a text holds: its games, or null when it is not a progress of this app */
export function look(text) { try { const o = text.length < MAX && JSON.parse(text.trim()); return o?.kind === 'mind-games-progress' && o.games && typeof o.games === 'object' && !Array.isArray(o.games) ? o : null; } catch { return null; } }
export function move({ app, vault, fav, after }) {
  const all = vault.all(), n = Object.keys(all).length;
  sheet(`<h3>انقل تقدمي</h3><p>إلى جوال آخر، أو من المتصفح إلى أيقونة التطبيق.</p><p>${n ? `عندك هنا تقدم في ${many(n)}.` : 'لا يوجد تقدم هنا بعد.'}</p><div class="more"><button id="ex" ${n ? '' : 'disabled'}>1. خذه من هنا</button><button id="im">2. ضعه هنا</button></div>`, [['رجوع']]);
  $('ex').onclick = () => { tap(); take('خذ تقدمك', 'انسخه، ثم افتح التطبيق في المكان الجديد: الإعدادات، «انقل تقدمي»، «ضعه هنا».', 'mind-games-progress.txt', JSON.stringify({ kind: 'mind-games-progress', v: 1, app: app.ver, at: new Date().toISOString(), games: all, fav: [...fav] })); };
  $('im').onclick = () => { tap(); put(); };
  const put = () => {
    let v = ''; sheet(`<h3>ضع تقدمك هنا</h3><p>الصق النص الذي نسخته. يُضاف إلى تقدمك الموجود، ولا ينقص منه شيء.</p><textarea id="in" dir="ltr" rows="4" aria-label="نص التقدم"></textarea><div class="more"><button id="ps">الصق</button><button id="pf">اختر الملف</button></div><input id="ff" type="file" accept=".txt,.json,text/plain,application/json" hidden><p class="sub" id="er" role="status"></p>`, [['أضفه', () => join(v)], ['رجوع']]);
    const go = $('card').querySelector('[data-a="0"]'), read = t => { v = t; const o = look(t); go.disabled = !o; $('er').textContent = !t ? '' : o ? `فيه تقدم في ${many(Object.keys(o.games).length)}.` : 'هذا ليس نص تقدم من هذا التطبيق. انسخه كاملًا وأعد لصقه.'; }; go.disabled = true;
    $('in').oninput = () => read($('in').value); $('ps').onclick = async () => { tap(); try { read($('in').value = await navigator.clipboard.readText()); } catch { $('in').focus(); $('er').textContent = 'اضغط مطوّلًا داخل المربع ثم اختر «لصق».'; } };
    $('pf').onclick = () => { tap(); $('ff').click(); }; $('ff').onchange = async () => { const f = $('ff').files[0]; if (f) read(f.size < MAX ? $('in').value = await f.text() : '?'); };
  };
  const join = text => {
    const o = look(text); if (!o) return put(); const was = [...fav], r = vault.join(o.games, app.games), f = Array.isArray(o.fav) ? o.fav.filter(x => app.games.some(g => g.id === x)) : []; store.write('fav', [...new Set([...was, ...f])]);
    if (r.full) { r.undo(); store.write('fav', was); return sheet('<h3>لم يُضف التقدم</h3><p>لا توجد مساحة تكفي على هذا الجهاز. لم يتغير شيء.</p>', [['حسنًا']]); }
    sheet(`<h3>${r.names.length ? 'وصل تقدمك' : 'تقدمك هنا كامل'}</h3><p>${r.names.length ? `زاد التقدم في ${many(r.names.length)}: ${r.names.slice(0, 6).map(esc).join('، ')}${r.names.length > 6 ? '، وغيرها' : ''}.` : 'لا يوجد في النص شيء ينقصك.'}</p>`, r.names.length ? [['تم', after], ['تراجع', () => { r.undo(); store.write('fav', was); after(); }]] : [['تم', after]]);
  };
}
