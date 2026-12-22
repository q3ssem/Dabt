import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=process.cwd(),dist=path.join(root,'dist');await mkdir(dist,{recursive:true});
for(const name of ['index.html','manifest.webmanifest','assets','src','games','runtime','mini','coast','puzzles','lab'])await cp(path.join(root,name),path.join(dist,name),{recursive:true});
let html=await readFile(path.join(root,'games/player.html'),'utf8');
const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
const css=[];
for(const match of styles){
 const source=path.resolve(root,'runtime/LEGACY_NEURO',match[1]);
 let text=await readFile(source,'utf8');
 text=text.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g,(whole,quote,ref)=>{
  if(/^(data:|https?:|\/|#)/.test(ref))return whole;
  const absolute=path.resolve(path.dirname(source),ref);
  const relative=path.relative(path.join(root,'games'),absolute).split(path.sep).join('/');
  return `url("${relative}")`;
 });
 css.push(`/* ${path.relative(root,source)} */\n${text}`);
}
const combined=css.join('\n'),hash=createHash('sha256').update(combined).digest('hex').slice(0,12);
await writeFile(path.join(dist,'games/player.css'),combined);
let first=true;html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,()=>{if(!first)return '';first=false;return `<link rel="stylesheet" href="../../games/player.css?v=${hash}">`;});
await writeFile(path.join(dist,'games/player.html'),html);
// Preserve the exact classic-script execution order in one cacheable response.
// The game's base URL stays unchanged, so artwork and audio URLs keep working.
const scripts=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)];
const js=[];
for(const match of scripts){
 const source=path.resolve(root,'runtime/LEGACY_NEURO',match[1]);
 js.push(`/* ${path.relative(root,source)} */\n${await readFile(source,'utf8')}\n;`);
}
const runtime=js.join('\n'),runtimeHash=createHash('sha256').update(runtime).digest('hex').slice(0,12);
await writeFile(path.join(dist,'games/player-runtime.js'),runtime);
let firstScript=true;
html=html.replace(/<script src="([^"]+)"><\/script>/g,()=>{
 if(!firstScript)return '';firstScript=false;
 return `<script src="../../games/player-runtime.js?v=${runtimeHash}"></script>`;
});
await writeFile(path.join(dist,'games/player.html'),html);
await writeFile(path.join(root,'docs/BUILD_R05.json'),JSON.stringify({classicScriptRequestsBefore:scripts.length,classicScriptRequestsAfter:1,jsBytes:Buffer.byteLength(runtime),runtimeHash},null,2));
await writeFile(path.join(root,'docs/BUILD_R04.json'),JSON.stringify({playerStyleRequestsBefore:styles.length,playerStyleRequestsAfter:1,cssBytes:Buffer.byteLength(combined),hash},null,2));
console.log(JSON.stringify({styleRequests:styles.length+' -> 1',cssBytes:Buffer.byteLength(combined)}));
