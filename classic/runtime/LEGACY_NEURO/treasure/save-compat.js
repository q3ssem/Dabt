'use strict';
/* Extracted verbatim from historical save implementation; no story UI. */
(function(){
const D=TreasureData,L=TreasureLogic;
  function v5state(x) {
    const v = x.v5 || (x.v5 = {});
    for (const k of ['ch', 'att', 'tools']) if (!v[k] || typeof v[k] !== 'object' || Array.isArray(v[k])) v[k] = {};
    return v;
  }
  function chal(x, id) { const v = v5state(x); const c = v.ch[id] || (v.ch[id] = [false, false, false]); while (c.length < 4) c.push(false); return c; }

const B={v5state,chal};
const sealHere=s=>!!s&&(s.seal||(s.zone===2&&!s.finale)),sealIndex=ch=>D.stations.slice(ch*3,ch*3+3).find(sealHere).i;
function state(){const x=S.st.treasureV3||(S.st.treasureV3={version:3,done:{},work:{},notes:{},hints:{},rewards:[],moves:{},resume:null});
 for(const k of ['done','work','notes','hints','moves','bonus','usedTools'])if(!x[k]||typeof x[k]!=='object')x[k]={};if(!Array.isArray(x.rewards))x.rewards=[];migrate(x);return x;}
/* Once per load: drop boards that do not fit the current puzzles, and grant tools, seals and secrets already earned. */
function migrate(x){if(x.__v5)return;Object.defineProperty(x,'__v5',{value:true,enumerable:false});L.cleanWork(x,D.stations);const T=B.v5state(x);
 // 5.4.8: a station finished in an older save has, by definition, won challenge 1 («الحل»); without it the
 // later challenges stayed locked and the star count was short.
 D.stations.forEach(s=>{if(!x.done[s.id])return;B.chal(x,s.id)[0]=true;if(s.gives&&!T.tools[s.gives])T.tools[s.gives]='new';if(sealHere(s)&&!x.rewards.includes(s.ch))x.rewards.push(s.ch);});
 D.secrets.forEach(q=>{if(x.done[D.stations[sealIndex(q.ch)].id]&&!x.bonus[q.id])x.bonus[q.id]={at:Date.now(),moves:0,hints:0,tool:false};});}

DX.KEYS.push('treasureV3');
// Merge earned progress across devices, keeping the more recent unfinished boards.
const merge0=S.merge.bind(S);S.merge=function(remote){const local=JSON.parse(JSON.stringify(state()));merge0(remote);const incoming=remote&&remote.treasureV3;if(!incoming)return;
 try{fillAbsent(incoming);L.cleanWork(incoming,D.stations);L.validateProgress(incoming,D.stations);}catch(e){S.st.treasureV3=local;return;}
 const latest=(incoming.updatedAt||0)>(local.updatedAt||0)?incoming:local,other=latest===incoming?local:incoming;
 const merged={...latest,done:{...other.done,...latest.done},notes:{...other.notes,...latest.notes},work:{...other.work,...latest.work},hints:{...other.hints,...latest.hints},moves:{...other.moves,...latest.moves},bonus:{...other.bonus,...latest.bonus},usedTools:{...other.usedTools,...latest.usedTools},rewards:[...new Set([...local.rewards,...incoming.rewards])]};
 for(const key of ['hints','moves'])for(const id of Object.keys(other[key]))merged[key][id]=Math.max(merged[key][id]||0,other[key][id]||0);
 if(local.v5||incoming.v5)merged.v5=mergeV5(local.v5,incoming.v5,latest===incoming);S.st.treasureV3=merged;};
// Challenge stars and tools are earned: keep the union; the current attempt follows the newer copy.
function mergeV5(a={},b={},bNewer){const out={ch:{},att:{...(bNewer?a.att:b.att),...(bNewer?b.att:a.att)},tools:{...a.tools,...b.tools}};
 for(const id of new Set([...Object.keys(a.ch||{}),...Object.keys(b.ch||{})]))out.ch[id]=[0,1,2].map(k=>!!((a.ch||{})[id]?.[k]||(b.ch||{})[id]?.[k]));
 for(const k of Object.keys(out.tools))if((a.tools||{})[k]==='used'||(b.tools||{})[k]==='used')out.tools[k]='used';return out;}
// 5.4.8: journey records from older editions may lack maps added later (notes, moves, hints…).
// Fill only the ABSENT ones — exactly what state() does on this device — so an old backup or another
// device's copy restores instead of being rejected; wrong types are still rejected by validateProgress.
function fillAbsent(p){if(!p||typeof p!=='object'||Array.isArray(p))return p;for(const k of ['done','work','notes','hints','moves'])if(p[k]==null)p[k]={};if(p.rewards==null)p.rewards=[];return p;}
if(typeof DX.validateBackup==='function'){const validate0=DX.validateBackup;DX.validateBackup=function(data){const st=validate0(data);if(st.treasureV3){fillAbsent(st.treasureV3);L.cleanWork(st.treasureV3,D.stations);L.validateProgress(st.treasureV3,D.stations);}return st;};}


window.T7=Object.freeze({state,data:D,logic:L});
})();
