// V02 P20 integration candidate ONLY — not imported by the application.
// Preserve schema-1 logs, old classic/expert definitions and unchanged central engine.
// Source: W02 R03 SOURCE/engine-extract.js SHA256 db196b2114e3f0999b8c03fb72d8d0f97b7a652b5e08ec5ccbe5ebb78ce0b503.
// The eight full-grid stages are separate modes. No conversion of four-stone saves.
export const sourceBank=[{"n":3,"on":[0,1,1,0,1,0,1,0,0],"min":3},{"n":4,"on":[1,0,0,1,1,1,0,1,0,0,1,0,0,0,0,0],"min":3},{"n":4,"on":[1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,0],"min":5},{"n":5,"on":[0,1,0,0,0,1,1,1,1,1,1,0,1,1,1,0,0,0,0,0,0,0,0,1,1],"min":5},{"n":5,"on":[1,1,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1],"min":7},{"n":5,"on":[1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,0,0,0,1,0,0,0,1,0,0],"min":9},{"n":6,"on":[1,1,0,0,1,1,0,0,1,0,0,1,1,1,1,1,0,1,1,1,1,0,0,0,1,1,1,1,0,1,0,1,0,0,1,1],"min":9},{"n":6,"on":[1,1,0,0,1,1,0,0,0,0,0,1,1,0,0,0,0,1,1,1,0,1,0,0,1,1,0,0,0,1,0,1,0,0,0,0],"min":12}];
export function createP20Candidate({definition,createEngine,replayModel}){
 const levels={classic:definition,expert:{...definition,...definition.expert}};
 sourceBank.forEach((s,i)=>{levels['w02-r03-'+(i+1)]={kind:'lights',n:s.n,blocks:[],initial:s.on.flatMap((v,j)=>v?[j]:[]),levelId:'W02-R03-L'+(i+1),minimum:s.min};});
 const engines=Object.fromEntries(Object.entries(levels).map(([k,v])=>[k,createEngine(v)]));
 const has=m=>typeof m==='string'&&Object.hasOwn(engines,m);
 const engine=s=>engines[s.mode??'classic'];
 const fresh=mode=>({...engines[mode].start(),mode,started:false});
 const replay=replayModel({create:()=>fresh('classic'),hint:s=>engine(s).hint(s),act(s,a){
  if(!s||!a||typeof a!=='object')return {accepted:false,message:'Invalid command'};
  if(a.type==='challenge'){
   if(s.started||!has(a.mode))return {accepted:false,message:'Choose challenge before first move'};
   return {accepted:true,state:fresh(a.mode)};
  }
  const r=engine(s).step(s,a);
  return r.ok?{accepted:true,state:{...r.state,mode:s.mode,started:true}}:{accepted:false,message:r.reason};
 }},definition);
 return {levels,model:{...replay,snapshot(raw){const s=replay.snapshot(raw);return s&&{...s,won:engine(s).win(s),message:engine(s).feedback(s)}},won(raw){const s=replay.snapshot(raw);return !!s&&engine(s).win(s)}}};
}
