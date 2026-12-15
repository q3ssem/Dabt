import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createVerifiedImporter} from '../../02_CORE/verified-import.js';
globalThis.location={href:'https://localhost/'};
const {packages}=JSON.parse(readFileSync('04_PUZZLES/PACKAGE_MANIFESTS.json'));
const rows=[];
for(const id of ['pz_pmaze','pz_yhold','pz_ydoor','pz_river','pz_rush','pz_scale','pz_laser','pz_pcrypt','pz_pheart','pz_aroot','pz_aring','pz_ashade','pz_alayer','pz_asong']){
 const pkg=packages.find(p=>p.id===id);
 for(let i=0;i<6;i++){
 let peak=0,busy=0;
 const fetcher=async url=>{
  const path=new URL(url).pathname.split('/').slice(2).join('/');
  peak=Math.max(++busy,peak);
  const data=readFileSync(path);
  await new Promise(r=>setTimeout(r,2+Math.ceil(data.length/2000)));busy--;
  return new Response(data)
 };
 const imp=createVerifiedImporter({baseURL:'/r'+i+'/',fetcher,isOffline:()=>true});
 const start=performance.now(),driver=await imp.load(pkg),mid=performance.now();
 assert.equal(typeof driver.createDriver,'function');await imp.load(pkg);
 rows.push({id,i,cold:mid-start,warm:performance.now()-mid,peak});
 }
}
console.log(JSON.stringify(rows));
