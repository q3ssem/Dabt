// قصة «موعد عند الشق»: نص الفصول وشاشة الحوار. المتكلم: L ليان، Y يوسف، N الراوي. والثالث تعبير الوجه. كل فصل: قبل اللغز وبعده
export const CHAPTERS = [
  { name: 'البيت الفارغ', won: 'أحسّ كل منهما بالآخر', mem: ['glasses', 'scarf'], before: [
    ['N', 'سنة كاملة مرّت على ليلة العاصفة. سنة، وليان تعيش وحدها.'],
    ['L', 'مات يوسف في المختبر. هكذا قالوا لي، وهكذا صدّقت.', 'sad'],
    ['L', 'لم أغيّر مكان شيء. كوبه. كرسيه. حتى الساعة، تركتها واقفة على الثالثة وعشر دقائق.', 'tear'],
    ['N', 'وفي بيت يشبه هذا البيت، في عالم أبرد، يجلس رجل أمام كوبين.'],
    ['Y', 'ماتت ليان في المختبر. وأنا الذي شغّل الجهاز.', 'sad'],
    ['N', 'هذه الليلة تحرّك صندوق في الغرفتين معًا، ولم يلمسه في إحداهما أحد.'] ], after: [
    ['L', 'الصندوق تحرّك وحده.', 'shock'],
    ['L', 'لا. ليس وحده.', 'soft'],
    ['Y', 'هذا إيقاع خطواتها. أعرفه ولو بعد مئة سنة.', 'tear'],
    ['L', 'يوسف؟', 'shock'],
    ['N', 'لم يسمعها. لكنه رفع رأسه نحوها تمامًا.'] ] },
  { name: 'ثلاث طرقات', won: 'وصل الصوت', mem: ['letter', 'watch'], before: [
    ['N', 'ليلة بعد ليلة، يقفان عند الشق نفسه، ولا يرى أحدهما الآخر.'],
    ['L', 'كنا نطرق الباب ثلاثًا حين ننسى المفتاح. سأطرق بالصندوق.'],
    ['Y', 'طرقة. طرقتان.'],
    ['Y', 'ثلاث طرقات!', 'shock'],
    ['Y', 'إن كنتِ أنتِ، فادفعي الصندوق إليّ.', 'tear'] ], after: [
    ['L', 'أسمعك! بعيدًا، كأنك تحت الماء، لكني أسمعك.', 'tear'],
    ['Y', 'ليان، أنتِ حيّة؟', 'shock'],
    ['L', 'أنا حيّة. أنت الذي مات.', 'shock'],
    ['Y', 'لا. أنا دفنتكِ بيديّ.', 'tear'],
    ['N', 'سكتا طويلًا. ففي كل عالم قبر لمن يتكلم الآن.'] ] },
  { name: 'يمينك يساري', won: 'انكشف السر', mem: ['photoL', 'photoR'], before: [
    ['N', 'انحرف العالمان. صار يمينها يساره، وكل خطوة تقرّبها تبعده.'],
    ['L', 'كيف انقسم بيتنا يا يوسف؟ ماذا حدث تلك الليلة؟'],
    ['Y', 'تحركي أنتِ أولًا. سأتبعكِ بالعكس.', 'sad'],
    ['L', 'سألتك سؤالًا.', 'angry'] ], after: [
    ['Y', 'طلبتِ مني أن أطفئ الجهاز. قلتِ: الليلة عاصفة، نكمل غدًا.', 'sad'],
    ['Y', 'ولم أطفئه.', 'tear'],
    ['L', 'سنة وأنا أقول لقبرك: سامحني لأني تركتك وحدك تلك الليلة.', 'tear'],
    ['L', 'سنة يا يوسف!', 'angry'],
    ['Y', 'ليان...', 'sad'],
    ['L', 'لا تقترب من الشق الليلة.', 'angry'] ] },
  { name: 'تسع ليالٍ', won: 'عرفا الطريق', mem: ['book', 'key'], before: [
    ['N', 'تسع ليالٍ بلا طرقات.'],
    ['Y', 'الشق يضيق. بقيت له ليلة، ربما ليلتان. لن أطلب أن تسامحيني.', 'sad'],
    ['Y', 'أطلب فقط أن تبتعدي عنه حين ينغلق.', 'sad'],
    ['L', 'مرة أخرى تقرر وحدك ما يؤلمني وما ينقذني.', 'angry'],
    ['L', 'هذه المرة نقرر معًا. خذ مفتاح المختبر، وأنا أحضر دفترك.', 'calm'] ], after: [
    ['L', 'قرأت دفترك كله. الجهاز لم يقسم البيت.'],
    ['Y', 'ماذا؟', 'shock'],
    ['L', 'كنا نمسك بأيدي بعضنا. أنت تركت يدي لتصل إلى المفتاح، وأنا تركت يدك لأصل إلى الباب.', 'sad'],
    ['L', 'في تلك اللحظة صرنا في بيتين.'],
    ['Y', 'إذن يلتئم الشق إذا وقفنا في المكان نفسه، في اللحظة نفسها...'],
    ['L', 'ولم يترك أحدنا الآخر.', 'soft'] ] },
  { name: 'الموعد', won: 'التقيا', mem: ['ring', 'ring'], before: [
    ['N', 'الليلة الأخيرة. والساعة ما زالت واقفة على الثالثة وعشر دقائق.'],
    ['Y', 'إن أخطأنا الخطوة الأخيرة، فقد لا يبقى بيت نرجع إليه.', 'sad'],
    ['L', 'سنة وأنا أرجع كل ليلة إلى بيت لست فيه. لا يخيفني هذا.'],
    ['Y', 'هاتي خاتمكِ. وأنا أحمل خاتمي.', 'soft'],
    ['L', 'يوسف؟'],
    ['L', 'لا تتأخر.', 'soft'] ], after: [
    ['N', 'في غرفتين، وفي خطوة واحدة، مدّ كل منهما يده إلى الفراغ.'],
    ['N', 'ولم يكن فراغًا.'],
    ['L', 'يدك باردة.', 'tear'],
    ['Y', 'تأخرتُ سنة.', 'tear'],
    ['L', 'كوبك ما زال على الطاولة.', 'soft'],
    ['Y', 'وكرسيكِ في مكانه.', 'soft'],
    ['N', 'وفي البيت الواحد، تحركت الساعة. الثالثة وإحدى عشرة دقيقة.'] ] }
];
export const MEMORY = { glasses: 'نظارته', scarf: 'شالها', letter: 'رسالته الأخيرة', watch: 'ساعته الواقفة', photoL: 'نصف الصورة', photoR: 'النصف الآخر', book: 'دفتره', key: 'مفتاح المختبر', ring: 'الخاتم' };
const CSS = `
.tale{position:absolute;inset:0;z-index:8;background:#140e0b;color:#fff4dc;overflow:hidden;touch-action:manipulation;outline:0}
.tale .sc{position:absolute;inset:0 0 34%;overflow:hidden}.tale .sc i{position:absolute;inset:0;background-size:auto 128%;opacity:0;transition:opacity .7s}
.tale .sc i.on{opacity:1}.tale .sc::after{content:"";position:absolute;inset:0;background:linear-gradient(#140e0b99,transparent 24%,transparent 55%,#140e0b 99%)}
.tale svg.p{position:absolute;bottom:-2px;width:min(80%,380px);height:auto;opacity:0;transform:translateY(14px);transition:opacity .5s,transform .6s}.tale svg.p.on{opacity:1;transform:none}.tale svg.L{right:0}.tale svg.Y{left:0}
.tale h2{position:absolute;z-index:1;top:max(env(safe-area-inset-top),14px);inset-inline:0;margin:0;text-align:center;font-size:24px;line-height:1.3;text-shadow:0 1px 10px #000}
.tale .tx{position:absolute;inset:auto 22px max(env(safe-area-inset-bottom),18px);min-height:31%;max-width:560px;margin:auto;display:flex;flex-direction:column}
.tale .tx b{font-size:18px;min-height:27px}.tale .tx b.L{color:#ffc873}.tale .tx b.Y{color:#8fd6ee}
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
const him = m => box('Y', `<path d="M134 196h52l6 48q-32 22 -64 0z" fill="#c98f62"/><path d="M100 112C98 58 126 42 160 42s62 16 60 70c-2 62 -28 108 -60 108s-58 -48 -60 -108z" fill="#e6b288"/><path d="M99 128q8 30 24 36q14 -8 37 -8t37 8q16 -6 24 -36q4 60 -22 88q-18 18 -39 18t-39 -18q-26 -28 -22 -88z" fill="#33211a"/><path d="M134 178q26 -10 52 0q4 22 -26 24q-30 -2 -26 -24z" fill="#e6b288" stroke-width="3"/><path d="M96 126C82 54 112 24 158 26c18 -10 78 6 70 100q-8 -22 -18 -44q-34 4 -64 -14q-20 26 -36 24q-8 14 -14 34z" fill="#33211a"/><path d="M12 354c4 -84 52 -106 114 -124q34 26 68 0c62 18 110 40 114 124z" fill="#34526f"/><path d="M124 230l36 84l36 -84l22 14l-48 110h-20l-48 -110z" fill="#eadfc8"/><path d="M118 226q42 36 84 0l6 24q-48 38 -96 0z" fill="#c8553d"/><path d="M126 232l-34 18l38 60l-20 44M194 232l34 18l-38 60l20 44" fill="#2a4460" fill-opacity=".9"/>` + features(m, '#2f4a5c', '#2b1b15'));
/** يعرض حوار فصل: part صفر قبل اللغز، وواحد بعده. ينتهي الوعد حين يفرغ الحوار أو يُتخطى */
export function tell(host, i, part, night) {
  const ch = CHAPTERS[i], lines = part ? ch.after : ch.before, el = document.createElement('div'), src = new URL(`art/cover_${night ? 'night' : 'day'}.webp`, import.meta.url).href; host.querySelector('.tale')?.remove(); if (!document.getElementById('tale-css')) { const s = document.createElement('style'); s.id = 'tale-css'; s.textContent = CSS; document.head.append(s); }
  el.className = 'tale'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', ch.name); el.innerHTML = `<div class="sc">${[['N', '50% 30%'], ['L', '21% 30%'], ['Y', '80% 30%']].map(([k, p]) => `<i data-k="${k}" style="background-image:url('${src}');background-position:${p}"></i>`).join('')}<span class="who"></span></div><h2></h2><div class="tx"><b></b><p aria-live="polite"></p><div><button class="sk">تخطي الحوار</button><button class="go">التالي</button></div></div>`; host.append(el);
  const $ = q => el.querySelector(q); $('h2').textContent = ch.name; let n = 0; const both = part && i === CHAPTERS.length - 1;
  return new Promise(done => {
    const face = (who, mood) => { const o = $('.who'); if (who === 'N') return o.firstChild?.classList.remove('on'); const old = o.firstChild?.classList.contains(who); o.innerHTML = who === 'L' ? her(mood) : him(mood); if (old) o.firstChild.classList.add('on'); else requestAnimationFrame(() => requestAnimationFrame(() => o.firstChild?.classList.add('on'))); };
    const show = () => { const [who, t, mood = 'calm'] = lines[n]; el.querySelectorAll('.sc i').forEach(x => x.classList.toggle('on', x.dataset.k === who)); face(who, mood); $('b').textContent = { L: 'ليان', Y: 'يوسف', N: '' }[who]; $('b').className = who; $('p').textContent = t; $('p').className = who; $('.go').textContent = n < lines.length - 1 ? 'التالي' : part ? (both ? 'النهاية' : 'أكمل') : 'ابدأ'; };
    const end = () => { el.remove(); done(); }, next = () => ++n < lines.length ? show() : end(); el.onclick = e => { e.target.closest('.sk') ? end() : next(); }; el.onkeydown = e => { if (e.key === 'Escape') end(); else if (e.key === 'ArrowLeft') next(); }; show(); el.focus({ preventScroll: true });
  });
}
