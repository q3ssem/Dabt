import {initTitan} from './titan-integration.js';
import {createVerifiedImporter} from '../02_CORE/verified-import.js';
import {registerDragonWar} from '../04_PUZZLES/dragonwar1/register.mjs';
import {Registry} from '../02_CORE/registry.js';
import {Host} from '../02_CORE/host.js';
import {Scope} from '../02_CORE/scope.js';
import {AudioService} from '../02_CORE/audio.js';
import {SaveStore} from '../02_CORE/save.js';
import {Progress} from '../02_CORE/progress.js';
import {resolveRoute,routeHash,publicItems,searchPublic,validateCatalog} from './navigation.js';
import {validatePresentation,chapterPresentation,chapterParent,libraryProgress} from './presentation.js';
const screen=document.querySelector('#screen'),scope=new Scope(),audio=new AudioService();
let storage;try{storage=window.localStorage}catch{}
const titan=initTitan({storage});let enginePackages=null;
const progress=new Progress(storage,{namespace:'dragonwar1-library'}),registry=new Registry(),host=new Host(registry,{audio,save:new SaveStore(storage),progress});
audio.bindVisibility(document,scope);
const sound=document.querySelector('#sound');
const audioPreferenceKey='mindlab6:settings:audio-muted:v1';
try{const stored=storage?.getItem(audioPreferenceKey);if(stored==='false'||stored==='true')audio.setMuted(stored==='true')}catch{}
function syncSound(){for(const b of [sound,...screen.querySelectorAll('[data-audio-toggle]')]){b.textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل';b.setAttribute('aria-pressed',String(!audio.muted));b.setAttribute('aria-label',audio.muted?'تشغيل الصوت':'كتم الصوت')}}
function toggleSound(){audio.setMuted(!audio.muted);try{storage?.setItem(audioPreferenceKey,String(audio.muted))}catch{}syncSound()}
scope.listen(sound,'click',toggleSound);syncSound();
// TITAN II: WebKit can return a late localStorage value right after reload; re-apply the stored
// sound preference once the page has loaded and on back-forward restores.
const restoreSound=()=>{try{const v=storage?.getItem(audioPreferenceKey);if((v==='false'||v==='true')&&audio.muted!==(v==='true')){audio.setMuted(v==='true');syncSound()}}catch{}};scope.listen(window,'load',restoreSound);scope.listen(window,'pageshow',restoreSound);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};

// CELESTIAL: decorative chrome only; local artwork already shipped in NG R01.
// No new gameplay bindings, no cover approval and no additional binary copies.
const CHROME_ART=Object.freeze({"home":"NG03/art/objects/08-lamp.webp","campaign":"NG03/art/objects/15-compass.webp","library":"NG03/art/objects/01-book.webp","brain":"NG21/art/butterfly/open.webp","settings":"NG25/art/tasks/07-tools.webp","athran":"NG03/art/objects/02-key.webp","progress":"NG03/art/objects/14-scroll.webp","seas":"NG03/art/objects/09-shell.webp","palace":"NG03/art/objects/05-mirror.webp","logic":"NG03/art/objects/20-abacus.webp","movement":"NG03/art/objects/21-astrolabe.webp","wreck":"NG03/art/objects/13-casket.webp","lighthouse":"NG07/art/landmarks/lighthouse.webp","gate":"NG07/art/landmarks/gate.webp","quill":"NG03/art/objects/06-quill.webp","goblet":"NG03/art/objects/04-goblet.webp"});
function chromeArt(kind,cls,onReady){
 const path=CHROME_ART[kind];if(!path)return null;
 const img=el('img',cls);img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';
 // Keep pending art invisible; show it only once decoded enough for display.
 img.setAttribute('hidden','');
 img.addEventListener('load',()=>{img.removeAttribute('hidden');onReady?.()},{once:true});img.addEventListener('error',()=>img.remove(),{once:true});
 img.src='../NEUROGENESIS/art/'+path;return img;
}
for(const b of document.querySelectorAll('nav button[data-page]')){
 const fallback=b.querySelector('.nav-icon'),img=chromeArt(b.dataset.page,'nav-art',()=>{if(fallback)fallback.setAttribute('hidden','')});
 if(img)b.prepend(img);
}
function decorateCard(c,kind){const img=chromeArt(kind,'world-art');if(img)c.prepend(img);c.dataset.kind=kind;return c}
const chapterSymbols=Object.freeze({seven_seas:'lighthouse',palace:'palace',atheran:'gate',side:'athran'});
const librarySymbols=Object.freeze({logic:'logic',movement:'movement',pirate:'seas',wreck:'wreck',palace:'palace',atheran:'athran'});

const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
let routes,presentation=null,current='home';
function fitRuntime(){if(current==='puzzle'){const width=screen.clientWidth;if(width>0){const scale=Math.min(1,width/430);screen.style.setProperty('--runtime-scale',String(scale));screen.style.setProperty('--runtime-touch',Math.ceil(44/scale)+'px')}}}
const viewportObserver=new ResizeObserver(fitRuntime);viewportObserver.observe(screen);scope.add(()=>viewportObserver.disconnect());scope.listen(window,'resize',fitRuntime);
const visibleProgress=()=>libraryProgress(routes,progress.list());
function head(title,desc){const h=el('section','page-head');h.append(el('h2','',title),el('p','muted',desc));return h}
function card(title,detail,number,action){const c=button('','card',action);if(number!==null)c.append(el('span','number',ar(number)));c.append(el('strong','',title),el('small','',detail));return c}
function sectionItems(section){return publicItems(routes,section).filter(p=>registry.get(p.id))}
function notice(text){return el('p','notice',text)}
function chapterButton(c,i,side=false){const b=button('','chapter',()=>go('chapter',c.id));const meta=chapterPresentation(presentation,c.id);b.dataset.tone=meta.tone;const cover=el('span','chapter-cover');cover.setAttribute('aria-hidden','true');if(meta.asset){const img=el('img');img.alt='';img.src=meta.asset;img.onerror=()=>img.remove();cover.append(img)}if(!meta.asset){const symbol=chromeArt(chapterSymbols[c.id],'chapter-symbol',()=>cover.classList.add('has-symbol'));if(symbol)cover.append(symbol)}cover.append(el('span','number',ar(i+1)));const text=el('div');text.append(el('strong','',c.title),el('small','',ar(c.stations.length)+' محطة · '+(side?'مسار مستقل':'فصل من الرحلة')));const arrow=el('span','muted','‹');arrow.setAttribute('aria-hidden','true');b.append(cover,text,arrow);return b}
function go(page='home',id){if(!routes)return;const hash=routeHash(resolveRoute(routeHash({page,id}),routes));if(location.hash!==hash)history.pushState(null,'',hash);showRoute();}
function showRoute(){if(!routes)return;const {page,id}=resolveRoute(location.hash,routes);host.close();document.body.classList.toggle('playing-puzzle',page==='puzzle');current=page;screen.dataset.page=page;render(page,id);for(const b of document.querySelectorAll('[data-page]')){const active=page==='chapter'||page==='side'||page==='journal'?'campaign':page==='section'?'library':page==='progress'?'home':page;if(b.dataset.page===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}screen.focus({preventScroll:true});window.scrollTo(0,0)}
scope.listen(window,'popstate',showRoute);
scope.listen(window,'hashchange',showRoute);
function render(page,id){titan.stats.stop();screen.replaceChildren();
 if(page==='puzzle'){
  const item=routes.puzzles.find(p=>p.id===id&&p.visibility==='normal');if(!item||!registry.get(id)){screen.append(head('قيد التكامل','لم يُفعّل هذا اللغز بعد.'),button('العودة للمكتبة','back',()=>go('library')));return;}
  const bar=el('div','runtime-bar');const toggle=button('','runtime-sound',toggleSound);toggle.dataset.audioToggle='true';bar.append(button('المكتبة','',()=>go('library')),toggle);const mount=el('div','runtime-mount');screen.append(bar,mount);fitRuntime();screen.scrollTop=0;syncSound();titan.resume.opened('library',id);titan.stats.start(id);mount.addEventListener('click',e=>{if(e.composedPath().some(n=>n?.tagName==='BUTTON'&&(n.id==='hint'||n.dataset?.test==='hint'||n.textContent.trim()==='تلميح')))titan.stats.hint()});/* R04.26: count the engine's own hint button; hints themselves stay the engine's */host.open(id,mount).then(()=>{try{titan.prefetchNext(enginePackages?.packages??[],id,routes.puzzles.filter(x=>x.visibility==='normal').map(x=>x.id))}catch{}}).catch(e=>{console.warn('puzzle open failed',id,String(e?.message||e),String(e?.stack||'').slice(0,300));if(!navigator.onLine){mount.replaceChildren(notice('هذا اللغز لم يُفتح سابقًا على هذا الجهاز، لذلك لا يتوفر دون اتصال. اتصل بالإنترنت مرة واحدة لفتحه.'));return}if(current==='puzzle')mount.replaceChildren(notice('تعذر فتح اللغز. عد للمكتبة وأعد المحاولة.'))});return;
 }

 if(page==='settings'){titan.renderSettings(screen,{head,notice,go});return;}
 if(page==='home'){
  const hero=el('section','hero celestial-hero');
  const intro=el('div','celestial-hero-copy');intro.append(el('p','eyebrow','رحلة الكنز'),el('h2','','لكل لغز حكاية'),el('p','','ثلاثة فصول، وعوالم من الأدلة والأسرار تنتظر الاكتشاف.'));
  const vignette=el('div','sacred-vignette');vignette.setAttribute('aria-hidden','true');
  for(const [kind,position] of [['campaign','central'],['progress','paper'],['home','lantern']]){
   const art=chromeArt(kind,'vignette-art vignette-'+position);if(art)vignette.append(art);
  }
  hero.append(vignette,intro,button('استكشف فصول الرحلة','hero-action',()=>go('campaign')));screen.append(hero);
  const last=titan.resume.last(),p=last&&routes.puzzles.find(x=>x.id===last.id&&x.visibility==='normal'&&registry.get(x.id));
  if(p){const resume=button('','celestial-resume',()=>go('puzzle',p.id));const copy=el('span','resume-copy');copy.append(el('strong','','متابعة آخر لغز'),el('small','',p.title??p.name??p.id));const arrow=el('span','resume-arrow','‹');arrow.setAttribute('aria-hidden','true');resume.append(copy,arrow);screen.append(resume)}
  screen.append(el('h3','section-heading','اختر تجربتك'));const grid=el('div','grid celestial-worlds');
  const tile=(title,detail,number,kind,action)=>{const c=card(title,detail,number,action);return decorateCard(c,kind)};
  grid.append(tile('مكتبة الألغاز','تحديات مستقلة ومتنوعة',visibleProgress().total,'library',()=>go('library')),
   tile('ألعاب العقل','الذاكرة والانتباه والاستدلال',null,'brain',()=>go('brain')),
   tile('رحلة جانبية','أسرار أَثْرَان · معاينة',null,'athran',()=>go('side')),
   tile('دفتر التقدم','إنجازات المكتبة المسجلة',visibleProgress().completed.length,'progress',()=>go('progress')));
  screen.append(grid);
  const seas=button('','journey-entry celestial-seas',()=>{location.href='../SEVEN_SEAS/07_LAB/seven-seas-host/index.html'});const seasCopy=el('span','seas-copy');seasCopy.append(el('strong','','مختبر البحار السبعة'),el('small','','٢١ محطة · رحلة مستقلة'));const seaArrow=el('span','resume-arrow','‹');seaArrow.setAttribute('aria-hidden','true');const seaArt=chromeArt('seas','seas-art');if(seaArt)seas.append(seaArt);seas.append(seasCopy,seaArrow);screen.append(seas);
  return;
 }
 if(page==='campaign'||page==='side'){
  const side=page==='side',list=side?routes.sideJourneys:routes.campaign;screen.append(head(side?'رحلة جانبية':'رحلة الكنز',side?'مغامرة مستقلة عن تقدم القصة الرئيسية.':'تبدأ بالبحار السبعة، ثم قصر المرايا، ثم أرض أَثْرَان.'));const group=el('div','chapter-list sacred-atlas');list.forEach((c,i)=>group.append(chapterButton(c,i,side)));screen.append(group);if(!side){const other=el('div','chapter-list sacred-atlas sacred-atlas-side');other.append(chapterButton(routes.sideJourneys[0],0,true));screen.append(el('h3','section-heading','رحلات أخرى'),other);screen.append(button('دفتر الرحلة والأدلة','journey-entry journal-entry',()=>go('journal')))}screen.append(notice(side?'رحلة أَثْرَان متاحة كمعاينة للمالك (HOLD) بمحركاتها الأصلية وتقدمها المستقل.':'الفهرس متاح للاستعراض، أما اللعب وشروط الفتح فتنتظر اعتماد المحركات.'));return;
 }
 if(page==='chapter'){
  const c=[...routes.campaign,...routes.sideJourneys].find(x=>x.id===id);if(!c)return render('campaign');const parent=chapterParent(routes,id);screen.append(button(parent==='side'?'رجوع إلى الرحلة الجانبية':'رجوع إلى الرحلات','back',()=>go(parent)),head(c.title,ar(c.stations.length)+' محطة حسب الترتيب الأصلي'),(c.id==='side'?notice('رحلة أَثْرَان الأصلية · معاينة للمالك (HOLD): تُحفظ في سجلها المستقل ولا تدخل في تقدم القصة.'):notice('المحطات قيد التجهيز؛ لا يمكن بدء اللعب من الفهرس الحالي.')));const list=el('div','station-list station-grid');
  /* Grand Final: Atheran stations open the ORIGINAL journey in ATHRAN/ (read-only view of its own save, key mindlab:expedition10:v1; the host enforces unlocking) */
  if(c.id==='side'){let ex={};try{ex=JSON.parse(localStorage.getItem('mindlab:expedition10:v1')||'{}').done||{}}catch{}
   c.stations.forEach((st,k)=>{const done=!!ex[st.id],open=k===0||!!ex[c.stations[k-1].id];const row=open?el('a','station station-link'):el('div','station');if(open)row.href='../ATHRAN/index.html#station/'+st.id;const info=el('div');info.append(el('strong','',st.title),el('p','muted',st.region));row.append(el('span','number',ar(st.order)),info,el('small','station-status',done?'مكتملة':open?'متاحة':'مقفلة'));list.append(row)});screen.append(list);return}
  for(const st of c.stations){const row=el('div','station'),info=el('div');info.append(el('strong','',st.title),el('p','muted',st.region));row.append(el('span','number',ar(st.order)),info,el('small','station-status','قيد التجهيز'));list.append(row)}screen.append(list);return;
 }
 if(page==='library'){
  screen.append(head('مكتبة الألغاز','اكتشف الأقسام واختر نوع التحدي.'),button('رحلة الكنز · الفصول والمحطات','journey-entry',()=>go('campaign')));const grid=el('div','grid');for(const s of routes.sections.filter(s=>s.visibility==='normal'&&sectionItems(s).length))grid.append(decorateCard(card(s.title,'فهرس القسم',sectionItems(s).length,()=>go('section',s.id)),librarySymbols[s.id]));const search=el('input','search');search.type='search';search.placeholder='ابحث باسم اللغز…';search.setAttribute('aria-label','ابحث باسم اللغز');const searchStatus=el('p','search-status');searchStatus.setAttribute('role','status');searchStatus.hidden=true;const results=el('div','search-results');results.hidden=true;search.oninput=()=>{const q=search.value.trim();grid.hidden=!!q;results.hidden=!q;searchStatus.hidden=!q;searchStatus.textContent='';results.replaceChildren();if(!q)return;const found=searchPublic(routes,q).filter(p=>registry.get(p.id));searchStatus.textContent=ar(found.length)+' نتيجة';if(!found.length)results.append(notice('لا توجد نتائج مطابقة.'));else for(const item of found){const b=button('','search-item',()=>go('section',item.sectionId));b.append(el('strong','',item.title),el('small','muted',item.sectionTitle));results.append(b)}};screen.append(search,searchStatus,grid,results,notice('٧٨ لغزًا ظاهرًا متاحًا للمراجعة، و٨ هويات مخفية محفوظة.'));return;
 }
 if(page==='section'){const s=routes.sections.find(s=>s.id===id&&s.visibility==='normal');if(!s)return render('library');screen.append(button('رجوع إلى الأقسام','back',()=>go('library')),head(s.title,'ترتيب الفهرس المستعاد'));const list=el('div','station-list');sectionItems(s).forEach((p,i)=>{const row=el('div','station');row.append(el('span','number',ar(i+1)),el('strong','',p.title));if(registry.get(p.id))row.append(button('ابدأ اللعب','',()=>go('puzzle',p.id)));list.append(row)});screen.append(list);return}
 if(page==='brain'){location.href='../NEUROGENESIS/index.html';return}
 if(page==='journal'){
  screen.append(button('رجوع إلى الرحلة','back',()=>go('campaign')),head('دفتر الرحلة والأدلة','سجل الاكتشافات، مستقل عن إنجازات مكتبة الألغاز.'));
  const exhibit=el('section','sacred-museum');exhibit.append(el('h3','section-heading','متحف الاكتشافات'));
  const shelves=el('div','journal-shelves');
  for(const [kind,title,description] of [['gate','المشاهد','تظهر المشاهد التي اكتشفها اللاعب.'],['quill','القرائن','تظهر الأدلة بعد تحقق شروط اكتشافها.'],['goblet','المقتنيات','تظهر المقتنيات الموثقة فقط.']]){
   const shelf=el('section','journal-shelf');const art=chromeArt(kind,'museum-symbol');if(art)shelf.append(art);
   const copy=el('div','museum-copy');copy.append(el('h3','',title),el('p','muted',description),el('p','empty-state','لا توجد بيانات معتمدة للعرض.'));
   shelf.append(copy);shelves.append(shelf);
  }
  exhibit.append(shelves);screen.append(exhibit,notice('لم تُربط بيانات الرحلات المعتمدة بعد. لا تُمنح اكتشافات من فهرس المحطات.'));return
 }
 if(page==='progress'){const p=visibleProgress();screen.append(head('دفتر التقدم','إنجازات مكتبة الألغاز العامة المسجلة على هذا الجهاز.'));if(progress.status!=='ok'){screen.append(notice('تعذر قراءة سجل التقدم.'));return}const summary=el('section','progress-summary sacred-progress');const emblem=chromeArt('progress','progress-emblem');if(emblem)summary.append(emblem);const stat=el('div','progress-copy');stat.append(el('strong','',ar(p.completed.length)+' إنجاز مسجل'),el('p','muted',ar(p.total)+' هوية عامة في الفهرس؛ العدد لا يعني أنها قابلة للعب.'));summary.append(stat);screen.append(summary);if(p.completed.length){const list=el('ul','achievement-list');for(const item of p.completed)list.append(el('li','',item.title));screen.append(list)}else screen.append(notice('لا توجد إنجازات عامة مسجلة بعد.'));screen.append(el('h3','section-heading','تقدم المحطات'),notice('مستقل عن حل المحركات. لا توجد بيانات تقدم محطات موثقة ومربوطة بعد.'));return}
}
scope.listen(document.querySelector('nav'),'click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
try{const ledgerResponse=await fetch('../04_PUZZLES/PUZZLE_REGISTRY.json');if(!ledgerResponse.ok)throw Error('registry unavailable');const pkgResponse=await fetch('../04_PUZZLES/PACKAGE_MANIFESTS.json');if(!pkgResponse.ok)throw Error('package manifests unavailable');enginePackages=await pkgResponse.json();registerDragonWar(registry,await ledgerResponse.json(),{packages:enginePackages,importer:createVerifiedImporter({baseURL:'../'})});const response=await fetch('./content/routes.json');if(!response.ok)throw Error('catalog unavailable');routes=validateCatalog(await response.json());try{const p=await fetch('./content/presentation.json');if(!p.ok)throw Error('presentation unavailable');presentation=validatePresentation(await p.json(),routes)}catch(e){console.warn('G03 presentation fallback',e)}showRoute()}catch{screen.replaceChildren(head('تعذر تحميل الفهرس','تحقق من الاتصال وأعد فتح التطبيق.'))}
