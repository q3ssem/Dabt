from pathlib import Path
import re,json,shutil,hashlib
S=Path('source-b03/puzzles');R=Path('project-zero/04_PUZZLES/dragonwar1');ids={'011':'pz_alayer','012':'pz_alight','013':'pz_aarch','014':'pz_acity','015':'pz_acur'}
for n,id in ids.items():
 src=S/n;p=R/n;p.mkdir(exist_ok=True);shutil.copytree(src/'assets',p/'assets',dirs_exist_ok=True)
 shutil.copy2(src/'engine.js',p/'engine.js');data='definition.json' if n in ['014','015'] else 'level.json';shutil.copy2(src/data,p/data)
 (p/'definition.mjs').write_text('export default '+(src/data).read_text()+';\n')
 html=(src/'index.html').read_text();m=re.search(r'<body[^>]*>([\s\S]*)</body>',html);body=m.group(1) if m else html[html.index('<div id="app">'):html.index('<script')];body=re.sub(r'<script[\s\S]*?</script>','',body);(p/'template.html').write_text(body)
 css=((src/'base.css').read_text()+'\n' if (src/'base.css').exists() else '')+(src/'style.css').read_text();(p/'style.css').write_text(css)
 js=(src/'view.js').read_text().replace('export function ','function ')
 if n=='011':
  js=js.replace('function createView(', 'function authoredView(')
  js+='''\nconst view=authoredView(document.querySelector('#app'),definition,(type,arg)=>{if(type!=='mute')send(type==='edit'?arg:{type})});
return {setState(v,a,error){const state=E.snapshot(v);view.render(state,error|| (state.solved?'أعدتِ بناء التسلسل الزمني بدقة!':a.type==='hint'?E.hint(v):state.complete?'خط الزمن غير متسق. المس الأحداث المتعارضة لإعادة ترتيبها.':'رتبي الأحداث من الأقدم إلى الأحدث.'),error?'error':state.solved?'success':a.type==='hint'?'hint':'info','',true)},dispose(){view.dispose()}};
'''
  pre="import {createEngine} from './engine.js';\nimport {factoryModel} from '../factory-model.mjs';\nconst E=factoryModel({createEngine(){const e=createEngine(definition);return {...e,isSolved:()=>e.snapshot().solved,dispatch:a=>{if(a.type==='reset'){e.reset();return {ok:true}}return e.dispatch(a)}}}});\n"
 elif n in ['012','013']:
  js+="\nconst view=mountView(document.querySelector('#game'),definition,send);\nreturn {setState(v,a,error){const state=E.snapshot(v);view.render(state,error?'error':state.success?'success':a.type==='hint'?'hint':'info',error||a.engineMessage||(state.success?'استعدت المحاولة المكتملة بنجاح.':a.type==='hint'?E.hint(v):''))},dispose(){view.dispose()}};"
  pre="import {createEngine} from './engine.js';\nimport {appliedModel} from '../level-model.mjs';\nconst E=appliedModel(createEngine(definition));\n"
 else:
  js+='''\nconst area=document.querySelector('main'),feedback=document.querySelector('#feedback');
for(const type of ['check','hint','reset'])scope.listen(document.querySelector('#'+type),'click',()=>send({type}));
return {setState(v,a){const state=E.snapshot(v);paint(state,area,command=>send(command));feedback.textContent=state.notice;feedback.dataset.phase=state.phase;document.querySelector('#storage-note').textContent='';document.querySelector('#check').disabled=state.won;document.querySelector('#hint').disabled=state.won;document.querySelector('#badge').textContent=state.won?'اكتمل':'تحدٍ واحد';},dispose(){for(const animation of area.getAnimations({subtree:true}))animation.cancel();area.replaceChildren()}};
'''
  pre="import {makeGame} from './engine.js';\nimport {journalModel} from '../level-model.mjs';\nconst E=journalModel(makeGame,definition);\n"
 # Preserve authored URLs, including URLs inside template strings and CSS values.
 js=js.replace("url('assets/","url('${assetBase}assets/").replace("'url(assets/","'url('+assetBase+'assets/")
 js=re.sub(r"'assets/", "assetBase+'assets/",js);js=js.replace('src="assets/','src="${assetBase}assets/')
 (p/'view.mjs').write_text("import definition from './definition.mjs';\nexport function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){\nconst E=window.Engine;\n"+js+'\n}')
 (p/'driver.mjs').write_text("import definition from './definition.mjs';\n"+pre+"import {createView} from './view.mjs';\nimport {createLegacyDriver} from '../runtime.mjs';\nexport const createDriver=options=>createLegacyDriver(options,{E,createView,number:'"+n+"',base:new URL('./',import.meta.url)});\n")
 (p/'SOURCE.json').write_text(json.dumps({'number':n,'historicalId':id,'sourceRelease':'OWNER_VISUAL_V13','engineSha256':hashlib.sha256((src/'engine.js').read_bytes()).hexdigest(),'definitionSha256':hashlib.sha256((src/data).read_bytes()).hexdigest(),'viewAdaptation':'Unchanged authored view and source rules, wrapped in central Host ownership'},indent=2))
print('011–015 candidate adapters generated; browser verification pending')
