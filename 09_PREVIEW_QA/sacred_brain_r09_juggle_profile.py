#!/usr/bin/env python3
"""R09: targeted Juggle frame diagnostics, no engine modifications or forced clocks."""
import argparse, json, math, os, traceback
from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright, expect
from g3_r05_recovery import origin, open_game, exit_game, seed, snapshot

SAMPLE = """(el, active) => new Promise(resolve => {
 const samples=[]; let previous, id, ended=false;
 const finish=()=>{if(ended)return;ended=true;clearTimeout(watchdog);cancelAnimationFrame(id);resolve(samples)};
 const watchdog=setTimeout(finish,8000);
 const tick=now=>{
  if(!el.isConnected || document.hidden || (active && !document.querySelector('#m')?.textContent.trim().startsWith('احفظ'))) {finish();return}
  if(previous!==undefined)samples.push(now-previous);
  previous=now;
  if(samples.length>=60)finish();else id=requestAnimationFrame(tick);
 };
 id=requestAnimationFrame(tick);
})"""
def stats(x):
    assert len(x)>=30, f'insufficient visible-phase samples: {len(x)}'
    return dict(n=len(x),medianMs=median(x),p95Ms=sorted(x)[math.ceil(len(x)*.95)-1],over33Ms=sum(v>33.34 for v in x),rawMs=x)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('engine',choices=['chromium','webkit'])
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--repo',type=Path,default=Path.cwd())
    a=p.parse_args()
    report=dict(engine=a.engine,physicalDevice=False,normalClock=True,status='FAIL',cycles=[])
    try:
        with origin(a.repo) as (_,base),sync_playwright() as pw:
            path=os.getenv(f'MINDLAB_{a.engine.upper()}_EXECUTABLE')
            browser=getattr(pw,a.engine).launch(**({'executable_path':path} if path else {}))
            report['browserVersion']=browser.version
            ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
            page=ctx.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(base+'/NEUROGENESIS/index.html#family-classic')
            seed(page)
            for i in range(3):
                before=snapshot(page)
                frame,ready=open_game(page,base,'juggle')
                idle=stats(frame.locator('#go').evaluate(SAMPLE,False))
                frame.locator('#go').tap()
                canvas=frame.locator('#cv')
                expect(canvas).to_be_visible()
                active=stats(canvas.evaluate(SAMPLE,True))
                exit_game(page,frame)
                assert snapshot(page)==before, 'abandoned round changed persistence'
                report['cycles'].append(dict(cycle=i+1,readyMs=ready,idle=idle,active=active,framesAfterExit=len(page.frames)))
            assert not errors,errors
            ctx.close()
            browser.close()
        report['status']='DIAGNOSTIC_COMPLETE'
    except Exception:
        report['error']=traceback.format_exc()
    finally:
        a.out.parent.mkdir(parents=True,exist_ok=True)
        a.out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    return int(report['status']!='DIAGNOSTIC_COMPLETE')
if __name__=='__main__':
    raise SystemExit(main())
