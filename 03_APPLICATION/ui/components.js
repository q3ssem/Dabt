// R04.22 — shared UI components (TITAN). Chrome only: puzzles keep their own art and layout.
// Every factory returns a plain element styled by components.css (prefixed .ml-), using the
// design tokens (R04.23). Interactive parts meet the 44px target and carry accessible names.
const make=(doc,tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
export function createComponents(doc=document){
 const api={
  button({label,variant='primary',onPress,pressed,disabled=false,ariaLabel}){
   const b=make(doc,'button','ml-button ml-button--'+variant,label);b.type='button';b.disabled=disabled;
   if(ariaLabel)b.setAttribute('aria-label',ariaLabel);if(pressed!==undefined)b.setAttribute('aria-pressed',String(!!pressed));
   if(onPress)b.addEventListener('click',onPress);return b;
  },
  card({title,detail,number,onPress}){
   const c=onPress?api.button({label:'',variant:'card',onPress}):make(doc,'article','ml-card');
   if(onPress)c.className='ml-card ml-card--action';
   if(number!==undefined){const s=make(doc,'span','ml-card__number',String(number));s.setAttribute('aria-hidden','true');c.append(s);}
   c.append(make(doc,'strong','ml-card__title',title));if(detail)c.append(make(doc,'small','ml-card__detail',detail));return c;
  },
  toolbar(items,label){const t=make(doc,'div','ml-toolbar');t.setAttribute('role','toolbar');t.setAttribute('aria-label',label);t.append(...items);return t},
  status({text='',kind='info'}={}){const s=make(doc,'p','ml-status ml-status--'+kind,text);s.setAttribute('role',kind==='error'?'alert':'status');s.setAttribute('aria-live',kind==='error'?'assertive':'polite');return s},
  loading(label='جارٍ التحميل…'){const s=api.status({text:label});s.classList.add('ml-loading');s.setAttribute('aria-busy','true');return s},
  error(text){return api.status({text,kind:'error'})},
  success(text){return api.status({text,kind:'success'})},
  progress({value,max,label}){const p=make(doc,'div','ml-progress');p.setAttribute('role','progressbar');p.setAttribute('aria-valuemin','0');p.setAttribute('aria-valuemax',String(max));p.setAttribute('aria-valuenow',String(value));p.setAttribute('aria-label',label);const bar=make(doc,'span','ml-progress__bar');bar.style.inlineSize=(max?Math.round(100*value/max):0)+'%';p.append(bar);return p},
  hint({label='تلميح',remaining,onPress}){const b=api.button({label:remaining===undefined?label:`${label} (${remaining})`,variant:'quiet',onPress,disabled:remaining===0});b.classList.add('ml-hint');return b},
  choices({name,label,options,value,onChange}){
   const g=make(doc,'fieldset','ml-choices');g.append(make(doc,'legend','ml-choices__legend',label));
   for(const o of options){const l=make(doc,'label','ml-choice'),i=make(doc,'input');i.type='radio';i.name=name;i.value=o.value;i.checked=o.value===value;i.addEventListener('change',()=>onChange?.(o.value));l.append(i,make(doc,'span','',o.label));g.append(l);}
   return g;
  },
  // Native <dialog>: focus containment, Escape and inert background are provided by the browser.
  dialog({title,body,actions=[]}){
   const d=make(doc,'dialog','ml-dialog');const h=make(doc,'h2','ml-dialog__title',title);h.id='ml-dlg-'+Math.random().toString(36).slice(2,8);d.setAttribute('aria-labelledby',h.id);
   const content=make(doc,'div','ml-dialog__body');if(typeof body==='string')content.textContent=body;else if(body)content.append(body);
   const row=make(doc,'div','ml-dialog__actions');for(const a of actions)row.append(api.button({...a,onPress:()=>{a.onPress?.();d.close(a.value??'')}}));
   d.append(h,content,row);return d;
  }
 };
 return Object.freeze(api);
}
