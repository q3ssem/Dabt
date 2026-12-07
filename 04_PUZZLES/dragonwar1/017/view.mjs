import {renderStable} from '../runtime.mjs';

export function createView({window, document, scope, send, assetBase, signal}) {
function paint(s,area,send){const d=s.definition;area.className='archive';area.replaceChildren();const intro=document.createElement('p');intro.className='rule';intro.textContent='سجل واحد دقيق كله. في كل سجل آخر حقيقة واحدة متغيّرة بالضبط. المس صورة المصدر لاختياره سليمًا، وعلّم الخانة المتغيّرة في بقية السجلات.';area.append(intro);
 const table=document.createElement('div');table.className='records';table.setAttribute('role','group');table.setAttribute('aria-label','خمسة مصادر وأربع حقائق لكل مصدر');const h=document.createElement('span');h.className='column-heading';h.textContent='المصدر';table.append(h);d.attributes.forEach(a=>{let e=document.createElement('span');e.className='column-heading';e.textContent=a.name;table.append(e)});
 d.rows.forEach((row,i)=>{const pick=document.createElement('button');pick.className='source'+(s.selected===i?' chosen':'');pick.dataset.action='source:'+i;pick.disabled=s.won;pick.setAttribute('aria-pressed',String(s.selected===i));pick.setAttribute('aria-label',d.sources[i]+(s.selected===i?'، أفترضه سليمًا':''));const icon=document.createElement('span');icon.className='record-icon';icon.style.backgroundPosition=(d.icons[i]%4)*100/3+'% '+Math.floor(d.icons[i]/4)*100/3+'%';const label=document.createElement('span');label.textContent=d.sources[i];pick.append(icon,label);table.append(pick);
 row.forEach((v,j)=>{const fact=document.createElement('button');fact.className='fact'+(s.marks[i]===j?' marked':'')+(s.selected===i?' proposed':'');fact.dataset.action='mark:'+i+':'+j;fact.disabled=s.won;fact.setAttribute('aria-pressed',String(s.marks[i]===j));fact.setAttribute('aria-label',d.sources[i]+'، '+d.attributes[j].name+': '+d.attributes[j].values[v]+(s.marks[i]===j?'، معلّمة كمتغيّرة':''));fact.textContent=d.attributes[j].values[v];table.append(fact)})});area.append(table);
 const preview=document.createElement('div');preview.className='source-preview';const which=s.selected??0;const image=document.createElement('span');image.className='record-icon';image.style.backgroundPosition=(d.icons[which]%4)*100/3+'% '+Math.floor(d.icons[which]/4)*100/3+'%';const caption=document.createElement('p');caption.textContent=d.sources[which]+(s.selected===null?' · معاينة المصادر':' · فرضية السجل السليم');preview.append(image,caption);area.prepend(preview);const guide=document.createElement('p');guide.className='archive-guide';guide.textContent=s.selected===null?'لم تختر سجلًا سليمًا بعد.':d.sources[s.selected]+': فرضية السجل السليم. علّمت '+s.marks.filter((m,i)=>i!==s.selected&&m!==null).length+' من أربعة اختلافات.';area.append(guide);
}

const area = document.querySelector('main');
scope.listen(area,'click',event=>{
 const b=event.target.closest('button[data-action]');if(!b||b.disabled)return;
 const [kind,i,j]=b.dataset.action.split(':');
 if(kind==='source')send({kind,index:Number(i)});
 if(kind==='mark')send({kind,row:Number(i),column:Number(j)});
});
const feedback = document.querySelector('#feedback');
const check = document.querySelector('#check');
const hint = document.querySelector('#hint');
for (const type of ['check', 'hint', 'reset']) {
  scope.listen(document.getElementById(type), 'click', () => send({ type }));
}
return {
  setState(raw, action, error) {
    const state = window.Engine.snapshot(raw);
    renderStable(area,stage=>paint(state,stage,send));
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
