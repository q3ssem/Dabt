// Pure, data-driven navigation and public catalog projection. No engine or secret unlock side effects.
const topPages=new Set(['home','expeditions','campaign','library','brain','side','progress','journal','settings','downloads']);
const validId=/^[a-z0-9_]+$/;
export function resolveRoute(hash,data){
 let raw=String(hash||'').replace(/^#/,'');const [page,id,...rest]=raw.split('/');
 if(rest.length)return {page:'home'};
 if(topPages.has(page)&&id===undefined)return {page};
 if(!id||!validId.test(id))return {page:'home'};
 if(page==='puzzle'&&data.puzzles.some(p=>p.id===id&&p.visibility==='normal'))return {page,id};
 if(page==='chapter'&&[...data.campaign,...data.sideJourneys].some(c=>c.id===id))return {page,id};
 if(page==='section'&&data.sections.some(s=>s.id===id&&s.visibility==='normal'))return {page,id};
 return {page:'home'};
}
export const routeHash=({page,id})=>'#'+page+(id?'/'+id:'');
export function publicItems(data,section){
 if(section?.visibility!=='normal')return [];
 const ids=new Map(data.puzzles.map(p=>[p.id,p]));
 return section.puzzleIds.map(id=>ids.get(id)).filter(p=>p?.visibility==='normal');
}
const normalize=s=>String(s??'').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase().trim();
// W03 R26 P53: live puzzle heading, not a replacement for its catalog title.
const searchAliases=Object.freeze({pz_parm:normalize('تركيب الأثر')});
export function searchPublic(data,query){
 const q=normalize(query);if(!q)return [];
 // Keep existing title results first. If none match, the library also offers
 // section-name search; project through the same public-only visibility gate.
 const row=(s,p)=>({id:p.id,title:p.title,sectionId:s.id,sectionTitle:s.title});
 const titles=data.sections.flatMap(s=>publicItems(data,s).filter(p=>normalize(p.title).includes(q)).map(p=>row(s,p)));
 const matches=titles.length?titles:data.sections.filter(s=>normalize(s.title).includes(q)).flatMap(s=>publicItems(data,s).map(p=>row(s,p)));
 // Existing title and section rows retain their order. An alternate heading
 // can only append its own visible, otherwise-missing puzzle.
 const aliases=new Set(Object.keys(searchAliases).filter(id=>searchAliases[id].includes(q)&&!matches.some(p=>p.id===id)));
 if(aliases.size)for(const s of data.sections)for(const p of publicItems(data,s))if(aliases.delete(p.id))matches.push(row(s,p));
 return matches;
}
export function validateCatalog(data){
 if(data?.schemaVersion!==2||!Array.isArray(data.puzzles)||!Array.isArray(data.sections)||!Array.isArray(data.campaign)||!Array.isArray(data.sideJourneys))throw Error('catalog schema');
 const unique=(list,label)=>{if(list.some(id=>typeof id!=='string'||!validId.test(id))||new Set(list).size!==list.length)throw Error('invalid '+label)};
 const ids=data.puzzles.map(p=>p.id);unique(ids,'puzzle identities');const set=new Set(ids);
 if(data.puzzles.some(p=>!p.title||!['normal','owner-hidden','legacy-hidden-review','secret'].includes(p.visibility)))throw Error('puzzle metadata');
 unique(data.sections.map(s=>s.id),'section identities');
 const assigned=data.sections.flatMap(s=>s.puzzleIds);unique(assigned,'section assignments');
 if(assigned.length!==ids.length||assigned.some(id=>!set.has(id)))throw Error('section membership');
 const chapters=[...data.campaign,...data.sideJourneys];unique(chapters.map(c=>c.id),'chapter identities');
 const stations=chapters.flatMap(c=>c.stations);unique(stations.map(s=>s.id),'station identities');
 for(const c of chapters)if(!c.title||c.stations.some((s,i)=>s.order!==i+1||!s.title||(s.puzzleId!==null&&!set.has(s.puzzleId))))throw Error('station order or binding');
 return data;
}

// This is a projection of the public catalog. All play still enters the same Host.
export function campaignSection(data,config){
 const puzzleIds=data.puzzles.filter(p=>p.visibility==='normal' &&
  Object.hasOwn(config,p.id) && config[p.id].order.length>1).map(p=>p.id);
 return {id:'omega_expeditions',title:'الحملات والمغامرات',visibility:'normal',puzzleIds};
}
