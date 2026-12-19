import{bind,button,ar,sprite}from'./ui.js';
// The device media query and the independent in-app motion choice must both
// be respected inside this isolated puzzle's shadow tree.
export function mount(main,send,signal){
  bind(main,send,signal);
  const page=main.ownerDocument.documentElement;
  const reflect=()=>main.toggleAttribute('data-p72-still',page.dataset.motion==='reduce');
  reflect();
  const observer=new MutationObserver(reflect);
  observer.observe(page,{attributes:true,attributeFilter:['data-motion']});
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
export function render(main,s){const d=s.definition,e=d.events[s.index];main.innerHTML=s.stage==='observe'?`<p class="intro">شاهد الأثر في الماء. لا يوجد مؤقت؛ انتقل بعد أن تربط الكائن بمكانه وترتيبه. تستطيع إعادة المشاهدة لاحقًا.</p><div class="scene lake"><div class="scene-progress">المشهد ${ar(Math.max(0,s.index+1))} / ${ar(d.events.length)}</div><div class="lake-labels"><span>يسار</span><span>وسط</span><span>يمين</span></div>${e?`<div class="event-object" style="left:${[18,50,82][e.place]}%">${sprite('events.png',e.kind,2,2,e.kind===0?140:110,e.kind===0?104:110)}</div>`:'<p class="invitation">الماء هادئ… المس ابدأ</p>'}</div><div class="row spread"><span>خذ وقتك للملاحظة</span>${button('next',s.index<0?'ابدأ الملاحظة':s.index===d.events.length-1?'إلى الأسئلة':'المشهد التالي')}</div><p class="small panel">احفظ العلاقات: ما الذي سبق ماذا؟ ومن غيّر جهة ظهوره؟<br>اربط كل كائن بموضع ظهوره قبل الانتقال.</p>`:`<p class="intro">أجب اعتمادًا على المشاهد. القراءة: يسار ووسط ويمين كما رأيتها على الماء.</p><div class="watermark scene"></div><div class="questions">${d.questions.map((q,i)=>`<section class="question"><h3>${ar(i+1)} · ${q.text}</h3><div class="tabs">${q.options.map((o,v)=>button('answer:'+i+':'+v,o,s.answers[i]===v?'active':'')).join('')}</div></section>`).join('')}</div>${button('review','أعد مشاهدة الأحداث دون مسح الإجابات')}`}
