import {renderStable} from '../runtime.mjs';

export function createView({window, document, scope, send, assetURL, signal}) {
function paint(s,area,send){const d=s.definition;area.className='echo';area.replaceChildren();const intro=document.createElement('p');intro.className='rule';intro.textContent='قارن أزمنة الأصداء الثلاثة وحدّد المصدر. الصخر يمنع مرور الصوت.';area.append(intro);if(!s.started&&!s.won){const choices=document.createElement('div');choices.className='expert-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [mode,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=document.createElement('button');b.type='button';b.dataset.action='challenge:'+mode;b.textContent=label;b.setAttribute('aria-pressed',String(s.mode===mode));choices.append(b)}area.append(choices)}else{const spacer=document.createElement('div');spacer.className='mode-space';area.append(spacer)}
 const board=document.createElement('div');board.className='echo-map';board.setAttribute('aria-label','خريطة الصدى: ثمانية صفوف وثمانية أعمدة');for(let k=0;k<d.size*d.size;k++){const rock=d.rocks.includes(k),post=d.listeners.findIndex(l=>l.cell===k),button=document.createElement('button');button.dataset.action='pick:'+k;button.className='echo-cell'+(rock?' rock':'')+(s.selected===k?' selected':'');button.disabled=s.won;button.setAttribute('aria-pressed',String(s.selected===k));const distance=s.mode==='classic'&&!rock&&post<0?s.field?.[k]:null;
 const measured=Number.isInteger(distance);
 const listener=measured?d.listeners[s.watch]:null;
 button.setAttribute('aria-label',(rock?'صخرة':post>=0?'المستمع '+d.listeners[post].label:'خانة')+'، الصف '+(Math.floor(k/d.size)+1)+' العمود '+(k%d.size+1)+(measured?'، المسافة من المستمع '+listener.label+' بالخطوات: '+distance:''));
 if(rock||post>=0){const img=document.createElement('img');img.src=assetURL('assets/w03-echo/'+(rock?'rock.webp':'horn.webp'));img.alt='';button.append(img);if(post>=0){const tag=document.createElement('span');tag.className='listener-tag';tag.textContent=d.listeners[post].label;button.append(tag)}}else if(measured){const dist=document.createElement('span');dist.className='distance';dist.textContent=distance;dist.setAttribute('aria-hidden','true');button.append(dist)}if(!rock){const wave=document.createElement('span');wave.className='wave';wave.setAttribute('aria-hidden','true');button.append(wave)}
 board.append(button)}area.append(board);
 const listeners=document.createElement('div');listeners.className='listeners';d.listeners.forEach((l,i)=>{const b=document.createElement('button');b.dataset.action='watch:'+i;b.disabled=s.won;b.className=s.watch===i?'selected':'';b.setAttribute('aria-pressed',String(s.watch===i));b.textContent=l.label+' · '+l.delay+' نبضات';b.setAttribute('aria-label','استمع وافحص قياس '+l.label+'، '+l.delay+' نبضات');const horn=document.createElement('img');horn.alt='';horn.src=assetURL('assets/w03-echo/horn.webp');b.prepend(horn);listeners.append(b)});area.append(listeners);
 const clue=document.createElement('p');clue.className='echo-note';clue.textContent=s.mode==='expert'?'المحترفون: الأرقام المساعدة مخفية؛ احسب أقصر المسارات حول الصخور.':s.watch===null?'المس أحد المستمعين لرؤية مسافات الوصول الفعلية على الأرض.':'الأرقام تخص المستمع '+d.listeners[s.watch].label+'؛ تبقى قياسات الآخرين ظاهرة في الأزرار.';area.append(clue);
}

const area = document.querySelector('main');
const doc=area.ownerDocument;const stop=()=>{for(const a of area.getAnimations({subtree:true}))a.cancel()};
const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});scope.listen(doc.defaultView,'blur',stop);scope.listen(doc.defaultView,'pagehide',stop);
scope.listen(area,'click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled){const [kind,i]=b.dataset.action.split(':');send(kind==='challenge'?{kind,mode:i}:{kind,index:Number(i)})}});
const feedback = document.querySelector('#feedback');
const check = document.querySelector('#check');
const hint = document.querySelector('#hint');
for (const type of ['check', 'hint', 'reset']) {
  scope.listen(document.getElementById(type), 'click', () => send({ type }));
}
return {
  setState(raw, action, error) {
    const state = window.Engine.snapshot(raw);
    stop();renderStable(area,stage=>paint(state,stage,send));
    if(action.kind==='watch'&&!error&&allowMotion()){
      const listener=state.definition.listeners[action.index];const cell=listener&&area.querySelector('[data-action="pick:'+listener.cell+'"] img');
      if(cell&&typeof cell.animate==='function'){
        const delay=listener.delay*60;
        for(const at of [0,delay]){
          cell.animate([{transform:'none'},{transform:'scale(1.10) rotate(-2deg)',offset:.25},
            {transform:'scale(1.04) rotate(1deg)',offset:.55},{transform:'none'}],
            {duration:125,delay:at,easing:'ease-out'});
        }
        // Only the public Classic field may drive the ripple; Expert never computes a substitute.
        if(state.mode==='classic' && state.field){
          const cells=area.querySelectorAll('.echo-cell');
          state.field.forEach((distance,index)=>{
            if(!Number.isInteger(distance)||distance<=0)return;
            cells[index]?.querySelector('.wave')?.animate(
              [{opacity:0},{opacity:.46,offset:.23},{opacity:0}],
              {duration:155,delay:distance*60,easing:'ease-out'});
          });
        }
      }
    }
    feedback.textContent = action.type === 'hint' ? window.Engine.hint(raw) : error || state.notice;
    feedback.dataset.phase = error ? 'error' : action.type === 'hint' ? 'hint' : state.phase;
    check.disabled = state.won;
    hint.disabled = state.won;
  },
  dispose() {
    for (const animation of area.getAnimations({ subtree: true })) animation.cancel();
    area.replaceChildren();
  }
};

}
