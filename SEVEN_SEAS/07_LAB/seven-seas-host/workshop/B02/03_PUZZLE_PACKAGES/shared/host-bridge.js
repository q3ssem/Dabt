// Route all controls through host.dispatch; never bypass core checkpoints.
export function bindB02Controls(target,host,{onResult=()=>{}}={}){
 const listener=event=>{const button=event.target.closest?.('button');if(!button||!target.contains(button))return;const d=button.dataset;let a;if(d.act){a={type:d.act};for(const k of ['id','to','index','value'])if(k in d)a[k]=Number(d[k]);}else if(d.ui)a={type:'mode',value:Number(d.ui)};else for(const k of ['hint','undo','reset'])if(k in d){a={type:k};break;}if(a)onResult(host.dispatch(a),host.status?.());};target.addEventListener('click',listener);return()=>target.removeEventListener('click',listener);
}
