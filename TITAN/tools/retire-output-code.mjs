// R02: retire known superseded legacy code only from the generated output.
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,posix} from 'node:path';
const sha=b=>createHash('sha256').update(b).digest('hex');
const scope=/^04_PUZZLES\/dragonwar1\/(003|005|026|027|028|030|032|042|053|055|056|058|062)\/[a-zA-Z0-9_.-]+\.(m?js)$/;
const textExt=/\.(m?js|html|css|json)$/i;
const shipRoots=['02_CORE','03_APPLICATION','04_PUZZLES','NEUROGENESIS','SEVEN_SEAS','ATHRAN','ATHRAN_LOCK/workshops'];
export function retirementSet(root,planPath){
 if(!planPath)return new Set();
 const plan=JSON.parse(readFileSync(planPath,'utf8')),need=(ok,msg)=>{if(!ok)throw Error('retirement blocked: '+msg)};
 need(plan.schema===1&&plan.status==='OUTPUT_ONLY_APPROVED_RETIREMENT'&&Array.isArray(plan.entries)&&plan.entries.length>0,'schema');
 const manifest=JSON.parse(readFileSync(join(root,'04_PUZZLES/PACKAGE_MANIFESTS.json'),'utf8'));
 const graph=new Set(manifest.packages.flatMap(p=>[...(p.code??[]),...(p.assets??[])].map(f=>f.path)));
 const set=new Set();
 for(const item of plan.entries){
  const p=item.path;need(typeof p==='string'&&scope.test(p)&&!set.has(p)&&!graph.has(p),'scope, duplicate or dependency '+p);
  const driver=posix.dirname(p)+'/driver.mjs';need(item.driver===driver&&existsSync(join(root,driver))&&sha(readFileSync(join(root,driver)))===item.driverSha256,'driver '+p);
  need(existsSync(join(root,p))&&sha(readFileSync(join(root,p)))===item.sha256&&statSync(join(root,p)).size===item.bytes,'source hash '+p);
  set.add(p);
 }
 // Secondary guard for explicit references in surviving runtime texts. This is not
 // a general orphan scanner. The locked plan was reviewed for dynamic code loads.
 const checked=[];
 function walk(p){const full=join(root,p);if(!existsSync(full))return;const s=statSync(full);if(s.isDirectory()){for(const n of readdirSync(full))walk(p+'/'+n)}else if(textExt.test(p)&&!set.has(p))checked.push(p);}
 for(const r of [...shipRoots,'index.html','sw.js','preview-manifest.json','vercel.json'])walk(r);
 const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const checks=[...set].map(p=>({p,pkg:posix.dirname(p)+'/',relative:p.slice('04_PUZZLES/'.length),name:new RegExp('(^|[^\\w.\\-])'+esc(posix.basename(p))+'(?=$|[^\\w.\\-])')}));
 for(const f of checked){
  const t=readFileSync(join(root,f),'utf8');
  for(const c of checks)need(!t.includes(c.p)&&!t.includes(c.relative)&&!(f.startsWith(c.pkg)&&c.name.test(t)),f+' references '+c.p);
 }
 return set;
}
