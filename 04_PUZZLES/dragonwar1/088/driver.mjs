import {initial,stageOf,recordOf,won,validateState,transition} from './engine.mjs';
import {art} from './art.mjs';
import {stages} from './stages.mjs';
import {styles} from './style.mjs';
const clone=x=>structuredClone(x);
export function createDriver({target,signal,services,verifiedResources,scope}){
 let saved=initial(),root,view,stageEpoch=0,selection=null,landmark=null,status='',wrong=null;
 const doc=target.ownerDocument;
 const label=(tag,text,cls)=>{const e=doc.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
 const button=(text,fn)=>{const e=label('button',text,'atlas-action');e.type='button';e.onclick=fn;return e};
 const image=(src,epoch)=>{const im=label('img');im.alt='';im.decoding='async';if(src){const url=new URL(src,import.meta.url);(verifiedResources?verifiedResources.url(url,signal):Promise.resolve(url.href)).then(u=>{if(!signal.aborted&&epoch===stageEpoch)im.src=u},()=>{if(!signal.aborted&&epoch===stageEpoch){im.remove();status='تعذر تحميل أصل من الخريطة.';refresh()}})}return im};
 function refresh(){
  if(!view)return;const step=stageOf(saved.active),r=recordOf(saved);
  view.status.textContent=status;view.panel.replaceChildren();view.panel.hidden=!landmark;
  for(const b of view.grid.children){const bKey=b.dataset.cell;b.classList.toggle('wrong',wrong?.join()===bKey);b.setAttribute('aria-pressed',String(selection?.join()===bKey));}
  view.target.textContent=selection?'الموضع المختار: صف '+(1+selection[0])+'، عمود '+(1+selection[1]):'لم تختر موضعًا للحفر.';
  view.dig.disabled=!selection||!!r.dug;
  view.journal.replaceChildren();for(const id of r.found){const d=step.discoveries.find(x=>x.id===id),li=label('li');li.dataset.discovery=id;li.append(label('strong',d.titleAr+' · '),label('span',d.resultAr));view.journal.append(li)}
  view.journalTitle.textContent='دفتر الاكتشافات · '+r.found.filter(x=>x!=='assemble').length+'/4';view.won.hidden=!r.dug;
  if(landmark){
   const lm=step.landmarks.find(x=>x.id===landmark),a=step.discoveries.find(x=>step.landmarks[x.landmarkIndex]?.id===landmark);
   view.panel.append(label('h4',lm.nameAr));
   if(a){
    const seen=r.found.includes(a.id),need=a.requires.filter(x=>!r.found.includes(x));
    if(seen)view.panel.append(label('p',a.resultAr));
    else if(need.length)view.panel.append(label('p','المطلوب أولًا: '+need.map(x=>step.discoveries.find(d=>d.id===x).titleAr).join('، ')));
    const title=a.action==='inspect'?'افحص المعلم':a.action==='assemble_notebook'?'طابق الاكتشافات':'طبّق الاكتشاف المسجّل';
    const ctl=button(title,()=>services.dispatch({type:'discover',id:a.id,landmark}));ctl.dataset.action=a.id;ctl.disabled=!!r.dug;view.panel.append(ctl);
   }
  }
 }
 // A short-lived overlay on the confirmed action only; never transform the live hit grid.
 let markFx=null;
 function clearMark(){markFx?.remove();markFx=null;}
 function markAction(cell,kind){
  clearMark();if(!view||!cell||doc.documentElement.dataset.motion==='reduce'||doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const button=view.grid.querySelector('[data-cell="'+cell.join()+'"]');if(!button)return;
  const fx=label('i',null,'atlas-mark atlas-mark-'+kind);fx.setAttribute('aria-hidden','true');button.append(fx);markFx=fx;
  fx.addEventListener('animationend',()=>{fx.remove();if(markFx===fx)markFx=null},{once:true});
 }
 function mountStage(){
  clearMark();
  const epoch=++stageEpoch,step=stageOf(saved.active),g=art[step.id];selection=null;landmark=null;wrong=null;status='';
  root.replaceChildren();const style=label('style');style.textContent=styles;root.append(style);
  const shell=label('section');shell.dataset.atlasActive=step.id;shell.setAttribute('aria-label',step.titleAr);
  const mast=label('div',null,'atlas-mast');const compass=image(g.compass,epoch);mast.append(compass,label('h3',step.titleAr));const lead=label('p','افحص المعالم واجمع القرائن، ثم اختر خانة الحفر. الشمال أعلى والغرب يسار.','atlas-lead');shell.append(mast,lead);
  if(stages.length>1){const more=label('details',null,'atlas-stage-fold'),summary=label('summary','المراحل · '+step.order+' / '+stages.length);more.append(summary);const menu=label('nav',null,'atlas-stage-menu');menu.setAttribute('aria-label','مراحل الأطلس');for(const s of stages){const b=button(String(s.order),()=>services.dispatch({type:'stage',id:s.id}));b.classList.add('atlas-stage-tile');b.dataset.atlasStage=s.id;b.setAttribute('aria-label','المرحلة '+s.order+' · '+s.titleAr+(recordOf(saved,s.id).dug?' · مكتملة':''));b.title=s.titleAr;b.setAttribute('aria-current',String(s.id===step.id));menu.append(b)}more.append(menu);shell.append(more)}
  const scene=label('div',null,'atlas-scene'),ground=image(g.background,epoch);ground.className='ground';
  // Reuse the already verified URL for a narrow map-edge wash in the title, not a second board or a new fetch.
  ground.addEventListener('load',()=>{if(!signal.aborted&&epoch===stageEpoch)mast.style.setProperty('--atlas-coast','url('+JSON.stringify(ground.currentSrc||ground.src)+')')},{once:true});scene.append(ground);
  const grid=label('div',null,'atlas-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','خريطة الجزيرة 6 × 6');
  for(const [key,v] of Object.entries({left:g.inset[0],top:g.inset[1],width:g.inset[2],height:g.inset[3]}))grid.style[key]=v*100+'%';
  const open=id=>{clearMark();landmark=id;selection=null;wrong=null;status='';refresh();const control=view.panel.querySelector('button:not(:disabled)');control?.focus({preventScroll:true})};
  const choose=cell=>{clearMark();selection=cell;landmark=null;status='';wrong=null;refresh()};
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){
   const landmark=step.landmarks.find(l=>l.cell[0]===r&&l.cell[1]===c),b=label('button');b.type='button';b.dataset.cell=[r,c].join();b.setAttribute('aria-label',(landmark?landmark.nameAr+' · ':'')+'صف '+(r+1)+'، عمود '+(c+1));b.onclick=landmark?()=>open(landmark.id):()=>choose([r,c]);
   if(landmark){b.dataset.mapLandmark=landmark.id;const l=g.landmarks[landmark.id],im=image(l.path,epoch);Object.assign(im.style,{width:l.size*100+'%',height:l.size*100+'%',left:'50%',top:'50%',transform:`translate(${-100*l.anchor[0]}%,${-100*l.anchor[1]}%)`});b.append(im)}grid.append(b)
  }
  scene.append(grid);shell.append(scene);
  const list=label('div',null,'atlas-bar');list.setAttribute('aria-label','قائمة المعالم');for(const lm of step.landmarks){const b=button(lm.nameAr,()=>open(lm.id));b.dataset.landmark=lm.id;list.append(b)}shell.append(list);
  const panel=label('section',null,'atlas-panel');shell.append(panel);
  const alternatives=label('div',null,'atlas-choose');
  const select=(title,key)=>{const l=label('label',title+' '),s=label('select',null,'atlas-choice');s.dataset.coordinate=key;for(let i=0;i<6;i++){const o=label('option',String(i+1));o.value=i;s.append(o)}l.append(s);alternatives.append(l);return s};
  const row=select('الصف','row'),col=select('العمود','col');const coord=button('حدد الخانة',()=>choose([+row.value,+col.value]));coord.dataset.act='select-cell';alternatives.append(coord);shell.append(alternatives);
  const target=label('p'),dig=button('احفر في الخانة المحددة',()=>selection&&services.dispatch({type:'dig',cell:[...selection]}));dig.dataset.act='dig';shell.append(target,dig);
  const feedback=label('p',null,'atlas-status');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');shell.append(feedback);
  const result=label('p','وجدت كنز الجزيرة.','atlas-won');result.dataset.atlasWon='';shell.append(result);
  const journalPanel=label('section',null,'atlas-panel'),evidence=image(g.evidence,epoch);evidence.className='atlas-evidence';const journalTitle=label('h4'),journal=label('ol',null,'atlas-journal');journalPanel.append(evidence,journalTitle,journal);shell.append(journalPanel);
  root.append(shell);view={grid,panel,status:feedback,target,dig,journal,journalTitle,won:result};refresh();
 }
 return {mount(){root=target.attachShadow({mode:'open'});
  // The host supplies this only for an explicit choice; restore otherwise keeps its original stage.
  const first=target.closest('[data-trilogy-stage]')?.dataset.trilogyStage;
  if(first&&first!==saved.active){const next=transition(saved,{type:'stage',id:first});if(next.state){saved=next.state;target.dataset.trilogyPreselected=first}}
  mountStage()},dispose(){clearMark();stageEpoch++;view=null},snapshot:()=>clone(saved),serialize:()=>clone(saved),validateState,restore(s){if(!validateState(s))return false;saved=clone(s);return true},isSolved:()=>won(saved),dispatch(a){
  const old=saved,out=transition(saved,a);if(!out.state){status=out.error;if(a?.type==='dig')wrong=a.cell;refresh();if(a?.type==='dig')markAction(a.cell,'miss');return false}
  saved=out.state;status=out.message??'';wrong=null;if(old.active!==saved.active)mountStage();else{refresh();
   if(a?.type==='dig'&&recordOf(saved).dug&&!recordOf(old).dug)markAction(a.cell,'treasure');
   if(a?.type==='discover'&&recordOf(saved).found.length>recordOf(old).found.length)markAction(stageOf(saved.active).landmarks.find(l=>l.id===a.landmark)?.cell,'discovery');
  }return true;
 }};
}
