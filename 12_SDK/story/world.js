// R04.41 — World & Chronicle Registry (TITAN). Characters (with locked identities), places,
// maps, timeline, historical events, relations, approved dialogue references, continuity checks
// and secret-event gating. The three heroines' identities are locked to the original art
// recorded in the GENESIS audit; roles/history change only through an approved reference.
const need=(ok,m)=>{if(!ok)throw Error(m)};
export const LOCKED_HEROINES=Object.freeze([
 Object.freeze({id:'rawaa',name:'رواء',art:{commit:'7327fdc6c6f36deaf63a2b20a7b6db9a315ad446',path:'treasure/art/story5/crew_full_rawaa.webp',gitBlob:'dae0606b691f05e4f9080d49d63a40bad4973f8d'},locked:true}),
 Object.freeze({id:'noha',name:'نهى',art:{commit:'7327fdc6c6f36deaf63a2b20a7b6db9a315ad446',path:'treasure/art/story5/crew_full_nuha.webp',gitBlob:'cee8776fa1433346fe0982bfafbff28f3e4a3f72'},locked:true}),
 Object.freeze({id:'ward',name:'ورد',art:{commit:'7327fdc6c6f36deaf63a2b20a7b6db9a315ad446',path:'treasure/art/story5/crew_full_ward.webp',gitBlob:'62a8ff9bdd8c04d0a5cf1d88fdf92570ad068a37'},locked:true})
]);
export function createWorld({engines=[]}={}){
 const characters=new Map(LOCKED_HEROINES.map(c=>[c.id,c])),places=new Map(),timeline=[],relations=[],engineSet=new Set(engines);
 const api={
  engines:()=>engineSet,
  addEngine(id){need(/^pz_[a-z0-9_]+$/.test(id),'engine id');engineSet.add(id);return api},
  characters:()=>[...characters.values()],
  addCharacter(c){need(/^[a-z][a-z0-9_]{1,30}$/.test(c?.id)&&typeof c.name==='string','character');need(!characters.has(c.id),'character exists; locked identities cannot be redefined');characters.set(c.id,Object.freeze({...c,locked:false}));return api},
  // Changing a locked identity needs an approved reference record, never a plain edit.
  amendCharacter(id,patch,{approvedReference}={}){const c=characters.get(id);need(c,'unknown character');if(c.locked&&!approvedReference)return {status:'refused',reason:'locked identity; approved reference required'};need(!('art' in patch)||approvedReference,'art change requires approval');characters.set(id,Object.freeze({...c,...patch,amendedBy:approvedReference??null}));return {status:'amended'}},
  addPlace(p){need(/^[a-z][a-z0-9_]{1,40}$/.test(p?.id),'place');places.set(p.id,Object.freeze({...p}));return api},
  places:()=>[...places.values()],
  // Timeline events: {id, order, title, characters[], place?, secret?:boolean, revealAfter?:stationId}
  addEvent(e){need(/^[a-z][a-z0-9_]{1,40}$/.test(e?.id)&&Number.isFinite(e.order),'event');need(!timeline.some(x=>x.id===e.id),'duplicate event');timeline.push(Object.freeze({...e}));timeline.sort((a,b)=>a.order-b.order);return api},
  relate(a,b,kind){need(characters.has(a)&&characters.has(b),'relation needs known characters');relations.push({a,b,kind});return api},
  // Players only see events that are not secret, or whose reveal station is completed.
  visibleEvents(completed=[]){const done=new Set(completed);return timeline.filter(e=>!e.secret||e.revealAfter&&done.has(e.revealAfter)).map(e=>({id:e.id,title:e.title,order:e.order}))},
  checkContinuity({journey,dialogues=[],events=[]}){
   const problems=[];
   for(const s of journey.chapters.flatMap(c=>c.stations))if(s.lead&&!characters.has(s.lead))problems.push('unknown lead '+s.lead+' at '+s.id);
   for(const g of dialogues)for(const n of g.nodes)if(n.speaker!=='narrator'&&!characters.has(n.speaker))problems.push('unknown speaker '+n.speaker);
   const stations=new Set(journey.chapters.flatMap(c=>c.stations.map(s=>s.id)));
   for(const e of [...timeline,...events]){for(const c of e.characters??[])if(!characters.has(c))problems.push('event '+e.id+' has unknown character '+c);if(e.revealAfter&&!stations.has(e.revealAfter)&&!e.external)problems.push('event '+e.id+' revealed after unknown station '+e.revealAfter);if(e.place&&!places.has(e.place))problems.push('event '+e.id+' at unknown place '+e.place);}
   const orders=new Map();for(const e of timeline){if(orders.has(e.order)&&orders.get(e.order)!==e.id)problems.push('timeline conflict at order '+e.order+': '+orders.get(e.order)+' / '+e.id);orders.set(e.order,e.id)}
   return {ok:problems.length===0,problems};
  }
 };
 return api;
}
