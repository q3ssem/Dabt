// R04.24 — journey and content manager (TITAN). Journeys are data packages: chapters,
// stations, unlock rules, rewards, dialogue references, characters and transitions.
// Adding a journey that uses existing engines needs no core change.
// Status gate: only APPROVED journeys can be opened or shown. HOLD/DRAFT journeys may be
// registered so their structure is validated in advance, but they stay invisible and inert.
const need=(ok,m)=>{if(!ok)throw Error(m)};
const ID=/^[a-z][a-z0-9_]{1,40}$/,STATION=/^[a-z0-9][a-z0-9_]{1,40}$/;
export const JOURNEY_STATUS=Object.freeze(['DRAFT','HOLD','APPROVED']);

export function validateJourney(j,{engines=null,characters=null}={}){
 need(j&&j.schemaVersion===1&&ID.test(j.id)&&JOURNEY_STATUS.includes(j.status),'journey identity/status');
 need(Array.isArray(j.chapters)&&j.chapters.length>0,'chapters');
 const stations=new Map(),rewards=new Set(),chapters=new Set();
 for(const c of j.chapters){
  need(ID.test(c.id)&&!chapters.has(c.id)&&Array.isArray(c.stations)&&c.stations.length>0,'invalid chapter '+c?.id);chapters.add(c.id);
  for(const s of c.stations){
   need(STATION.test(s.id)&&!stations.has(s.id),'invalid or duplicate station '+s?.id);
   if(j.status==='APPROVED'){
    need(typeof s.engine==='string'&&/^pz_[a-z0-9_]+$/.test(s.engine),'approved station needs an engine: '+s.id);
    need(!engines||engines.has(s.engine),'unknown engine '+s.engine);
    need(s.lead===null||!characters||characters.has(s.lead),'unknown character '+s.lead);
   }else need(s.engine===null||typeof s.engine==='string','engine reference');
   if(s.reward){need(ID.test(s.reward)&&!rewards.has(s.reward),'duplicate reward '+s.reward);rewards.add(s.reward);}
   stations.set(s.id,{...s,chapter:c.id});
  }
 }
 for(const s of stations.values()){
  const u=s.unlock??{after:[]};need(Array.isArray(u.after),'unlock rule '+s.id);
  for(const a of u.after)need(stations.has(a)&&a!==s.id,'unlock refers to unknown station '+a);
 }
 // No cycles: every station reachable from the start set.
 const done=new Set();let progress=true;
 while(progress){progress=false;for(const s of stations.values())if(!done.has(s.id)&&(s.unlock?.after??[]).every(a=>done.has(a))){done.add(s.id);progress=true;}}
 need(done.size===stations.size,'unlock cycle or unreachable station');
 return Object.freeze({id:j.id,status:j.status,title:j.title??null,stations:Object.freeze([...stations.values()].map(s=>Object.freeze(s))),chapters:Object.freeze([...chapters])});
}

export function createJourneyRegistry({engines=null,characters=null}={}){
 const journeys=new Map();
 return Object.freeze({
  register(data){const j=validateJourney(data,{engines,characters});need(!journeys.has(j.id),'duplicate journey');journeys.set(j.id,j);return {id:j.id,status:j.status,stations:j.stations.length};},
  // Public view: approved journeys only. HOLD content (e.g. Atheran) never leaks to players.
  list(){return [...journeys.values()].filter(j=>j.status==='APPROVED').map(j=>({id:j.id,title:j.title,stations:j.stations.length}))},
  engineering(){return [...journeys.values()].map(j=>({id:j.id,status:j.status,stations:j.stations.length,unboundStations:j.stations.filter(s=>!s.engine).length}))},
  available(journeyId,completed=[]){
   const j=journeys.get(journeyId);if(!j||j.status!=='APPROVED')return [];
   const done=new Set(completed);return j.stations.filter(s=>!done.has(s.id)&&(s.unlock?.after??[]).every(a=>done.has(a))).map(s=>s.id);
  },
  station(journeyId,stationId){
   const j=journeys.get(journeyId);
   if(!j)return {status:'unknown'};if(j.status!=='APPROVED')return {status:'held',reason:j.status};
   const s=j.stations.find(x=>x.id===stationId);return s?{status:'ok',station:s}:{status:'unknown'};
  },
  next(journeyId,stationId){const j=journeys.get(journeyId);if(j?.status!=='APPROVED')return null;return j.stations.find(s=>(s.unlock?.after??[]).includes(stationId))?.id??null;}
 });
}
