const {chromium}=require('playwright');
const fs=require('fs');
const http=require('node:http'),path=require('node:path');
const root=path.resolve('CLASSIC_APP');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403).end();return}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);});
(async()=>{
 await new Promise(resolve=>server.listen(8093,'127.0.0.1',resolve));
 const browser=await require('./launch.cjs')(); const results=[];
 for(const width of [375,430]){
  const context=await browser.newContext({viewport:{width,height:width===375?667:932},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage();let errors=[],failed=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
  await page.goto('http://127.0.0.1:8093/'); await page.locator('[data-game]').first().waitFor();
  const ids=await page.locator('[data-game]').evaluateAll(a=>a.map(n=>n.dataset.game));
  console.log('library',width,ids.length); const shellRequests=[];
  const shellBytes=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.initiatorType==='script'||r.initiatorType==='link').reduce((n,r)=>n+r.transferSize,0));
  for(const id of ids){
   errors=[];failed=[];
   await page.goto('http://127.0.0.1:8093/#game/'+id);
   try{
    await page.locator('#frame-host iframe:not([hidden])').waitFor({timeout:25000});
    const frame=page.frames()[1]; await frame.locator('#go').waitFor({state:'visible'});
    await frame.locator('#go').click(); await page.waitForTimeout(2600);
    const state=await frame.evaluate(()=>({id:document.documentElement.dataset.classicReady,stage:document.querySelector('#stage')?.textContent?.slice(0,140),overflow:document.documentElement.scrollWidth>innerWidth+1}));
    results.push({width,id,ready:true,start:true,state,errors:[...errors],failed:[...failed]});
   }catch(e){results.push({width,id,ready:false,error:String(e),errors:[...errors],failed:[...failed]});}
   await page.locator('#back').click(); await page.locator('#grid').waitFor({state:'visible'});
   if(await page.locator('iframe').count())throw Error('frame leaked');
   console.log(width,id,results.at(-1).ready,errors.length,failed.length);
  }
  await page.screenshot({path:'CLASSIC_APP/docs/library-'+width+'.png',fullPage:true});
  results.push({width,shellBytes});await context.close();
 }
 await browser.close();server.close();fs.writeFileSync('CLASSIC_APP/docs/BROWSER_RESULTS.json',JSON.stringify(results,null,2));
 const rounds=results.filter(r=>r.id); if(rounds.length!==80||rounds.some(r=>!r.ready||r.errors.length||r.failed.length||r.state.overflow))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
