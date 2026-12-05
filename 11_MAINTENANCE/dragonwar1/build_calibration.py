from pathlib import Path
import re,json,shutil,hashlib
S=Path('source-b01/puzzles');R=Path('project-zero/04_PUZZLES/dragonwar1');R.mkdir(parents=True,exist_ok=True)
ids={'001':'pz_tpath','002':'pz_aheart','003':'pz_laser','004':'pz_rush','005':'pz_pvalve'}
for n,id in ids.items():
 p=R/n;p.mkdir(exist_ok=True);src=S/n;shutil.copytree(src/'assets',p/'assets',dirs_exist_ok=True)
 for f in ['engine.js','board.js']:
  if(src/f).exists():
   raw=(src/f).read_text();(p/f).write_text(raw)
   pre="const module={exports:{}};\n"
   if f=='engine.js' and n in ['003','004']:pre="import Board from './board.module.mjs';\n"+pre+"const require=()=>Board;\n"
   (p/(f.replace('.js','.module.mjs'))).write_text(pre+raw+'\nexport default module.exports;\n')
 html=(src/'index.html').read_text();body=re.search(r'<body[^>]*>([\s\S]*)</body>',html).group(1);body=re.sub(r'<script[\s\S]*?</script>','',body);(p/'template.html').write_text(body)
 (p/'style.css').write_text((src/'style.css').read_text())
 # Convert only controller ownership, preserving the authored view and art paths.
 js=(src/('play.js'if n in ['001','002','005']else'view.js')).read_text()
 if n in ['001','002']:
  js=js.replace("'use strict';\n(function(){",'')
  js=js.rsplit('})();',1)[0]
  a=js.index('let raw;');b=js.index('function say',a)
  js=js[:a]+"let s=initialState;function sound(win=false){tone(win?'success':'tap')}\n"+js[b:]
  a=js.index('function save()');b=js.index('function dispatch(a)',a);js=js[:a]+js[b:]
  a=js.index('function dispatch(a)');b=js.index("for(const a of ['undo'",a)
  js=js[:a]+"function update(res,a={type:'restore'}){s=res.state;render();if(res.error)say(res.error,'error');else if(won())say(success,'success');else if(a.type==='hint')say(hint(),'hint');else if(full())say(failure,'error');else say(opening);}\nconst dispatch=send;\n"+js[b:]
  a=js.index('function stopPuzzleSound()');b=js.index('render();say',a);js=js[:a]+js[b:]
  js=js.replace('setTimeout(', 'scope.timeout(')
  js+="\nreturn {setState:(v,a,error)=>update({state:v,error},a),getState:()=>s,dispose(){}};"
 elif n=='005':
  js=js.replace("'use strict';(()=>{",'');js=js.rsplit('})();',1)[0]
  a=js.index('let s;try');b=js.index('const tanks=',a)
  js=js[:a]+"let s=initialState;const say=(v,k='info')=>{$('status').textContent=v;$('status').dataset.kind=k};\n"+js[b:]
  js=js.replace('function apply(a){s=E.step(s,a);save();paint()}','function apply(a){return send(a)}')
  js=js.replace("window.addEventListener('pagehide',()=>D8Audio.dispose());",'')
  js+="\nreturn {setState(v,a){s=v;paint();say(E.won(s)?'استقرت دائرة الضغط.':a?.type==='hint'?E.hint(s):'راجع العلاقات وإجمالي التدفق.',E.won(s)?'success':'info')},getState:()=>s,dispose(){}};"
 else:
  js=js.replace("(()=>{'use strict';",'');js=js.rsplit('})();',1)[0]
  a=js.index('function mount(root,');b=js.index('root.innerHTML=',a)
  js=js[:a]+"function mount(root){let s=initialState,hintN=0,dead=false,drag=null,muted=true;const onWin=()=>{};"+js[b:]
  js=re.sub(r'function save\(\)\{try\{storage\.setItem[\s\S]*?catch\{\}\}', 'function save(){}',js,count=1)
  if n=='003':
   a=js.index('b.onclick=()=>{');b=js.index(';board.append(b)',a)
   js=js[:a]+"b.onclick=()=>send({type:'rotate',i})"+js[b:]
  else:
   a=js.index('function move(i,n){');b=js.index("$('hint').onclick",a)
   js=js[:a]+"function move(i,n){send({type:'move',i,n})}"+js[b:]
  a=js.index("$('hint').onclick=");b=js.index('draw();return{',a)
  js=js[:a]+"$('hint').onclick=()=>send({type:'hint'});$('reset').onclick=()=>send({type:'reset'});if($('undo'))$('undo').onclick=()=>send({type:'undo'});$('mute').remove();"+js[b:]
  js=js.replace('return{getState:',"return{setState(v,a,error){s=v;hintN=a?.hintCount||0;draw(error?'error':a?.type==='hint'?'hint':'normal',error|| (a?.type==='hint'?E.hint(s,hintN):''))},getState:")
  js+="\nreturn mount(document.getElementById('mount'));"
 # Scope every global callback; no standalone save, audio context or controller globals survive.
 if n=='005':
  pipes=(src/'pipes.js').read_text().replace('new ResizeObserver(draw)','new ResizeObserver(draw)').replace("observer.observe(machine);","observer.observe(machine);scope.add(()=>observer.disconnect());").replace('requestAnimationFrame(draw)','scope.frame(draw)')
  js=pipes+'\nconst mountPressurePipes=window.mountPressurePipes;\n'+js
 target=(src/'target.js').read_text();js+='\n'
 # The layout pass must run before returning, after the controller built its DOM.
 marker=js.rfind('\nreturn ');end=js[marker:];js=js[:marker]
 if n in ['003','004']:js+="\nconst mountedView=mount(document.getElementById('mount'));\n";end='\nreturn mountedView;'
 js+='\n'+target+'\n'+end
 js=re.sub(r"(['\"])assets/",lambda m:'assetBase+'+m.group(1)+'assets/' if m.group(1)=="'" else m.group(0),js)
 js=js.replace('src="assets/','src="${assetBase}assets/')
 (p/'view.mjs').write_text('export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){\n'+js+'\n}')
 (p/'driver.mjs').write_text("import E from './engine.module.mjs';\nimport {createView} from './view.mjs';\nimport {createLegacyDriver} from '../runtime.mjs';\nexport const createDriver=options=>createLegacyDriver(options,{E,createView,number:'"+n+"',base:new URL('./',import.meta.url)});\n")
 (p/'SOURCE.json').write_text(json.dumps({'number':n,'historicalId':id,'sourceRelease':'OWNER_VISUAL_V13','engineSha256':hashlib.sha256((src/'engine.js').read_bytes()).hexdigest(),'viewAdaptation':'DOM and artwork reused; persistence/audio/actions transferred to Host'},indent=2))
print('Calibration source and view adapters generated')
