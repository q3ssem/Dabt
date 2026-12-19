// W03 P58 COPPER PULSE VERTICAL (owner «اعتمد»): clue reading page from CLAUDE_INSTALL.zip (sha256 da3a6e56…)
// SCENE_REVIEW/P58_CLUE_READING_AREA.mjs. Moves the clue grid into its own page; no state, rule or save change.
export function installClueReadingArea(app,sh,signal){
 const doc=app.ownerDocument;
 const top=sh.querySelector('.ab-clue-scroll'), grid=top.querySelector('.ab-clue-grid');
 const launch=doc.createElement('button');launch.type='button';launch.className='ab-clue-launch';launch.textContent='القرائن';launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','cp-clue-page');top.append(launch);
 const page=doc.createElement('section');page.id='cp-clue-page';page.className='ab-clue-page';page.hidden=true;page.setAttribute('aria-labelledby','cp-clue-title');
 const title=doc.createElement('h2');title.id='cp-clue-title';title.textContent='قرائن المرحلة';title.tabIndex=-1;page.append(title,grid);
 const back=doc.createElement('button');back.type='button';back.className='ab-clue-return';back.textContent='العودة إلى الصمامات';page.append(back);app.append(page);
 function close(){page.hidden=true;launch.setAttribute('aria-expanded','false');app.scrollTop=0;launch.focus({preventScroll:true});}
 launch.addEventListener('click',()=>{if(!page.hidden){close();return;}page.hidden=false;launch.setAttribute('aria-expanded','true');page.scrollIntoView({block:'end',behavior:'instant'});title.focus({preventScroll:true});},{signal});back.addEventListener('click',close,{signal});
 page.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}},{signal});
 return {page,launch,back,close};
}