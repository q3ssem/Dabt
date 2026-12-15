#!/usr/bin/env python3
"""Re-run representative G3 classic sessions and independently verify offline storage."""
import argparse
from contextlib import contextmanager
from collections import deque
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import re
import socket
from statistics import median
from threading import Thread
import time
import traceback

from playwright.sync_api import Error, TimeoutError as PlaywrightTimeout, expect, sync_playwright

SAVE = 'miran:v2'


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.server.interrupted:
            self.close_connection = True
            try:
                self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            return
        super().do_GET()

    def log_message(self, format, *args):
        pass


@contextmanager
def origin(repository):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(repository)))
    server.interrupted = False
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield server, f'http://127.0.0.1:{server.server_port}'
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


def snapshot(page):
    return page.evaluate('key => localStorage.getItem(key)', SAVE)


def seed(page):
    page.evaluate('key => localStorage.setItem(key, JSON.stringify({hist:[],best:{},lv:{},days:{},'
                  'mute:true,sentinel:"r05-recovery"}))', SAVE)


def open_game(page, base, game):
    start = time.monotonic()
    page.goto(f'{base}/NEUROGENESIS/classic-play.html?game={game}')
    expect(page.locator('html')).to_have_attribute('data-classic-ready', game, timeout=24000)
    frame = page.frame_locator('#capsule')
    expect(frame.locator('#go')).to_be_visible()
    view = frame.locator('html').evaluate(
        'el => [innerWidth,innerHeight,devicePixelRatio,getComputedStyle(el).direction]'
    )
    assert view == [430,932,3,'rtl'], view
    return frame, round((time.monotonic() - start) * 1000)


def exit_game(page, frame):
    frame.locator('#quit').tap()
    page.wait_for_url('**/NEUROGENESIS/index.html#family-classic')
    assert len(page.frames) == 1 and page.locator('#capsule').count() == 0


def exact(label):
    return re.compile(rf'^\s*{re.escape(label)}\s*$')


def cards(frame):
    frame.locator('#cq').fill('لون تجريبي')
    frame.locator('#ca').fill('أزرق')
    frame.locator('#cadd').tap()
    frame.locator('#crev').tap()
    expect(frame.locator('.cq')).to_have_text('لون تجريبي')
    frame.locator('#crv').tap()
    expect(frame.locator('#cans')).to_have_text('أزرق')
    frame.locator('#cyes').tap()
    return 20, {}


def loci(frame):
    memory = []
    for index in range(5):
        room = frame.locator(f".lroom[data-i='{index}'].cur .lit")
        expect(room).not_to_have_text('')
        memory.append(room.inner_text())
    for index, item in enumerate(memory):
        expect(frame.locator(f".lroom[data-i='{index}'].cur")).to_be_visible()
        frame.locator('#lp .opt').filter(has_text=exact(item)).tap()
    return 125, {'loci':6}


def faces(frame):
    portrait = frame.locator('#fc')
    names = {}
    def visual_key():
        return portrait.evaluate("el => [...el.children].filter(e=>e.localName==='svg').map(e=>e.outerHTML).join('')")
    for index in range(1,5):
        expect(frame.locator('#tl')).to_have_text(f'تعارف {index}/4')
        names[visual_key()] = frame.locator('#fc .fname').inner_text()
    for phase in range(1,3):
        for index in range(1,5):
            expect(frame.locator('#tl')).to_have_text(f'جولة {phase}/2 · {index}/4')
            frame.locator('#fo .opt').filter(has_text=exact(names[visual_key()])).tap()
    return 200, {'faces':5}


def crash(frame):
    shown, choices = frame.locator('span.cri'), frame.locator('button.cri')
    points = 0
    for trial in range(1,13):
        expect(frame.locator('#tl')).to_have_text(f'{trial}/12')
        count = min(14,trial+3)
        expect(shown).to_have_count(count)
        studied = set(shown.all_inner_texts())
        expect(choices).to_have_count(count+1,timeout=12000)
        [new] = set(choices.all_inner_texts()) - studied
        choices.filter(has_text=exact(new)).tap()
        points += 10*count
    return points, {'crash':14}


def confidence(frame):
    visible = frame.locator('#stage #cf')
    visible.evaluate("""el => {
      el.r05 = {};
      const capture = () => {
        const cards = [...el.querySelectorAll('svg.cbox')];
        if (cards.length !== 2) return;
        const dots = cards.map(card => card.querySelectorAll('circle').length);
        const widths = cards.map(card => Number(card.querySelector('rect + rect')?.getAttribute('width') || 0));
        const values = dots.some(Boolean) ? dots : widths;
        if (values.some(Boolean)) el.r05[document.querySelector('#tl').textContent] = values;
      };
      new MutationObserver(capture).observe(el,{childList:true});
      capture();
    }""")
    for index in range(1,25):
        label = f'{index}/24'
        expect(frame.locator('#tl')).to_have_text(label)
        values = visible.evaluate('(el,label) => el.r05[label]', label)
        assert values and values[0] != values[1], (label, values)
        frame.locator('#cl' if values[0] > values[1] else '#cr').tap()
        frame.get_by_role('button',name='100%',exact=True).tap()
        expect(frame.locator('#sc')).to_have_text(str(index*25))
    return 600, {'confD':2}


def navigate(frame):
    board=frame.locator('#nsv')
    expect(board.locator('.st')).to_be_visible()
    start,size,walls,goals=board.evaluate("""svg => {
      const start=svg.querySelector('.st');
      const center=axis=>Number(start.getAttribute(axis)) + Number(start.getAttribute('width'))/2;
      return [[center('x'),center('y')],2*Number(start.getAttribute('width')),
              [...svg.querySelectorAll('.wl')].map(e=>['x1','y1','x2','y2'].map(k=>Number(e.getAttribute(k)))),
              [...svg.querySelectorAll('.cp')].map(e=>['cx','cy'].map(k=>Number(e.getAttribute(k))))];
    }""")
    width=round(100/size)
    edges={frozenset(((round(x/size),round(y/size)),(round(u/size),round(v/size)))) for x,y,u,v in walls}
    at=tuple(math.floor(v/size) for v in start)
    frame.locator('#rd').tap()
    for raw in goals:
        goal=tuple(math.floor(v/size) for v in raw)
        frontier=deque([(at,[])])
        seen={at}
        route=None
        while frontier:
            (x,y),path=frontier.popleft()
            if (x,y)==goal:
                route=path
                break
            moves=(('N',(x,y-1),((x,y),(x+1,y))),('S',(x,y+1),((x,y+1),(x+1,y+1))),
                   ('E',(x+1,y),((x+1,y),(x+1,y+1))),('W',(x-1,y),((x,y),(x,y+1))))
            for direction,(u,v),edge in moves:
                if 0<=u<width and 0<=v<width and (u,v) not in seen and frozenset(edge) not in edges:
                    seen.add((u,v))
                    frontier.append(((u,v),path+[direction]))
        assert route is not None
        for direction in route:
            frame.locator(f"#pd button[data-d='{direction}']").tap()
        at=goal
    return 60*len(goals)+200,{'nav':2}


def steps(frame):
    stage=frame.locator('#stage')
    stimulus=stage.locator('#sn')
    expect(stimulus).to_be_visible()
    points=taps=0
    sides=set()
    while not stage.locator('.res').count():
        try:
            expect(stimulus).to_have_class('stnum on',timeout=3500)
        except AssertionError:
            if stage.locator('.res').count():
                break
            raise
        numeral=int(stimulus.inner_text())
        right_even='يمين = زوجي' in stage.locator('#sr').inner_text()
        sides.add(right_even)
        if numeral==5:
            try:
                expect(stimulus).to_have_class('stnum',timeout=3500)
            except AssertionError:
                if stage.locator('.res').count():
                    break
                raise
        else:
            right=(numeral%2==0)==right_even
            try:
                stage.locator('#srt' if right else '#sl').tap(timeout=750)
            except PlaywrightTimeout:
                if stage.locator('.res').count():
                    break
                continue
            if stimulus.count() and stimulus.get_attribute('class',timeout=750)=='stnum good':
                taps+=1
        counter=stage.locator('#sc')
        if counter.count():
            mapped=int(counter.inner_text(timeout=750))
            assert mapped>=points
            points=mapped
    assert taps>=12 and len(sides)==2,(taps,sides)
    return points,{}

GAMES = {'cards':cards,'loci':loci,'faces':faces,'crash':crash,'conf':confidence,'nav':navigate,'steps':steps}


def play(page, base, game, image):
    frame, elapsed = open_game(page,base,game)
    frame.locator('#go').tap()
    points, levels = GAMES[game](frame)
    expect(frame.locator('#stage #cnt')).to_have_text(str(points), timeout=12000)
    saved = snapshot(page)
    state = json.loads(saved)
    [record] = state['hist']
    assert state['sentinel'] == 'r05-recovery' and record['g'] == game and record['pts'] == points, state
    assert all(state['lv'].get(key) == value for key,value in levels.items()), state['lv']
    if game == 'steps':
        assert 700 <= state['lv']['stepsMs'] <= 2400
    if game == 'cards':
        [card] = state['cards']
        assert card['box'] == 1 and card['due'] > record['ts'], card
    if image:
        image.parent.mkdir(parents=True,exist_ok=True)
        page.screenshot(path=image, animations='disabled')
    frame.locator('#ag').tap()
    expect(frame.locator('#stage .res')).to_have_count(0)
    exit_game(page,frame)
    assert snapshot(page) == saved
    page.reload()
    assert snapshot(page) == saved
    return {'status':'PASS','record':record,'levels':levels,'readyMs':elapsed,
            'replayCancelled':True,'persistedAfterReload':True}


WORKER = """type => new Promise((resolve,reject) => {
 const channel=new MessageChannel(), watchdog=setTimeout(()=>reject(Error(type)),90000);
 channel.port1.onmessage=e=>{clearTimeout(watchdog);channel.port1.close();resolve(e.data)};
 navigator.serviceWorker.controller.postMessage({type,group:'brain',mode:'safe'},[channel.port2]);
})"""

HASH_CACHE = """async ({generation, members}) => {
 const names=(await caches.keys()).filter(key=>key.endsWith('-gen-'+generation+'-verified'));
 if(names.length!==1) throw Error('Expected one active verified cache');
 const cache=await caches.open(names[0]); const failures=[]; let aliases=0;
 for(const member of members){
   let response=await cache.match(new URL('/'+member.path,location.origin));
   const alias=response?.headers.get('x-mindlab-media-key');
   if(alias){
     aliases++;
     const media=member.path.split('.').at(-1).toLowerCase();
     if(alias!==[media,member.bytes,member.sha256].join(':')){
       failures.push([member.path,'alias']); continue;
     }
     response=await cache.match(new URL('/__mindlab_internal__/media/'+alias,location.origin));
   }
   if(!response){failures.push([member.path,'body']);continue}
   const body=await response.arrayBuffer();
   const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',body))]
       .map(byte=>byte.toString(16).padStart(2,'0')).join('');
   if(body.byteLength!==member.bytes||digest!==member.sha256) failures.push([member.path,'hash']);
 }
 return {checked:members.length,aliases,failures};
}"""


def storage(args, ctx, page, server, base, report):
    manifest_path = args.repo/'03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json'
    [brain] = [world for world in json.loads(manifest_path.read_bytes())['worlds'] if world['id']=='brain']
    generation = sha256((args.repo/'GENERATION_MANIFEST.json').read_bytes()).hexdigest()
    started = time.monotonic()
    page.goto(base+'/03_APPLICATION/index.html#downloads')
    report['coldLoadEventMs'] = round(1000*(time.monotonic()-started))
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    cdp = ctx.new_cdp_session(page) if args.engine == 'chromium' else None
    if cdp:
        cdp.send('Storage.overrideQuotaForOrigin',{'origin':base,'quotaSize':1024**3})
    handshake = page.evaluate("async()=> (await fetch('/__mindlab_internal__/generation')).json()")
    assert handshake['client']==handshake['worker']==generation, handshake
    report['handshake'] = handshake
    state = page.evaluate(WORKER,'library-offline-status')
    for _ in brain['files']:
        if state.get('complete'):
            break
        ready = state['readyFiles']
        state = page.evaluate(WORKER,'library-offline-batch')
        assert state['status']=='ok' and state['readyFiles'] > ready, state
    assert state['complete'] and state['readyFiles']==state['totalFiles']==len(brain['files'])
    report['download'] = state
    report['hashes'] = page.evaluate(HASH_CACHE, {'generation':generation,'members':brain['files']})
    assert not report['hashes']['failures'], report['hashes']
    seed(page)
    cycles, heap, frames = [], [], []
    selectors = {'cards':'#cq','juggle':'#cv','crash':'.cri','mmap':'.mmc'}
    for index,game in enumerate(tuple(selectors)*3,1):
        previous = snapshot(page)
        frame, elapsed = open_game(page,base,game)
        frame.locator('#go').tap()
        expect(frame.locator('#stage '+selectors[game]).first).to_be_visible()
        if game == 'juggle':
            frames.extend(frame.locator('#cv').evaluate("""canvas => new Promise(resolve => {
              const samples=[]; let previous;
              function step(now) {
                if (previous!==undefined) samples.push(now-previous);
                previous=now;
                if(samples.length<60) requestAnimationFrame(step); else resolve(samples);
              }
              requestAnimationFrame(step);
            })"""))
        exit_game(page,frame)
        assert snapshot(page)==previous
        cycles.append({'game':game,'readyMs':elapsed,'framesAfterExit':len(page.frames)})
        if cdp and index%4==0:
            cdp.send('HeapProfiler.collectGarbage')
            heap.append({'cycles':index,**cdp.send('Runtime.getHeapUsage')})
    report['performance']={'cycles':cycles,'navigationMedianMs':median(x['readyMs'] for x in cycles),
                           'frameMedianMs':median(frames),'frameP95Ms':sorted(frames)[math.ceil(len(frames)*.95)-1],
                           'frameSamples':len(frames),'heap':heap}
    server.interrupted=True
    try:
        ctx.request.get(base+'/index.html',timeout=2500,max_retries=0)
    except Error:
        report['originDisconnected']=True
    else:
        raise AssertionError('Test origin unexpectedly still accepts HTTP')
    report['offlineRound']=play(page,base,'loci',args.screenshots/'offline-loci.png')
    server.interrupted=False

    saved=snapshot(page)
    page.goto(base+'/03_APPLICATION/index.html#settings')
    with page.expect_download() as downloaded:
        page.get_by_role('button',name='تنزيل نسخة احتياطية').tap()
    backup=Path(downloaded.value.path()).read_bytes()
    assert dict(json.loads(backup)['entries'])[SAVE]==saved
    previous=json.dumps({**json.loads(saved),'sentinel':'before-restore'})
    page.evaluate('([key,value])=>localStorage.setItem(key,value)',[SAVE,previous])
    file=page.locator('#cr-restore-file')
    file.set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{}'})
    expect(page.locator('.titan-data')).to_contain_text('لا يمكن استخدام هذا الملف')
    assert snapshot(page)==previous
    file.set_input_files({'name':'r05.json','mimeType':'application/json','buffer':backup})
    expect(page.locator('.titan-data')).to_contain_text('مختلفًا عن الجهاز')
    # G5 restoration now has an explicit second confirmation. Exercise both paths.
    restore=page.get_by_role('button',name=re.compile('^استعادة \\('))
    restore.tap()
    confirm=page.locator('dialog.g5-confirm[open]')
    expect(confirm).to_be_visible()
    confirm.locator('[data-answer=no]').tap()
    expect(confirm).to_have_count(0)
    assert snapshot(page)==previous, 'cancel must not write restored data'
    restore.tap()
    expect(confirm).to_be_visible()
    with page.expect_event('domcontentloaded',timeout=30000):
        confirm.locator('[data-answer=yes]').tap()
    assert snapshot(page)==saved
    backups=page.evaluate("""() => Object.keys(localStorage)
        .filter(k=>k.startsWith('mindlab6:restore-backup:'))
        .map(k=>Object.fromEntries(JSON.parse(localStorage.getItem(k))))""")
    assert any(item.get(SAVE)==previous for item in backups)
    report['backupRestore']={'status':'PASS','priorValuePreserved':True,'invalidRejected':True,'cancelPreserved':True}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('engine',choices=('chromium','webkit'))
    parser.add_argument('--repo',type=Path,default=Path.cwd())
    parser.add_argument('--games',nargs='+',choices=GAMES)
    parser.add_argument('--storage',action='store_true')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--screenshots',type=Path,required=True)
    args=parser.parse_args()
    if not (args.games or args.storage):
        parser.error('Provide --games or --storage')
    report={'engine':args.engine,'status':'FAIL','games':{},'physicalDevice':False}
    args.out.parent.mkdir(parents=True,exist_ok=True)
    write=lambda:args.out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    try:
        with origin(args.repo) as (server,base),sync_playwright() as pw:
            executable=os.getenv(f'MINDLAB_{args.engine.upper()}_EXECUTABLE')
            browser=getattr(pw,args.engine).launch(**({'executable_path':executable} if executable else {}))
            report['version']=browser.version
            for game in args.games or []:
                ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
                try:
                    page=ctx.new_page()
                    page.goto(base+'/NEUROGENESIS/index.html#family-classic')
                    seed(page)
                    report['games'][game]=play(page,base,game,args.screenshots/f'{game}.png')
                except Exception:
                    report['games'][game]={'status':'FAIL','error':traceback.format_exc()}
                finally:
                    ctx.close()
                    write()
            if args.storage:
                ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,
                                        has_touch=True,accept_downloads=True)
                storage(args,ctx,ctx.new_page(),server,base,report)
            report['status']='PASS' if all(value['status']=='PASS' for value in report['games'].values()) else 'FAIL'
    except Exception:
        report['error']=traceback.format_exc()
    finally:
        write()
    return report['status']!='PASS'


if __name__=='__main__':
    raise SystemExit(main())
