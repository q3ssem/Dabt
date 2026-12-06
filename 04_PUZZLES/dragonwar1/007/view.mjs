export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
function ScopedImage(){const image=new Image();scope.add(()=>{image.onload=null;image.onerror=null});return image}
(function () {
  'use strict';
  const arabic = value => String(value).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[digit]);
  const rocks=new ScopedImage();let currentRoute=[],currentWon=false;rocks.src=assetBase+'assets/breakwater-r03.png';rocks.onload=()=>{if(currentRoute.length)drawHarbor(currentRoute,currentWon)};
  function drawHarbor(route, won) {
    currentRoute=route;currentWon=won;
    const canvas = document.getElementById('harbor-map');
    const context = canvas.getContext('2d');
    canvas.width = 1200;
    canvas.height = 400;
    context.scale(2,2);
    context.lineCap = 'round';
    for (let index = 0; index < 5; index++) {
      const start = 38 + index * 104;
      const end = start + 104;
      for (let choice = 0; choice < 2; choice++) {
        const lane = choice === 0 ? 60 : 140;
        context.beginPath();
        context.moveTo(start,100);
        context.bezierCurveTo(start+22,lane,end-22,lane,end,100);
        context.strokeStyle = '#baa679';
        context.lineWidth = 20;
        context.stroke();
        context.strokeStyle = route[index] === choice ? '#22797c' : '#9bc7c3';
        context.lineWidth = 13;
        context.stroke();
        const middle = start + 52;
        const labelY = choice === 0 ? 36 : 167;
        context.fillStyle = '#fcf3d7';
        context.fillRect(middle-30,labelY-14,60,28);
        context.fillStyle = '#25483f';
        context.font = 'bold 22px sans-serif';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        const beacon = window.Engine.legs[index][choice][4];
        context.fillText((choice === 0 ? 'أ' : 'ب') + (beacon ? ' ★' : ''),middle,labelY);
      }
      context.fillStyle = '#f3e5bb';
      context.fillRect(start+35,88,34,24);
      context.fillStyle = '#324c41';
      context.fillText(arabic(index+1),start+52,100);
    }
    if(rocks.complete&&rocks.naturalWidth){for(let i=0;i<5;i++){context.drawImage(rocks,53+i*104,55,76,40);context.save();context.translate(91+i*104,145);context.scale(1,-1);context.drawImage(rocks,-38,-20,76,40);context.restore();}}
    [38,558].forEach((x,index) => {
      context.fillStyle = '#ccb789';
      context.fillRect(x-13,80,26,40);
      context.strokeStyle = '#87764e';
      context.lineWidth = 2;
      context.strokeRect(x-13,80,26,40);
    });
    context.fillStyle = '#fff8dd';
    context.font = 'bold 20px sans-serif';
    context.textAlign = 'center';
    context.fillText('إبحار',38,145);
    context.fillText(won ? 'وصلت' : 'ميناء',558,145);
    canvas.setAttribute('aria-label', 'خمسة ممرات متتابعة من اليسار إلى اليمين. ' + route.map((choice,index) => 'ممر ' + arabic(index+1) + (choice === null ? ' دون اختيار' : ' المسار ' + (choice === 0 ? 'أ' : 'ب'))).join('، '));
  }
  window.drawHarbor = drawHarbor;
})();

const drawHarbor=window.drawHarbor;
const root=document.querySelector('main'), E=window.Engine, KEY='mindlab.D8_R01.'+document.body.dataset.id;let state=initialState,lastAction=null,storageOK=true,activeGate=0;
const num=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);const dispatch=send;
function button(label,action,pressed=false){const b=document.createElement('button');b.type='button';b.innerHTML=label;b.setAttribute('aria-pressed',String(pressed));b.onclick=()=>dispatch(action);return b}function put(id,node){document.getElementById(id).append(node)}function clear(id){document.getElementById(id).replaceChildren()}document.getElementById('submit').onclick=()=>dispatch({type:'submit'});document.getElementById('hint').onclick=()=>dispatch({type:'hint'});document.getElementById('reset').onclick=()=>dispatch({type:'reset'});function setStatus(message){document.getElementById('status').dataset.kind=E.result(state)?.won?'success':lastAction==='hint'?'hint':E.result(state)?'error':lastAction?'interact':'start';document.getElementById('status').textContent=message+(storageOK?'':' · تعذّر الحفظ المحلي')}
const hours=[], routes=[];
E.tides.forEach((v,i)=>{let d=document.createElement('div');d.innerHTML=`${num(i)}<b>${num(v)}</b>`;put('tides',d)});
for(let h=0;h<8;h++){const b=button(num(h),{type:'hour',value:h});hours.push(b);put('hours',b)}
E.legs.forEach((l,i)=>{let d=document.createElement('div');d.className='route';d.innerHTML=`<strong>ممر ${num(i+1)}</strong>`;routes[i]=[];l.forEach(([dt,lo,hi,f,b],j)=>{const control=button(`${j?'ب':'أ'} ${b?'★':''}<span>${num(dt)}س | ${num(lo)}–${num(hi)}م | ${num(f)}و</span>`,{type:'route',index:i,value:j});routes[i].push(control);d.append(control)});put('routes',d)});
function render(){drawHarbor(state.route,!!E.result(state)?.won);hours.forEach((b,h)=>b.setAttribute('aria-pressed',String(state.hour===h)));routes.forEach((r,i)=>r.forEach((b,j)=>b.setAttribute('aria-pressed',String(state.route[i]===j))));const e=E.evaluate(state.hour,state.route),r=E.result(state);document.getElementById('submit').disabled=!e||!!r?.won;document.getElementById('hero').classList.toggle('win',!!r?.won);document.getElementById('plan').textContent=e?`الوصول ${num(e.arrival)} · الوقود ${num(e.fuel)} · المنارات ${num(e.beacons)}`:'حدد جميع أجزاء الرحلة';const failed='لم تتحقق جميع شروط الرحلة. أعد النظر في الخطة.';
const opening='العمق بالمتر، المدة بالساعات، والوقود بالوحدات.';
setStatus(r?.won?'وصل القارب إلى الميناء بأمان.':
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
return {setState(v,a){state=v;lastAction=a.type;if(a.type==='reset')activeGate=0;render()},dispose(){}};
}