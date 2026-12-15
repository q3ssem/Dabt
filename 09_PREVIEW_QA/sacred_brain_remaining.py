#!/usr/bin/env python3
"""Remaining classic games: complete normal-clock sessions using visible UI.
Correctness is not asserted for deliberately arbitrary answers. No test hooks,
hidden solutions, forced finish, simulated engine, or time acceleration.
"""
import json,re,sys,time,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect,TimeoutError as PWTimeout
from g3_r05_recovery import origin,open_game,exit_game,seed,snapshot

GROUPS={
 'quiz':['fold','matrix','series','deduce','brake','sw'],
 'perception':['hawk','glance','dd','scene'],
 'memory':['juggle','mot','piano','symspan','mmap'],
 'timed':['pm','racer','radar']
}
engine,group=sys.argv[1:3]
out=Path(f'/tmp/brain-remaining-{engine}-{group}.json')
report={'engine':engine,'group':group,'physicalDevice':False,'normalClock':True,'games':[]}
def save():out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
def act(f,sel):
    b=f.locator(sel).first
    if not b.count() or not b.is_visible() or not b.is_enabled():return False
    try:b.tap(timeout=800);return True
    except PWTimeout:return False

# Select a visible unmarked blue circle using only canvas pixels. The original
# renderer paints unselected balls #5B66A0. No access to private ball state.
CANVAS="""cv=>{
 const c=cv.getContext('2d'),w=cv.width,h=cv.height,a=c.getImageData(0,0,w,h).data;
 const blue=(x,y)=>{if(x<0||x>=w||y<0||y>=h)return false;
 const i=(y*w+x)*4;return a[i]===91&&a[i+1]===102&&a[i+2]===160&&a[i+3]===255};
 const s=Math.max(3,Math.floor(w*.016)),step=Math.max(2,Math.floor(w*.006));
 for(let y=s;y<h-s;y+=step)for(let x=s;x<w-s;x+=step)
 if(blue(x,y)&&blue(x+s,y)&&blue(x-s,y)&&blue(x,y+s)&&blue(x,y-s)){
  const r=cv.getBoundingClientRect();return {x:x/w*r.width,y:y/h*r.height};
 }
 return null;
}"""
def drive(page,f,id):
    stage=f.locator('#stage')
    deadline=time.monotonic()+300
    actions=0
    last=''
    while time.monotonic()<deadline:
        if stage.locator('.res').count():return actions
        if id in GROUPS['quiz']:
            # During feedback, wait for the next prompt; never use marked answers.
            if not stage.locator('#qo .opt.ok,#qo .opt.no').count():
                actions+=int(act(f,'#qo .opt'))
        elif id in ('hawk','glance','dd'):
            if id=='hawk' and act(f,'#hkgo'):actions+=1
            elif id=='dd' and act(f,'#ch button:enabled'):actions+=1
            else:
                slots=f.locator('#f .ddslot')
                if slots.count() and not f.locator('#f .ddslot.right,#f .ddslot.wrong').count():
                    actions+=int(act(f,'#f .ddslot:not(.pk)'))
        elif id=='scene':
            actions+=int(act(f,'#qq .opt:enabled'))
        elif id=='symspan':
            if f.locator('#jb').count() and f.locator('#jb').is_visible():
                actions+=int(act(f,'#jy'))
            else:actions+=int(act(f,'#ss .sgc:enabled:not(.pk)'))
        elif id=='mmap':
            if f.locator('#mmw .mmt').count():
                if not f.locator('#mmw .mmt.on').count():actions+=int(act(f,'#mmw .mmt'))
                if f.locator('#mmw .mmt.on').count():actions+=int(act(f,'#mmw .mmc:enabled:not(.anc):not(.pl)'))
        elif id in ('juggle','mot'):
            m=f.locator('#m')
            if m.count() and m.inner_text().startswith('المس'):
                cv=f.locator('#cv')
                if cv.count() and cv.is_visible():
                    pos=cv.evaluate(CANVAS)
                    if pos:
                        cv.tap(position=pos,timeout=2000);actions+=1
        elif id=='piano':
            m=f.locator('#m')
            if m.count() and 'دورك' in m.inner_text():
                actions+=int(act(f,'#pk .pkey'))
        elif id=='pm':
            if f.locator('#pc.cue,#pc.cue2').count():actions+=int(act(f,'#star'))
            elif f.locator('#dg').count():
                digit=f.locator('#dg').inner_text().strip()
                if digit.isdigit():actions+=int(act(f,'#ev' if int(digit)%2==0 else '#od'))
        elif id=='racer':
            # Track visible target sign exactly. Steering exercise is already in R10 QA;
            # here complete the classic game on its own unmodified clock.
            sig=f.locator('#sl.on')
            if sig.count():
                cur=sig.inner_html()
                target=f.locator('.signbar .sgw .sg').inner_html()
                if cur and cur!=last and cur==target:actions+=int(act(f,'#stage .ctrl #go'))
                last=cur
            else:last=''
        elif id=='radar':
            actions+=int(act(f,'#rf button.rdt:not(.gone):not(.bad):not(.hit)'))
        time.sleep(.12)
    raise AssertionError(f'{id} no result after 300 seconds; actions={actions}')
with origin(Path.cwd()) as (_,base),sync_playwright() as p:
    b=getattr(p,engine).launch()
    for id in GROUPS[group]:
        row={'id':id,'status':'FAIL'}
        ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
        page=ctx.new_page();errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        try:
            page.goto(base+'/NEUROGENESIS/index.html#family-classic');seed(page)
            f,ready=open_game(page,base,id)
            f.locator('#go').tap()
            start=time.monotonic()
            row['actions']=drive(page,f,id)
            row['seconds']=round(time.monotonic()-start,2)
            saved=snapshot(page);state=json.loads(saved)
            assert state['sentinel']=='r05-recovery'
            assert len(state['hist'])==1 and state['hist'][0]['g']==id,state
            assert isinstance(state['hist'][0]['pts'],(int,float))
            row['points']=state['hist'][0]['pts']
            exit_game(page,f);page.reload()
            assert snapshot(page)==saved
            assert not errors,errors
            row.update(status='PASS',persistedAfterReload=True,readyMs=ready)
        except Exception:row['error']=traceback.format_exc()[-1800:]
        finally:
            row['pageErrors']=errors;report['games'].append(row);save();ctx.close()
            print('BRAIN_REMAINING',json.dumps(row,ensure_ascii=False),flush=True)
    b.close()
report['status']='PASS' if all(r['status']=='PASS' for r in report['games']) else 'FAIL';save()
assert report['status']=='PASS',[(r['id'],r.get('error')) for r in report['games'] if r['status']!='PASS']
