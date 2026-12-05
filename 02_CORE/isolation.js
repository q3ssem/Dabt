// R04.13 — fault and style isolation (TITAN).
// - lintPackageCss: a package stylesheet may not style the page outside its own root.
// - mountIsolated: one shadow root per session; nothing is appended outside target.
// - createFaultBoundary: an engine exception never propagates into the app shell; the
//   session moves to FAULTED, shows a recovery panel inside its own root and can only exit
//   or retry. Errors are recorded, not hidden.
const GLOBAL=/(^|[\s,>+~(])(?::root|html|body)(?=$|[\s,.:#[>+~{)])/i;
// mode 'light': stylesheet shares the document (strict). mode 'shadow': stylesheet lives in the
// session's shadow root, where * and element selectors cannot leak; :root/html/body would be
// silently ineffective there, so they are still reported for the adapter to rewrite to :host.
export function lintPackageCss(css,{mode='light'}={}){
 const findings=[];
 const text=String(css).replace(/\/\*[\s\S]*?\*\//g,'');
 for(const m of text.matchAll(/@import\s+([^;]+);/gi))if(/(?:https?:)?\/\//i.test(m[1]))findings.push({rule:'external-import',detail:m[1].trim()});
 let depth=0,selector='',inKeyframes=0;
 for(const ch of text){
  if(ch==='{'){const s=selector.trim();
   if(/^@(?:-webkit-)?keyframes/i.test(s))inKeyframes=depth+1;
   else if(!s.startsWith('@')&&!(inKeyframes&&depth>=inKeyframes)){
    for(const part of s.split(',').map(x=>x.trim()).filter(Boolean)){
     if(GLOBAL.test(part))findings.push({rule:'global-selector',detail:part});
     else if(mode==='light'&&(part==='*'||/^\*\s*[^,]*$/.test(part)&&!part.startsWith('*:')))findings.push({rule:'universal-selector',detail:part});
    }
   }
   depth++;selector='';continue;}
  if(ch==='}'){depth=Math.max(0,depth-1);if(inKeyframes&&depth<inKeyframes)inKeyframes=0;selector='';continue;}
  if(ch===';'&&depth===0){selector='';continue;}
  selector+=ch;
 }
 return {pass:findings.length===0,findings};
}

export function mountIsolated(target,{css=''}={}){
 if(!target?.attachShadow)throw Error('target cannot host an isolated root');
 const root=target.shadowRoot??target.attachShadow({mode:'open'});
 root.replaceChildren();
 if(css){const st=target.ownerDocument.createElement('style');st.textContent=css;root.append(st);}
 const body=target.ownerDocument.createElement('div');body.className='session-body';root.append(body);
 return Object.freeze({root,body,dispose(){root.replaceChildren();}});
}

export function createFaultBoundary({target,onFault=()=>{},labels={title:'تعذر تشغيل هذا اللغز',retry:'إعادة المحاولة',exit:'العودة'}}={}){
 let state='OK';const faults=[];
 function panel(actions){
  const doc=target.ownerDocument,box=doc.createElement('section');box.className='fault-recovery';box.setAttribute('role','alert');
  const h=doc.createElement('p');h.textContent=labels.title;box.append(h);
  for(const [label,fn] of [[labels.retry,actions.retry],[labels.exit,actions.exit]]){if(!fn)continue;const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;box.append(b);}
  (target.shadowRoot??target).append(box);return box;
 }
 return Object.freeze({
  get state(){return state},faults:()=>faults.slice(),
  // Wrap a call into engine code. Returns {ok,value} or {ok:false} after recording the fault.
  run(stage,fn,actions={}){
   if(state==='FAULTED')return {ok:false,reason:'faulted'};
   try{const value=fn();if(value&&typeof value.then==='function')return {ok:true,value:value.catch(e=>{fault(stage,e,actions);throw e})};return {ok:true,value};}
   catch(e){fault(stage,e,actions);return {ok:false,reason:'fault'};}
  },
  reset(){state='OK';}
 });
 function fault(stage,error,actions){
  state='FAULTED';const record={stage,message:String(error?.message||error),at:Date.now()};faults.push(record);
  try{onFault(record)}catch{}
  try{panel(actions)}catch{}
 }
}
