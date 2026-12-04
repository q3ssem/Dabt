import {shape,cells} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, send, assetBase}) {
const el=(tag,cls='',text='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
function img(src,cls='',alt=''){let e=el('img',cls);e.src=assetBase+'assets/'+src;e.alt=alt;e.draggable=false;return e}
function btn(label,id,action,ctx,cls=''){let e=el('button',cls,label);e.type='button';e.dataset.test=id;e.addEventListener('click',()=>ctx.dispatch(action));return e}
function section(root,cls){let e=el('section',cls);root.append(e);return e}
function header(root,L,c,rule){let h=section(root,'head');let info=el('div','intro');info.append(el('div','eyebrow','مختبر العقل · المستوى العميق'),el('h1','',L.title),el('p','rule',rule));h.append(info,img(L.leader+'_full.png','hero','الشخصية القائدة'));let tools=section(root,'tools');tools.append(btn('تلميح','hint',{type:'hint'},c),btn('إعادة','reset',{type:'reset'},c),btn(c.muted?'الصوت مغلق':'الصوت يعمل','mute',{type:'mute'},c));}
function footer(root,c){let e=section(root,'feedback');e.setAttribute('role','status');e.dataset.test='feedback';e.textContent=c.solved?'نجحت!':c.error||c.notice||' ';e.classList.toggle('success',c.solved);e.classList.toggle('error',!!c.error);}
const k=p=>p.join(',');
function tile(p,j){let e=el('span','tile ceramic');const col={ochre:0,cobalt:1,crimson:2}[p.color];e.style.backgroundImage=`url(${assetBase}assets/ceramic-astra2.png)`;e.style.backgroundPosition=(col*50)+'% '+(j===0?0:100)+'%';return e}
function preview(p,r){let sh=shape(p,r);let e=el('div','piecepreview');e.style.gridTemplateColumns=`repeat(${1+Math.max(...sh.map(p=>p[0]))},1fr)`;e.style.gridTemplateRows=`repeat(${1+Math.max(...sh.map(p=>p[1]))},1fr)`;sh.forEach(([x,y],j)=>{let im=tile(p,j);im.style.gridColumn=x+1;im.style.gridRow=y+1;e.append(im)});return e}
function render(root,L,s,c){root.replaceChildren();header(root,L,c,'املأ التجاويف بكل القطع. التاء الذهبية تغطي الختم؛ اختر القطعة ودوّرها ثم المس أو اسحب إلى موضع زاويتها العليا اليسرى.');let board=section(root,'board');board.dir='ltr';let occ=new Map();s.placed.forEach((p,i)=>{if(p)cells(L,i,p).forEach((cell,j)=>occ.set(k(cell),[i,j]))});for(let y=0;y<L.size;y++)for(let x=0;x<L.size;x++){let id=k([x,y]),o=occ.get(id),open=L.open.some(p=>k(p)===id);let b=btn('',`cell-${x}-${y}`,o&&s.selected===null?{type:'select',i:o[0]}:{type:'place',x,y},c,'cell');const helper=!open&&s.selected!==null;b.disabled=(!open&&!helper)||c.solved;if(helper)b.classList.add('helper-anchor');b.setAttribute('aria-label',`خانة ${x+1}، ${y+1}${helper?'، موضع ارتكاز مساعد':''}`);b.append(img(open?'cell_recess_slot.png':'cell_blocked_stone.png'));if(o)b.append(tile(L.pieces[o[0]],o[1]));if(id===k(L.anchor)){let a=el('span','anchor','✦');b.append(a)}board.append(b)}let tray=section(root,'tray');tray.dir='ltr';L.pieces.forEach((p,i)=>{let b=btn('',`piece${i}`,{type:'select',i},c,'piece');let start=null;b.style.touchAction='none';b.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)});b.addEventListener('pointercancel',()=>start=null);b.addEventListener('pointerup',e=>{if(!start)return;let moved=Math.hypot(e.clientX-start[0],e.clientY-start[1])>12;start=null;if(!moved)return;let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-test^=cell-]');if(target&&!target.disabled){let [,x,y]=target.dataset.test.split('-');c.dispatch({type:'select',i});c.dispatch({type:'place',x:Number(x),y:Number(y)})}});b.classList.toggle('selected',s.selected===i);b.classList.toggle('placed',!!s.placed[i]);b.addEventListener('dblclick',()=>{if(!c.solved){if(s.selected!==i)c.dispatch({type:'select',i});c.dispatch({type:'rotate'})}});b.setAttribute('aria-label',`قطعة ${i+1}`);b.append(preview(p,s.rot[i]),el('span','',String(i+1)));tray.append(b)});let rotate=section(root,'rotate');let b=btn('↻ تدوير القطعة','rotate',{type:'rotate'},c);b.disabled=s.selected===null||c.solved;rotate.append(b);footer(root,c)}

  const main = document.querySelector('main');
  const model = window.Engine;
  return {
    setState(raw, action, error) {
      for (const animation of main.getAnimations({subtree:true})) animation.cancel();
      const state = model.snapshot(raw);
      const notice = error || (action.type === 'hint' ? model.hint(raw) : action.type === 'reset' ? 'بدأت محاولة جديدة.' : '');
      render(main, level, state.state, {notice, muted:true, solved:state.won, error:state.error, dispatch:send});
      main.dataset.solved = String(state.won);
      const feedback = main.querySelector('[data-test=feedback]');
      feedback.dataset.phase = state.won ? 'success' : error || state.error ? 'error' : action.type === 'hint' ? 'hint' : 'interact';
    },
    dispose() {
      for (const animation of main.getAnimations({subtree:true})) animation.cancel();
      main.replaceChildren();
    }
  };
}
