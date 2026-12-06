export const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
export function sprite(file,index,cols,rows,w=48,h=48){return `<span class="sprite" style="width:${w}px;height:${h}px;background-image:url(${new URL("assets/"+file, import.meta.url)});background-size:${cols*100}% ${rows*100}%;background-position:${cols===1?0:index%cols*100/(cols-1)}% ${rows===1?0:Math.floor(index/cols)*100/(rows-1)}%"></span>`}
export function pitches(notes){return `<div class="pitch">${notes.map(n=>`<span style="height:${14+n*2}px">${n<0?'؟':ar(n)}</span>`).join('')}</div>`}
export function bind(main,send,signal){main.addEventListener('click',event=>{const b=event.target.closest('button[data-action]');if(!b||!main.contains(b))return;const [type,...args]=b.dataset.action.split(':');send({type,args:args.map(x=>/^\d+$/.test(x)?Number(x):x)})},{signal})}
export const button=(action,label,cls='',attrs='')=>`<button data-action="${action}" class="${cls}" ${attrs}>${label}</button>`;
