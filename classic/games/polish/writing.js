/* Turn list entry into an item editor while preserving the original textarea
   as the canonical input for the existing list engine and saved progress. */
(() => {
 const id=new URLSearchParams(location.search).get('game'),stage=document.getElementById('stage');
 if(id!=='mylist')return;
 function enhance(){
  const textarea=stage.querySelector('#ml-in');if(!textarea||textarea.dataset.enhanced)return;
  textarea.dataset.enhanced='true';
  const editor=document.createElement('section');editor.className='list-editor';
  editor.innerHTML='<label for="list-item">أضف عنصرًا إلى قائمتك</label><div class="list-entry"><input id="list-item" type="text" maxlength="120" placeholder="مثل: خبز" autocomplete="off"><button type="button" id="list-add">إضافة</button></div><p class="list-count" role="status"></p><ol class="list-chips" aria-label="عناصر قائمتك"></ol>';
  textarea.after(editor);textarea.hidden=true;stage.querySelector('label[for="ml-in"]')?.setAttribute('hidden','');
  const input=editor.querySelector('input'),tray=editor.querySelector('ol'),count=editor.querySelector('.list-count');
  let items=textarea.value.split('\n').map(x=>x.trim()).filter(Boolean);
  function render(){
   textarea.value=items.join('\n');tray.replaceChildren();count.textContent=items.length+' من 9 عناصر — تحتاج ثلاثة على الأقل';
   for(const [i,item] of items.entries()){
    const li=document.createElement('li'),label=document.createElement('span'),remove=document.createElement('button');
    label.textContent=item;remove.type='button';remove.textContent='حذف';remove.setAttribute('aria-label','حذف '+item);
    remove.onclick=()=>{items.splice(i,1);render();input.focus();};li.append(label,remove);tray.append(li);
   }
  }
  function add(raw){
   const values=(typeof raw==='string'?raw:input.value).split(/[\n\r]+/).map(x=>x.trim()).filter(Boolean);
   if(!values.length){count.textContent='اكتب عنصرًا لإضافته.';input.focus();return;}
   if(items.length+values.length>9){count.textContent='الحد الأقصى تسعة عناصر.';return;}
   if(new Set([...items,...values]).size!==items.length+values.length){count.textContent='هذا العنصر موجود بالفعل؛ أضف عنصرًا مختلفًا.';return;}
   items.push(...values);input.value='';render();input.focus();
  }
  editor.querySelector('#list-add').onclick=add;
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add();}};
  input.addEventListener('paste',e=>{const text=e.clipboardData?.getData('text');if(text?.includes('\n')){e.preventDefault();add(text);}});
  render();
 }
 const observer=new MutationObserver(enhance);observer.observe(stage,{childList:true,subtree:true});
 addEventListener('pagehide',()=>observer.disconnect(),{once:true});enhance();
})();
