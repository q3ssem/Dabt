import {renderStable} from '../runtime.mjs';
import level from './definition.mjs';

export function createView({window, document, send, assetBase}) {
const el=(tag,cls='',text='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
function img(src,cls='',alt=''){let e=el('img',cls);e.src=assetBase+'assets/'+src;e.alt=alt;e.draggable=false;return e}
function btn(label,id,action,ctx,cls=''){let e=el('button',cls,label);e.type='button';e.dataset.test=id;return e}
function section(root,cls){let e=el('section',cls);root.append(e);return e}
function header(root,L,c,rule){let h=section(root,'head');let info=el('div','intro');info.append(el('div','eyebrow','مختبر العقل · المستوى العميق'),el('h1','',L.title),el('p','rule',rule));h.append(info,img(L.leader+'_full.png','hero','الشخصية القائدة'));let tools=section(root,'tools');tools.append(btn('تلميح','hint',{type:'hint'},c),btn('إعادة','reset',{type:'reset'},c),btn(c.muted?'صامت':'صوت','mute',{type:'mute'},c));}
function footer(root,c){let e=section(root,'feedback');e.setAttribute('role','status');e.dataset.test='feedback';e.textContent=c.solved?'نجحت!':c.error||c.notice||' ';e.classList.toggle('success',c.solved);e.classList.toggle('error',!!c.error);}
function render(root,L,s,c){root.replaceChildren();header(root,L,c,'استنتج أربعة أرقام مختلفة من النقوش، ثم المس القفل لفتحه.');let lock=section(root,'lock');let b=btn('','check',{type:'check'},c,'lockbutton');b.setAttribute('aria-label','فتح القفل');b.disabled=c.solved;const closed=img('lock_4_closed.png','lockart'),opened=img('lock_4_open.png','lockart');closed.style.display=c.solved?'none':'';opened.style.display=c.solved?'':'none';b.append(closed,opened);let code=el('div','code');code.dir='ltr';code.setAttribute('aria-label','الرمز المدخل');for(let i=0;i<L.digits;i++)code.append(el('span','digit'+(i===s.code.length&&!c.solved?' current':''),String(s.code[i]??'–')));b.append(code);lock.append(b);let table=section(root,'clues');let head=el('div','cluerow labels');head.append(el('span','','النقش'),el('span','','في موضعه'),el('span','','غير موضعه'));table.append(head);L.clues.forEach(x=>{let row=el('div','cluerow');let n=el('span','cluenum',x.g.join(' '));n.dir='ltr';row.append(n,el('span','',String(x.fb[0])),el('span','',String(x.fb[1])));table.append(row)});let content=el('div','lock-content');content.tabIndex=0;content.setAttribute('aria-label','القفل ونقوش الأدلة');content.append(lock,table);root.append(content);let pad=section(root,'pad');pad.dir='ltr';for(let i=1;i<=9;i++){let b=btn(String(i),'digit'+i,{type:'digit',value:i},c);b.disabled=s.code.includes(i)||c.solved;pad.append(b)}pad.append(btn('⌫','erase',{type:'erase'},c),btn('0','digit0',{type:'digit',value:0},c),el('span','lock-invite','المس القفل لفتحه'));pad.querySelector('[data-test=erase]').disabled=!s.code.length||c.solved;pad.querySelector('[data-test=digit0]').disabled=s.code.includes(0)||c.solved;root.querySelector('[data-test=mute]').setAttribute('aria-pressed',String(!c.muted));footer(root,c)}

  const main = document.querySelector('main');
main.addEventListener('click',e=>{const b=e.target.closest('button[data-test]');if(!b||b.disabled)return;const type=b.dataset.test;if(/^digit\d$/.test(type))send({type:'digit',value:Number(type.slice(5))});else if(['hint','reset','erase','check'].includes(type))send({type});});
  const model = window.Engine;
  return {
    setState(raw, action, error) {
      for (const animation of main.getAnimations({subtree:true})) animation.cancel();
      const state = model.snapshot(raw);
      const notice = error || (action.type === 'hint' ? model.hint(raw) : action.type === 'reset' ? 'بدأت محاولة جديدة.' : '');
      renderStable(main,stage=>render(stage, level, state.state, {notice, muted:true, solved:state.won, error:state.error, dispatch:send}));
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
