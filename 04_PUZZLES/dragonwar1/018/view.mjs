import {renderStable} from '../runtime.mjs';

export function createView({window, document, scope, send, assetBase, signal}) {
const model = window.Engine;
const E = model.rules;
const id=x=>document.getElementById(x);
const age=document.createElement('div');age.className='grain-age';
age.innerHTML='<span>الأقدم</span><span>الأحدث</span>';id('log').before(age);
const slider=id('move'), log=id('log'), plot=id('sample-plot'), live=id('status');
const btns=[...document.querySelectorAll('[data-sample]')];
const digits=v=>String(v).replace(/[0-9]/g,x=>'٠١٢٣٤٥٦٧٨٩'[Number(x)]);
let st, paintedTrunkPosition=null, paintedSample=null;
const done=()=>st.confirmed.filter(x=>x!==null).length;
const instruction=()=>E.won(st)?'أحسنت! طابقت العينتين مع سجلّ الشجرة.':done()?'ثبتت عينة واحدة. بقيت عينة.':'قارن شكل الحلقات بالترتيب، ثم ثبّت موقع العينة.';
function say(t,k='normal'){live.textContent=t;live.dataset.kind=k;}
function tracks(container,values,ans=-1){
  container.style.setProperty('--columns',values.length);
  container.setAttribute('aria-label',values.map(x=>['رفيعة','متوسطة','عريضة','عريضة جدًا'][x-1]).join('، '));
  renderStable(container,stage=>stage.replaceChildren(...values.map((v,i)=>{
    const el=document.createElement('span'); el.className='ring';
    if(ans>=0&&i>=ans&&i<ans+E.size){el.classList.add('mark');if(i===ans)el.classList.add('edge-a');if(i===ans+E.size-1)el.classList.add('edge-b');}
    el.setAttribute('aria-hidden','true');el.style.setProperty('--val',v);
    el.append(document.createElement('b'));
    if(container===log&&(i===0||(i+1)%3===0)){const a=document.createElement('small');a.textContent=digits(i+1);el.append(a);}
    return el;
  })));
}
function paint(){
  const pos=st.positions[st.sample], locked=st.confirmed[st.sample]!==null;
  slider.value=pos;slider.disabled=locked;slider.setAttribute('aria-valuetext','الحلقات '+digits(pos+1)+' إلى '+digits(pos+E.size));
  id('range-text').textContent='الحلقات '+digits(pos+1)+'–'+digits(pos+E.size);
  id('check').disabled=locked;id('check').textContent=locked?'تم تثبيت العينة':'ثبّت المطابقة';
  id('earlier').disabled=locked||pos===0;id('later').disabled=locked||pos===E.last;
  id('hint').disabled=locked;
  if(paintedSample!==st.sample){
    tracks(plot,E.samples[st.sample]);
    const doc=plot.ownerDocument;
    if(paintedSample!=null&&!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce'){
      plot.getAnimations().forEach(a=>a.cancel());
      plot.animate([{translate:(st.sample?'-17px':'17px')+' 0',opacity:.4},{translate:'0 0',opacity:1}],{duration:300,easing:'ease-out'});
    }
    paintedSample=st.sample;
  }
  if(paintedTrunkPosition!==pos){
    if(paintedTrunkPosition===null)tracks(log,E.rings);
    for(const [i,ring] of [...log.children].entries()){
      ring.classList.toggle('mark',i>=pos&&i<pos+E.size);
    }
    log.style.setProperty('--frame',E.size/E.rings.length*100+'%');
    log.style.setProperty('--position',pos/E.rings.length*100+'%');
    log.classList.toggle('still',log.ownerDocument.documentElement.dataset.motion==='reduce');
    tracks(id('observed'),E.rings.slice(pos,pos+E.size));
    drawTrunk(pos);
    paintedTrunkPosition=pos;
  }
  btns.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===st.sample));b.setAttribute('aria-label','العينة '+(i?'ب':'أ')+(st.confirmed[i]!==null?'، طابقت':''));
    b.textContent=(i?'ب':'أ')+(st.confirmed[i]!==null?' ✓':'');});
  document.querySelector('.hero').style.backgroundPosition=E.won(st)?'0 100%':'0 0';
}

scope.listen(slider, 'input', () => send({ type: 'move', position: Number(slider.value) }));
scope.listen(id('earlier'), 'click', () => send({ type: 'move', position: st.positions[st.sample] - 1 }));
scope.listen(id('later'), 'click', () => send({ type: 'move', position: st.positions[st.sample] + 1 }));
for (const button of btns) {
  scope.listen(button, 'click', () => send({ type: 'sample', index: Number(button.dataset.sample) }));
}
for (const type of ['check', 'hint', 'reset']) {
  scope.listen(id(type), 'click', () => send({ type }));
}
return {
  setState(state, action, error) {
    st = state;
    paint();
    say(error || (action.type === 'hint' ? model.hint() : instruction()),
      error ? 'error' : E.won(st) ? 'success' : action.type === 'hint' ? 'hint' : 'normal');
  }
};
function drawTrunk(pos){const target=id('trunk-location'),sum=E.rings.reduce((a,b)=>a+b,0),NS='http://www.w3.org/2000/svg';const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 220 150');svg.setAttribute('aria-hidden','true');svg.innerHTML=`<image href="${assetBase}assets/g5/trunk_cross_section_rings.webp" x="0" y="0" width="220" height="150" preserveAspectRatio="none"/>`;let value=0;const ellipses=[];for(let i=0;i<E.rings.length;i++){const inner=value;value+=E.rings[i];const ellipse=document.createElementNS(NS,'ellipse');ellipse.setAttribute('cx','110');ellipse.setAttribute('cy','75');ellipse.setAttribute('rx',String(value/sum*84));ellipse.setAttribute('ry',String(value/sum*51));ellipse.setAttribute('fill','none');ellipse.setAttribute('stroke',i>=pos&&i<pos+E.size?'#315b42':'#88694b');ellipse.setAttribute('stroke-width',i>=pos&&i<pos+E.size?'1.6':'.7');ellipses.push(ellipse)}const before=E.rings.slice(0,pos).reduce((a,b)=>a+b,0),until=E.rings.slice(0,pos+E.size).reduce((a,b)=>a+b,0);const path=document.createElementNS(NS,'path');function ellipsePath(rx,ry){return `M ${110-rx} 75 a ${rx} ${ry} 0 1 0 ${rx*2} 0 a ${rx} ${ry} 0 1 0 ${-rx*2} 0`};path.setAttribute('d',ellipsePath(until/sum*84,until/sum*51)+(before?' '+ellipsePath(before/sum*84,before/sum*51):''));path.setAttribute('fill','#6d8b6255');path.setAttribute('fill-rule','evenodd');svg.append(path);ellipses.reverse().forEach(e=>svg.append(e));const caption=document.createElement('p');caption.textContent='نطاق العينة: الحلقات '+digits(pos+1)+' إلى '+digits(pos+E.size)+' · المقطع للتوجيه، والمقارنة على السجل أسفله.';renderStable(target,stage=>stage.replaceChildren(svg,caption));}

}
