// قصة «موعد عند الشق»: نص الفصول وشاشة الحوار. المتكلم: L ليان، F فادي، T صوت الشريط القديم، بلا وجه. والثالث تعبير الوجه. كل فصل: قبل اللغز وبعده
// scene لوحة الراوي وأول سطر، قبل اللغز وبعده. ليان أمام بيتها وفادي أمام بيته. وبعد الفصل الأخير تبقى scene_end
export const CHAPTERS = [
  { name: 'الصندوق', won: 'أحسّ كل منهما بالآخر', scene: ['scene_1', 'scene_1'], mem: ['glasses', 'scarf'], before: [
    ['L', 'لماذا أغلقتَ الباب في وجهي يا فادي؟ مضت سنة على موتك، وما زلتُ أسألك.'],
    ['F', 'سنة وأنا أزور قبركِ يا ليان وأسألكِ: لماذا أغلقتِ الباب في وجهي؟', 'sad'],
    ['L', 'الطقّة آخر ما أذكره. ما بعدها فراغ.', 'sad'],
    ['F', 'آخر ما أذكره تلك الطقّة. بعد ذلك لا شيء.'],
    ['L', 'شيء يدفع الصندوق من جهتك.', 'shock']], after: [
    ['L', 'رويدك على الخشب. تعرف هذا الخدش المقوّس؟'],
    ['F', 'دفعة قصيرة. ثم توقّف. لا يتدحرج هكذا من تلقائه.'],
    ['L', 'في قاع الصندوق رسائل عام كامل. لم أبعث واحدة.', 'sad'],
    ['F', 'دفعتُه فردَّه أحد إلى كفّي.', 'shock'],
    ['L', 'ارفع يدك الآن. أريد أن أسمع خطاك.']] },
  { name: 'الطرقة الثالثة', won: 'وصل الصوت', scene: ['scene_2', 'scene_2'], mem: ['watch', 'comb'], before: [
    ['L', 'كنتَ تنسى المفتاح وتطرق. ما أطول الوقت بين الثانية والثالثة!'],
    ['L', 'كنتُ أقدّم ساعة المطبخ عشر دقائق لتعود قبل أن يبرد العشاء.', 'soft'],
    ['F', 'هنا كنتُ أضع كيس الخبز. ما زال موضعه في ذاكرتي.'],
    ['F', 'سأعيد كل خطوة بعد ثلاث من خطواتها. ثم أطرق الباب.']], after: [
    ['L', 'زرتُ قبرك صباح اليوم. بدّلتُ الماء للزهور.', 'shock'],
    ['F', 'وأنا حفرتُ لك قبرًا. لم أجد إلا مئزرك بين الحجارة.', 'sad'],
    ['L', 'دفنتُ معطفك. كان آخر ما أخرجتُه من الردم.', 'sad'],
    ['F', 'انتظرتُ أسابيع ولم تعودي. فدفنتُ المئزر وكتبتُ اسمك.', 'sad'],
    ['L', 'أسمعني شيئًا لم أسمعه منك من قبل.']] },
  { name: 'اللحن الناقص', won: 'اكتمل اللحن', scene: ['scene_warm', 'scene_cold'], mem: [], before: [
    ['F', 'على شريطي أول لحن كنتِ تدندنينه في المطبخ.'],
    ['L', 'وعندي آخره. حتى السعال في موضعه.'],
    ['F', 'جرّبتُ مرارًا أن أسبق سُعالك بالنغمة الأخيرة. وكنتِ تسبقينني.', 'sad'],
    ['L', 'سنعيد اللحن. وحين ينتهي، لا تكمل حتى أطلب.']], after: [
    ['L', 'الآن يا فادي. اختمها بنغمتين قصيرتين بدل الطويلة.'],
    ['F', 'هكذا؟ لم تتركي لي نغمة أعرفها.'],
    ['L', 'الثانية نشاز. لا تُصلحها؛ لم تكن على الشريط.', 'soft'],
    ['F', 'ليان. أنتِ التي طلبتِها الآن.', 'soft'],
    ['T', '«ليان، لا تفتحي الباب…»'],
    ['F', 'لمَ سكتِّ؟'],
    ['L', 'سمعتُ شيئًا على الشريط. لا أريد أن أقول لك ما هو.', 'sad']] },
  { name: 'يمينك يساري', won: 'رأى كل منهما الآخر', scene: ['bg_lab_night', 'scene_3'], mem: ['photoL', 'photoR'], before: [
    ['L', 'أرى كتفك فقط. إلى يمينك قليلًا.'],
    ['F', 'هذا يساري عندك. انظري الآن.'],
    ['L', 'وجهك أنحف مما أذكر. هل ما زلتَ تقصّ شعرك بنفسك؟', 'sad'],
    ['F', 'لا تنظري إلى أذني اليسرى إذن.', 'soft'],
    ['L', 'قرب مرآتك نصف صورة. حافّته مثل التي عندي.', 'shock']], after: [
    ['F', 'صار النصفان عندنا. لا ترفعي الورق من تحتهما؛ فيهما شقوق.'],
    ['L', 'أرى كمّ قميصي. بقية ذراعي بين شقّين.'],
    ['F', 'حسبتُ هذه صورة رحيلك. كان هذا ما تلبسينه يومها.', 'sad'],
    ['L', 'لم أقل لك إني سأرحل.', 'angry'],
    ['F', 'لا. كتبتِها.', 'sad']] },
  { name: 'الحروف الغائبة', won: 'قُرئت الصفحة الأولى', scene: ['scene_warm', 'scene_warm'], mem: [], before: [
    ['L', 'فتّشتَ عن رسالتي؟', 'angry'],
    ['F', 'ذهبتُ أرفع كوبك. رأيتُ أول سطر. ثم فتحتُ الورقة.', 'sad'],
    ['L', 'وختمتَها كما كانت؟', 'angry'],
    ['F', 'طويتُها. ظلّ أحد الأركان خارج الطية.'],
    ['L', 'رأيتُه يومها. ليتني سألتُك.', 'sad']], after: [
    ['L', '«سأرحل. تعبتُ من ترك العشاء على النار». هذا خطّي.'],
    ['F', 'قرأتُ «سأرحل». لم يعد يهمّني ما بعدها.', 'sad'],
    ['L', 'فظننتَ أني أغلقتُ الباب عليك؟', 'angry'],
    ['F', 'سمعتُ الطقّة ولم أجدك. نعم، ظننتُ أنك اخترتِ أن تخرجي وحدك.', 'angry'],
    ['L', 'كم صفحة قرأت؟'],
    ['F', 'واحدة.']] },
  { name: 'كفّتان', won: 'عاد الدفتر إلى صاحبه', scene: ['scene_warm', 'scene_4'], mem: [], before: [
    ['F', 'أعطيني الدفتر كما هو، يا ليان.'],
    ['L', 'دفترك هنا، على كفّتي. صفحته الأخيرة مثنية.'],
    ['F', 'أعرف أين ثنيتُها. كنتُ أتمنى أن تظلّ مطويّة.', 'sad'],
    ['L', 'أأعيده من غير أن أعرف ما فيها؟'],
    ['F', 'اقرئيها قبل أن تعيديه. حتى الهامش.']], after: [
    ['L', '«قطعتُ التيار 3:00». قبلها قلتَ لي إن الجهاز مطفأ.', 'shock'],
    ['F', 'كتبتُ الوقت من سجلّ الجهاز. كذبتُ عليكِ؛ أردتُ قراءة أخيرة.', 'sad'],
    ['L', 'وعلى الشريط صوتك: «لا تفتحي الباب…». سمعتُه بنفسي.', 'angry'],
    ['F', 'للجملة بقية يا ليان.'],
    ['L', 'لا تكملها. كذبتَ وأنت أمامي.', 'angry'],
    ['L', 'هاك دفترك. ساعة البيت وقفت عند 3:10.'],
    ['L', 'أين كنتَ عشر دقائق؟', 'angry']] },
  { name: 'موعد العشاء', won: 'عادت الحيلة القديمة', scene: ['scene_warm', 'scene_cold'], mem: [], before: [
    ['L', 'الثالثة وعشر عندي منذ عام. حرّك عقربك قليلًا.'],
    ['F', 'أهذه ساعة المطبخ التي كنتِ تقدّمينها عشر دقائق؟'],
    ['L', 'تركتُ تلك الحيلة. تعبتُ من انتظارك.', 'sad'],
    ['F', 'كنتُ أعرفها. وأؤخّر ساعة المطبخ بعد العشاء حين لا تنظرين.', 'soft'],
    ['L', 'لهذا بدّلتُ بطاريتها مرتين!', 'soft']], after: [
    ['F', 'تركتُ العقرب. عاد إلى الثالثة وعشر. وعندك؟'],
    ['L', 'عاد. لكني لم أقدّمها تلك الليلة.'],
    ['F', 'قدّمتُها أنا عشر دقائق لأرجع على موعدك. كنتُ أراها من باب المختبر.'],
    ['L', 'إذن الثالثة في سجلّك والثالثة وعشر في بيتي لحظة واحدة.', 'shock'],
    ['F', 'كنتُ أحبّ أن تضعي لي صحنًا حتى أيام الخصام.', 'soft'],
    ['L', 'وضعتُه طويلًا يا فادي. لا تظنّ أن ضحكتي جواب.', 'sad'],
    ['F', 'لن أظنّ. هل ترين الطريق عندي؟ انطفأ النور.']] },
  { name: 'عيناك في العتمة', won: 'وصلا إلى العتبة', scene: ['bg_lab_night', 'bg_lab_night'], mem: ['page', 'cup'], before: [
    ['F', 'أمامي عتمة. أين أنتهي إن تبعتُ الجدار؟'],
    ['L', 'عند عتبة المطبخ. ضع يدك على الجصّ؛ الحافة التالية تجرح.'],
    ['F', 'كنتُ سأقول لكِ إلى أين تذهبين قبل أن أنظر إلى خريطتك.', 'sad'],
    ['L', 'انظر إليها الآن. أقف حافية ولا أريد شظيّة في قدمي.'],
    ['F', 'خطوة إلى اليسار. هناك خشب لا حجر.']], after: [
    ['F', 'وصلتُ. لم أحتج إلا بضع خطوات من الجهاز إلى الباب.'],
    ['L', 'كنتُ أحسبك في آخر المختبر حين سمعتُ الطقّة.'],
    ['F', 'بعد أن نزعتُ القابس بقي في الآلة شيء يدور قليلًا.', 'sad'],
    ['L', 'لم أرَ يدك تدفع الباب. لو أقسمتُ يومها لأقسمتُ على شيء لم أرَه.', 'sad'],
    ['L', 'يا فادي، كانت لرسالتي صفحة ثانية.'],
    ['F', 'أنا عند العتبة الآن. كيف تجد يدي يدك؟']] },
  { name: 'أول عقدة', won: 'وصل الخيط', scene: ['scene_5', 'scene_5'], mem: [], before: [
    ['L', 'عندي خيط أحمر من سلّة الخياطة. أربط طرفي الآن.'],
    ['F', 'وضعته حول معصمي. متى أشدّ؟'],
    ['L', 'لا تشدّ. دعني أسير بنفسي.'],
    ['F', 'أنتظر. الرسالة أولًا؛ بعدها الساعة.'],
    ['L', 'وفي صفحتها الثانية كتبتُ: «إلا إن طلبتَ مني أن أبقى».', 'sad'],
    ['F', 'توقفتُ عند الأولى. لم أعرف أن هناك ما أطلبه.', 'tear'],
    ['L', 'ثم الخاتم، والمفتاح آخر شيء.']], after: [
    ['L', 'عند المفتاح تحرّك الخيط. قلتُ لك ألّا تشدّ.', 'sad'],
    ['F', 'لم أشدّه. كفّي ترتجف.'],
    ['L', 'أعرف الآن. سأترك معصمي مكانه قليلًا.'],
    ['F', 'وعندك؟ أتشعرين بي إن فتحتُ كفّي؟', 'sad'],
    ['L', 'نعم. تعال نرَ إن كنتَ تتذكّر غرفتنا كما أتذكّرها.']] },
  { name: 'مكان الشيء', won: 'الباب كان مفتوحًا', scene: ['scene_warm', 'scene_room'], mem: [], before: [
    ['F', 'في ذاكرتي الكرسي عند الحائط. لكن أثر رجليه في الخشب هنا.'],
    ['L', 'كان قرب المائدة. بعد أن غبتَ أبعدتُه عن طريقي.'],
    ['F', 'غيّرتُ مكاني أنا أيضًا. كنتُ آكل واقفًا.', 'sad'],
    ['L', 'لن نعيد ترتيب يومنا هذا. نريد تلك الليلة.'],
    ['F', 'هذا طرف شريطي عالق تحت رجل الكرسي. اسمعي بقيّته.', 'shock'],
    ['T', '«…وحدك، أنا قادم».'],
    ['L', '«لا تفتحي الباب وحدك، أنا قادم». حسبتُك تمنعني من الدخول.', 'sad']], after: [
    ['F', 'وضعنا الصندوق أخيرًا. انظري إلى حدّ الغبار القديم حول قاعدته.'],
    ['L', 'الخدش المقوّس في غطاء الصندوق من أسفل باب المطبخ.'],
    ['L', 'حتى الركن المكسور يطابق الأثر. لا مكان له إلا تحت الباب المفتوح.', 'shock'],
    ['F', 'كان يسنده إذن. لم يُغلِق أحدٌ الباب.', 'sad'],
    ['L', 'فما الطقّة؟ وأين كنا؟']] },
  { name: 'الطقّة', won: 'عرفا الحقيقة', scene: ['bg_lab_night', 'scene_6'], mem: [], before: [
    ['F', 'تسع قطع في النصفين. أمسكي الورق ودعيني أفردها.'],
    ['L', 'كلما رأيتُ رسغك عند هذه الحافة حسبتُ أنك تسحب يدك.', 'sad'],
    ['F', 'وأنا وضعتُ حافّة كمّك عند الباب. بدوتِ كأنك تخرجين.', 'sad'],
    ['L', 'هذه المرّة لا نبدأ باليدين.'],
    ['F', 'أعطيني القطعة التي فيها خشب.']], after: [
    ['L', 'ها هو الصندوق تحت الباب المفتوح، كما دلّنا الأثر.', 'shock'],
    ['F', 'وأصابعك بين أصابعي. البيت ينشق ونحن معًا عند العتبة.', 'shock'],
    ['L', 'فما الذي سمعناه؟'],
    ['F', 'غالق الكاميرا. يبقى نابضه عشر ثوانٍ بعد قطع التيار، ثم يلتقط الصورة.', 'sad'],
    ['L', 'الآن أتذكّر. عدتُ لأقول لك إنني أردتُ الرحيل. وجدتُ يدك ممدودة.', 'sad'],
    ['F', 'وأنا أتذكّر أصابعك تلتفّ حول يدي. وقفتِ معي حتى انشقّت الأرض.'],
    ['L', 'ما زلتُ غاضبة منك. وأريد أن أقولها وأنت جالس أمامي.']] },
  { name: 'غدًا', won: 'التقيا', scene: ['scene_7', 'scene_7'], mem: ['ring', 'ring'], before: [
    ['F', 'أرى قدمك على الخشب نفسه. وما نغادره يسقط خلفنا.', 'shock'],
    ['L', 'في الصندوق رسائلي إليك. واحدة عن كل يوم حسبتُك فيه ميتًا.', 'sad'],
    ['F', 'عام كامل لم أقرأ منه كلمة. إن بقيتُ هنا أستطيع فتحه.', 'sad'],
    ['L', 'وتبقى هناك. خاتمي معي، وأنا قادمة إليك. هل تأتي؟'],
    ['F', 'خاتمي معي. أترك الصندوق.']], after: [
    ['F', 'سقطت آخر بلاطة تحته. ماذا كتبتِ لي أمس؟', 'sad'],
    ['L', 'أعطني يدك أولًا.'],
    ['F', 'ها هي. لن أسحبك.'],
    ['L', 'أنا التي أمسكتُ بك.', 'tear'],
    ['F', 'ابقي يا ليان. كان يجب أن أطلبها قبل سنة.', 'tear'],
    ['L', 'كتبتُ أن مقبض كوبك انكسر. غسلتُه اليوم بكلتا يدي.', 'soft'],
    ['F', 'اتركيه لي غدًا.', 'soft'],
    ['L', 'تحرّك العقرب. الثالثة وإحدى عشرة.', 'shock']] }
];
export const MEMORY = { glasses: 'نظارته', scarf: 'شالها', cup: 'كوبه', letter: 'الرسالة', page: 'الصفحة الثانية', watch: 'ساعته', photoL: 'نصف الصورة', photoR: 'النصف الآخر', book: 'دفتره', key: 'مفتاح البيت', ring: 'الخاتم', comb: 'مشطها' };
const CSS = `
.tale{position:absolute;inset:0;z-index:8;background:#140e0b;color:#fff4dc;overflow:hidden;touch-action:manipulation;outline:0}
.tale .sc{position:absolute;inset:0 0 34%;overflow:hidden}.tale .sc i{position:absolute;inset:0;background-size:cover;background-position:50% 0;opacity:0;transition:opacity .7s}
.tale .sc i.on{opacity:1}.tale .sc::after{content:"";position:absolute;inset:0;background:linear-gradient(#140e0b99,transparent 24%,transparent 55%,#140e0b 99%)}
.tale img.p{position:absolute;bottom:0;height:min(78%,560px);opacity:0;transition:opacity .5s,translate .6s;translate:0 14px;filter:drop-shadow(0 4px 14px #0008)}.tale img.p.on{opacity:1;translate:0}.tale img.L{left:max(0px,50% - 270px)}.tale img.F{right:max(0px,50% - 270px);transform:scaleX(-1)}
.tale h2{position:absolute;z-index:1;top:max(env(safe-area-inset-top),14px);inset-inline:0;margin:0;text-align:center;font-size:24px;line-height:1.3;text-shadow:0 1px 10px #000}
.tale .tx{position:absolute;inset:auto 22px max(env(safe-area-inset-bottom),18px);min-height:31%;max-width:560px;margin:auto;display:flex;flex-direction:column}
.tale .tx b{font-size:18px;min-height:27px}.tale .tx b.L{color:#ffc873}.tale .tx b.F{color:#8fd6ee}.tale .tx b.T{color:#d9c9ad}
.tale .tx p{flex:1;margin:4px 0 14px;font-size:22px;line-height:1.65;font-weight:700}.tale .tx p.T{color:#e8dcc4}
.tale .tx div{display:flex;gap:10px;align-items:center;justify-content:space-between}.tale .tx button{min-height:48px;padding:0 22px;border-radius:14px;font-size:17px}.tale .go{background:#ffd98c;color:#2b1a0c!important}.tale .sk{color:#d9c9ad!important;padding:0 6px!important}
@media (prefers-reduced-motion:reduce){.tale *{transition:none!important}}`;
// تعابير فادي التي لم تصل بعد، وأقرب بديل لها
const LATE = { shock: 'calm', angry: 'sad', soft: 'calm' };
const pic = n => new URL(`art/${n}.webp`, import.meta.url).href;
/** يعرض حوار فصل: part صفر قبل اللغز، وواحد بعده. ينتهي الوعد حين يفرغ الحوار أو يُتخطى */
export function tell(host, i, part) {
  const ch = CHAPTERS[i], lines = part ? ch.after : ch.before, el = document.createElement('div'), both = part && i === CHAPTERS.length - 1, back = { N: ch.scene[part], L: 'scene_warm', F: 'scene_cold', ...(both && { E: 'scene_end' }) }; host.querySelector('.tale')?.remove(); if (!document.getElementById('tale-css')) { const s = document.createElement('style'); s.id = 'tale-css'; s.textContent = CSS; document.head.append(s); }
  el.className = 'tale'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', ch.name); el.innerHTML = `<div class="sc">${Object.entries(back).map(([k, n]) => `<i data-k="${k}" style="background-image:url('${pic(n)}')"></i>`).join('')}<span class="who"></span></div><h2></h2><div class="tx"><b></b><p aria-live="polite"></p><div><button class="sk">تخطي الحوار</button><button class="go">التالي</button></div></div>`; host.append(el);
  const $ = q => el.querySelector(q); $('h2').textContent = ch.name; let n = 0;
  return new Promise(done => {
    const face = (who, mood) => { const o = $('.who'); if (who === 'N') return o.firstChild?.classList.remove('on'); const old = o.firstChild?.classList.contains(who); const src = pic(`${who === 'L' ? 'layan' : 'fadi'}_${who === 'F' && LATE[mood] || mood || 'calm'}`); if (old) o.firstChild.src = src; else o.innerHTML = `<img class="p ${who}" src="${src}" alt="">`; if (old) o.firstChild.classList.add('on'); else requestAnimationFrame(() => requestAnimationFrame(() => o.firstChild?.classList.add('on'))); };
    const show = () => { const [who, t, mood] = lines[n], wide = !n, end = both && n; el.querySelectorAll('.sc i').forEach(x => x.classList.toggle('on', x.dataset.k === (end ? 'E' : wide || who === 'T' ? 'N' : who))); face(wide || end || who === 'T' ? 'N' : who, mood); $('b').textContent = { L: 'ليان', F: 'فادي', T: 'الشريط', N: '' }[who]; $('b').className = who; $('p').textContent = t; $('p').className = who; $('.go').textContent = n < lines.length - 1 ? 'التالي' : part ? (both ? 'النهاية' : 'أكمل') : 'ابدأ'; };
    const end = () => { el.remove(); done(); }, next = () => ++n < lines.length ? show() : end(); el.onclick = e => { e.target.closest('.sk') ? end() : next(); }; el.onkeydown = e => { if (e.key === 'Escape') end(); else if (e.key === 'ArrowLeft') next(); }; show(); el.focus({ preventScroll: true });
  });
}
