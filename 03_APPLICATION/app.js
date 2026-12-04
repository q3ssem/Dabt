import {Registry} from '../02_CORE/registry.js';
import {Host} from '../02_CORE/host.js';
import {Scope} from '../02_CORE/scope.js';
import {AudioService} from '../02_CORE/audio.js';
import {SaveStore} from '../02_CORE/save.js';
import {Progress} from '../02_CORE/progress.js';
import {resolveRoute,routeHash,publicItems,searchPublic,validateCatalog} from './navigation.js';
import {registerDragonWar} from '../04_PUZZLES/dragonwar1/register.mjs';
const screen=document.querySelector('#screen'),scope=new Scope(),audio=new AudioService();
let storage;try{storage=window.localStorage}catch{}
const progress=new Progress(storage),libraryProgress=new Progress(storage,{namespace:'dragonwar1-library'}),registry=new Registry(),host=new Host(registry,{audio,save:new SaveStore(storage),progress:libraryProgress});

audio.bindVisibility(document,scope);
const sound=document.querySelector('#sound');
scope.listen(sound,'click',()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل';sound.setAttribute('aria-pressed',String(!audio.muted));sound.setAttribute('aria-label',audio.muted?'تشغيل الصوت':'كتم الصوت')});
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
let routes,current='home';
function head(title,desc){const h=el('section','page-head');h.append(el('h2','',title),el('p','muted',desc));return h}
function card(title,detail,number,action){const c=button('','card',action);if(number!==null)c.append(el('span','number',ar(number)));c.append(el('strong','',title),el('small','',detail));return c}
function sectionItems(section){return publicItems(routes,section)}
function notice(text){return el('p','notice',text)}
function chapterButton(c,i,side=false){const b=button('','chapter',()=>go('chapter',c.id));const text=el('div');text.append(el('strong','',c.title),el('small','',ar(c.stations.length)+' محطة · '+(side?'مسار مستقل':'فصل من الرحلة')));b.append(el('span','number',ar(i+1)),text,el('span','muted','‹'));return b}
function go(page='home',id){if(!routes)return;const hash=routeHash(resolveRoute(routeHash({page,id}),routes));if(location.hash!==hash)history.pushState(null,'',hash);showRoute();}
function showRoute(){if(!routes)return;const {page,id}=resolveRoute(location.hash,routes);host.close();document.body.classList.toggle('playing-puzzle',page==='puzzle');current=page;render(page,id);for(const b of document.querySelectorAll('[data-page]')){const active=page==='chapter'||page==='side'||page==='journal'?'campaign':page==='section'?'library':page==='progress'?'home':page;if(b.dataset.page===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}screen.focus({preventScroll:true});window.scrollTo(0,0)}
scope.listen(window,'popstate',showRoute);
scope.listen(window,'hashchange',showRoute);
function render(page,id){screen.replaceChildren();
 if(page==='puzzle'){
  const item=routes.puzzles.find(p=>p.id===id&&p.visibility==='normal');if(!item||!registry.get(id)){screen.append(head('قيد التكامل','لم يُفعّل هذا اللغز بعد.'),button('العودة للمكتبة','back',()=>go('library')));return;}
  const bar=el('div','runtime-bar');bar.append(button('المكتبة','',()=>go('library')),button(audio.muted?'الصوت مغلق':'الصوت مفعّل','',e=>{audio.setMuted(!audio.muted);bar.lastChild.textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل'}));const mount=el('div','runtime-mount');screen.append(bar,mount);host.open(id,mount).catch(()=>{if(current==='puzzle')mount.replaceChildren(notice('تعذر فتح اللغز. عد للمكتبة وأعد المحاولة.'))});return;
 }

 if(page==='home'){
  const hero=el('section','hero');hero.append(el('p','eyebrow','رحلة الكنز'),el('h2','','لكل لغز حكاية'),el('p','','ثلاثة فصول، وعوالم من الأدلة والأسرار تنتظر الاكتشاف.'),button('استكشف فصول الرحلة','',()=>go('campaign')));screen.append(hero);
  screen.append(el('h3','section-heading','اختر تجربتك'));const grid=el('div','grid');grid.append(card('مكتبة الألغاز','أقسام مستقلة',null,()=>go('library')),card('رحلة جانبية','أسرار أَثْرَان',null,()=>go('side')),card('ألعاب العقل','تجارب قصيرة · قيد التطوير',null,()=>go('brain')),card('دفتر التقدم','إنجازاتك المسجلة',progress.list().length,()=>go('progress')));screen.append(grid);
  return;
 }
 if(page==='campaign'||page==='side'){
  const side=page==='side',list=side?routes.sideJourneys:routes.campaign;screen.append(head(side?'رحلة جانبية':'رحلة الكنز',side?'مغامرة مستقلة عن تقدم القصة الرئيسية.':'تبدأ بالبحار السبعة، ثم قصر المرايا، ثم أرض أَثْرَان.'));const group=el('div','chapter-list');list.forEach((c,i)=>group.append(chapterButton(c,i,side)));screen.append(group);if(!side){screen.append(el('h3','section-heading','رحلات أخرى'),chapterButton(routes.sideJourneys[0],0,true));screen.append(button('دفتر الرحلة والأدلة','journey-entry journal-entry',()=>go('journal')))}screen.append(notice('الفهرس متاح للاستعراض، أما اللعب وشروط الفتح فتنتظر اعتماد المحركات.'));return;
 }
 if(page==='chapter'){
  const c=[...routes.campaign,...routes.sideJourneys].find(x=>x.id===id);if(!c)return render('campaign');screen.append(button('رجوع إلى الرحلات','back',()=>go('campaign')),head(c.title,ar(c.stations.length)+' محطة حسب الترتيب الأصلي'),notice('المحطات قيد التجهيز؛ لا يمكن بدء اللعب من الفهرس الحالي.'));const list=el('div','station-list station-grid');for(const st of c.stations){const row=el('div','station'),info=el('div');info.append(el('strong','',st.title),el('p','muted',st.region));row.append(el('span','number',ar(st.order)),info,el('small','station-status','قيد التجهيز'));list.append(row)}screen.append(list);return;
 }
 if(page==='library'){
  screen.append(head('مكتبة الألغاز','اكتشف الأقسام واختر نوع التحدي.'),button('رحلة الكنز · الفصول والمحطات','journey-entry',()=>go('campaign')));const grid=el('div','grid');for(const s of routes.sections.filter(s=>s.visibility==='normal'))grid.append(card(s.title,'فهرس القسم',sectionItems(s).length,()=>go('section',s.id)));const search=el('input','search');search.type='search';search.placeholder='ابحث باسم اللغز…';search.setAttribute('aria-label','ابحث باسم اللغز');const results=el('div','search-results');results.hidden=true;search.oninput=()=>{const q=search.value.trim();grid.hidden=!!q;results.hidden=!q;results.replaceChildren();if(!q)return;const found=searchPublic(routes,q);if(!found.length)results.append(notice('لا توجد نتائج مطابقة.'));else for(const item of found){const b=button('','search-item',()=>go('section',item.sectionId));b.append(el('strong','',item.title),el('small','muted',item.sectionTitle));results.append(b)}};screen.append(search,grid,results,notice('الألغاز قيد التطوير، وتُفتح للعب بعد الاعتماد.'));return;
 }
 if(page==='section'){const s=routes.sections.find(s=>s.id===id&&s.visibility==='normal');if(!s)return render('library');screen.append(button('رجوع إلى الأقسام','back',()=>go('library')),head(s.title,'ترتيب الفهرس المستعاد'));const list=el('div','station-list');sectionItems(s).forEach((p,i)=>{const row=el('div','station');row.append(el('span','number',ar(i+1)),el('strong','',p.title));if(registry.get(p.id))row.append(button('ابدأ اللعب','',()=>go('puzzle',p.id)));list.append(row)});screen.append(list,notice('تُتاح الألغاز تدريجيًا أثناء التكامل. إنجازات المكتبة مستقلة عن الحملة.'));return}
 if(page==='brain'){screen.append(head('ألعاب العقل','جلسات قصيرة، وتحديات متجددة في الذاكرة والتركيز والتفكير.'),notice('سيُعاد تطوير ألعاب العقل القديمة في ورشة مستقلة. لا توجد ألعاب قابلة للتشغيل بعد.'));return}
 if(page==='journal'){screen.append(button('رجوع إلى الرحلة','back',()=>go('campaign')),head('دفتر الرحلة والأدلة','مكان مخصص للمشاهد والقرائن والمقتنيات التي يكتشفها اللاعب.'),notice('لم تُعتمد بيانات المشاهد والأدلة الجديدة بعد. لا توجد مقتنيات مكتسبة في هذا الفهرس.'));return}
 if(page==='progress'){screen.append(head('دفتر التقدم','الإنجازات المسجلة على هذا الجهاز.'),notice('الإنجازات المعتمدة: '+ar(progress.list().length)));if(progress.status!=='ok')screen.append(notice('تعذر قراءة سجل التقدم.'));return}
}
scope.listen(document.querySelector('nav'),'click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
try{const ledgerResponse=await fetch('../04_PUZZLES/PUZZLE_REGISTRY.json');if(!ledgerResponse.ok)throw Error('registry unavailable');registerDragonWar(registry,await ledgerResponse.json());const response=await fetch('./content/routes.json');if(!response.ok)throw Error('catalog unavailable');routes=validateCatalog(await response.json());showRoute()}catch{screen.replaceChildren(head('تعذر تحميل الفهرس','تحقق من الاتصال وأعد فتح التطبيق.'))}
