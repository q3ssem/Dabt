// QA only — never shipped. Rebuilds each batch's winning move list exactly as that batch's own
// delivered host tests do, from the batch's own proof reports, so the preview can be played through.
import {readFileSync,writeFileSync} from 'node:fs';
const W=new URL('../../ATHRAN_LOCK/workshops/',import.meta.url);const J=p=>JSON.parse(readFileSync(new URL(p,W)));
const out={};
{const report=J('B01/09_TEST_REPORTS/BASELINE_DESIGN_LOGIC_VERIFICATION.json');
 out.ml10_01=[...report.ml10_01.mapping.map((channel,receiver)=>({type:'place',channel,receiver})),...report.ml10_01.sequence.map(receiver=>({type:'pulse',receiver})),{type:'transmit'}];
 out.ml10_02=report.ml10_02.enhanced_candidate.witness.flatMap(([[p,load,src,dock]])=>p===-1?[{type:'empty'}]:[...Array.from({length:4},(_,item)=>item).filter(item=>load&(1<<item)).map(item=>({type:'cargo',item})),{type:'platform',index:p},{type:'cross',dock}]);
 const c=Object.values(report.ml10_03.witness).map(([r,col])=>r*5+col);out.ml10_03=[...c.map((cell,item)=>({type:'place',cell,item})),{type:'verify'},{type:'identify',cell:c[3]}];}
{const report=J('B02/INTERNAL_LOGIC_REPORT.json');for(const id of ['ml10_04','ml10_05','ml10_06']){let s=report[id].solutions[0];if(id==='ml10_05')s=s.slice(0,6).map((t,i)=>[t,s[i+6]]);if(id==='ml10_06')s=s[0];out[id]=Array.from({length:6},(_,i)=>({type:'place',index:i,value:s[i]}))}}
{const en=J('B03/09_TEST_REPORTS/design-enumeration.json');for(const n of ['07','08','09']){const d=J(`B03/02_LOGIC_AND_LEVELS/ml10_${n}.json`),w=en[d.stationId].internalWitnesses[0];
 out['ml10_'+n]=n==='07'?Object.entries(w).map(([id,start])=>({type:'place',id,start})):n==='08'?Object.entries(w).flatMap(([id,p])=>p.slice(1).map(node=>({type:'step',id,node}))):Object.values(w).flat().map(id=>({type:'toggle',id}))}}
{const ref=J('B04/B04_PREPRODUCTION/02_LOGIC_AND_LEVELS/INTERNAL_WITNESS_AND_RESULTS.json');
 out.ml10_10=ref['10'].witness.map((value,slot)=>({type:'set',slot,value})).filter(a=>a.value!=='OFF');out.ml10_11=[...ref['11'].witness.map((value,index)=>({type:'set',index,value})),{type:'check'}];out.ml10_12=ref['12'].support_runs[2].witness.map(([type,cell])=>({type,cell}));}
{const report=J('B06/09_TEST_REPORTS/LEVEL_PROOF.json');out.ml10_17=[{type:'rotate',index:0,delta:1},...Array(2).fill({type:'rotate',index:1,delta:1}),...Array(3).fill({type:'rotate',index:2,delta:1}),{type:'time',value:16}];
 out.ml10_18=report.cases[2].details.solutions[0].map((piece,slot)=>({type:'place',piece,slot}));out.ml10_19=report.cases[4].details.witness.map(move=>({type:'mechanical',move}));}
{const {ids,initial}=await import(new URL('B07/puzzles/logic.js',W));const e=J('B07/qa/INTERNAL_RESEARCH_EVIDENCE.json');
 const wit=id=>{if(id===ids[0])return Object.entries(e[id].solution).flatMap(([i,a])=>a.map(([r,g],j)=>({type:'assign',token:+i*2+j,slot:(r-1)*4+g-1})));if(id===ids[1]){let blocked=new Set(e[id].blocked.map(([r,c])=>r*6+c));return initial(id).marks.flatMap((v,i)=>v===-1?Array.from({length:blocked.has(i)?2:1},()=>({type:'mark',cell:i})):[]).concat([{type:'confirm'}],e[id].witness.map(([r,c])=>({type:'path',cell:r*6+c})))}return e[id].witness.flatMap((row,tank)=>row.flatMap((n,source)=>{let a=[];while(n){let cup=n%2?3:2;n-=cup;a.push({type:'pour',tank,source,cup})}return a}));};
 for(const id of ids)out[id]=wit(id);}
{const proof=J('B05/tests/logic_proof_internal.json');
 out.ml10_13=proof.ml10_13.trace.filter(t=>t.turn==='player').map(t=>({type:'take',i:t.move[0],n:t.move[1]}));
 out.ml10_14=proof.ml10_14.solution.map(([x,y,z])=>({type:'toggle',x,y,z}));
 const [t,w,[doc]]=proof.ml10_16.solutions[0];out.ml10_16=[...Array.from({length:6},(_,c)=>[{type:'slot',cargo:c,value:t[c]},{type:'warehouse',cargo:c,value:w[c]}]).flat(),{type:'document',value:doc}];}
{const research=J('B08/tests/internal/research_results.json');
 out.ml10_23=research.network.witness.flatMap((pair,tower)=>pair.map((fragment,slot)=>({type:'place',tower,slot,fragment})));
 out.ml10_24=research.mechanical.witness.map(({action:[type,index,value]})=>type==='brace'?{type,index,position:value}:{type,index,on:value});}
writeFileSync(new URL('./witnesses.local.json',import.meta.url),JSON.stringify(out));
console.log(Object.entries(out).map(([k,v])=>k+':'+v.length).join(' '));
