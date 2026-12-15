const {chromium,webkit}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
const origin=process.argv[2];assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin));
const bin=process.env.SERVERLESS_CHROME?require('@sparticuz/chromium'):null;
const browser=await (process.argv[3]==='webkit'?webkit:chromium).launch(bin?{executablePath:await bin.executablePath(),args:bin.args.filter(x=>!x.includes('single-process')&&!x.includes('disable-web-security'))}:{});
try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:3}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.goto(origin+'/03_APPLICATION/index.html');
await p.locator('[data-portal=journey]').waitFor();
await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});
for(const id of ['pz_pmaze','pz_yhold','pz_ydoor','pz_river','pz_rush','pz_scale','pz_laser','pz_untangle','pz_stroke','pz_pipe']){
 const times=[];
 for(let n=0;n<4;n++){
 await p.evaluate(id=>{window.t0=performance.now();location.hash='#puzzle/'+id},id);
 await p.waitForFunction(()=>document.querySelector('.cr-stage-tile:enabled,.cr-open-recovery')||document.querySelector('.runtime-mount:not(.cr-preparing) .puzzle-runtime')?.getClientRects().length,null,{timeout:12000});
 assert.equal(await p.locator('.cr-open-recovery').count(),0,id);
 times.push(await p.evaluate(()=>Math.round(performance.now()-window.t0)));
 if(n===3){
 const tile=p.locator('.cr-stage-tile:enabled').first();if(await tile.isVisible())await tile.tap();
 await p.locator('.runtime-mount:visible .puzzle-runtime').first().waitFor({timeout:8000});
 await p.waitForTimeout(400);
 console.log('MOUNT',id,await p.locator('.runtime-mount').innerText().then(t=>t.slice(0,50)));
 }
 await p.evaluate(()=>location.hash='#home');await p.locator('[data-portal=journey]').waitFor();
 }
 console.log('OPEN_MS',id,...times);
}
console.log('page errors',errors);assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
