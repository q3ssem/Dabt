import level from './definition.mjs';

export function createView({window, document, send, assetBase}) {
const el=(tag,cls='',text='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
function img(src,cls='',alt=''){let e=el('img',cls);e.src=assetBase+'assets/'+src;e.alt=alt;e.draggable=false;return e}
function btn(label,id,action,ctx,cls=''){let e=el('button',cls,label);e.type='button';e.dataset.test=id;e.addEventListener('click',()=>ctx.dispatch(action));return e}
function section(root,cls){let e=el('section',cls);root.append(e);return e}
function header(root,L,c,rule){let h=section(root,'head');let info=el('div','intro');info.append(el('div','eyebrow','مختبر العقل · المستوى العميق'),el('h1','',L.title),el('p','rule',rule));h.append(info,img(L.leader+'_full.png','hero','الشخصية القائدة'));let tools=section(root,'tools');tools.append(btn('تلميح','hint',{type:'hint'},c),btn('إعادة','reset',{type:'reset'},c),btn(c.muted?'الصوت مغلق':'الصوت يعمل','mute',{type:'mute'},c));}
function footer(root,c){let e=section(root,'feedback');e.setAttribute('role','status');e.dataset.test='feedback';e.textContent=c.solved?'نجحت!':c.error||c.notice||' ';e.classList.toggle('success',c.solved);e.classList.toggle('error',!!c.error);}
function statement(c){let [a,k,q]=c;switch(a){case'door':return `الباب الصحيح رقم ${k}.`;case'notdoor':return `الباب الصحيح ليس رقم ${k}.`;case'before':return `دقة الفتح قبل ${k}.`;case'after':return `دقة الفتح بعد ${k}.`;case'div':return `دقة الفتح من مضاعفات ${k}.`;case'truth':return `النقش ${k+1} صادق.`;case'liar':return `النقش ${k+1} كاذب.`;case'xor':return `واحدة فقط صحيحة: الباب ${k}، أو الدقة من مضاعفات ${q}.`}}
function mount(root,L,s,c){root.replaceChildren();header(root,L,c,'نقشان صادقان فقط. حدّد الصادق والكاذب، ثم اختر الباب ودقة الفتح المناسبة للنقوش كلها.');let doors=section(root,'doors');doors.dir='ltr';for(let i=1;i<=5;i++){let b=btn('',`door${i}`,{type:'door',value:i},c,'door');b.classList.toggle('selected',s.door===i);b.setAttribute('aria-label',`باب ${i}`);b.append(img(`door_${i}.png`),el('span','',String(i)));let key=img('key.png','selected-key','المفتاح');key.style.display=s.door===i?'':'none';b.append(key);b.setAttribute('aria-pressed',String(s.door===i));doors.append(b)}let palace=el('div','palace');palace.append(img('portal-astra2.png','portal',''));root.insertBefore(palace,doors);palace.append(doors);let clues=section(root,'statements');L.statements.forEach((st,i)=>{let row=el('div','statement');row.append(el('p','',`${i+1}. ${statement(st)}`));let a=btn('صدق',`true${i}`,{type:'truth',i,value:true},c),b=btn('كذب',`false${i}`,{type:'truth',i,value:false},c);a.classList.toggle('selected',s.truth[i]===true);b.classList.toggle('selected',s.truth[i]===false);row.append(a,b);clues.append(row)});let clock=section(root,'clock');clock.append(img('guardian.png','bell','حارس البوابة'),img('bell.png','bell','جرس'),el('p','','دقة فتح البوابة (من مضاعفات 4)'));let times=el('div','times');times.dir='ltr';L.times.forEach(t=>{let b=btn(String(t),`time${t}`,{type:'time',value:t},c);b.classList.toggle('selected',s.time===t);times.append(b)});clock.append(times);let check=section(root,'gatecheck');let b=btn('تحقق من البوابة','submit',{type:'check'},c);b.append(img('key.png','key',''));check.append(b);footer(root,c)}

  const main=document.querySelector('main'),model=window.Engine;
  let refs,dead=false,priorDoor=null,keyMotion=null;
  const context={muted:true,dispatch(a){if(!dead)send(a)}};
  const selected=(el,v)=>{if(el.classList.contains('selected')!==v)el.classList.toggle('selected',v)};
  const prop=(el,k,v)=>{if(el[k]!==v)el[k]=v};
  const attr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
  function paint(s,c){
    if(!refs){
      mount(main,level,s,{...context,...c});
      const one=id=>main.querySelector('[data-test="'+id+'"]');
      refs={doors:Array.from({length:5},(_,i)=>one('door'+(i+1))),truth:level.statements.map((_,i)=>[one('true'+i),one('false'+i)]),times:level.times.map(t=>one('time'+t)),feedback:one('feedback')};
    }
    refs.doors.forEach((button,i)=>{const active=s.door===i+1;selected(button,active);attr(button,'aria-pressed',String(active));prop(button.querySelector('.selected-key').style,'display',active?'':'none')});
    refs.truth.forEach(([a,b],i)=>{selected(a,s.truth[i]===true);selected(b,s.truth[i]===false)});
    refs.times.forEach((b,i)=>selected(b,s.time===level.times[i]));
    prop(refs.feedback,'textContent',c.solved?'نجحت!':c.error||c.notice||' ');
    for(const [name,value] of [['success',c.solved],['error',!!c.error]])if(refs.feedback.classList.contains(name)!==value)refs.feedback.classList.toggle(name,value);
  }
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const notice=error||(action.type==='hint'?model.hint(raw):action.type==='reset'?'بدأت محاولة جديدة.':'');
      paint(state.state,{notice,solved:state.won,error:state.error});
      // Presentation only. Do not replay selection motion on restore, reset,
      // duplicate picks or failed commands; leave the original final pose intact.
      const door=state.state.door,doc=main.ownerDocument;
      if(door!==priorDoor){
        keyMotion?.cancel();keyMotion=null;
        const key=refs.doors[door-1]?.querySelector('.selected-key');
        if(key&&action.type==='door'&&!error&&!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&
          !doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof key.animate==='function'){
          keyMotion=key.animate([{transform:'translateY(-4px) rotate(-7deg)',opacity:.65},
            {transform:'translateY(0) rotate(0)',opacity:1}],{duration:145,easing:'cubic-bezier(.2,.67,.32,1)'});
        }
        priorDoor=door;
      }
      main.dataset.solved=String(state.won);
      refs.feedback.dataset.phase=state.won?'success':error||state.error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){dead=true;keyMotion?.cancel();keyMotion=null;refs=undefined;for(const a of main.getAnimations({subtree:true}))a.cancel();main.replaceChildren()}
  };
}
