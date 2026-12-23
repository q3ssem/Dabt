// قصة «موعد عند الشق»: نص الفصول وشاشة الحوار. المتكلم: L ليان، F فادي، N الراوي. والثالث تعبير الوجه. كل فصل: قبل اللغز وبعده
// scene لوحة الفصل، تظهر مع أول سطر. at مكان المشهد من صور الحوار، وتاليه وقته: day أو night. وبعد الشرطة مكان الحوار الثاني إن اختلف
export const CHAPTERS = [
  { name: 'البيت الفارغ', won: 'أحسّ كل منهما بالآخر', at: ['rooms night'], mem: ['glasses', 'scarf'], before: [
    ['N', 'منذ سنة، تنام ليان على جانبها من السرير وتترك الجانب الآخر خاليًا.'],
    ['L', 'في ليلة العاصفة قالوا إن فادي مات في المختبر. صدّقتهم.', 'sad'],
    ['L', 'تركت كوبه حيث كان. حتى الساعة لم أضبطها. ما زالت الثالثة وعشر دقائق.', 'tear'],
    ['N', 'في العالم الآخر، يجلس فادي في البيت نفسه. يبرد الشاي في الكوبين.'],
    ['F', 'شغّلت الجهاز. ماتت ليان، وبقيت أنا.', 'sad'],
    ['N', 'هذه الليلة، حرّكت ليان الصندوق. في بيت فادي، انزلق الصندوق من تلقاء نفسه.']], after: [
    ['L', 'رفعت يدي عن الصندوق. من دفعه الآن؟', 'shock'],
    ['L', 'ماذا لو دفعتُه مرة أخرى؟', 'soft'],
    ['F', 'تخطو خطوتين ثم تتردّد. هكذا كانت تمشي في الظلام.', 'tear'],
    ['L', 'فادي؟', 'shock'],
    ['N', 'لم يسمع اسمه. رفع رأسه لمّا توقفت خطواتها.']] },
  { name: 'ثلاث طرقات', won: 'وصل الصوت', at: ['rooms night'], mem: ['watch', 'comb'], before: [
    ['N', 'في الليلة التالية خطت ليان ثلاث خطوات وتوقفت. بعد لحظة عاد إليها صداها.'],
    ['L', 'واحدة. اثنتان. ثلاث...'],
    ['L', 'ثلاث طرقات على الباب حين ننسى المفتاح. أتذكر يا فادي؟', 'tear'],
    ['F', 'أعدّ خطواتها. أعرف هذا الطريق حتى في الظلام.', 'soft'],
    ['L', 'إن كنت هناك، فقف حيث أقول، وافتح لي الباب.']], after: [
    ['L', 'أسمعك الآن. تكلم مرة أخرى.', 'tear'],
    ['F', 'ليان، أنتِ حيّة؟', 'shock'],
    ['L', 'حيّة. لكني زرت قبرك هذا الصباح.', 'shock'],
    ['F', 'لا. أنا دفنتكِ بيديّ.', 'tear'],
    ['N', 'أبقى كل منهما أذنه قرب الباب. لم يتكلم أحد.']] },
  { name: 'يمينك يساري', won: 'انكشف السر', at: ['lab night'], mem: ['photoL', 'photoR'], before: [
    ['N', 'في المختبر، دارت ليان إلى اليمين. في المرآة المقابلة رأت الحركة تنعكس إلى اليسار.'],
    ['F', 'يمينكِ يساري. إذا التقى الضوآن عند الشق، قد أراكِ.', 'soft'],
    ['L', 'وماذا سأرى في وجهك إذا سألتك عن تلك الليلة؟'],
    ['F', 'أديري المرآة أولًا.', 'sad'],
    ['L', 'سألتك سؤالًا يا فادي.', 'angry']], after: [
    ['N', 'التقى الضوآن. نظر فادي إليها، ثم أنزل عينيه.'],
    ['F', 'قلتِ لي: أطفئ الجهاز. العاصفة تقترب.', 'sad'],
    ['F', 'قلت لكِ: أطفأته. ثم تركتُه يعمل.', 'tear'],
    ['L', 'كنت أزور قبرك وأعتذر لك لأني تركتك وحدك.', 'tear'],
    ['L', 'سنة يا فادي!', 'angry'],
    ['F', 'ليان...', 'sad'],
    ['L', 'لا تقترب من الشق.', 'angry']] },
  { name: 'ما لكَ وما لي', won: 'بقي كوبان', at: ['rooms day'], mem: [], before: [
    ['N', 'تسع ليالٍ لم يطرق أحد. في العاشرة وضعت ليان صندوقه عند الشق.'],
    ['L', 'جمعت لك أشياءك. ضع أشيائي في الكفة الأخرى.', 'angry'],
    ['F', 'هل هذا وداع؟', 'shock'],
    ['L', 'هذا ترتيب.', 'sad'],
    ['F', 'انظري إلى الميزان. إن رجحت كفة كثيرًا انغلق الشق. ننقل شيئًا بعد شيء.'],
    ['L', 'انتظر. لم أرفع يدي عن الكفة بعد.', 'sad']], after: [
    ['N', 'وجدت ليان دفتره بين أشيائها. كان مفتوحًا على صفحة مثنية.'],
    ['L', '«اليوم 41: صببت الشاي في كوبين من غير أن أنتبه.»'],
    ['L', '«اليوم 200: كوبان.» حتى في اليوم 364 كتبتَ: «كوبان».', 'tear'],
    ['F', 'لم أعرف كيف أعدّ كوبًا واحدًا.', 'tear'],
    ['L', 'ولا أنا.', 'tear']] },
  { name: 'الخيط الأحمر', won: 'شدّ الخيط من الطرفين', at: ['garden day'], scene: 'scene_5', mem: [], before: [
    ['F', 'ضاق الشق منذ أمس. ليلة، ربما ليلتان. ابتعدي قليلًا يا ليان.', 'sad'],
    ['L', 'لا تقرّر عني يا فادي.', 'angry'],
    ['L', 'هذه المرة نقرّر معًا. عندي خيط أحمر من سلة الخياطة.'],
    ['F', 'خيط؟', 'shock'],
    ['L', 'نمرّ به في كل خانة من البيتين: الرسالة، ثم الساعة، ثم الخاتم، ثم المفتاح.', 'soft'],
    ['L', 'اربط طرفك بمعصمك. لا تشدّه قبل أن أقول لك.', 'soft']], after: [
    ['L', 'شعرت بالخيط يتحرك عند معصمي. شددتَه؟', 'soft'],
    ['F', 'لم أشدّه. كانت يدي ترتجف.', 'tear'],
    ['L', 'لا تسحب يدك. دعني أشعر بها قليلًا.', 'tear'],
    ['F', 'عندي صورة التقطها الجهاز حين انقسم البيت. تسع قطع. لم أجمعها قط.', 'sad']] },
  { name: 'الصورة الأخيرة', won: 'عرفا الحقيقة', at: ['lab night'], mem: [], before: [
    ['L', 'لماذا لم تجمعها؟'],
    ['F', 'أخاف أن أرى من منا ترك يد الآخر أولًا.', 'sad'],
    ['L', 'في ذاكرتي أفلتُّ يدك لأفتح الباب.', 'tear'],
    ['F', 'وأنا أرى يدي عند مفتاح الجهاز. أظن أنني تركت يدكِ.', 'tear'],
    ['L', 'لندع الصورة تجيب. أدِرْ قطعك وسأدير قطعي.']], after: [
    ['N', 'استقرت القطعة التاسعة. انشق البيت في الصورة، وبقيت يداهما متشابكتين.'],
    ['L', 'فادي... انظر.', 'shock'],
    ['F', 'لم يترك أحد منا الآخر.', 'tear'],
    ['L', 'كنت أحاول كل ليلة أن أتذكر متى فلتت يدك. لم تفلت.', 'tear'],
    ['F', 'الصورة لا تغيّر ما قلتُه لكِ عن الجهاز. أنا كذبت.', 'sad'],
    ['L', 'لم أنسَ كذبتك. لكني أريد أن أعاتبك وأنت جالس أمامي.', 'soft']] },
  { name: 'الموعد', won: 'التقيا', at: ['rooms night', 'garden day'], mem: ['ring', 'ring'], before: [
    ['N', 'في الليلة الأخيرة اجتمع خشب بيتها وحجر بيته في غرفة واحدة.'],
    ['F', 'لا ترجعي. كل بلاطة نتركها تسقط خلفنا.', 'sad'],
    ['L', 'لن أرجع. أراك من هنا.'],
    ['F', 'خاتمي معي. هل معكِ خاتمك؟', 'soft'],
    ['L', 'فادي؟'],
    ['L', 'لا تتأخر.', 'soft']], after: [
    ['N', 'خطوة واحدة بقيت بينهما، ومدّ كل منهما يده إلى الفراغ.'],
    ['N', 'ولم يكن فراغًا.'],
    ['L', 'يدك باردة.', 'tear'],
    ['F', 'سامحيني. تأخرتُ سنة.', 'tear'],
    ['L', 'كوبك ما زال على الطاولة.', 'soft'],
    ['F', 'وكرسيكِ في مكانه.', 'soft'],
    ['N', 'في البيت الواحد تحرك عقرب الدقائق أخيرًا: الثالثة وإحدى عشرة دقيقة.']] }
];
export const MEMORY = { glasses: 'نظارته', scarf: 'شالها', cup: 'كوبه', letter: 'رسالته الأولى', watch: 'ساعته', photoL: 'نصف الصورة', photoR: 'النصف الآخر', book: 'دفتره', key: 'مفتاح البيت', ring: 'الخاتم', comb: 'مشطها' };
const CSS = `
.tale{position:absolute;inset:0;z-index:8;background:#140e0b;color:#fff4dc;overflow:hidden;touch-action:manipulation;outline:0}
.tale .sc{position:absolute;inset:0 0 34%;overflow:hidden}.tale .sc i{position:absolute;inset:0;background-size:auto 128%;opacity:0;transition:opacity .7s}
.tale .sc i.on{opacity:1}.tale .sc::after{content:"";position:absolute;inset:0;background:linear-gradient(#140e0b99,transparent 24%,transparent 55%,#140e0b 99%)}
.tale img.p{position:absolute;bottom:0;height:min(78%,560px);opacity:0;transition:opacity .5s,translate .6s;translate:0 14px;filter:drop-shadow(0 4px 14px #0008)}.tale img.p.on{opacity:1;translate:0}.tale img.L{left:max(0px,50% - 270px)}.tale img.F{right:max(0px,50% - 270px);transform:scaleX(-1)}
.tale h2{position:absolute;z-index:1;top:max(env(safe-area-inset-top),14px);inset-inline:0;margin:0;text-align:center;font-size:24px;line-height:1.3;text-shadow:0 1px 10px #000}
.tale .tx{position:absolute;inset:auto 22px max(env(safe-area-inset-bottom),18px);min-height:31%;max-width:560px;margin:auto;display:flex;flex-direction:column}
.tale .tx b{font-size:18px;min-height:27px}.tale .tx b.L{color:#ffc873}.tale .tx b.F{color:#8fd6ee}
.tale .tx p{flex:1;margin:4px 0 14px;font-size:22px;line-height:1.65;font-weight:700}.tale .tx p.N{color:#d9c9ad;font-weight:400}
.tale .tx div{display:flex;gap:10px;align-items:center;justify-content:space-between}.tale .tx button{min-height:48px;padding:0 22px;border-radius:14px;font-size:17px}.tale .go{background:#ffd98c;color:#2b1a0c!important}.tale .sk{color:#d9c9ad!important;padding:0 6px!important}
@media (prefers-reduced-motion:reduce){.tale *{transition:none!important}}`;
// أين يقف كل متكلم في كل صورة
const SCENE = { rooms: [['N', '50% 30%'], ['L', '21% 30%'], ['F', '80% 30%']], lab: [['N', '52% 10%'], ['L', '4% 20%'], ['F', '100% 20%']], garden: [['N', '58% 20%'], ['L', '2% 40%'], ['F', '97% 45%']] };
const pic = n => new URL(`art/${n}.webp`, import.meta.url).href;
/** يعرض حوار فصل: part صفر قبل اللغز، وواحد بعده. ينتهي الوعد حين يفرغ الحوار أو يُتخطى */
export function tell(host, i, part) {
  const ch = CHAPTERS[i], lines = part ? ch.after : ch.before, el = document.createElement('div'), [place, time] = (ch.at[part] || ch.at[0]).split(' '), src = new URL(`art/${place === 'rooms' ? 'cover' : place}_${time}.webp`, import.meta.url).href; host.querySelector('.tale')?.remove(); if (!document.getElementById('tale-css')) { const s = document.createElement('style'); s.id = 'tale-css'; s.textContent = CSS; document.head.append(s); }
  el.className = 'tale'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', ch.name); el.innerHTML = `<div class="sc">${SCENE[place].map(([k, p]) => `<i data-k="${k}" style="background-image:url('${src}');background-position:${p}"></i>`).join('')}${ch.scene ? `<i data-k="S" style="background-image:url('${pic(ch.scene)}');background-size:cover;background-position:50% 12%"></i>` : ''}<span class="who"></span></div><h2></h2><div class="tx"><b></b><p aria-live="polite"></p><div><button class="sk">تخطي الحوار</button><button class="go">التالي</button></div></div>`; host.append(el);
  const $ = q => el.querySelector(q); $('h2').textContent = ch.name; let n = 0; const both = part && i === CHAPTERS.length - 1;
  return new Promise(done => {
    const face = (who, mood) => { const o = $('.who'); if (who === 'N') return o.firstChild?.classList.remove('on'); const old = o.firstChild?.classList.contains(who); const src = pic(`${who === 'L' ? 'layan' : 'fadi'}_${{ tear: 'tear', soft: 'soft' }[mood] || 'calm'}`); if (old) o.firstChild.src = src; else o.innerHTML = `<img class="p ${who}" src="${src}" alt="">`; if (old) o.firstChild.classList.add('on'); else requestAnimationFrame(() => requestAnimationFrame(() => o.firstChild?.classList.add('on'))); };
    const show = () => { const [who, t, mood] = lines[n], wide = ch.scene && !n; el.querySelectorAll('.sc i').forEach(x => x.classList.toggle('on', x.dataset.k === (wide ? 'S' : who))); face(wide ? 'N' : who, mood); $('b').textContent = { L: 'ليان', F: 'فادي', N: '' }[who]; $('b').className = who; $('p').textContent = t; $('p').className = who; $('.go').textContent = n < lines.length - 1 ? 'التالي' : part ? (both ? 'النهاية' : 'أكمل') : 'ابدأ'; };
    const end = () => { el.remove(); done(); }, next = () => ++n < lines.length ? show() : end(); el.onclick = e => { e.target.closest('.sk') ? end() : next(); }; el.onkeydown = e => { if (e.key === 'Escape') end(); else if (e.key === 'ArrowLeft') next(); }; show(); el.focus({ preventScroll: true });
  });
}
