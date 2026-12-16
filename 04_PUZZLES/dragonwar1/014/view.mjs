import {renderStable} from '../runtime.mjs';
import definition from './definition.mjs';
export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase,assetURL}){
const E=window.Engine;
function wave(s,i){
 if(!s.trial||s.trial.live[i])return -1;
 return i===s.selected?0:1+s.trial.waves.findIndex(row=>row.includes(i));
}
const positions=[[200,45],[300,94],[320,200],[300,306],[200,355],[100,306],[80,200],[100,94]];
function paint(state,area,send){const d=state.definition;area.className='city';area.replaceChildren();
 const intro=document.createElement('p');intro.className='rule';intro.textContent='نوع واحد انطفأ أولًا، ثم انتقل الأثر عبر الاعتماد. المس كائنًا لتفحص مورديه. السهم من المورد إلى الكائن الذي يعتمد عليه.';area.append(intro);
 const scene=document.createElement('div');scene.className='city-scene';scene.setAttribute('aria-label','الكائنات الثمانية وعلاقات الاعتماد');
 const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 400 400');svg.setAttribute('aria-hidden','true');svg.innerHTML='<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#506e58"/></marker><marker id="active-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#245e50"/></marker></defs>';
 d.rules.forEach((rule,i)=>rule.needs.forEach(j=>{const [x,y]=positions[j],[ex,ey]=positions[i],len=Math.hypot(ex-x,ey-y),ux=(ex-x)/len,uy=(ey-y)/len,path=document.createElementNS(NS,'path');const curve=(i%2?1:-1)*14;path.setAttribute('d',`M ${x+ux*38} ${y+uy*38} Q ${(x+ex)/2-uy*curve} ${(y+ey)/2+ux*curve} ${ex-ux*38} ${ey-uy*38}`);path.setAttribute('class',state.selected===i?'dependency active':'dependency');path.setAttribute('marker-end',state.selected===i?'url(#active-arrow)':'url(#arrow)');if(wave(state,j)>=0&&wave(state,i)>wave(state,j))path.dataset.wave=wave(state,i);
 svg.append(path)}));scene.append(svg);
 d.names.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.dataset.action='select:'+i;b.className='city-node '+(d.observed[i]?'alive':'dark')+(state.selected===i?' selected':'');b.disabled=state.won;b.setAttribute('aria-pressed',String(state.selected===i));b.setAttribute('aria-label',name+'، '+(d.observed[i]?'مضيء':'منطفئ'));b.style.left=positions[i][0]/4+'%';b.style.top=positions[i][1]/4+'%';const image=document.createElement('img');image.src=assetURL('assets/runtime-'+d.icons[i].replace('.png','.webp'));image.alt='';const title=document.createElement('strong');title.textContent=name;const label=document.createElement('span');label.className='observed-label';label.textContent=d.observed[i]?'مضيء':'منطفئ';const art=document.createElement('span');art.className='state-art';image.className='state-original';art.append(image);
 for(const variant of ['lit','dark']){const layer=document.createElement('img');layer.className='state-'+variant;layer.alt='';layer.src=assetURL('assets/state-'+i+'-'+variant+'.webp');art.append(layer)}
 b.append(art,title,label);
 if(state.won)label.textContent='عادت الحياة';
 if(state.trial){b.dataset.predicted=state.won||state.trial.live[i]?'lit':'dark';b.classList.toggle('restored',state.won)}
 if(state.trial){const mismatch=state.trial.differences.includes(i);
 b.classList.toggle('mismatch',mismatch);
 if(mismatch)label.textContent+=' ≠ '+(state.trial.live[i]?'مضيء':'منطفئ');
 b.setAttribute('aria-label',b.getAttribute('aria-label')+'، فرضيتك '+(state.trial.live[i]?'مضيء':'منطفئ'))}if(d.rules[state.selected]?.needs.includes(i))b.classList.add('supplier');
 if(wave(state,i)>=0)b.dataset.wave=wave(state,i);
 scene.append(b)});area.append(scene);
 const detail=document.createElement('div');detail.className='city-detail';if(state.selected===null)detail.textContent='«كلاهما» يحتاج الموردين معًا، و«أحدهما» يكفيه مورد واحد. اختر الكائن الذي تظن أنه انطفأ أولًا.';else{const i=state.selected,rule=d.rules[i];const title=document.createElement('strong');title.textContent=d.names[i];const p=document.createElement('p');p.textContent=(rule.mode==='all'?'يحتاج كليهما: ':'يكفي أحدهما: ')+rule.needs.map(j=>d.names[j]).join('، ');detail.append(title,p);if(state.trial){const message=document.createElement('p');message.textContent=state.trial.differences.length?'لا يطابق الرصد عند: '+state.trial.differences.map(j=>d.names[j]).join('، '):'طابقت فرضيتك المشهد المرصود.';detail.append(message)}}if(state.trial){
 const report=document.createElement('p');
 report.className='cascade';
 report.textContent='محاكاة الفرضية · '+[[state.selected],...state.trial.waves].map((row,t)=> (t?'الموجة '+t:'البداية')+' — '+row.map(i=>d.names[i]).join('، ')).join(' / ');
 detail.prepend(report);
 }
 area.append(detail);
}

const area=document.querySelector('main'),feedback=document.querySelector('#feedback');scope.listen(area,'click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled)send({kind:'select',index:Number(b.dataset.action.split(':')[1])})});
for(const type of ['check','hint','reset'])scope.listen(document.querySelector('#'+type),'click',()=>send({type}));
// W01 R10: the board state is committed immediately; the existing decorative
// restore halo belongs to the end of a newly played, normal-motion victory wave.
let effects=[],finishHalo=null;
function settle(revealHalo=false){
 const reveal=finishHalo;finishHalo=null;
 if(revealHalo)reveal?.();
 for(const effect of effects)effect.cancel();effects=[];
}
scope.listen(area.ownerDocument,'visibilitychange',()=>{if(area.ownerDocument.hidden)settle(true)});
function flash(el,frames,opts){const fx=el.animate(frames,opts);effects.push(fx);fx.onfinish=fx.oncancel=()=>{effects=effects.filter(e=>e!==fx)};return fx}
return {setState(v,a){settle();const state=E.snapshot(v);renderStable(area,stage=>paint(state,stage,command=>send(command)));if(a.type==='check'&&state.trial&&!area.ownerDocument.hidden&&!area.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&area.ownerDocument.documentElement.dataset.motion!=='reduce'){
 const duration=(state.trial.waves.length+1)*155+120;
 let haloClock=null;
 for(const el of area.querySelectorAll('[data-wave]')){
  const t=Number(el.dataset.wave);
  if(el.matches('path')){
   // R10 highlights the receiving wave for one beat, then restores the normal edge.
   // data-wave is a scheduling marker; it never paints the settled or restored board.
   const ink={stroke:'#a17428',strokeWidth:2.8,strokeDasharray:'5 3',opacity:1};
   flash(el,[ink,{...ink}],{delay:t*155,duration:155,fill:'none'});
  }
  else{
   const art=el.querySelector('.state-art'),offset=t*155/duration,back=state.won?1:0;
   const values=[{offset:0,opacity:1},{offset,opacity:1},{offset:offset+100/duration,opacity:0},{offset:1-100/duration,opacity:0},{offset:1,opacity:back}];
   const lit=flash(art.querySelector('.state-lit'),values,{duration});haloClock??=lit;
   flash(art.querySelector('.state-dark'),values.map(f=>({...f,opacity:1-f.opacity})),{duration});
   flash(art,[{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{delay:t*155,duration:230,easing:'ease-out'});
  }
 }
 if(state.won&&haloClock){
  const nodes=[...area.querySelectorAll('.city-node.restored')];
  for(const node of nodes)node.classList.remove('restored');
  const reveal=()=>{for(const node of nodes)node.classList.add('restored')};
  finishHalo=reveal;
  const finished=()=>{if(finishHalo===reveal){finishHalo=null;reveal()}};
  // Reuse the node's actual wave completion; do not delay the host or add a timer.
  haloClock.finished.then(finished,finished);
 }
 }
 feedback.textContent=state.notice;feedback.dataset.phase=state.phase;document.querySelector('#storage-note').textContent='';document.querySelector('#check').disabled=state.won;document.querySelector('#hint').disabled=state.won;document.querySelector('#badge').textContent=state.won?'اكتمل':'تحدٍ واحد';},dispose(){settle();for(const animation of area.getAnimations({subtree:true}))animation.cancel();area.replaceChildren()}};

}