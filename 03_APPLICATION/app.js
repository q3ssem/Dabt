import {Registry} from '../02_CORE/registry.js';
import {Host} from '../02_CORE/host.js';
import {Scope} from '../02_CORE/scope.js';
import {AudioService} from '../02_CORE/audio.js';
import {SaveStore} from '../02_CORE/save.js';
import {Progress} from '../02_CORE/progress.js';
const screen=document.querySelector('#screen'),scope=new Scope(),audio=new AudioService();
let storage;try{storage=window.localStorage}catch{}
const progress=new Progress(storage),registry=new Registry(),host=new Host(registry,{audio,save:new SaveStore(storage),progress});
audio.bindVisibility(document,scope);
const sound=document.querySelector('#sound');
scope.listen(sound,'click',()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل';sound.setAttribute('aria-pressed',String(!audio.muted));sound.setAttribute('aria-label',audio.muted?'تشغيل الصوت':'كتم الصوت')});
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
let routes,current='home';const known=new Set(['home','campaign','library','brain','side','chapter','section','progress']);
function head(title,desc){const h=el('section','page-head');h.append(el('h2','',title),el('p','muted',desc));return h}
function card(title,detail,number,action){const c=button('','card',action);if(number!==null)c.append(el('span','number',ar(number)));c.append(el('strong','',title),el('small','',detail));return c}
function sectionItems(section){return section.puzzleIds.map(id=>routes.puzzles.find(p=>p.id===id)).filter(p=>p?.visibility==='normal')}
function notice(text){return el('p','notice',text)}
function chapterButton(c,i,side=false){const b=button('','chapter',()=>go('chapter',c.id));const text=el('div');text.append(el('strong','',c.title),el('small','',ar(c.stations.length)+' محطة · '+(side?'مسار مستقل':'فصل من الرحلة')));b.append(el('span','number',ar(i+1)),text,el('span','muted','‹'));return b}
function go(page='home',id){if(!known.has(page))page='home';if(!routes)return;host.close();current=page;render(page,id);for(const b of document.querySelectorAll('[data-page]')){const active=page==='chapter'||page==='side'?'campaign':page==='section'?'library':page==='progress'?'home':page;if(b.dataset.page===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}screen.focus({preventScroll:true});window.scrollTo(0,0)}
function render(page,id){screen.replaceChildren();
 if(page==='home'){
  const hero=el('section','hero');hero.append(el('p','eyebrow','رحلة الكنز'),el('h2','','لكل لغز حكاية'),el('p','','ثلاثة فصول، وعوالم من الأدلة والأسرار تنتظر الاكتشاف.'),button('استكشف فصول الرحلة','',()=>go('campaign')));screen.append(hero);
  screen.append(el('h3','section-heading','اختر تجربتك'));const grid=el('div','grid');grid.append(card('مكتبة الألغاز','أقسام مستقلة',null,()=>go('library')),card('رحلة جانبية','أسرار أَثْرَان',null,()=>go('side')),card('ألعاب العقل','تجارب قصيرة · قيد التطوير',null,()=>go('brain')),card('دفتر التقدم','إنجازاتك المسجلة',progress.list().length,()=>go('progress')));screen.append(grid);
  return;
 }
 if(page==='campaign'||page==='side'){
  const side=page==='side',list=side?routes.sideJourneys:routes.campaign;screen.append(head(side?'رحلة جانبية':'رحلة الكنز',side?'مغامرة مستقلة عن تقدم القصة الرئيسية.':'تبدأ بالبحار السبعة، ثم قصر المرايا، ثم أرض أَثْرَان.'));const group=el('div','chapter-list');list.forEach((c,i)=>group.append(chapterButton(c,i,side)));screen.append(group);if(!side)screen.append(el('h3','section-heading','رحلات أخرى'),chapterButton(routes.sideJourneys[0],0,true));screen.append(notice('الفهرس متاح للاستعراض، أما اللعب وشروط الفتح فتنتظر اعتماد المحركات.'));return;
 }
 if(page==='chapter'){
  const c=[...routes.campaign,...routes.sideJourneys].find(x=>x.id===id);if(!c)return render('campaign');screen.append(button('رجوع إلى الرحلات','back',()=>go('campaign')),head(c.title,ar(c.stations.length)+' محطة حسب الترتيب الأصلي'),notice('المحطات قيد التجهيز؛ لا يمكن بدء اللعب من الفهرس الحالي.'));const list=el('div','station-list station-grid');for(const st of c.stations){const row=el('div','station'),info=el('div');info.append(el('strong','',st.title),el('p','muted',st.region));row.append(el('span','number',ar(st.order)),info,el('small','station-status','قيد التجهيز'));list.append(row)}screen.append(list);return;
 }
 if(page==='library'){
  screen.append(head('مكتبة الألغاز','اكتشف الأقسام واختر نوع التحدي.'),button('رحلة الكنز · الفصول والمحطات','journey-entry',()=>go('campaign')));const grid=el('div','grid');for(const s of routes.sections.filter(s=>s.visibility==='normal'))grid.append(card(s.title,'فهرس القسم',sectionItems(s).length,()=>go('section',s.id)));screen.append(grid,notice('الألغاز قيد التطوير، وتُفتح للعب بعد الاعتماد.'));return;
 }
 if(page==='section'){const s=routes.sections.find(s=>s.id===id&&s.visibility==='normal');if(!s)return render('library');screen.append(button('رجوع إلى الأقسام','back',()=>go('library')),head(s.title,'ترتيب الفهرس المستعاد'));const list=el('div','station-list');sectionItems(s).forEach((p,i)=>{const row=el('div','station');row.append(el('span','number',ar(i+1)),el('strong','',p.title));list.append(row)});screen.append(list,notice('لا يوجد محرك معتمد مثبت لهذا القسم بعد.'));return}
 if(page==='brain'){screen.append(head('ألعاب العقل','جلسات قصيرة، وتحديات متجددة في الذاكرة والتركيز والتفكير.'),notice('سيُعاد تطوير ألعاب العقل القديمة في ورشة مستقلة. لا توجد ألعاب قابلة للتشغيل بعد.'));return}
 if(page==='progress'){screen.append(head('دفتر التقدم','الإنجازات المسجلة على هذا الجهاز.'),notice('الإنجازات المعتمدة: '+ar(progress.list().length)));if(progress.status!=='ok')screen.append(notice('تعذر قراءة سجل التقدم.'));return}
}
scope.listen(document.querySelector('nav'),'click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
try{const response=await fetch('./content/routes.json');if(!response.ok)throw Error('catalog unavailable');routes=await response.json();if(routes.schemaVersion!==2)throw Error('schema mismatch');go('home')}catch{screen.replaceChildren(head('تعذر تحميل الفهرس','تحقق من الاتصال وأعد فتح التطبيق.'))}
