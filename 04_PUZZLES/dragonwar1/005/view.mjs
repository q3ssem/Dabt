export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
(function () {
  'use strict';
  const namespace = 'http://www.w3.org/2000/svg';
  function mountPressurePipes(machine, tanks, dials) {
    const pipes = document.createElementNS(namespace, 'svg');
    pipes.classList.add('pressure-pipes');
    pipes.setAttribute('aria-hidden', 'true');
    machine.prepend(pipes);
    function draw() {
      const bounds = machine.getBoundingClientRect();
      pipes.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
      pipes.replaceChildren();
      function position(element, edge) {
        const rectangle = element.getBoundingClientRect();
        return {
          x: rectangle.left + rectangle.width / 2 - bounds.left,
          y: (edge === 'top' ? rectangle.top : edge === 'bottom' ? rectangle.bottom : rectangle.top + rectangle.height / 2) - bounds.top
        };
      }
      function pipe(start, end) {
        const middle = (start.x + end.x) / 2;
        const path = `M ${start.x} ${start.y} C ${start.x} ${start.y + 18}, ${middle} ${start.y + 18}, ${middle} ${(start.y + end.y) / 2} S ${end.x} ${end.y - 18}, ${end.x} ${end.y}`;
        for (const [color, width] of [['#735336', 9], ['#bf9861', 6], ['#ead1a0', 2]]) {
          const line = document.createElementNS(namespace, 'path');
          line.setAttribute('d', path);
          line.setAttribute('stroke', color);
          line.setAttribute('stroke-width', width);
          line.setAttribute('fill', 'none');
          line.setAttribute('stroke-linecap', 'round');
          pipes.append(line);
        }
      }
      tanks.forEach((tank, index) => {
        const source = position(tank.querySelector('.foot'), 'bottom');
        const valve = position(dials[index].querySelector('.wheel'), 'center');
        const destination = position(tanks[(index + 1) % tanks.length].querySelector('.cap'), 'top');
        pipe(source, valve);
        pipe(valve, destination);
      });
    }
    const observer = new ResizeObserver(draw);
    observer.observe(machine);scope.add(()=>observer.disconnect());
    window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
    scope.frame(draw);
  }
  window.mountPressurePipes = mountPressurePipes;
})();

const mountPressurePipes=window.mountPressurePipes;
const E=window.D8,$=id=>document.getElementById(id),A='أبجد',ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);let s=initialState;const say=(v,k='info')=>{$('status').textContent=v;$('status').dataset.kind=k};
const tanks=E.start.map((v,i)=>{let e=document.createElement('div');e.className='tank';e.innerHTML=`<b>الخزان ${A[i]}</b><img class="cap" src="${assetBase}assets/copper_dome_cap.png" alt=""><div class="glass"><div class="water"></div><div class="ticks"></div><span class="level"></span></div><img class="foot" src="${assetBase}assets/copper_pedestal.png" alt=""><span class="original">قبل: ${ar(v)}</span>`;$('tanks').append(e);return e});
const dials=E.start.map((_,i)=>{let b=document.createElement('button');b.className='dial';b.dataset.valve=i;b.innerHTML=`<div><span>من ${A[i]} إلى ${A[(i+1)%4]}</span><b></b></div><div class="wheel"><img src="${assetBase}assets/shell-valve-rotor.png" alt=""></div>`;let start=null,dragged=false;b.addEventListener('pointerdown',e=>{start=e.clientX;dragged=false;b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>=22){dragged=true;turn(i,e.clientX<start?-1:1)}start=null});b.addEventListener('pointercancel',()=>{start=null;dragged=false});b.addEventListener('click',()=>{if(dragged){dragged=false;return}turn(i,1)});$('dials').append(b);return b});
const machine = document.querySelector('.machine');
machine.append($('dials'));
mountPressurePipes(machine,tanks,dials);
function paint(){let f=E.forecast(s.rates);tanks.forEach((t,i)=>{t.dataset.over=f[i]<0||f[i]>10;t.querySelector('.water').style.setProperty('--fill',Math.max(0,Math.min(100,f[i]*10))+'%');t.querySelector('.level').textContent=ar(f[i]);t.setAttribute('aria-label',`الخزان ${A[i]}، المتوقع ${ar(f[i])}`)});dials.forEach((b,i)=>{b.querySelector('b').textContent=ar(s.rates[i]);b.style.setProperty('--angle',s.rates[i]*45+'deg');b.disabled=E.won(s);b.setAttribute('aria-label',`صمام ${A[i]} إلى ${A[(i+1)%4]}، تدفق ${ar(s.rates[i])}`)});$('flow').textContent='إجمالي التدفق: '+ar(s.rates.reduce((a,b)=>a+b,0))+' / ١٢';$('submit').disabled=E.won(s);$('hint').disabled=E.won(s);}
function apply(a){return send(a)};function turn(i,delta){if(E.won(s))return;apply({type:'turn',i,delta});D8Audio.play('turn');say('تغيّر توقع المناسيب. راجع العلاقات وإجمالي التدفق.');}
$('submit').onclick=()=>{apply({type:'submit'});let w=E.won(s);D8Audio.play(w?'success':'error');say(w?'استقرت دائرة الضغط. فتحت رواء البوابة.':!E.checks(s.rates)[0]?'هناك منسوب خارج حدود السعة؛ غيّر الضبط.':'الضغط لم يستقر بعد. لم تتحقق كل قرائن المعايرة.',w?'success':'error')};$('hint').onclick=()=>{apply({type:'hint'});D8Audio.play('hint');say(E.hint(s),'hint')};$('reset').onclick=()=>{apply({type:'reset'});say('ابدأ بالقرائن. التوقع قابل للتعديل قبل الاختبار.')};paint();say(E.won(s)?'استقرت دائرة الضغط. فتحت رواء البوابة.':s.rates.some(Boolean)?'استعدت ضبط الصمامات السابق.':'استنتج المناسيب أولًا، ثم اضبط التدفقات.',E.won(s)?'success':'info');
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

return {setState(v,a){s=v;paint();say(E.won(s)?'استقرت دائرة الضغط.':a?.type==='hint'?E.hint(s):'راجع العلاقات وإجمالي التدفق.',E.won(s)?'success':'info')},getState:()=>s,dispose(){}};

}