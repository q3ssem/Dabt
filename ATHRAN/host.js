// Grand Final host glue (not part of the original journey). The original journey ran inside the old
// app, whose hub listed the stations; here MindLab 6's side-journey page is that list. So:
//  - #station/ml10_xx opens that station's original intro (only if the journey's own save unlocks it)
//  - every "back to stations" control returns to the side-journey page
// No rule, text, timer or save logic here; window.mindlabJourneyHub is deliberately NOT defined, so
// the engine shows its own intro and start button instead of the old hub's rules modal.
(function(){
 'use strict';
 const ML10=window.ML10,mount=document.getElementById('v-puz');
 const SIDE='../03_APPLICATION/index.html#side';
 if(!ML10){mount.textContent='تعذر تحميل رحلة أثران.';return}
 document.addEventListener('click',e=>{const t=e.target.closest?.('[data-ex10="stations"]');if(t){e.preventDefault();e.stopImmediatePropagation();location.href=SIDE}},true);
 function open(){
  const m=/^#station\/(ml10_\d\d)$/.exec(location.hash),i=m?ML10.stages.findIndex(s=>s.id===m[1]):-1;
  if(i<0){location.replace(SIDE);return}
  if(!ML10.unlocked(i)){mount.innerHTML='';const p=document.createElement('p');p.className='athran-locked';p.textContent='هذه المحطة مقفلة. أكمل المحطة السابقة أولًا.';const a=document.createElement('a');a.href=SIDE;a.textContent='العودة إلى المحطات';mount.append(p,a);return}
  ML10.renderIntro(i);
 }
 addEventListener('hashchange',open);open();
})();
