from pathlib import Path
import re,json,shutil,hashlib
S=Path('source-b02/puzzles');R=Path('project-zero/04_PUZZLES/dragonwar1')
ids={'006':'pz_abridge','007':'pz_aport','008':'pz_aflow','009':'pz_agiant','010':'pz_aherd'}
layout=(S/'007/target.js').read_text()
for n,id in ids.items():
 src=S/n;p=R/n;p.mkdir(exist_ok=True);shutil.copytree(src/'assets',p/'assets',dirs_exist_ok=True)
 factory=n in ['009','010'];engine='engine.mjs' if factory else 'engine.js'
 raw=(src/engine).read_text();(p/engine).write_text(raw)
 if not factory:(p/'engine.module.mjs').write_text('const module={exports:{}};\n'+raw+'\nexport default module.exports;\n')
 html=(src/'index.html').read_text();body=re.search(r'<body[^>]*>([\s\S]*)</body>',html).group(1);body=re.sub(r'<script[\s\S]*?</script>','',body);(p/'template.html').write_text(body)
 (p/'style.css').write_text((src/'style.css').read_text())
 prefix=''
 if n=='006':
  js=(src/'play.js').read_text().replace("'use strict';(()=>{",'').rsplit('})();',1)[0]
  a=js.index('let s;try');b=js.index('function say',a);js=js[:a]+'let s=initialState;const storageOK=true;\n'+js[b:]
  js=js.replace('function apply(a){s=E.step(s,a);save();paint()}','function apply(a){return send(a)}')
  js=js.replace('clearTimeout(suppressTimer);','suppressTimer?.();').replace('suppressTimer=setTimeout(', 'suppressTimer=scope.timeout(')
  js=js.replace("s={...s,path:finished.path,submitted:false};\n  save();\n  paint();", "const previous=s.path.slice();let shared=0;while(shared<previous.length&&shared<finished.path.length&&previous[shared]===finished.path[shared])shared++;for(let j=previous.length-2;j>=shared-1;j--)send({type:'pick',i:previous[j]});for(const i of finished.path.slice(shared))send({type:'pick',i});")
  js=js.replace("window.addEventListener('pagehide',()=>D8Audio.dispose());",'')
  end="return {setState(v,a){s=v;paint();if(a.type==='hint')say(E.hint(s),'hint');else if(E.won(s))say('اشتعلت المنارة. عبرت نهى الوادي.','success');},dispose(){clearGesture();suppressTimer?.();}};"
 elif n in ['007','008']:
  view='harbor-view.js' if n=='007' else 'flow-view.js';prefix=(src/view).read_text()+('\nconst drawHarbor=window.drawHarbor;\n' if n=='007' else '\nconst drawFlow=window.drawFlow;\n')
  prefix=prefix.replace('new Image()', 'new ScopedImage()')
  prefix="function ScopedImage(){const image=new Image();scope.add(()=>{image.onload=null;image.onerror=null});return image}\n"+prefix
  js=(src/'play.js').read_text();a=js.index('let state;try');b=js.index('const num=',a)
  js=js[:a]+"let state=initialState,lastAction=null,storageOK=true,activeGate=0;\n"+js[b:]
  a=js.index('function dispatch(a)');b=js.index('function button(',a);js=js[:a]+'const dispatch=send;\n'+js[b:]
  if 'function stopPuzzleSound' in js:js=js[:js.index('function stopPuzzleSound')]
  end="return {setState(v,a){state=v;lastAction=a.type;if(a.type==='reset')activeGate=0;render()},dispose(){}};"
 else:
  js=(src/'app.mjs').read_text();js=re.sub(r"import .*?from './[^']+';",'',js)
  js=js.replace('export function mount(root)', 'function mount(root)')
  js=js.replace('const e=createEngine()', "const e={snapshot:()=>E.snapshot(state),isSolved:()=>E.won(state),serialize:()=>state,hint:stage=>E.hint(state,stage)}")
  js=js.replace("mount(document.querySelector('#app'));",'')
  common='''function mountCommon(root,e,draw,initial,success){
 const q=id=>root.querySelector('#'+id),on=(el,type,fn)=>scope.listen(el,type,fn);
 function render(a={type:'restore'},error){draw(e.snapshot());let won=e.isSolved();q('status').textContent=error|| (won?success:a.type==='hint'?e.hint(a.hintCount):initial);q('status').dataset.kind=error?'error':won?'success':a.type==='hint'?'hint':'info';q('save').textContent='';q('hint').disabled=won;}
 const act=send;on(q('hint'),'click',()=>act({type:'hint'}));on(q('reset'),'click',()=>act({type:'reset'}));q('mute').remove();
 function board(el,fn){let start=null,drag=false;on(el,'pointerdown',ev=>{const b=ev.target.closest('[data-cell]');if(!b||b.disabled)return;start={x:ev.clientX,y:ev.clientY};drag=false});on(el,'pointerup',ev=>{if(!start)return;if(Math.hypot(ev.clientX-start.x,ev.clientY-start.y)>15){const b=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-cell]');if(b&&!b.disabled){drag=true;fn(+b.dataset.cell)}}start=null});on(el,'pointercancel',()=>{start=null;drag=false});on(el,'click',ev=>{const b=ev.target.closest('[data-cell]');if(b&&!b.disabled&&!drag)fn(+b.dataset.cell);drag=false});}
 render();return {on,act,board,setState(v,a,error){state=v;render(a,error)},dispose(){}};
 }
'''
  prefix='const E=window.Engine;let state=initialState;const {N,traces,water,config,at}=E;\n'+common
  end='return mountedView;'
  js+="\nconst mountedView=mount(document.querySelector('#app'));\n"
 # The authored layout pass runs after DOM creation, in the scoped document.
 js=prefix+js+'\n'+(layout if n!='008' else layout)+'\n'+end
 js=re.sub(r"(['\"])assets/",lambda m:'assetBase+'+m.group(1)+'assets/' if m.group(1)=="'" else m.group(0),js)
 js=js.replace('src="assets/','src="${assetBase}assets/')
 (p/'view.mjs').write_text('export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){\n'+js+'\n}')
 pre="import E from './engine.module.mjs';\n" if not factory else "import * as source from './engine.mjs';\nimport {factoryModel} from '../factory-model.mjs';\nconst E=factoryModel(source);\n"
 (p/'driver.mjs').write_text(pre+"import {createView} from './view.mjs';\nimport {createLegacyDriver} from '../runtime.mjs';\nexport const createDriver=options=>createLegacyDriver(options,{E,createView,number:'"+n+"',base:new URL('./',import.meta.url)});\n")
 (p/'SOURCE.json').write_text(json.dumps({'number':n,'historicalId':id,'sourceRelease':'R03','engineSha256':hashlib.sha256((src/engine).read_bytes()).hexdigest(),'viewAdaptation':'Original engine and authored view; actions, persistence, audio and lifecycle owned by central Host'},indent=2))
print('006–010 candidate adapters generated; NOT YET browser verified')
