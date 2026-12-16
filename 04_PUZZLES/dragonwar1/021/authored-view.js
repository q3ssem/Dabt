import {bind,ar} from './ui.js';
import {song} from './engine.js';

const shells=['L03_scallop','L03_conch','L03_abalone','L03_nautilus','L03_cowrie'];

// W02 approved P40. Keep the authored click-to-sequence path below.
// Rows and the merged melody are both calculated by the existing engine.
export function render(main,s,assetURL,placed){
  main.__state=s;
  const doc=main.ownerDocument,win=doc.defaultView;
  const make=(tag,cls,text)=>{
    const e=doc.createElement(tag);
    e.className=cls;
    if(text!=null)e.textContent=text;
    return e;
  };
  const art=(role,cls)=>{
    const img=make('img',cls);
    img.dataset.artRole=role;img.alt='';img.draggable=false;
    img.src=assetURL('assets/w02-r18c/'+role+'.webp');
    return img;
  };
  const pitches=notes=>{
    const row=make('div','pitch');
    row.append(...notes.map(n=>make('span','',n<0?'؟':ar(n))));
    return row;
  };
  const control=(type,index,label,cls=type)=>{
    const b=make('button',cls);
    b.type='button';b.dataset.action=type+':'+index;
    b.dataset[type]=index;b.disabled=s.won;
    b.setAttribute('aria-label',label);
    return b;
  };
  const d=s.definition;
  const slots=song(s).map((notes,i)=>{
    const missing=i===d.missingSlot;
    const b=missing?make('div','slot'):control('slot',i,'موضع '+ar(i+1));
    b.dataset.slot=i;
    b.append(make('span','',ar(i+1)+(missing?' · مكسورة':'')),art('L02_seat','seat'));
    if(missing)b.append(art('L04_cracked','shell'));
    else if(s.slots[i]!==null)b.append(art(shells[s.slots[i]],'shell'));
    b.append(pitches(notes));
    return b;
  });
  main.querySelector('.slots').replaceChildren(...slots);
  if(placed!=null&&!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!win.matchMedia('(prefers-reduced-motion:reduce)').matches){
    slots[placed]?.querySelector('.shell')?.animate(
      [{transform:'translateY(-3px)',opacity:.7},{transform:'translateY(0)',opacity:1}],
      {duration:105}
    );
  }
  main.querySelector('.notes').replaceChildren(...Array.from({length:d.notes},(_,i)=>{
    const b=control('note',i,'نغمة '+ar(i));
    b.textContent=ar(i);b.setAttribute('aria-pressed',String(i===s.note));
    return b;
  }));
  main.querySelector('.inventory').replaceChildren(...d.fragments.map((notes,i)=>{
    const b=control('shell',i,'صدفة '+ar(i+1)+' نغماتها '+notes.map(ar).join(' '),'item');
    b.dataset.used=String(s.slots.includes(i));
    b.setAttribute('aria-pressed',String(s.selected===i));
    b.append(art('L04_focus','focus'),art(shells[i],'shell'),pitches(notes));
    return b;
  }));
  main.querySelector('#hint').disabled=s.won;
  main.querySelector('.reward')?.remove();
  if(s.won)main.append(art('L07_reward','reward'));
}

// Audio is triggered only by real user interaction, through the isolated sound service.
export function mount(main,send,signal){bind(main,a=>{if(a.type==='shell'){send(a);send({type:'sound',owner:'shell:'+a.args[0],notes:main.__state.definition.fragments[a.args[0]].map(v=>v*2)})}else if(a.type==='play'){send({type:'sound',owner:'play',notes:song(main.__state).flatMap((r,i)=>i?r.slice(1):r).map(v=>v<0?-1:v*2)})}else send(a)},signal)}
