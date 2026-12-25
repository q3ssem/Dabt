// The page of choices: letters, clearness, sound, hand and rest, and what is kept on the phone.
import { settings, FIRST } from './settings.js'; import { ahead } from './ahead.js'; import { sun, clock } from './sun.js'; import { sheet, tap, esc } from './ui.js'; import { update } from './update.js';
const SIZES = [.92, 1, 1.12, 1.25, 1.4], SIZE = ['أصغر', 'المعتاد', 'أكبر', 'كبير', 'كبير جدًا'], pct = v => `${Math.round(v * 100)}`, mb = kb => kb < 1000 ? `${kb} ك.ب` : `${(kb / 1024).toFixed(1)} م.ب`;
const pick = (k, l) => `<div class="pick" role="group">${l.map(([v, t]) => `<button data-k="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${settings.get(k) === v}">${t}</button>`).join('')}</div>`;
const dot = c => `<i class="dot" style="background:var(--${c})"></i>`;
const slide = (k, name, max, value, word) => `<label class="slide"><b>${name}</b><output>${word}</output><input type="range" data-s="${k}" min="0" max="${max}" step="1" value="${value}"></label>`;
const words = { size: i => SIZE[i], fx: v => +v ? pct(v / 100) + '%' : 'مطفأة', music: v => +v ? pct(v / 100) + '%' : 'مطفأة' };
/** o: { version, copy(), own() } */
export function panel(box, o) {
  const s = sun(), at = Math.max(0, SIZES.indexOf(settings.get('size'))), y = scrollY; box.hidden = false;
  box.innerHTML = `<header><h1>الإعدادات</h1></header>
<div class="words"><div class="try"><b>ذاكرة، تركيز، منطق</b><p>خبّئ المفتاح في الجرّة، ثم تذكّر أين وضعته بعد 25 ثانية.</p></div>
<h2>الخط</h2>${pick('font', [['', 'تجوال'], ['readex', 'ريدكس'], ['naskh', 'نسخ']])}${slide('size', 'الحجم', 4, at, SIZE[at])}${pick('heavy', [[false, 'عادي'], [true, 'عريض']])}
<h2>الوضوح</h2><b class="nm">الكلام</b>${pick('clear', [[false, 'عادي'], [true, 'أوضح']])}<b class="nm">الرسم</b>${pick('sharp', [['save', 'توفير البطارية'], ['mid', 'متوازن'], ['full', 'أعلى دقة']])}
<h2>الشكل</h2><b class="nm">النهار والليل</b>${pick('theme', [['auto', 'مثل الجهاز'], ['light', 'نهاري'], ['dark', 'ليلي'], ['sun', 'مع الغروب']])}${settings.get('theme') === 'sun' ? `<p class="sub">يصير ليليًا عند الغروب ${clock(s.set)}، ونهاريًا عند الشروق ${clock(s.rise)}. الوقت تقريبي من المنطقة الزمنية، ولا نطلب موقعك.</p>` : ''}<b class="nm">درجة الليل</b>${pick('dim', [['', 'أزرق دافئ'], ['black', 'أسود خالص']])}${settings.night() ? '' : '<p class="sub">تظهر حين يصير التطبيق ليليًا.</p>'}<b class="nm">لون التطبيق</b>${pick('tone', [['', dot('deep') + 'بحري'], ['copper', dot('copper') + 'نحاسي'], ['olive', dot('olive') + 'زيتوني']])}<b class="nm">حجم الأيقونات</b>${pick('tiles', [['', 'كبيرة'], ['small', 'صغيرة']])}</div>
<h2>الصوت</h2>${pick('muted', [[false, 'يعمل'], [true, 'صامت']])}<div class="${settings.get('muted') ? 'off' : ''}">${slide('fx', 'المؤثرات', 100, pct(settings.get('fx')), words.fx(pct(settings.get('fx'))))}<b class="nm">الموسيقى</b>${pick('tune', [['', 'مطفأة'], ['menu', 'خارج الألعاب'], ['all', 'دائمًا']])}${settings.get('tune') ? slide('music', 'مستوى الموسيقى', 100, pct(settings.get('music')), words.music(pct(settings.get('music')))) : ''}</div>
<h2>اليد والراحة</h2><b class="nm">الأزرار</b>${pick('big', [[false, 'عادية'], [true, 'أكبر']])}<b class="nm">اليد التي تلعب بها</b>${pick('left', [[false, 'اليمنى'], [true, 'اليسرى']])}<b class="nm">ذكّرني بالراحة</b>${pick('rest', [[0, 'لا'], [20, '20 د'], [30, '30 د'], [45, '45 د'], [60, 'ساعة']])}
<h2>التحديثات</h2><div id="upd"></div>
<h2>اللعب بلا إنترنت</h2><div id="all"></div>
<h2>تقدمك</h2><p>محفوظ على هذا الجهاز وحده. انقله قبل تغيير الجوال، أو إذا بدأت الأيقونة من الصفر.</p><div class="more"><button id="copy">انقل تقدمي</button><button id="own"${o.live ? ' hidden' : ''}>لوحة المالك</button></div><div class="more"><button id="first">أرجع الإعدادات الأصلية</button></div><p class="sub" id="ver">الإصدار ${o.version}</p>`;
  const $ = q => box.querySelector(q), again = () => panel(box, o);
  $('#own').onclick = () => { tap(); o.own(); }; let hits = 0; $('#ver').onclick = () => { if (++hits > 4) { $('#own').hidden = false; tap(); } }; $('#copy').onclick = () => { tap(); o.copy(); };
  box.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { settings.set(b.dataset.k, JSON.parse(b.dataset.v)); tap(); again(); }; });
  box.querySelectorAll('[data-s]').forEach(e => { const k = e.dataset.s, put = () => { e.previousElementSibling.textContent = words[k](e.value); e.style.setProperty('--p', `${e.value / e.max * 100}%`); }; put(); e.oninput = () => { put(); if (k === 'size') return; settings.set(k, e.value / 100); }; e.onchange = () => { if (k === 'size') { settings.set('size', SIZES[e.value]); again(); } if (k === 'fx' || k === 'size') tap(); }; });
  $('#first').onclick = () => { const a = settings.reset(); tap(); again(); sheet('<h3>رجعت الإعدادات كما كانت أول مرة</h3><p>تقدمك في الألعاب لم يتغير.</p>', [['تمام'], ['تراجع', () => { settings.fill(a); again(); }]]); };
  if (Object.keys(FIRST).every(k => settings.get(k) === FIRST[k])) $('#first').disabled = true; load($('#all')); fresh($('#upd'), o); scrollTo(0, y); if (o.at) { o.at = false; $('#upd').previousElementSibling.scrollIntoView(); }
}
/* ---------- a new version: what is in it, how big it is, bring it, use it ---------- */
const kb = n => n < 1024 * 1000 ? `${Math.max(1, Math.round(n / 1024))} ك.ب` : `${(n / 1048576).toFixed(1)} م.ب`, lines = l => l.map(v => `<b class="nm">${esc(v.ver)}</b><ul class="news">${v.lines.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('');
async function fresh(e, o) {
  const put = (t, b = '', more = '') => { e.innerHTML = `<p role="status">${t}</p>${b ? `<div class="more"><button id="up">${b}</button></div>` : ''}${more}`; return e.querySelector('#up'); }, old = o.news?.length ? `<details><summary>ما الجديد في نسختك</summary>${lines(o.news.slice(0, 3))}</details>` : '', here = () => e.isConnected;
  const start = (t = `نسختك ${esc(o.ver)}. التحديث ينزّل ما تغيّر فقط، وتقدمك لا يتأثر.`) => { const b = put(t, 'ابحث عن تحديث', old); b.onclick = () => { tap(); find(); }; };
  async function find() { put('نبحث عن تحديث…'); const v = await update.look(); if (!here()) return; if (!v || v.bad) return start('تعذّر البحث الآن. تأكد من الاتصال ثم أعد المحاولة.'); if (v.same) return start(`نسختك ${esc(o.ver)} هي الأحدث.`); const at = v.news.findIndex(q => q.ver === o.ver), news = lines(at < 0 ? v.news.slice(0, 1) : v.news.slice(0, at));
    const b = put(`وصلت النسخة ${esc(v.ver)}. ${v.ready || !v.n ? 'ملفاتها على جهازك وجاهزة.' : `حجم التحديث ${kb(v.bytes)}.`}`, 'حدّث الآن', news); b.onclick = () => { tap(); bring(news); }; }
  async function bring(news) { put('ينزل التحديث…', '', `<div class="bar2"><i></i></div>${news}`); const v = await update.get(p => { const i = e.querySelector('.bar2 i'); if (i) i.style.width = `${p * 100}%`; }); if (!here()) return; if (!v?.ready) { const b = put('انقطع الاتصال قبل أن يكتمل التحديث. نسختك تعمل كما هي، وما نزل محفوظ.', 'أكمل التحديث', news); b.onclick = () => { tap(); bring(news); }; return; } put('اكتمل التنزيل. يفتح التطبيق بالنسخة الجديدة…'); const r = await update.turn(); if (r?.many && here()) put('التحديث جاهز. أغلق نسخة التطبيق الأخرى المفتوحة، ثم افتحه من جديد.'); }
  if (!update.works) return put(`نسختك ${esc(o.ver)}. التحديث من داخل التطبيق يعمل في عنوانه الخاص، ولا يعمل داخل صفحة التجربة.`, '', old); if (await update.waits()) { if (here()) find(); } else if (here()) start();
}
/* ---------- all the games on the phone ---------- */
async function load(e) {
  const s = await ahead.state(), show = p => { const b = e.querySelector('.bar2 i'); if (b) { b.style.width = `${p * 100}%`; e.querySelector('p').textContent = `ينزل الآن: ${Math.round(p * 100)}%. ابقِ هذه الصفحة مفتوحة.`; } };
  if (!ahead.keeps) { e.innerHTML = '<p>الحفظ على الجهاز يعمل حين تفتح التطبيق من عنوانه الخاص، ولا يعمل داخل صفحة التجربة.</p>'; return; }
  const full = s.games === s.of; e.innerHTML = `<p>${full ? `كل الألعاب محفوظة على جهازك (${mb(s.all)}) وتفتح فورًا بلا إنترنت، وكل تحديث ينزل معه جديدها كلها.` : `محفوظ على جهازك ${s.games} من ${s.of} لعبة. نزّل الباقي مرة واحدة على الواي فاي، ثم العب بلا إنترنت.`}</p>${full ? '' : `<div class="bar2"><i></i></div><div class="more"><button id="go">${ahead.busy ? 'أوقف التنزيل' : `نزّل كل الألعاب (${mb(s.all - s.kb)})`}</button></div>`}<p class="sub">أضف التطبيق إلى الشاشة الرئيسية حتى لا يحذف الجهاز الملفات بعد مدة من عدم اللعب.</p>`;
  const go = e.querySelector('#go'); if (go) go.onclick = async () => { tap(); if (ahead.busy) { ahead.stop(); return load(e); } go.textContent = 'أوقف التنزيل'; const r = await ahead.all(show); if (e.isConnected) { await load(e); if (r?.bad) e.querySelector('p').textContent = 'انقطع الاتصال قبل أن يكتمل التنزيل. ما نزل محفوظ، واضغط الزر ليكمل الباقي.'; } };
}
