export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
const root=document.querySelector('main'), E=window.Engine, KEY='mindlab.D8_R01.'+document.body.dataset.id;let state=initialState,lastAction=null,storageOK=true,activeGate=0;
const num=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);const dispatch=send;
function button(label,action,pressed=false){const b=document.createElement('button');b.type='button';b.innerHTML=label;b.setAttribute('aria-pressed',String(pressed));b.onclick=()=>dispatch(action);return b}function put(id,node){document.getElementById(id).append(node)}function clear(id){document.getElementById(id).replaceChildren()}document.getElementById('submit').onclick=()=>dispatch({type:'submit'});document.getElementById('hint').onclick=()=>dispatch({type:'hint'});document.getElementById('reset').onclick=()=>dispatch({type:'reset'});function setStatus(message){document.getElementById('status').dataset.kind=E.result(state)?.won?'success':lastAction==='hint'?'hint':E.result(state)?'error':lastAction?'interact':'start';document.getElementById('status').textContent=message+(storageOK?'':' · تعذّر الحفظ المحلي')}
const hours=[], routes=[];
E.tides.forEach((v,i)=>{let d=document.createElement('div');d.innerHTML=`${num(i)}<b>${num(v)}</b>`;put('tides',d)});
for(let h=0;h<8;h++){const b=button(num(h),{type:'hour',value:h});hours.push(b);put('hours',b)}
E.legs.forEach((l,i)=>{let d=document.createElement('div');d.className='route';d.innerHTML=`<strong>ممر ${num(i+1)}</strong>`;routes[i]=[];l.forEach(([dt,lo,hi,f,b],j)=>{const control=button(`${j?'ب':'أ'} ${b?'★':''}<span>${num(dt)}س | ${num(lo)}–${num(hi)}م | ${num(f)}و</span>`,{type:'route',index:i,value:j});routes[i].push(control);d.append(control)});put('routes',d)});
const stations=E.legs.map((_,i)=>{
 const slot=document.createElement('span'),img=document.createElement('img'),label=document.createElement('b');
 img.src=assetBase+'assets/w02-p38/L02_station.webp';img.alt='';label.textContent=num(i+1);slot.append(img,label);put('harbor-stations',slot);return slot;
});
function render(){stations.forEach((station,i)=>station.dataset.choice=state.route[i]===null?'':state.route[i]===0?'أ':'ب');
hours.forEach((b,h)=>b.setAttribute('aria-pressed',String(state.hour===h)));routes.forEach((r,i)=>r.forEach((b,j)=>b.setAttribute('aria-pressed',String(state.route[i]===j))));const e=E.evaluate(state.hour,state.route),r=E.result(state);document.getElementById('submit').disabled=!e||!!r?.won;document.getElementById('hero').classList.toggle('win',!!r?.won);document.getElementById('plan').textContent=e?`الوصول ${num(e.arrival)} · الوقود ${num(e.fuel)} · المنارات ${num(e.beacons)}`:'حدد جميع أجزاء الرحلة';const failed='لم تتحقق جميع شروط الرحلة. أعد النظر في الخطة.';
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