// TITAN real-content evidence over the R03 tree (read-only). Usage:
//   node 09_QA/titan_realcontent.mjs <path-to-R03-checkout>
// Writes 09_QA/TITAN_REAL_CONTENT_EVIDENCE.json. Never modifies the R03 tree.
import {readFileSync,readdirSync,existsSync,writeFileSync} from 'node:fs';
import {adaptDriver,assertHistoricalIds} from '../02_CORE/legacy-adapter.js';
import {lintPackageCss} from '../02_CORE/isolation.js';
import {scanDirectory} from '../11_MAINTENANCE/package-output.mjs';
const root=process.argv[2];if(!root||!existsSync(root+'/04_PUZZLES/PUZZLE_REGISTRY.json')){console.error('R03 checkout path required');process.exit(2)}
const dir=root+'/04_PUZZLES/dragonwar1/',before=JSON.stringify(scanDirectory(dir));
globalThis.window=globalThis;globalThis.document={addEventListener(){},querySelector(){return null}};
const drivers={conform:0,withSaving:0,failed:[]},css={checked:0,pass:0,findings:{}},ids={};
for(const d of readdirSync(dir).filter(x=>/^\d{3}$/.test(x))){
 const src=existsSync(dir+d+'/SOURCE.json')?JSON.parse(readFileSync(dir+d+'/SOURCE.json','utf8')):{};if(src.historicalId)ids[src.historicalId]=d;
 try{const m=await import(dir+d+'/driver.mjs');const a=adaptDriver(m.createDriver({target:{dataset:{},ownerDocument:{}},scope:{add(){},listen(){}},signal:new AbortController().signal,services:{dispatch(){}},manifest:{id:'pz_x',version:'1'}}),{apiVersion:1});
  if(a.ok){drivers.conform++;if(a.saving)drivers.withSaving++}else drivers.failed.push([d,a.reason])}catch(e){drivers.failed.push([d,String(e.message).slice(0,100)])}
 if(existsSync(dir+d+'/style.css')){css.checked++;const r=lintPackageCss(readFileSync(dir+d+'/style.css','utf8').replace(/\bhtml\b|\bbody\b/g,':host'),{mode:'shadow'});if(r.pass)css.pass++;else css.findings[d]=r.findings}
}
const registry=JSON.parse(readFileSync(root+'/04_PUZZLES/PUZZLE_REGISTRY.json','utf8'));
const routes=readFileSync(new URL('../03_APPLICATION/content/routes.json',import.meta.url),'utf8');
const notInCatalog=(registry.active??[]).filter(id=>!routes.includes('"'+id+'"'));
const evidence={generated:new Date().toISOString(),source:{tree:'qa/r03-owner-polish-20261205',puzzles:Object.keys(ids).length},
 driverApi:{...drivers,phase:'R04.34'},historicalIds:{registryActive:(registry.active??[]).length,sourceIdentities:Object.keys(ids).length,notInProjectZeroCatalog:notInCatalog,stable:assertHistoricalIds(ids,ids).ok},
 cssIsolation:{...css,phase:'R04.13',mode:'shadow after runtime adapter'},
 r03TreeUnchanged:JSON.stringify(scanDirectory(dir))===before};
writeFileSync(new URL('./TITAN_REAL_CONTENT_EVIDENCE.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({drivers:`${drivers.conform}/${drivers.conform+drivers.failed.length}`,saving:drivers.withSaving,css:`${css.pass}/${css.checked}`,notInCatalog:notInCatalog.length,unchanged:evidence.r03TreeUnchanged}));
