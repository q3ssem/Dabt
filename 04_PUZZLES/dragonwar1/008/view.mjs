export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
function ScopedImage(){const image=new Image();scope.add(()=>{image.onload=null;image.onerror=null});return image}
(function () {
  'use strict';
  const positions = [[300,40],[150,140],[450,140],[90,260],[300,260],[510,260],[90,400],[300,400],[510,400]];
  const names = ['منبع · ٦٤','س','ص','ع','ف','ق','أ','ب','ج'];
  // Each pair follows the first/second branch order in Engine.evaluate.
  const routes = [[0,1,0,1],[0,2,0,2],[1,3,1,1],[1,4,1,2],[2,4,2,1],[2,5,2,2],[3,6,3,1],[3,7,3,2],[4,7,4,1],[4,8,4,2],[5,8,5,1],[5,6,5,2]];
  const water=new ScopedImage(),shore=new ScopedImage(),spring=new ScopedImage(),strip=new ScopedImage();let latest=null;strip.src=assetBase+'assets/river-strip-ink-watercolor-r03.png';strip.onload=()=>{if(latest)drawFlow(latest,true)};water.src=assetBase+'assets/tidal-water.png';shore.src=assetBase+'assets/g5/turquoise_delta_bay.webp';spring.src=assetBase+'assets/g5/carved_stone_spring.webp';water.onload=shore.onload=spring.onload=()=>{if(latest)drawFlow(latest,true)};
  function drawFlow(gates, assetChanged=false) {
    // Board controls can change without changing the water. Keep the painted buffer
    // for these actions; asset load events still repaint it with the original artwork.
    if (!assetChanged && latest?.length===gates.length && latest.every((value,i)=>value===gates[i])) return;
    latest=gates.slice();
    const canvas = document.getElementById('river-map');
    const ctx = canvas.getContext('2d');
    canvas.width = 1200;
    canvas.height = 1000;
    ctx.scale(2,2);
    ctx.clearRect(0,0,600,500);
    ctx.lineCap = 'round';
    for (const [from,to,gate,branch] of routes) {
      const [x,y] = positions[from];
      const [endX,endY] = positions[to];
      const crossing = from === 5 && to === 6;
      const middleY = (y + endY) / 2;
      const path = new Path2D();
      path.moveTo(x,y);
      if (crossing) {
        path.bezierCurveTo(580,y,580,460,540,460);
        path.lineTo(55,460);
        path.bezierCurveTo(20,460,20,endY,endX,endY);
      } else {
        path.bezierCurveTo(x,middleY,endX,middleY,endX,endY);
      }
      // Paint the hand-drawn river sprite along the exact playable route.
      if(strip.complete&&strip.naturalWidth){
        const points=[];
        const cubic=(a,b,c,d)=>{for(let t=0;t<=1;t+=.008){const u=1-t;points.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}};
        if(crossing){cubic([x,y],[580,y],[580,460],[540,460]);for(let x1=540;x1>=55;x1-=2)points.push([x1,460]);cubic([55,460],[20,460],[20,endY],[endX,endY]);}
        else cubic([x,y],[x,middleY],[endX,middleY],[endX,endY]);
        let distance=0;
        const breadth=gates[gate]?38+(branch===1?gates[gate]:4-gates[gate])*5:48;
        for(let j=1;j<points.length;j++){
          const [ax,ay]=points[j-1],[bx,by]=points[j],length=Math.hypot(bx-ax,by-ay);if(!length)continue;
          const sourceX=(distance*5)%(strip.naturalWidth-25);
          ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by-ay,bx-ax));ctx.drawImage(strip,sourceX,0,Math.min(25,strip.naturalWidth-sourceX),strip.naturalHeight,-.3,-breadth/2,length+.7,breadth);ctx.restore();distance+=length;
        }
      } else {ctx.strokeStyle='#7cb5b1';ctx.lineWidth=14;ctx.stroke(path);}
      // Put a direction arrow near the destination, outside its stone rim.
      ctx.fillStyle = '#f4f6d4';
      ctx.beginPath();
      if (crossing) {
        ctx.moveTo(endX-25,endY);
        ctx.lineTo(endX-34,endY-4);
        ctx.lineTo(endX-34,endY+4);
      } else {
        ctx.moveTo(endX,endY-22);
        ctx.lineTo(endX-4,endY-31);
        ctx.lineTo(endX+4,endY-31);
      }
      ctx.closePath();
      ctx.fill();
    }
    positions.forEach(([x,y],index) => {
      if(index===0&&spring.complete&&spring.naturalWidth)ctx.drawImage(spring,x-44,y-39,88,78);
      if(index>5&&shore.complete&&shore.naturalWidth)ctx.drawImage(shore,x-45,y-35,90,70);
      ctx.fillStyle = '#243f39';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
    });
  }
  window.drawFlow = drawFlow;
})();

const drawFlow=window.drawFlow;
const root=document.querySelector('main'), E=window.Engine, KEY='mindlab.D8_R01.'+document.body.dataset.id;let state=initialState,lastAction=null,storageOK=true,activeGate=0;
const riverCanvas=document.getElementById('river-map'),doc=riverCanvas.ownerDocument,win=doc.defaultView;
const reducedMotion=win.matchMedia('(prefers-reduced-motion: reduce)');
let fadeLayer=null,fadeEffect=null;
const decoration=new Set();
const stopFade=()=>{fadeEffect?.cancel();fadeEffect=null;fadeLayer?.remove();fadeLayer=null};
const stopMotion=()=>{stopFade();for(const effect of decoration)effect.cancel();decoration.clear()};
const allowMotion=()=>!doc.hidden&&!reducedMotion.matches&&doc.documentElement.dataset.motion!=='reduce';
const syncMotion=()=>{if(!allowMotion())stopMotion()};
function animateDecoration(node,frames,options){
 const effect=node?.animate?.(frames,options);if(!effect)return;
 decoration.add(effect);effect.finished.then(()=>decoration.delete(effect),()=>decoration.delete(effect));
}
function captureWater(){if(!allowMotion())return;stopFade();const layer=doc.createElement('canvas');layer.width=riverCanvas.width;layer.height=riverCanvas.height;layer.className='water-transition';layer.setAttribute('aria-hidden','true');layer.getContext('2d').drawImage(riverCanvas,0,0);riverCanvas.after(layer);fadeLayer=layer;}
function fadeWater(){if(!fadeLayer)return;
 const blade=root.querySelector('.river-node[aria-pressed=true] img');
 animateDecoration(blade,[{rotate:'-28deg'},{rotate:'5deg'},{rotate:'0deg'}],{duration:330});
 for(const badge of root.querySelectorAll('.flow-order')){
  animateDecoration(badge,[{backgroundPosition:'50% 100%'},{backgroundPosition:'50% 0%'}],{duration:420});
 }
 const layer=fadeLayer;if(typeof layer.animate!=='function'){stopFade();return}const effect=layer.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-in-out'});fadeEffect=effect;effect.finished.then(()=>{if(fadeEffect===effect)stopFade()}).catch(()=>{});}
scope.listen(doc,'visibilitychange',syncMotion);
scope.listen(reducedMotion,'change',syncMotion);
if(win.MutationObserver){
 scope.observe(new win.MutationObserver(syncMotion),doc.documentElement,{attributes:true,attributeFilter:['data-motion']});
}
const num=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);const dispatch=send;
function button(label,action,pressed=false){const b=document.createElement('button');b.type='button';b.innerHTML=label;b.setAttribute('aria-pressed',String(pressed));b.onclick=()=>dispatch(action);return b}function put(id,node){document.getElementById(id).append(node)}function clear(id){document.getElementById(id).replaceChildren()}document.getElementById('submit').onclick=()=>dispatch({type:'submit'});document.getElementById('hint').onclick=()=>dispatch({type:'hint'});document.getElementById('reset').onclick=()=>dispatch({type:'reset'});function setStatus(message){document.getElementById('status').dataset.phase=E.result(state)?.won?'success':lastAction==='hint'?'hint':E.result(state)?'error':lastAction?'interact':'start';document.getElementById('status').textContent=message+(storageOK?'':' · تعذّر الحفظ المحلي')}
let lastVolumes=[];const branches=[['س','ص'],['ع','ف'],['ف','ق'],['أ','ب'],['ب','ج'],['ج','أ']];function render(){drawFlow(state.gates);clear('clues');E.clues.forEach(([i,j,t])=>{const p=document.createElement('p');p.textContent=`${E.nodeNames[i]} + ${E.nodeNames[j]} = ${num(t)}`;put('clues',p)});clear('river-controls');
const positions=[[300,40],[150,140],[450,140],[90,260],[300,260],[510,260],[90,400],[300,400],[510,400]];
// Only show a volume once every upstream gate is known. Unset downstream
// gates can be completed arbitrarily without changing that reading.
const upstream=[[0],[0],[0,1],[0,1,2],[0,2],[0,1,2,3,5],[0,1,2,3,4],[0,1,2,4,5]];
const forecast=E.evaluate(state.gates.map(v=>v??2)).values;
const water=forecast.map((v,i)=>upstream[i].every(j=>state.gates[j]!=null)?v:null);
positions.forEach(([x,y],i)=>{
 const volume=i===0?64:water[i-1];
 const amount=volume==null?'؟':num(volume);
 const title=i===0?'المنبع':E.nodeNames[i-1];
 const node=i<6?button('',{type:'gate',index:i,value:state.gates[i]||1},activeGate===i):document.createElement('span');
 node.className=i<6?'river-node':'bay-reading';
 node.style.left=x/6+'%';
 node.style.top=y/5+'%';
 node.textContent=title+' '+amount;
 if(i>0 && volume!=null)node.dataset.volume=String(volume);
 if(lastVolumes.length&&lastVolumes[i]!==volume&&volume!=null&&allowMotion())
  animateDecoration(node,[{outline:'3px solid #ad6316',scale:1.12},{outline:'0px solid transparent',scale:1}],{delay:i<3?0:i<6?85:165,duration:410,easing:'ease-out'});
 if(i<6){
   const value=state.gates[i];
   const ratio=document.createElement('small');
   ratio.textContent=value?num(value)+' : '+num(4-value):'—';
   node.append(ratio);
   node.setAttribute('aria-label','ضبط مفترق '+title+'، الوارد '+(volume??'غير معلوم')+'، النسبة '+ratio.textContent);
   node.onclick=()=>{activeGate=i;render()};
   if(value){
    const blade=document.createElement('img');
    blade.alt='';blade.src=assetBase+'assets/g5/diverter_blade_gate_teak.webp';
    blade.style.transform='rotate('+(-45+(value-2)*35)+'deg)';
    node.append(blade);
   }
 }
 put('river-controls',node);
 if(i===activeGate){
   branches[i].forEach((name,k)=>{
     const target=E.nodeNames.indexOf(name)+1;
     const badge=document.createElement('span');
     badge.className='flow-order';
     badge.textContent=num(k+1);
     const [tx,ty]=positions[target];
     const loop=i===5&&k===1;
     badge.style.left=(loop?562:(x+tx)/2)/6+'%';
     badge.style.top=(loop?317:(y+ty)/2)/5+'%';
     put('river-controls',badge);
   });
 }
});
lastVolumes=[64,...water];const editor=document.getElementById('gate-editor');editor.replaceChildren();
const [a,b]=branches[activeGate];
const incoming=activeGate===0?64:water[activeGate-1];
const part=state.gates[activeGate];
const amount=incoming!=null&&part?[num(incoming*part/4),num(incoming*(4-part)/4)]:['؟','؟'];const label=document.createElement('p');label.innerHTML=`<strong>مفترق ${E.labels[activeGate]}</strong> · ١ إلى ${a} (${amount[0]}) · ٢ إلى ${b} (${amount[1]})`;const meter=document.createElement('output');
meter.className='inflow-meter';meter.textContent=incoming==null?'؟':num(incoming);
meter.setAttribute('aria-label','الوارد '+(incoming??'لم يحدد'));
label.innerHTML='<strong>الوارد إلى '+E.labels[activeGate]+'</strong><br>١ · '+a+' '+amount[0]+'　 ٢ · '+b+' '+amount[1];
editor.append(meter,label);
const opts=document.createElement('div');opts.className='opts';for(let v=1;v<=3;v++){const option=button(`${num(v)} : ${num(4-v)}`,{type:'gate',index:activeGate,value:v},state.gates[activeGate]===v);option.setAttribute('aria-label',`حصة ${a} ${v} وحصة ${b} ${4-v}`);opts.append(option)}editor.append(opts);
const r=E.result(state);
document.getElementById('submit').disabled=!E.evaluate(state.gates)||!!r?.won;const failed='القرائن لا تتفق مع هذا التوزيع. حاول من جديد.';
const opening=state.gates.every(Boolean)?'اكتملت المسارات. قارن الكميات بالقرائن ثم اختبر الخطة.':'علامة ؟ تعني أن كمية الماء الواردة لم تتحدد بعد.';
setStatus(r?.won?'توازنت شبكة المد وفتحت الخلجان.':
  lastAction==='hint'?E.hint(state)||opening:r?failed:opening);}render();
window.MindlabSound={muted:true};
document.addEventListener('DOMContentLoaded',()=>{
const main=document.querySelector('main');if(!main)return;
const number=document.body.dataset.target;
const header=main.querySelector('header'),status=main.querySelector('#status,.status');
let tools=main.querySelector(':scope > .tools,:scope > .actions,:scope > footer');
if(!tools){tools=document.createElement('div');tools.className='target-tools';main.append(tools)}
if(number==='005'){const submit=main.querySelector('#submit');tools.prepend(submit);tools.querySelector('span')?.remove();}
const rules=header?.querySelector('.rules');if(rules)header.after(rules);
header?.querySelector('.eyebrow,small,.brand')?.remove();
const content=document.createElement('div');content.className='play-content';content.tabIndex=0;content.setAttribute('aria-label','لوحة اللعب والقرائن');
for(const child of [...main.children])if(child!==header&&child!==status&&child!==tools)content.append(child);
main.replaceChildren(...[header,content,status,tools].filter(Boolean));
if(['009','010'].includes(number))main.classList.add('compact-header');
if(!main.querySelector('#mute,#sound')){
const b=document.createElement('button');b.id='sound';b.type='button';b.textContent='صامت';b.setAttribute('aria-pressed','true');
b.addEventListener('click',()=>{window.MindlabSound.muted=!window.MindlabSound.muted;window.D8Audio?.setMuted(window.MindlabSound.muted);b.textContent=window.MindlabSound.muted?'صامت':'صوت';b.setAttribute('aria-pressed',String(window.MindlabSound.muted));window.dispatchEvent(new Event('mindlab-mute'))});tools.append(b);
}
window.D8Audio?.setMuted(true);
const mute=main.querySelector('#mute');if(mute&&!['009','010'].includes(number)){mute.textContent='صامت';mute.setAttribute('aria-pressed','true')}
if(number==='001'){
const image=document.createElement('img');image.src=assetBase+'assets/coastal-lighthouse-r03.png';image.alt='منارة ساحلية للاتجاه';image.className='coastal-landmark';main.querySelector('.island').append(image);
}
});
return {setState(v,a){const changed=a.type==='gate'&&v.gates.some((x,i)=>x!==state.gates[i]);if(changed){stopMotion();captureWater()}else if(a.type==='reset'||a.type==='restore')stopMotion();state=v;lastAction=a.type;if(a.type==='reset')activeGate=0;render();if(changed)fadeWater()},dispose(){stopMotion()}};
}