// قصة «موعد عند الشق»: نص الفصول وشاشة الحوار. المتكلم: L ليان، F فادي، N الراوي. والثالث تعبير الوجه. كل فصل: قبل اللغز وبعده
// at مكان المشهد من صور الحوار، وتاليه وقته: day أو night. وبعد الشرطة مكان الحوار الثاني إن اختلف
export const CHAPTERS = [
  { name: 'البيت الفارغ', won: 'أحسّ كل منهما بالآخر', at: ['rooms night'], mem: ['glasses', 'scarf'], before: [
    ['N', 'سنة كاملة مرّت على ليلة العاصفة. سنة، وليان تعيش وحدها.'],
    ['L', 'مات فادي في المختبر. هكذا قالوا لي، وهكذا صدّقت.', 'sad'],
    ['L', 'لم أغيّر مكان شيء. كوبه. كرسيه. حتى الساعة، تركتها واقفة على الثالثة وعشر دقائق.', 'tear'],
    ['N', 'وفي بيت يشبه هذا البيت، في عالم أبرد، يجلس رجل أمام كوبين.'],
    ['F', 'ماتت ليان في المختبر. وأنا الذي شغّل الجهاز.', 'sad'],
    ['N', 'هذه الليلة تحرّك صندوق في الغرفتين معًا، ولم يلمسه في إحداهما أحد.'] ], after: [
    ['L', 'الصندوق تحرّك وحده.', 'shock'],
    ['L', 'لا. ليس وحده.', 'soft'],
    ['F', 'هذا إيقاع خطواتها. أعرفه ولو بعد مئة سنة.', 'tear'],
    ['L', 'فادي؟', 'shock'],
    ['N', 'لم يسمعها. لكنه رفع رأسه نحوها تمامًا.'] ] },
  { name: 'ثلاث طرقات', won: 'وصل الصوت', at: ['rooms night'], mem: ['watch', 'comb'], before: [
    ['N', 'في الليلة التالية مشت ليان ثلاث خطوات، ثم وقفت. وسمعت خطواتها تمشي بعدها.'],
    ['L', 'واحدة. اثنتان. ثلاث...'],
    ['L', 'كنا نطرق الباب ثلاثًا حين ننسى المفتاح. هذا أنت، أليس كذلك؟', 'tear'],
    ['F', 'أمشي حيث مشيتِ، كما كنت أمشي خلفكِ حين ينقطع النور.', 'soft'],
    ['L', 'إن كنت هناك، فقف حيث أقول، وافتح لي الباب.'] ], after: [
    ['L', 'أسمعك! بعيدًا، كأنك تحت الماء، لكني أسمعك.', 'tear'],
    ['F', 'ليان، أنتِ حيّة؟', 'shock'],
    ['L', 'أنا حيّة. أنت الذي مات.', 'shock'],
    ['F', 'لا. أنا دفنتكِ بيديّ.', 'tear'],
    ['N', 'سكتا طويلًا. ففي كل عالم قبر لمن يتكلم الآن.'] ] },
  { name: 'يمينك يساري', won: 'انكشف السر', at: ['lab night'], mem: ['photoL', 'photoR'], before: [
    ['N', 'في المختبر مرايا كثيرة، وكل مرآة تقف في العالمين. لكن يمينها هنا يسارها هناك.'],
    ['F', 'إن التقى ضوئي وضوؤكِ عند الشق، رأيتكِ. ولو لحظة.', 'soft'],
    ['L', 'قبل أن تراني، قل لي: ماذا حدث تلك الليلة؟'],
    ['F', 'أديري المرآة أولًا.', 'sad'],
    ['L', 'سألتك سؤالًا يا فادي.', 'angry'] ], after: [
    ['N', 'التقى الضوآن. ورأت وجهه، فعرفت الجواب قبل أن يقوله.'],
    ['F', 'طلبتِ مني أن أطفئ الجهاز. قلتِ: الليلة عاصفة، نكمل غدًا.', 'sad'],
    ['F', 'قلت لكِ إني أطفأته. ولم أطفئه.', 'tear'],
    ['L', 'سنة وأنا أقول لقبرك: سامحني لأني تركتك وحدك تلك الليلة.', 'tear'],
    ['L', 'سنة يا فادي!', 'angry'],
    ['F', 'ليان...', 'sad'],
    ['L', 'لا تقترب من الشق.', 'angry'] ] },
  { name: 'ما لكَ وما لي', won: 'بقي كوبان', at: ['rooms day'], mem: [], before: [
    ['N', 'تسع ليالٍ بلا طرقة واحدة. وفي العاشرة وضعت ليان صندوقًا عند الشق.'],
    ['L', 'هذه أشياؤك. خذها كلها، وأعد إليّ أشيائي.', 'angry'],
    ['F', 'هل هذا وداع؟', 'shock'],
    ['L', 'هذا ترتيب.', 'sad'],
    ['F', 'الشق لا يقبل شيئًا إلا إذا بقي العالمان متقاربين في الوزن. انتبهي، فلو مال أكثر لانغلق.'],
    ['L', 'حتى الفراق يحتاج منا أن نتعاون.', 'sad'] ], after: [
    ['N', 'بين أشيائها وجدت دفترًا ليس لها. ففتحته.'],
    ['L', '«اليوم 41: أعددت كوبين مرة أخرى.»'],
    ['L', '«اليوم 200: أعددت كوبين.» «اليوم 364: كوبين.»', 'tear'],
    ['F', 'لم أعرف كيف أعدّ كوبًا واحدًا.', 'tear'],
    ['L', 'ولا أنا.', 'tear'] ] },
  { name: 'الخيط الأحمر', won: 'شدّ الخيط من الطرفين', at: ['garden day'], mem: [], before: [
    ['F', 'الشق يضيق. بقيت له ليلة، ربما ليلتان. ابتعدي عنه قبل أن ينغلق.', 'sad'],
    ['L', 'مرة أخرى تقرر وحدك ما ينقذني.', 'angry'],
    ['L', 'هذه المرة نقرر معًا. بقي عندي من الخيط الذي حِكتُ منه شالي.'],
    ['F', 'خيط؟', 'shock'],
    ['L', 'نمرّ به بكل خانة في البيتين، على ذكرياتنا كما حدثت: الرسالة، ثم الساعة، ثم الخاتم، ثم المفتاح.', 'soft'],
    ['L', 'بيتان يشدهما خيط واحد لا يبتعدان.', 'soft'] ], after: [
    ['L', 'ربطت طرفه في يدي. أحسست بك تشدّه.', 'soft'],
    ['F', 'لم أشدّه. كانت يدي ترتجف.', 'tear'],
    ['L', 'أول مرة أمسك يدك منذ سنة، وبيننا خيط وعالمان.', 'tear'],
    ['F', 'بقي شيء واحد. الجهاز التقط صورة في لحظة الانقسام، وهي عندي في تسع قطع. لم أجرؤ أن أجمعها.', 'sad'] ] },
  { name: 'الصورة الأخيرة', won: 'عرفا الحقيقة', at: ['lab night'], mem: [], before: [
    ['L', 'لماذا لم تجمعها؟'],
    ['F', 'أخاف أن أرى من منا ترك يد الآخر أولًا.', 'sad'],
    ['L', 'أنا أذكر أني تركت يدك لأصل إلى الباب.', 'tear'],
    ['F', 'وأنا أذكر أني تركت يدكِ لأصل إلى المفتاح.', 'tear'],
    ['L', 'إذن نجمعها معًا. أنت تدير من جهتك، وأنا من جهتي.', 'calm'] ], after: [
    ['N', 'اكتملت الصورة. البيت ينشق، والضوء يملأ الغرفة. وفي وسطها يدان.'],
    ['L', 'فادي... انظر.', 'shock'],
    ['F', 'لم يترك أحد منا الآخر.', 'tear'],
    ['L', 'سنة كاملة ونحن نعتذر عن شيء لم يحدث.', 'tear'],
    ['F', 'والجهاز؟ أنا كذبت عليكِ في الجهاز.', 'sad'],
    ['L', 'نعم. وسأغضب منك على ذلك طويلًا. لكن في بيت واحد.', 'soft'] ] },
  { name: 'الموعد', won: 'التقيا', at: ['rooms night', 'garden day'], mem: ['ring', 'ring'], before: [
    ['N', 'الليلة الأخيرة. اقترب البيتان حتى صارا غرفة واحدة، نصفها خشب ونصفها حجر.'],
    ['F', 'الأرض لا تحتمل. كل بلاطة نتركها ستسقط. لا رجوع يا ليان.', 'sad'],
    ['L', 'سنة وأنا أرجع كل ليلة إلى بيت لست فيه. لا أريد أن أرجع.'],
    ['F', 'هاتي خاتمكِ. وأنا أحمل خاتمي.', 'soft'],
    ['L', 'فادي؟'],
    ['L', 'لا تتأخر.', 'soft'] ], after: [
    ['N', 'خطوة واحدة بقيت بينهما، ومدّ كل منهما يده إلى الفراغ.'],
    ['N', 'ولم يكن فراغًا.'],
    ['L', 'يدك باردة.', 'tear'],
    ['F', 'تأخرتُ سنة.', 'tear'],
    ['L', 'كوبك ما زال على الطاولة.', 'soft'],
    ['F', 'وكرسيكِ في مكانه.', 'soft'],
    ['N', 'وفي البيت الواحد، تحركت الساعة. الثالثة وإحدى عشرة دقيقة.'] ] }
];
export const MEMORY = { glasses: 'نظارته', scarf: 'شالها', cup: 'كوبه', letter: 'رسالته الأولى', watch: 'ساعته', photoL: 'نصف الصورة', photoR: 'النصف الآخر', book: 'دفتره', key: 'مفتاح البيت', ring: 'الخاتم', comb: 'مشطها' };
const CSS = `
.tale{position:absolute;inset:0;z-index:8;background:#140e0b;color:#fff4dc;overflow:hidden;touch-action:manipulation;outline:0}
.tale .sc{position:absolute;inset:0 0 34%;overflow:hidden}.tale .sc i{position:absolute;inset:0;background-size:auto 128%;opacity:0;transition:opacity .7s}
.tale .sc i.on{opacity:1}.tale .sc::after{content:"";position:absolute;inset:0;background:linear-gradient(#140e0b99,transparent 24%,transparent 55%,#140e0b 99%)}
.tale svg.p{position:absolute;bottom:-2px;width:min(80%,380px);height:auto;opacity:0;transform:translateY(14px);transition:opacity .5s,transform .6s}.tale svg.p.on{opacity:1;transform:none}.tale svg.L{right:0}.tale svg.F{left:0}
.tale h2{position:absolute;z-index:1;top:max(env(safe-area-inset-top),14px);inset-inline:0;margin:0;text-align:center;font-size:24px;line-height:1.3;text-shadow:0 1px 10px #000}
.tale .tx{position:absolute;inset:auto 22px max(env(safe-area-inset-bottom),18px);min-height:31%;max-width:560px;margin:auto;display:flex;flex-direction:column}
.tale .tx b{font-size:18px;min-height:27px}.tale .tx b.L{color:#ffc873}.tale .tx b.F{color:#8fd6ee}
.tale .tx p{flex:1;margin:4px 0 14px;font-size:22px;line-height:1.65;font-weight:700}.tale .tx p.N{color:#d9c9ad;font-weight:400}
.tale .tx div{display:flex;gap:10px;align-items:center;justify-content:space-between}.tale .tx button{min-height:48px;padding:0 22px;border-radius:14px;font-size:17px}.tale .go{background:#ffd98c;color:#2b1a0c!important}.tale .sk{color:#d9c9ad!important;padding:0 6px!important}
@media (prefers-reduced-motion:reduce){.tale *{transition:none!important}}`;
// وجهان مؤقتان من الكود بتعابير، حتى يصل رسم الشخصيتين. mood: calm sad shock angry soft tear
const K = '#3a2210', BROW = { calm: [0, 0], sad: [-7, 5], tear: [-9, 6], shock: [-9, -9], angry: [8, -5], soft: [-3, -1] };
function features(mood, eye, brow) { // العين اليسرى x=128 واليمنى x=192 و y=128. BROW: [داخل، خارج]
  const [a, b] = BROW[mood], open = { shock: 13, soft: 6.5, sad: 8, tear: 7, angry: 8 }[mood] ?? 9.5, look = mood === 'sad' || mood === 'tear' ? 3 : 0;
  const E = x => mood === 'soft' ? `<path d="M${x - 15} 130q15 -13 30 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="128" rx="15" ry="${open}" fill="#fffaf0"/><circle cx="${x + 2}" cy="${128 + look}" r="${Math.min(8, open)}" fill="${eye}"/><circle cx="${x + 5}" cy="${125 + look}" r="2.4" fill="#fff"/><path d="M${x - 16} ${130 - open * .3}Q${x} ${126 - open * 1.35} ${x + 16} ${130 - open * .3}" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  const B = `<path d="M108 ${104 - b}Q126 ${97 - (a + b) / 2} 145 ${104 + a}M212 ${104 - b}Q194 ${97 - (a + b) / 2} 175 ${104 + a}" transform="translate(0 ${mood === 'shock' ? -4 : 0})" fill="none" stroke="${brow}" stroke-width="7" stroke-linecap="round"/>`;
  const M = { calm: 'M146 186q14 5 28 0', sad: 'M146 190q14 -8 28 0', tear: 'M144 191q16 -11 32 0', shock: 'M151 184q9 -8 18 0q2 14 -9 14t-9 -14z', angry: 'M144 188q16 -5 32 -1', soft: 'M142 182q18 17 36 0' }[mood];
  return `${E(128)}${E(192)}${B}<path d="M162 136q7 18 -4 24" fill="none" stroke="${K}" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><path d="${M}" fill="${mood === 'shock' ? '#7c2f26' : 'none'}" stroke="#7c2f26" stroke-width="5" stroke-linecap="round"/>${mood === 'tear' ? '<path d="M203 142q9 16 1 22q-9 -5 -1 -22z" fill="#a9e4f5" stroke="#4c93ad" stroke-width="2"/>' : ''}`;
}
const box = (c, t) => `<svg class="p ${c}" viewBox="0 0 320 350" aria-hidden="true"><g stroke="${K}" stroke-width="5" stroke-linejoin="round">${t}</g></svg>`;
const her = m => box('L', `<circle cx="222" cy="44" r="27" fill="#5a3019"/><path d="M92 140C74 60 112 26 164 26s88 38 66 120q-4 34 -20 52h-96q-18 -20 -22 -58z" fill="#5a3019"/><path d="M136 190h48l4 48q-28 20 -56 0z" fill="#e0ab80"/><path d="M104 112C100 60 128 48 160 48s60 14 56 66c-2 58 -26 104 -56 104s-54 -46 -56 -106z" fill="#f3c9a2"/><path d="M92 134C80 54 126 28 160 30c42 0 78 34 68 104q-10 -34 -26 -50q-46 10 -72 -14q-22 26 -38 64z" fill="#6b3b20"/><circle cx="103" cy="160" r="5" fill="#f2c14e" stroke-width="2.5"/><circle cx="217" cy="160" r="5" fill="#f2c14e" stroke-width="2.5"/><path d="M28 354c2 -74 46 -100 104 -122q28 22 56 0c58 22 102 48 104 122z" fill="#f4e7cd"/><path d="M14 354c0 -80 52 -112 110 -124q10 44 60 74q-54 -10 -84 50z" fill="#25a297"/><path d="M306 354c0 -80 -52 -112 -110 -124q-14 62 -110 124z" fill="#1c8a80"/><path d="M196 230q-14 62 -110 124M150 312l-10 42M190 286l-6 68" fill="none" stroke-opacity=".45" stroke-width="3"/>` + features(m, '#5a3a1e', '#54301a'));
const him = m => box('F', `<path d="M134 196h52l6 48q-32 22 -64 0z" fill="#c98f62"/><path d="M100 112C98 58 126 42 160 42s62 16 60 70c-2 62 -28 108 -60 108s-58 -48 -60 -108z" fill="#e6b288"/><path d="M99 128q8 30 24 36q14 -8 37 -8t37 8q16 -6 24 -36q4 60 -22 88q-18 18 -39 18t-39 -18q-26 -28 -22 -88z" fill="#33211a"/><path d="M134 178q26 -10 52 0q4 22 -26 24q-30 -2 -26 -24z" fill="#e6b288" stroke-width="3"/><path d="M96 126C82 54 112 24 158 26c18 -10 78 6 70 100q-8 -22 -18 -44q-34 4 -64 -14q-20 26 -36 24q-8 14 -14 34z" fill="#33211a"/><path d="M12 354c4 -84 52 -106 114 -124q34 26 68 0c62 18 110 40 114 124z" fill="#34526f"/><path d="M124 230l36 84l36 -84l22 14l-48 110h-20l-48 -110z" fill="#eadfc8"/><path d="M118 226q42 36 84 0l6 24q-48 38 -96 0z" fill="#c8553d"/><path d="M126 232l-34 18l38 60l-20 44M194 232l34 18l-38 60l20 44" fill="#2a4460" fill-opacity=".9"/>` + features(m, '#2f4a5c', '#2b1b15'));
// أين يقف كل متكلم في كل صورة
const SCENE = { rooms: [['N', '50% 30%'], ['L', '21% 30%'], ['F', '80% 30%']], lab: [['N', '52% 10%'], ['L', '4% 20%'], ['F', '100% 20%']], garden: [['N', '58% 20%'], ['L', '2% 40%'], ['F', '97% 45%']] };
/** يعرض حوار فصل: part صفر قبل اللغز، وواحد بعده. ينتهي الوعد حين يفرغ الحوار أو يُتخطى */
export function tell(host, i, part) {
  const ch = CHAPTERS[i], lines = part ? ch.after : ch.before, el = document.createElement('div'), [place, time] = (ch.at[part] || ch.at[0]).split(' '), src = new URL(`art/${place === 'rooms' ? 'cover' : place}_${time}.webp`, import.meta.url).href; host.querySelector('.tale')?.remove(); if (!document.getElementById('tale-css')) { const s = document.createElement('style'); s.id = 'tale-css'; s.textContent = CSS; document.head.append(s); }
  el.className = 'tale'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', ch.name); el.innerHTML = `<div class="sc">${SCENE[place].map(([k, p]) => `<i data-k="${k}" style="background-image:url('${src}');background-position:${p}"></i>`).join('')}<span class="who"></span></div><h2></h2><div class="tx"><b></b><p aria-live="polite"></p><div><button class="sk">تخطي الحوار</button><button class="go">التالي</button></div></div>`; host.append(el);
  const $ = q => el.querySelector(q); $('h2').textContent = ch.name; let n = 0; const both = part && i === CHAPTERS.length - 1;
  return new Promise(done => {
    const face = (who, mood) => { const o = $('.who'); if (who === 'N') return o.firstChild?.classList.remove('on'); const old = o.firstChild?.classList.contains(who); o.innerHTML = who === 'L' ? her(mood) : him(mood); if (old) o.firstChild.classList.add('on'); else requestAnimationFrame(() => requestAnimationFrame(() => o.firstChild?.classList.add('on'))); };
    const show = () => { const [who, t, mood = 'calm'] = lines[n]; el.querySelectorAll('.sc i').forEach(x => x.classList.toggle('on', x.dataset.k === who)); face(who, mood); $('b').textContent = { L: 'ليان', F: 'فادي', N: '' }[who]; $('b').className = who; $('p').textContent = t; $('p').className = who; $('.go').textContent = n < lines.length - 1 ? 'التالي' : part ? (both ? 'النهاية' : 'أكمل') : 'ابدأ'; };
    const end = () => { el.remove(); done(); }, next = () => ++n < lines.length ? show() : end(); el.onclick = e => { e.target.closest('.sk') ? end() : next(); }; el.onkeydown = e => { if (e.key === 'Escape') end(); else if (e.key === 'ArrowLeft') next(); }; show(); el.focus({ preventScroll: true });
  });
}
