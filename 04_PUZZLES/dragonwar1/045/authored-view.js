const paths={"L01_BACKGROUND": "assets/experience/art/L01_BACKGROUND.webp", "bustA": "assets/w02-organic-r04/seer.png", "bustB": "assets/w02-organic-r04/jester.png", "bustC": "assets/w02-organic-r04/sailor.png", "door": "assets/w02-organic-r04/door_closed.png", "door_open": "assets/w02-organic-r04/door_open_frame.png", "empty": "assets/w02-organic-r04/seal_unset.png", "guardian_crocodile": "assets/w02-organic-r04/crocodile.png", "guardian_owl": "assets/w02-organic-r04/owl.png", "key": "assets/w02-royal/key.webp", "lie": "assets/w02-organic-r04/seal_false.png", "tablet": "assets/w02-royal/tablet.webp", "truth": "assets/w02-organic-r04/seal_true.png", "ward": "assets/w02-royal/ward.webp"};
const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
const imgs=['bustA','guardian_owl','bustB','bustC','guardian_crocodile'],names=['العراف','البومة','المهرّج','الملاح','التمساح'],states=['غير محدد','صادق','كاذب'];
function statement(c){let n=ar(c.a+1),m=ar((c.b??0)+1);switch(c.type){case'door':return `المفتاح للباب ${n}`;case'notDoor':return `ليس الباب ${n}`;case'either':return `الباب ${n} أو ${m}`;case'truth':return `التمثال ${n} صادق`;case'lie':return `التمثال ${n} كاذب`;case'same':return `${n} و${m} متفقان في الصدق`;case'different':return `${n} و${m} مختلفان في الصدق`;case'count':return `عدد الكاذبين ${ar(c.a)}`}}

export function render(root,level,state,ui){
 const document=root.ownerDocument, $=s=>root.querySelector(s);
 const A=ui.art??=Object.fromEntries(Object.entries(paths).map(([k,v])=>[k,ui.assetURL(v)]));
 const motion=()=>!document.hidden&&document.documentElement.dataset.motion!=='reduce'&&!document.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
 const confirmed=state.solved&&state.verification==='success';
 if(!$('#doors').childElementCount){
for(let i=0;i<level.doors;i++){let b=document.createElement('button');b.className='door';b.dataset.i=i;b.setAttribute('aria-label','الباب '+ar(i+1));b.innerHTML=`<img class="art" src="${A.door}" alt=""><span class="num">${ar(i+1)}</span><img class="key" src="${A.key}" alt="المفتاح" hidden>`;b.dataset.door=i;$('#doors').append(b)}
for(let i=0;i<level.claims.length;i++){let r=document.createElement('div');r.className='row';r.innerHTML=`<div class="bust"><img src="${A[imgs[i]]}" alt=""><small>${ar(i+1)} · ${names[i]}</small></div><div class="clue"><span>${statement(level.claims[i])}</span></div><button class="stamp" data-i="${i}"><img src="${A.empty}" alt=""><span class="question">؟</span><b>غير محدد</b></button>`;let b=r.querySelector('button');b.dataset.truth=i;$('#rows').append(r)}
}
const s=state;root.querySelectorAll('.door').forEach((b,i)=>{let sel=s.door===i;b.setAttribute('aria-pressed',String(sel));b.disabled=s.solved;b.querySelector('.key').hidden=!sel||confirmed;const opened=confirmed&&sel;const art=b.querySelector('.art');const wasOpen=b.dataset.open==='true';b.dataset.open=String(opened);art.src=opened?A.door_open:A.door;art.alt=opened?'الباب المفتوح':'';b.querySelector('.num').style.visibility=opened?'hidden':'visible';if(opened&&!wasOpen&&motion())art.animate([{opacity:.35},{opacity:1}],{duration:220});let win=b.querySelector('.wonLabel');if(confirmed&&sel&&!win){let n=document.createElement('span');n.className='wonLabel';n.textContent='الباب الصحيح';b.append(n)}else if(win&&(!confirmed||!sel))win.remove()});root.querySelectorAll('.stamp').forEach((b,i)=>{let v=s.truth[i];b.dataset.v=v;b.querySelector('img').src=A[['empty','truth','lie'][v]];b.querySelector('b').textContent=states[v];b.setAttribute('aria-label',`التمثال ${ar(i+1)}، ${statement(level.claims[i])}، ${states[v]}`);b.disabled=s.solved});$('#hint').disabled=s.solved;$('#verify').disabled=confirmed;
 const text=$('#message');text.dataset.kind=ui.status;text.textContent=ui.message?.trim()||'ابدأ باختيار الباب وصنّف أقوال الحراس.';
 if(motion()&&ui.action&&!confirmed){
  const {type,i}=ui.action;
  const e=type==='door'?root.querySelectorAll('.door .key')[i]:type==='truth'?root.querySelectorAll('.stamp img')[i]:null;
  if(e){for(const a of e.getAnimations())a.cancel();e.animate(type==='door'?[{opacity:.4,translate:'0 -8px'},{opacity:1,translate:'0 0'}]:[{transform:'scale(1.07)'},{transform:'scale(1)'}],{duration:type==='door'?170:75})}
 }
}

