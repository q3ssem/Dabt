// R04.40 — STORY SDK (TITAN). Build journeys (chapters, stations, maps, tasks, characters,
// dialogue, branches, unlock conditions, events, relics, rewards, endings) as data that the
// journey registry (R04.24) and the World & Chronicle registry (R04.41) validate. Stories bind
// to existing engines by id: adding a story never changes the core.
import {validateJourney} from '../../02_CORE/journey-registry.js';
const need=(ok,m)=>{if(!ok)throw Error(m)};
const ID=/^[a-z][a-z0-9_]{1,40}$/;

// Dialogue graph: nodes {id, speaker, text|textKey, next?, choices?[{text,next,set?}], when?{flag|completed}, end?:endingId}
export function validateDialogue(graph,{speakers}){
 need(graph&&ID.test(graph.id)&&Array.isArray(graph.nodes)&&graph.nodes.length,'dialogue graph');
 const ids=new Set(graph.nodes.map(n=>n.id));need(ids.size===graph.nodes.length,'duplicate node ids');need(ids.has(graph.start),'missing start');
 for(const n of graph.nodes){
  need(speakers.has(n.speaker)||n.speaker==='narrator','unknown speaker '+n.speaker+' in '+n.id);
  need(typeof n.text==='string'||typeof n.textKey==='string','node text '+n.id);
  for(const t of [n.next,...(n.choices??[]).map(c=>c.next)].filter(Boolean))need(ids.has(t),'dangling edge '+n.id+'→'+t);
 }
 return true;
}
// Simulate every path: which nodes are reachable, which endings can be reached, dead ends.
export function simulateDialogue(graph){
 const byId=new Map(graph.nodes.map(n=>[n.id,n])),seen=new Set(),endings=new Set(),dead=[];const q=[graph.start];
 while(q.length){const id=q.shift();if(seen.has(id))continue;seen.add(id);const n=byId.get(id);const outs=[n.next,...(n.choices??[]).map(c=>c.next)].filter(Boolean);if(n.end)endings.add(n.end);else if(!outs.length)dead.push(id);q.push(...outs)}
 return {reachable:seen.size,unreachable:graph.nodes.filter(n=>!seen.has(n.id)).map(n=>n.id),endings:[...endings],deadEnds:dead};
}
export function createStory({id,title,world}){
 need(ID.test(id),'story id');const chapters=[],dialogues=[],events=[];let current=null;
 const api={
  chapter(cid,{title:ct=null,map=null}={}){need(ID.test(cid),'chapter id');current={id:cid,title:ct,map,stations:[]};chapters.push(current);return api},
  station(sid,{engine,level='story',lead=null,after=[],reward=null,relic=null,task=null,dialogue=null,mapPoint=null}){need(current,'add a chapter first');current.stations.push({id:sid,engine,level,lead,unlock:{after},reward,relic,task,dialogue,mapPoint});return api},
  dialogue(graph){dialogues.push(graph);return api},
  event(e){events.push(e);return api},
  build({status='DRAFT'}={}){
   const journey={schemaVersion:1,id,status,title,chapters:chapters.map(c=>({id:c.id,stations:c.stations}))};
   const speakers=new Set(world.characters().map(c=>c.id));
   validateJourney(journey,{engines:world.engines(),characters:speakers});
   for(const g of dialogues)validateDialogue(g,{speakers});
   const stationIds=new Set(journey.chapters.flatMap(c=>c.stations.map(s=>s.id)));
   for(const s of journey.chapters.flatMap(c=>c.stations))if(s.dialogue)need(dialogues.some(g=>g.id===s.dialogue),'station '+s.id+' references unknown dialogue '+s.dialogue);
   const continuity=world.checkContinuity({journey,dialogues,events});
   need(continuity.ok,'continuity: '+continuity.problems.join('; '));
   return {journey,dialogues,events,maps:chapters.map(c=>({chapter:c.id,map:c.map,points:c.stations.filter(s=>s.mapPoint).map(s=>({station:s.id,...s.mapPoint}))})),simulation:Object.fromEntries(dialogues.map(g=>[g.id,simulateDialogue(g)])),stations:stationIds.size};
  }
 };
 return api;
}
