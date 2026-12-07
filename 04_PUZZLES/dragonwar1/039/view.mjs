
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
const title='قنوات الحديقة';const rule='الماء ينقسم بالتساوي بين المخارج المفتوحة. اسقِ كل زهرة بحاجتها واترك البيضاء جافة.';
const ar=n=>String(Number.isInteger(n)?n:Number(n.toFixed(2))).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const PLAN={
  "crossings": 0,
  "minDistance": 69.72042972076682,
  "nodes": {
    "F": [
      42.3,
      228.3
    ],
    "A": [
      138.7,
      241.4
    ],
    "B": [
      90.0,
      342.8
    ],
    "C": [
      116.2,
      51.6
    ],
    "v0": [
      204.9,
      264.8
    ],
    "D": [
      270.6,
      288.9
    ],
    "v1": [
      97.4,
      184.9
    ],
    "pink": [
      126.1,
      120.8
    ],
    "v2": [
      181.5,
      186.0
    ],
    "red": [
      235.8,
      141.7
    ],
    "v3": [
      151.7,
      309.9
    ],
    "v4": [
      146.7,
      449.9
    ],
    "purple": [
      211.8,
      417.5
    ],
    "v5": [
      149.4,
      380.1
    ],
    "white": [
      211.4,
      347.6
    ],
    "v6": [
      249.8,
      54.6
    ],
    "gold": [
      302.4,
      119.8
    ],
    "v7": [
      188.0,
      88.2
    ],
    "v8": [
      318.7,
      197.7
    ],
    "v9": [
      279.2,
      364.2
    ],
    "v10": [
      249.9,
      210.9
    ]
  },
  "edges": [
    [
      "A",
      "D"
    ],
    [
      "A",
      "pink"
    ],
    [
      "A",
      "red"
    ],
    [
      "B",
      "D"
    ],
    [
      "B",
      "purple"
    ],
    [
      "B",
      "white"
    ],
    [
      "C",
      "gold"
    ],
    [
      "C",
      "red"
    ],
    [
      "D",
      "gold"
    ],
    [
      "D",
      "purple"
    ],
    [
      "D",
      "red"
    ]
  ]
};
const colors=['gold','pink','purple','red','white'],names=['أ','ب','ج','د'];
function mount(board,l,send,signal){
 const pos=Object.fromEntries(Object.entries(PLAN.nodes).map(([n,[x,y]])=>[n,[x,y]]));
 const place=n=>`left:${pos[n][0]/4}%;top:${pos[n][1]/5.2}%`;
 const edges=PLAN.edges;
 function segment(a,b,id){let [x,y]=pos[a],[u,v]=pos[b],length=Math.hypot(u-x,v-y),angle=Math.atan2(v-y,u-x)*180/Math.PI;return `<img class="garden-channel" data-channel="${id}" src="${assetBase}assets/channel_dry.png" alt="" style="left:${x/4}%;top:${y/5.2}%;width:${length/4}%;transform:translateY(-50%) rotate(${angle}deg)">`}
 function path(a,b,k){let p=[pos[a],pos['v'+k],pos[b]];return 'M'+p.map(v=>v.join(',')).join(' L')}
 const primary=['A','B','C'];
 board.innerHTML=`<section class="garden-map" aria-label="شبكة الحديقة المتصلة">${primary.map(a=>segment('F',a,'primary')).join('')}${edges.map(([a,b],i)=>segment(a,'v'+i,i)+segment('v'+i,b,i)).join('')}<svg class="functional-water" viewBox="0 0 400 520" aria-hidden="true">${primary.map(a=>`<path class="water active" d="M${pos.F.join(',')} L${pos[a].join(',')}"></path>`).join('')}${edges.map(([a,b],i)=>`<path class="water" data-water="${i}" d="${path(a,b,i)}"></path>`).join('')}</svg><div class="garden-node fountain" style="${place('F')}"><img src="${assetBase}assets/fountain.png" alt="نافورة"><b>${ar(l.source)}</b></div>${['A','B','C','D'].map((n,i)=>`<div class="garden-node junction" style="${place(n)}"><strong>${names[i]}</strong><span data-amount="${i}"></span></div>`).join('')}${colors.map((c,i)=>`<div class="garden-node flower-node" data-flower="${i}" style="${place(c)}"><img src="${assetBase}assets/flower_${c}.png" alt="الزهرة ${l.flowers[i]}"><b></b></div>`).join('')}${edges.map(([a,b],i)=>`<button class="garden-node garden-valve" data-gate="${i}" style="${place('v'+i)}" aria-label="بوابة ${ar(i+1)} من موزع ${names['ABCD'.indexOf(a)]} إلى ${b==='D'?'الموزع د':l.flowers[colors.indexOf(b)]}" aria-pressed="false"><img src="${assetBase}assets/valve.png" alt=""><span data-flow="${i}">٠</span></button>`).join('')}</section><p class="garden-key">النافورة تقسم الماء بالتساوي على أ، ب، ج. المس بوابة لفتحها أو إغلاقها.</p><p class="held"></p>`;
 const gates=[...board.querySelectorAll('[data-gate]')];gates.forEach((b,i)=>b.addEventListener('click',()=>send({type:'toggle',index:i}),{signal}));
 board.querySelectorAll('[data-channel=primary]').forEach(im=>im.src=assetBase+'assets/channel_wet.png');
 const refs=gates.map((b,i)=>({b,img:b.querySelector('img'),flow:b.querySelector('[data-flow]'),channels:[...board.querySelectorAll(`[data-channel="${i}"]`)],water:board.querySelector(`[data-water="${i}"]`)}));
 const amounts=[...board.querySelectorAll('[data-amount]')],flowers=[...board.querySelectorAll('[data-flower]')],held=board.querySelector('.held');
 const prop=(el,k,v)=>{if(el[k]!==v)el[k]=v};
 const attr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
 return s=>{
  refs.forEach((r,i)=>{const wet=s.facts.flows[i]>0,open=String(s.value[i]);prop(r.b,'disabled',s.solved);attr(r.b,'data-open',open);attr(r.b,'aria-pressed',open);attr(r.img,'src',assetBase+'assets/'+(s.value[i]?'valve_alt':'valve')+'.png');prop(r.flow,'textContent',ar(s.facts.flows[i]));r.channels.forEach(im=>attr(im,'src',assetBase+'assets/channel_'+(wet?'wet':'dry')+'.png'));if(r.water.classList.contains('active')!==wet)r.water.classList.toggle('active',wet);prop(r.water.style,'animationDuration',(2.8-Math.min(2,s.facts.flows[i]/12))+'s');});
  s.facts.amounts.forEach((x,i)=>prop(amounts[i],'textContent',ar(x)));
  s.facts.values.forEach((x,i)=>{attr(flowers[i],'data-match',String(x===l.targets[i]));prop(flowers[i].querySelector('b'),'textContent',ar(x)+' / '+ar(l.targets[i]));});
  prop(held,'textContent','الماء المحتجز: '+ar(s.facts.held)+' وحدة');
 };
}

  document.getElementById('title').textContent=title;
  document.getElementById('rule').textContent=rule;
  const model=window.Engine;
  const board=document.getElementById('board');
  const draw=mount(board,level,send,signal);
  const hint=document.getElementById('hint');
  const check=document.getElementById('check');
  const feedback=document.getElementById('feedback');
  for (const type of ['check','hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const state=model.snapshot(raw);
      draw(state);
      hint.disabled=check.disabled=state.solved;
      const note=action.type==='hint' ? model.hint(raw) : '';
      feedback.textContent=error || (state.solved?'نجحت! فُتح الطريق.':note||
        (state.checked?'لم تتوافق الشروط جميعها؛ راجع اللوحة.':'جرّب العلاقات ثم تحقّق.'));
      feedback.dataset.phase=state.solved?'success':error||state.checked?'error':note?'hint':'interact';
      feedback.dataset.kind=feedback.dataset.phase;
    },
    dispose(){for (const effect of board.getAnimations({subtree:true})) effect.cancel();board.replaceChildren();}
  };
}
