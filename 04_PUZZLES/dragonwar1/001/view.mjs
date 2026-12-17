export function createView({window,document,scope,initialState,send,tone,D8Audio,assetURL}){

const E=window.Engine,$=id=>document.getElementById(id),root=$('board'),key='mindlab/D8_R01/'+document.title,ar=n=>String(n).replace(/[0-9]/g,x=>'٠١٢٣٤٥٦٧٨٩'[+x]);
let s=initialState;function sound(win=false){tone(win?'success':'tap')}
function say(msg,kind='normal'){ $('status').textContent=msg;$('status').dataset.kind=kind; const guide=$('guide'),src=assetURL('assets/'+prefix+({error:'concerned',hint:'thinking',success:'success'}[kind]||'welcome')+'.png');if(guide.getAttribute('src')!==src)guide.src=src;}
function update(res,a={type:'restore'}){s=res.state;render();if(res.error)say(res.error,'error');else if(won())say(success,'success');else if(a.type==='hint')say(hint(),'hint');else if(full())say(failure,'error');else say(opening);}
const dispatch=send;
for(const a of ['undo','hint','reset'])$(a).addEventListener('click',()=>dispatch({type:a}));
const prefix='nuha_',won=()=>E.win(s.ends),full=()=>s.ends.length===5,opening='المس خانة نهاية المقطع التالي. يمكنك تغيير فرضيتك بالتراجع.',success='اكتملت الوصية! عثرت نهى على الكنز.',failure='المسار صالح للحركة، لكنه لا يطابق جميع القرائن. راجع وصية القرصان.';
function hint(){const e=s.ends,n=e.length;if(n>=5)return ['قارن أطوال المقطعين الأول والثالث، ثم الصف والعمود.','تأكد من أن المنعطفين الثاني والثالث يطابقان موضعي الصخرة والبئر.','احسب من نهاية المسار عدد الخطوات الأفقية والعمودية إلى كل معلم.'][s.hint-1];return ['رتب الأطوال أولًا؛ لا يلزم أن تبدأ بالأقصر.','المقطع الثاني ينتهي على صف الجمجمة، والثالث على عمود البئر. جرّب التفكير من هذين الشرطين.','الكنز يجب أن يقع على خط تساوي المسافتين؛ اختبر نهايات محتملة قبل اختيار المقاطع.'][s.hint-1];}
const cells=Array.from({length:36},(_,i)=>{let b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.setAttribute('aria-label','صف '+ar(Math.floor(i/6)+1)+'، عمود '+ar(i%6+1));b.addEventListener('click',()=>dispatch({type:'pick',cell:i}));root.append(b);return b});
function render(){let a=E.analyze(s.ends),visited=new Set(a.cells),left=E.lengths.slice();a.steps.forEach(n=>left.splice(left.indexOf(n),1));const lengths=$('lengths'),tokens=document.createElement('bdi');tokens.dir='ltr';tokens.className='r13-length-tokens';tokens.textContent=left.map(ar).join(' · ')||'—';lengths.replaceChildren(document.createTextNode('الأطوال المتبقية: '),tokens);$('progress').textContent=ar(s.ends.length)+' / ٥';cells.forEach((b,i)=>{b.className='cell'+(visited.has(i)?' path':'')+(s.ends.includes(i)?' end':'')+(i===E.START?' start':'');b.disabled=won();const landmark=({[E.START]:'moss_cave.png',[E.SKULL]:'skull_rock.png',[E.WELL]:'stone_well.png'}[i]);let staticArt=b.querySelector('.landmark'),treasure=b.querySelector('.treasure'),label=b.querySelector('.num');
if(landmark&&!staticArt){staticArt=document.createElement('img');staticArt.className='landmark';staticArt.src=assetURL('assets/'+landmark);staticArt.alt='';b.append(staticArt);}
if(!treasure){treasure=document.createElement('img');treasure.className='treasure';treasure.src=assetURL('assets/treasure_chest.png');treasure.alt='';b.append(treasure);}
const found=won()&&i===s.ends.at(-1);if(staticArt)staticArt.style.display=found?'none':'';treasure.style.display=found?'':'none';
if(!label){label=document.createElement('span');label.className='num';b.append(label);}
const index=s.ends.indexOf(i);label.style.display=index>=0&&!found?'':'none';label.textContent=index>=0?ar(index+1):'';});$('undo').disabled=won()||!s.ends.length;$('hint').disabled=won();}
render();say(won()?success:full()?failure:opening,won()?'success':full()?'error':'normal');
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
const image=document.createElement('img');image.src=assetURL('assets/coastal-lighthouse-r03.png');image.alt='منارة ساحلية للاتجاه';image.className='coastal-landmark';main.querySelector('.island').append(image);
}
});

return {setState:(v,a,error)=>update({state:v,error},a),getState:()=>s,dispose(){}};

}