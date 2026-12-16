import level from './definition.mjs';
export function createView({window,document,scope,signal,send,assetURL}){
const model=window.Engine, A=Object.fromEntries(Object.entries({"L01_BACKGROUND": "assets/experience/art/L01_BACKGROUND.webp", "count": "assets/w02-royal/count.webp", "diamond": "assets/w02-royal/diamond.webp", "dragon": "assets/w02-royal/dragon.webp", "dust": "assets/w02-royal/dust.webp", "focus": "assets/w02-royal/focus.webp", "result": "assets/w02-royal/result.webp", "scale": "assets/w02-royal/scale.webp", "wave": "assets/w02-royal/wave.webp"}).map(([k,v])=>[k,assetURL(v)]));
const $=s=>document.querySelector(s), doc=$('main').ownerDocument;
const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
let state;
const screen=$('#screen'),piles=$('#piles'),msg=$('#msg');let busy=false,token=0,timer=null;
function render(counts=null,focus=-1,dragon=false){const s=state,d=s.mode==='expert'?level.expert:level, p=counts||s.piles;screen.dataset.won=String(!busy&&s.status==='success');screen.classList.toggle('busy',busy);for(const id of ['classic','expert']){const b=document.getElementById(id);const active=id===(s.mode||'classic');b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));b.disabled=busy||s.status!=='playing'||s.dragon!==null}piles.replaceChildren();p.forEach((n,i)=>{let section=document.createElement('article');section.className='pile'+(focus===i?(dragon?' dragon-turn':' active'):'');section.dataset.i=i;const head=document.createElement('div');head.className='pile-heading';head.textContent=`الكومة ${ar(i+1)} · ${ar(n)} حراشف · الحد ${ar(d.limits[i])}`;section.append(head);let bowl=document.createElement('img');bowl.className='bowl';bowl.src=A[i===1?'diamond':'wave'];bowl.alt='';section.append(bowl);let scales=document.createElement('div');scales.className='scales';if(!n){scales.innerHTML='<span class="empty">فارغة</span>'}else{let lens=n<=5?[n]:[Math.ceil(n/2),Math.floor(n/2)];let idx=0;for(let len of lens){let row=document.createElement('div');row.className='scale-row'+(lens.length===1?' single':'');for(let j=0;j<len;j++){let im=document.createElement('img');im.src=A.scale;im.alt='';im.className='scale';im.dataset.index=idx++;row.append(im)}scales.append(row)}}section.append(scales);let dust=document.createElement('img');dust.className='dust';dust.src=A.dust;dust.alt='';section.append(dust);let controls=document.createElement('div');controls.className='take-options';for(let k=1;k<=d.limits[i];k++){let b=document.createElement('button');b.className='take';b.dataset.pile=i;b.dataset.count=k;b.textContent=ar(k);b.setAttribute('aria-label',`خذ ${ar(k)} من الكومة ${ar(i+1)}`);b.disabled=busy||s.status!=='playing'||k>n;b.classList.add('scale-action');controls.append(b)}section.append(controls);piles.append(section)});document.querySelector('#hint').disabled=busy;}

const wait=(delay,fn)=>{const id=token;timer=doc.defaultView.setTimeout(()=>{if(id===token&&!signal.aborted)fn()},delay)};
function stop(){token++;doc.defaultView.clearTimeout(timer);busy=false;for(const a of screen.getAnimations({subtree:true}))a.cancel()}
function finish(){stop();render();msg.textContent=state.status==='success'?'أحسنت! نجحت في التحدي.':state.status==='lost'?'أخذ التنين آخر حرشفة. جرّب استراتيجية أخرى.':state.dragon?'أخذ التنين '+ar(state.dragon.count)+' من الكومة '+ar(state.dragon.pile+1)+'.':'اختر العدد الذي تريد أخذه من إحدى الكومات.'}
function remove(counts,pile,count,dragon){
 render(counts,pile,dragon);const el=piles.children[pile];el.classList.add('flash');
 for(const e of [...el.querySelectorAll('.scale')].slice(-count))e.classList.add(dragon?'dragon-removing':'removing');
}
scope.listen(screen,'click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='reset'){stop();send({type:'reset'});return}
 if(busy)return;
 if(b.id==='hint')send({type:'hint'});
 else if(b.dataset.challenge)send({type:'challenge',mode:b.dataset.challenge});
 else if(b.dataset.pile!==undefined)send({type:'take',pile:+b.dataset.pile,count:+b.dataset.count});
});
scope.listen(doc,'visibilitychange',()=>{if(doc.hidden&&busy)finish()});
scope.listen(doc.defaultView,'blur',()=>{if(busy)finish()});
return {setState(raw,action,error){
 const prior=state;state=model.snapshot(raw);stop();
 screen.classList.toggle('quiet',reduced());
 const kind=state.status==='success'?'success':error||state.status==='lost'?'error':action.type==='hint'?'hint':'interact';
 msg.dataset.state=msg.dataset.phase=kind;
 if(prior&&action.type==='take'&&!error&&!reduced()&&state.status!=='success'){
  busy=true;remove(prior.piles,action.pile,action.count,false);
  msg.textContent='أخذت '+ar(action.count)+' من الكومة '+ar(action.pile+1)+'.';
  wait(115,()=>{
   const mid=prior.piles.map((n,i)=>n-(i===action.pile?action.count:0));
   render(mid);if(!state.dragon){finish();return}
   msg.textContent='دور التنين…';
   wait(170,()=>{remove(mid,state.dragon.pile,state.dragon.count,true);wait(115,finish)});
  });return
 }
 finish();if(error)msg.textContent=error;
 else if(kind==='hint')msg.textContent=action.hintCount<2?'قارن الكومات بحسب الحد المسموح للسحب، لا بحسب حجمها فقط.':action.hintCount<3?'ابحث عن وضع لا يستطيع فيه التنين إبقاء الكومات متوازنة.':model.hint(raw);
},dispose(){stop();piles.replaceChildren()}};
}

