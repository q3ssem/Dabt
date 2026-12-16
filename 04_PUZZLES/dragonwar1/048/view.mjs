import {ports,destination} from './engine.js';
import level from './definition.mjs';

function makeChoices(doc,send,listen){const group=doc.createElement('div');group.className='expert-choices';group.setAttribute('role','group');group.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=doc.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;listen(b,'click',()=>send({type:'challenge',mode:id}));group.append(b)}return group}
function paintChoices(group,state){group.style.visibility=state.started||state.won?'hidden':'visible';group.inert=state.started||state.won;for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===(state.mode??'classic')))}

export function createView({window, document, scope, signal, send, assetBase, assetURL}) {
function setup(){document.querySelector('#guide').textContent='ورد · المس غرفة متصلة بالرحّالة';document.querySelector('#instructions').textContent='بعد كل خطوة صحيحة، تدور الغرف الذهبية ربع دورة.'}function mount(l,s,send){let play=document.querySelector('#play');play.replaceChildren();let board=document.createElement('div');board.className='board';board.dataset.sceneAnchor='41,292,348,348';board.style.gridTemplateColumns=`repeat(${l.n},1fr)`;for(let i=0;i<l.n*l.n;i++){let b=document.createElement('button');b.className='cell'+(l.rot[i]?' rotating':'')+(s.p===i?' current':'');b.dataset.cell=i;b.setAttribute('aria-label',`غرفة ${i+1}`);let m=ports(l,s,i),base=0,turns=0;for(let candidate of [3,5,7]){let x=candidate;for(let r=0;r<4;r++){if(x===m){base=candidate;turns=r}x=((x<<1)&15)|(x>>3)}}let tile=document.createElement('span');tile.className='room-art';if(base){tile.classList.add('omega-room');tile.style.backgroundImage=`url("${assetBase}assets/omega/${l.rot[i]?'gold':'stone'}_${({3:'corner',5:'straight',7:'tee'})[base]}.webp")`;tile.style.transform=`rotate(${turns*90+(base===7?90:0)}deg)`}else{tile.style.backgroundPosition='0% 0%';tile.style.transform=`rotate(${turns*90}deg)`}b.append(tile);
 const layer=(cls,file)=>{const art=document.createElement('img');art.className=cls;art.alt='';art.src=assetURL('assets/w01-r10/'+file+'.webp');b.append(art)};
 if(i===l.start)layer('maze-start','L02_start');
 if(l.rot[i])layer('maze-dust','L06_dust');
 layer('maze-trail','L05_trail');
 b.disabled=s.p===l.goal;{let a=document.createElement('img');a.className='traveler';a.src=assetURL('assets/omega/traveler.webp');a.alt='الرحالة';a.style.display=i===s.p?'':'none';b.append(a)}if(i===l.goal){let d=document.createElement('span');d.className='label';d.textContent='خروج';const goal=document.createElement('img');goal.className='maze-goal';goal.src=assetURL('assets/w01-r10/L03_exit.webp');goal.alt='';goal.alt='الخروج';b.append(goal)}scope.listen(b,'click',()=>{let d=[0,1,2,3].find(d=>destination(l,current.p,d)===i);send(d??-1)});board.append(b)}let counter=document.createElement('p');counter.className='counter';counter.textContent=`الحركات المتبقية: ${l.limit-s.t} · طور الغرف: ${s.t%4+1} من 4`;const laurels=document.createElement('img');laurels.id='laurels';laurels.src=assetURL('assets/w01-r10/L07_laurels.webp');laurels.alt='';play.append(board,counter,laurels)}

 const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs,current;
 function render(l,s,send){current=s;if(!refs){mount(l,s,send);refs=[...document.querySelectorAll('[data-cell]')]};refs.forEach((b,i)=>{const m=ports(l,s,i);let base=0,turns=0;for(const candidate of [3,5,7]){let x=candidate;for(let j=0;j<4;j++){if(x===m){base=candidate;turns=j}x=((x<<1)&15)|(x>>3)}}b.dataset.ports=String(m);
   b.setAttribute('aria-label','غرفة '+(i+1)+(l.rot[i]?' دوارة':'')+(s.p===i?'، موقعك':'')+(l.goal===i?'، الخروج':'')+'، فتحاتها '+['شمال','شرق','جنوب','غرب'].filter((_,k)=>m&(1<<k)).join('، '));
   const direction=[0,1,2,3].find(d=>destination(l,s.p,d)===i&&(ports(l,s,s.p)&(1<<d))&&(m&(1<<((d+2)%4))));
   b.classList.toggle('neighbor',direction!==undefined);
   b.style.setProperty('--entry',(direction??0)*90+'deg');
   const tile=b.querySelector('.room-art');prop(tile.style,'backgroundPosition',({3:'50% 0%',5:'0% 0%',7:'100% 0%'})[base]);prop(tile.style,'transform',`rotate(${turns*90+(base===7?90:0)}deg)`);b.classList.toggle('current',s.p===i);prop(b,'disabled',s.p===l.goal);prop(b.querySelector('.traveler').style,'display',s.p===i?'':'none')});document.querySelector('.counter').style.setProperty('--turn',90*s.t+'deg');prop(document.querySelector('.counter'),'textContent',`الحركات المتبقية: ${l.limit-s.t} · طور الغرف: ${s.t%4+1} من 4`)}
  const model=window.Engine;
  const play=document.getElementById('play');
  const feedback=document.getElementById('feedback');
  const doc=play.ownerDocument;
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)for(const a of play.getAnimations({subtree:true}))a.cancel()});
  let previousTurn=null;
  const choices=makeChoices(document,send,(...a)=>scope.listen(...a));play.before(choices);
  document.getElementById('title').textContent=level.title;
  document.getElementById('hero').src=assetURL('assets/'+level.portrait);
  setup(level);
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const snapshot=model.snapshot(raw);
      for (const animation of play.getAnimations({subtree:true})) animation.cancel();
      paintChoices(choices,{...snapshot.value,won:snapshot.won});
      const active=snapshot.value.mode==='expert'?{...level,...level.expert}:level;
      const prior=current;
      render(active,snapshot.value,command=>send({type:'source',command}),signal);
      document.getElementById('laurels').hidden=!snapshot.won;
      if(prior&&action.type==='source'&&snapshot.value.t===prior.t+1&&allowMotion()){
        const start=refs[prior.p],end=refs[snapshot.value.p];
        const token=end.querySelector('.traveler');
        start.querySelector('.maze-trail').animate([{opacity:.28},{opacity:0}],{duration:175});
        
        const dx=start.offsetLeft-end.offsetLeft,dy=start.offsetTop-end.offsetTop;
        token.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],{duration:175,easing:'ease-out'});
        refs.forEach((b,i)=>{
          if(!active.rot[i])return;
          if(!snapshot.won&&i!==snapshot.value.p&&i!==active.goal)b.querySelector('.maze-dust').animate([{opacity:.34},{opacity:0}],{duration:100,delay:445});
          
          const art=b.querySelector('.room-art');
          art.animate([{rotate:'-90deg'},{rotate:'0deg'}],{delay:175,fill:'backwards',duration:270,easing:'cubic-bezier(.28,.08,.22,1)'});
        });
      }
      const message=action.type==='hint'?model.hint(raw):'';
      const wrong=!snapshot.won&&snapshot.value.t>=active.limit;
      feedback.textContent=snapshot.won?'أحسنت! اجتزت التحدي.':error||message||
        (wrong?'نفدت الحركات؛ أعد المحاولة.':'اختر ممرًا متصلًا.');
      feedback.dataset.state=feedback.dataset.phase=snapshot.won?'success':error||wrong&&!message?'error':message?'hint':'interact';
    },
    dispose(){for (const animation of play.getAnimations({subtree:true})) animation.cancel();play.replaceChildren();choices.remove();}
  };
}
