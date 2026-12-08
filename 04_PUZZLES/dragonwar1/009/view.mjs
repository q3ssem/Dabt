export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
const E=window.Engine;let state=initialState;const {N,traces,water,config,at}=E;
function mountCommon(root,e,draw,initial,success){
 const q=id=>root.querySelector('#'+id),on=(el,type,fn)=>scope.listen(el,type,fn);
 function render(a={type:'restore'},error){draw(e.snapshot());let won=e.isSolved();q('status').textContent=error|| (won?success:a.type==='hint'?e.hint(a.hintCount):initial);q('status').dataset.kind=error?'error':won?'success':a.type==='hint'?'hint':'info';q('save').textContent='';q('hint').disabled=won;}
 const act=send;on(q('hint'),'click',()=>act({type:'hint'}));on(q('reset'),'click',()=>act({type:'reset'}));q('mute').remove();
 function board(el,fn){let start=null,drag=false;on(el,'pointerdown',ev=>{const b=ev.target.closest('[data-cell]');if(!b||b.disabled)return;start={x:ev.clientX,y:ev.clientY};drag=false});on(el,'pointerup',ev=>{if(!start)return;if(Math.hypot(ev.clientX-start.x,ev.clientY-start.y)>15){const b=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-cell]');if(b&&!b.disabled){drag=true;fn(+b.dataset.cell)}}start=null});on(el,'pointercancel',()=>{start=null;drag=false});on(el,'click',ev=>{const b=ev.target.closest('[data-cell]');if(b&&!b.disabled&&!drag)fn(+b.dataset.cell);drag=false});}
 render();return {on,act,board,setState(v,a,error){state=v;render(a,error)},dispose(){}};
 }


function mount(root){const e={snapshot:()=>E.snapshot(state),isSolved:()=>E.won(state),serialize:()=>state,hint:stage=>E.hint(state,stage)},labels=['أ','ب','ج'],habits={bounce:'يرتدّ',orbit:'يدور',pond:'نحو الماء'},colors=['#8b4b38','#315e72','#5c663b'];root.innerHTML=`<header><h1>عادات العمالقة</h1><div class="toolbar"><button id="hint">تلميح</button><button id="reset">إعادة</button><button id="mute">صوت</button></div></header><div class="lead"><img class="hero-img" src="${assetBase}assets/leader.png" alt="ورد"><p class="brief">ثلاثة عمالقة، ولكل منهم عادة مختلفة. توقّعي موضع كل منهم بعد حركتين من أثره الثاني.</p></div><p class="clues">شاهدان: أ وب في الصف نفسه، وأ وج في العمود نفسه. لا يشترك اثنان في خانة النهاية.</p><div class="tabs" id="tabs"></div><div class="board" data-size="6" id="board" aria-label="خريطة الآثار"></div><div class="habits" id="habits"></div><p class="caption" id="rule"></p><div class="utility"><button id="check">تحققي من التوقعات الثلاثة</button><span id="count"></span></div><div class="status" id="status" role="status" aria-live="polite"></div><div class="save-note" id="save"></div>`;
const q=id=>root.querySelector('#'+id),buttons=[],tabs=[],hs=[];for(let i=0;i<3;i++){let b=document.createElement('button');b.dataset.giant=i;b.textContent='العملاق '+labels[i];q('tabs').append(b);tabs.push(b);}for(let i=0;i<36;i++){let b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.setAttribute('aria-label',`صف ${Math.floor(i/6)+1} عمود ${i%6+1}`);q('board').append(b);buttons.push(b);}for(const [k,v] of Object.entries(habits)){let b=document.createElement('button');b.dataset.habit=k;b.textContent=v;q('habits').append(b);hs.push(b);}const rules={bounce:'يسير في خط ثابت (قد يكون قطريًا)، ويرتد عند الحافة.',orbit:'يدور حول مركز ثابت، ثماني خانات حوله، باتجاه واحد.',pond:'يتجه نحو البركة أفقيًا أولاً ثم عموديًا؛ يبقى فيها عند الوصول.'};
let lastActive=null;const doc=root.ownerDocument;const allow=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
function draw(s){const changed=lastActive!==null&&lastActive!==s.active;lastActive=s.active;tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===s.active));b.textContent='العملاق '+labels[i]+(s.entries[i].type&&s.entries[i].cell!==null?' ✓':'');});hs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.habit===s.entries[s.active].type)));q('rule').textContent=rules[s.entries[s.active].type]??'اختر عادة لتقرأ قاعدتها؛ الاختيار لا يكشف صحتها.';q('count').textContent=`${s.entries.filter(x=>x.type&&x.cell!==null).length} / ٣`;buttons.forEach((b,k)=>{
 b.classList.toggle('selected',s.entries[s.active].cell===k);b.disabled=s.confirmed;
 if(k===water&&!b.querySelector('.pond-art')){const im=document.createElement('img');im.src=assetBase+'assets/pond.png';im.alt='بركة';im.className='pond-art';b.append(im);}
 const t=traces[s.active].indexOf(k);
 if(traces.some(trace=>trace.includes(k))){
   let pair=b.querySelector('.foot-pair'),z=b.querySelector('.mark');
   if(!pair){pair=document.createElement('span');pair.className='foot-pair';for(let foot=0;foot<2;foot++){const im=document.createElement('img');im.src=assetBase+'assets/wide-foot.png';im.alt='';im.className='foot '+(foot?'right':'left');pair.append(im)}b.append(pair);z=document.createElement('span');z.className='mark';b.append(z);}
   pair.className='foot-pair '+(t===0?'first':'second');pair.style.display=t<0?'none':'';pair.firstElementChild.alt=t===0?'الأثر الأول':t===1?'الأثر الثاني':'';
   z.style.display=t<0?'none':'';z.textContent=t<0?'':labels[s.active]+' · '+(t===0?'١':'٢');z.style.color=colors[s.active];if(changed){for(const effect of pair.getAnimations())effect.cancel();if(t>=0&&allow()&&typeof pair.animate==='function')pair.animate([{opacity:.38,scale:'.92'},{opacity:1,scale:'1'}],{duration:180,delay:t*55,easing:'ease-out',fill:'backwards'});}
 }
 s.entries.forEach((v,i)=>{let z=b.querySelector('.tag[data-giant-tag="'+i+'"]');if(!z){z=document.createElement('span');z.className='tag';z.dataset.giantTag=i;z.textContent=labels[i];z.style.color=colors[i];z.style.transform='translateX('+i*12+'px)';b.append(z);}z.style.display=v.cell===k?'':'none';});
});q('check').disabled=s.confirmed;}
const c=mountCommon(root,e,draw,'حددي عادة وموقع كل عملاق؛ ثم تحققي منها معًا.','أحسنتِ! اتضحت عادات العمالقة الثلاثة.');tabs.forEach((b,i)=>c.on(b,'click',()=>c.act({type:'active',i})));hs.forEach(b=>c.on(b,'click',()=>c.act({type:'habit',value:b.dataset.habit})));c.on(q('check'),'click',()=>c.act({type:'check'}));c.board(q('board'),v=>c.act({type:'cell',value:v}));scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)for(const a of root.getAnimations({subtree:true}))a.cancel()});return {...c,dispose(){for(const a of root.getAnimations({subtree:true}))a.cancel();c.dispose()}};}


const mountedView=mount(document.querySelector('#app'));

window.MindlabSound={muted:true};
document.addEventListener('DOMContentLoaded',()=>{
const main=document.querySelector('main');if(!main)return;
const number=document.body.dataset.target;
const header=main.querySelector('header'),status=main.querySelector('#status,.status');
let tools=main.querySelector(':scope > .tools,:scope > .actions,:scope > footer');
if(!tools){tools=document.createElement('div');tools.className='target-tools';main.append(tools)}
if(number==='005'){const submit=main.querySelector('#submit');tools.prepend(submit);tools.querySelector('span')?.remove();}
const rules=header?.querySelector('.rules');if(rules)header.after(rules);
header?.querySelector('.eyebrow,small,.brand')?.remove();
const content=document.createElement('div');content.className='play-content';content.tabIndex=0;content.setAttribute('aria-label','لوحة اللعب والقرائن');
for(const child of [...main.children])if(child!==header&&child!==status&&child!==tools)content.append(child);
main.replaceChildren(...[header,content,status,tools].filter(Boolean));
if(['009','010'].includes(number))main.classList.add('compact-header');
if(!main.querySelector('#mute,#sound')){
const b=document.createElement('button');b.id='sound';b.type='button';b.textContent='صامت';b.setAttribute('aria-pressed','true');
b.addEventListener('click',()=>{window.MindlabSound.muted=!window.MindlabSound.muted;window.D8Audio?.setMuted(window.MindlabSound.muted);b.textContent=window.MindlabSound.muted?'صامت':'صوت';b.setAttribute('aria-pressed',String(window.MindlabSound.muted));window.dispatchEvent(new Event('mindlab-mute'))});tools.append(b);
}
window.D8Audio?.setMuted(true);
const mute=main.querySelector('#mute');if(mute&&!['009','010'].includes(number)){mute.textContent='صامت';mute.setAttribute('aria-pressed','true')}
if(number==='001'){
const image=document.createElement('img');image.src=assetBase+'assets/coastal-lighthouse-r03.png';image.alt='منارة ساحلية للاتجاه';image.className='coastal-landmark';main.querySelector('.island').append(image);
}
});
return mountedView;
}