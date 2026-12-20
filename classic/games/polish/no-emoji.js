/* Keep raw stimulus identity in textContent for legacy answer matching. Render
   authored artwork, never system emoji. User-entered text is left intact. */
(() => {
  const normalize = s => s.replace(/\ufe0f/g, '');
  const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {'🛰':'مسبار','🗼':'منارة','🧭':'بوصلة','📖':'كتاب','✏':'قلم','✎':'قلم','🪙':'عملة','🎒':'حقيبة','📒':'دفتر','🔤':'حروف','🏠':'منزل','❄':'ثلج','☁':'سحاب','🌸':'زهرة','🐇':'أرنب','🚢':'سفينة','🏜':'صحراء','🪷':'زهرة مائية','🌾':'قمح','🌱':'نبتة','🐒':'قرد','🦅':'نسر','🐍':'ثعبان','🐋':'حوت','🐬':'دلفين','🐊':'تمساح','🦉':'بومة','💬':'حديث','🌬':'رياح','🤝':'تعاون','⚖':'ميزان','🏫':'مدرسة','🕊':'حمامة','🪑':'كرسي','📄':'ورقة','🤔':'تفكير','🌰':'بذرة','💧':'ماء','🍃':'ورقة شجر','🌧':'مطر','♨':'بخار','🏞':'وادٍ','💨':'هواء','🛍':'تسوق','🧱':'طوب','🌉':'جسر','💛':'قلب','😀':'سعيد','😢':'حزين','😠':'غاضب','😨':'خائف','😲':'متفاجئ','✓':'صحيح','✗':'خطأ','★':'نجمة','☆':'نجمة'};
  const segments = new Intl.Segmenter('ar', {granularity:'grapheme'});
  const emoji = /\p{Extended_Pictographic}|[★☆✓✗]/u;
  const old = LA.token;
  const paths={'✓':['صحيح','m5 12 4 4L19 6'],'✗':['خطأ','m6 6 12 12M18 6 6 18'],'▶':['يمين','M8 5l12 7-12 7Z'],'◀':['يسار','M16 5 4 12l12 7Z'],'⏸':['الإيقاف المؤقت','M7 5h3v14H7ZM14 5h3v14h-3Z'],'★':['نجمة','m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9Z'],'☆':['نجمة','m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9Z']};
  const names={rock:'صخرة',rockplain:'صخرة',car:'سيارة',box:'صندوق',plane:'طائرة',door:'باب',rocket:'صاروخ',eye:'عين',boat:'قارب',bulb:'تلميح',speaker:'صوت',mute:'كتم الصوت',train:'قطار',star:'نجمة',heart:'قلب',lock:'قفل',unlock:'قفل مفتوح',refresh:'إعادة',brain:'عقل',trophy:'كأس',medal:'ميدالية',magnifier:'بحث',puzzle:'لغز',palette:'ألوان',map:'خريطة',diamond:'معيّن',newmoon:'قمر',cards:'بطاقات',ice:'جليد',gamepad:'لعبة',child:'شخص',thumbUp:'نعم',thumbDown:'لا',A0:'أعلى',A1:'يمين',A2:'أسفل',A3:'يسار',arrowR:'يمين',square:'مربع',moon:'قمر',sun:'شمس',anchor:'مرساة',gem:'جوهرة',compass:'بوصلة'};
  LA.token = raw => {
    const key=normalize(raw),object=LA.objects[key];
    if(paths[key]){const [label,path]=paths[key];return `<span class="la-token" role="img" aria-label="${label}"><span class="la-original" aria-hidden="true">${escape(raw)}</span><svg viewBox="0 0 24 24" aria-hidden="true" fill="${['☆','✓','✗'].includes(key)?'none':'currentColor'}" stroke="currentColor" stroke-width="1.4"><path d="${path}"/></svg></span>`;}
    if(object) return old(raw);
    if(EMAP[key]){const label=names[EMAP0[key]?.[0]]||labels[key]||EMAP0[key]?.[0]||'رسم';return old(raw).replace(`aria-label="${escape(raw)}"`,`aria-label="${escape(label)}"`);}
    const label=({'⏸':'الإيقاف المؤقت','⏯':'الاستئناف','▶':'تشغيل','◀':'يسار','✅':'صحيح','❌':'خطأ','⏱':'الوقت','⏳':'انتظر','⚠':'تنبيه'})[key] || labels[key] || 'رمز';
    return `<span class="la-token classic-symbol" role="img" aria-label="${escape(label)}"><span class="la-original" aria-hidden="true">${escape(raw)}</span><span class="classic-symbol-label" aria-hidden="true" data-label="${escape(label)}"></span></span>`;
  };
  deEmo = host => {
    if(!host?.nodeType || host.nodeType===1&&host.closest?.('.la-token')) return;
    const walker=document.createTreeWalker(host,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
      const p=n.parentElement;
      return p&&!p.closest('script,style,textarea,input,svg,title,.la-token,[contenteditable]')&&emoji.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
    }}),nodes=[];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    for(const node of nodes){
      const holder=document.createElement('span');
      holder.innerHTML=Array.from(segments.segment(node.data),({segment})=>emoji.test(segment)?LA.token(segment):escape(segment)).join('');
      node.replaceWith(...holder.childNodes);
    }
  };
})();
