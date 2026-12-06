import pathlib, shutil, zipfile, json, hashlib, wave, math
from PIL import Image
import numpy as np
D=pathlib.Path('/mnt/data'); out=D/'B02_ASSET_PRODUCTION_WIP02'; shutil.copytree(D/'B02_PRODUCTION_WIP',out,dirs_exist_ok=True)
H=lambda b:hashlib.sha256(b).hexdigest()
asset=out/'05_SEPARATED_ASSETS'; chars=asset/'characters'; chars.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(D/'GENESIS_OFFLINE_WORKSHOP_REFERENCE(2).zip') as z:
 assert z.testzip() is None
 ref=json.loads(z.read('SHA256_MANIFEST.json')); registry=json.loads(z.read('07_SOURCE_REGISTRY/CHARACTER_SOURCE_REGISTRY.json'))
 original=[]
 for r in registry['assets']:
  if r['kind']!='portrait':continue
  b=z.read(r['local']); check=next(x for x in ref if x['path']==r['local']); assert H(b)==check['sha256']; assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==r['gitBlob']; p=chars/pathlib.Path(r['local']).name;p.write_bytes(b);original.append({**r,'sha256':H(b),'width':256,'height':256})
 (chars/'CHARACTER_SOURCE_REGISTRY.json').write_text(json.dumps(registry,ensure_ascii=False,indent=2))
 (chars/'RECOVERY.json').write_text(json.dumps({'verified_originals':original,'not_recovered':[r for r in registry['assets'] if r['kind']!='portrait'],'state_map':{'START':'welcome','INTERACT':'thinking','ERROR':'worried','HINT':'curious','SUCCESS':'happy'},'note':'State mapping only; no pose substitution or cropping. Original portraits are 256px; not final large sprites.'},ensure_ascii=False,indent=2))
icon=out/'06_ICONS/ml10_04'; icon.mkdir(parents=True,exist_ok=True); p=icon/'balance_icon_candidate.png'; shutil.copy2(D/'a_detailed_hand_painted_watercolor_ink_illustrati.png',p)
im=Image.open(p); a=np.asarray(im.getchannel('A')); ys,xs=np.where(a>=32); margin=[int(xs.min()),int(ys.min()),int(im.width-1-xs.max()),int(im.height-1-ys.max())]; iconcheck={'stationId':'ml10_04','size':list(im.size),'mode':im.mode,'alpha_min_max':[int(a.min()),int(a.max())],'transparent_fraction':float(np.mean(a==0)),'visible_bbox_margin_px_threshold32':margin,'sha256':H(p.read_bytes()),'source':'Image generation, native output; unchanged pixels','status':'ART_CANDIDATE_MARGIN_REVIEW' if min(margin)<24 else 'ART_CANDIDATE'}
(icon/'QA.json').write_text(json.dumps(iconcheck,indent=2))
# Synthesis: original procedural audio only, not visual art. No external audio samples.
SR=24000; rng=np.random.default_rng(410506)
def resonant(f,tau,dur,ratios,weights):
 t=np.arange(int(SR*dur))/SR; return sum(w*np.sin(2*np.pi*f*r*t+0.05*j)*np.exp(-t/(tau/(1+j*.24))) for j,(r,w) in enumerate(zip(ratios,weights)))*np.minimum(t/.012,1)*np.minimum((dur-t)/.03,1).clip(0,1)
def noise(dur,decay,cut=700):
 t=np.arange(int(SR*dur))/SR; n=rng.normal(size=len(t)); y=np.empty_like(n); v=0.; alpha=1-np.exp(-2*np.pi*cut/SR)
 for i,x in enumerate(n):v+=alpha*(x-v);y[i]=v
 return y*np.exp(-t/decay)*np.minimum(t/.014,1)*np.minimum((dur-t)/.03,1).clip(0,1)
def note_seq(freqs,base,ratios,weights):
 y=np.zeros(int(SR*2.7));
 for i,f in enumerate(freqs):
  x=resonant(f*base,.38,1.35,ratios,weights); j=int(i*.28*SR);y[j:j+len(x)]+=x
 return y
spec={'ml10_04':(196,[1,2.06,3.41],[1,.28,.12],430),'ml10_05':(261.63,[1,2.01,3.02],[1,.34,.18],1150),'ml10_06':(174.61,[1,1.51,2.67],[1,.24,.1],300)}
records=[]
for sid,(f,ratios,weights,cut) in spec.items():
 folder=out/'07_AUDIO'/sid;folder.mkdir(parents=True,exist_ok=True)
 t=np.arange(SR*16)/SR
 # integer cycles across loop; very low amplitude, no pulses/ticks
 amb=sum(w*np.sin(2*np.pi*(round(f*r*16)/16)*t+.55*j)*(0.72+0.28*np.cos(2*np.pi*(j+1)*t/16)) for j,(r,w) in enumerate(zip([.5,1,.75],[.6,.18,.24])))
 interaction=resonant(f*2,.09,.32,ratios,weights)+.16*noise(.32,.07,cut)
 mechanism=resonant(f,.24,.8,ratios,weights)+.55*noise(.8,.16,cut)
 error=resonant(f*.83,.14,.5,[1,1.5],[1,.18]);hint=note_seq([1,1.5],f,ratios,weights)[:int(SR*1.9)]
 success=note_seq([1,1.25,1.5,2],f,ratios,weights)
 for name,y,peak,loop in [('thinking_loop',amb,.045,True),('interact',interaction,.23,False),('mechanism',mechanism,.22,False),('error',error,.16,False),('hint',hint,.17,False),('success',success,.24,False)]:
  y=y/max(1e-9,np.max(np.abs(y)))*peak; fp=folder/(name+'.wav');
  with wave.open(str(fp),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(np.int16(y*32767).tobytes())
  with wave.open(str(fp),'rb') as w:assert w.getnframes()==len(y);assert w.getframerate()==SR
  records.append({'stationId':sid,'event':name,'path':str(fp.relative_to(out)),'duration_s':len(y)/SR,'loop':loop,'gain_peak':peak,'sha256':H(fp.read_bytes()),'source':'Original synthesis; no samples','validation':'PCM_HEADER_PEAK_CHECK_ONLY','listening':'NOT_EXECUTED','integration':'NOT_EXECUTED'})
(out/'07_AUDIO/AUDIO_MANIFEST.json').write_text(json.dumps(records,indent=2))
shutil.copy2('/tmp/b02_assets.py',out/'07_AUDIO/generation_provenance.py')
# Preserve earlier concepts as concepts only. Do not copy incorrect aggregated attempts.
concept=out/'10_BEFORE_AFTER/CONCEPTS_NOT_BROWSER';concept.mkdir(parents=True,exist_ok=True)
for sid,n in [('ml10_04','واجهة_لغز_أثقال_البراءة.png'),('ml10_05','لغز_أصوات_من_أزمنة_مختلفة.png'),('ml10_06','عين_ا_الشاهد_ممر_الانعكاسات.png')]:shutil.copy2(D/n,concept/(sid+'.png'))
report={'station_scope':['ml10_04','ml10_05','ml10_06'],'character_portraits_verified':3,'historical_pose_files_recovered':0,'pose_status':'BLOCKED_NETWORK_DNS_BINARY_NOT_PACKAGED','icon_candidate':iconcheck,'remaining_icons':['ml10_05','ml10_06'],'rejected_generated_sheets':3,'rejection_reason':'Composite sheets not usable as individual sprites; some depict wrong mechanics or leader; no cropping allowed.','original_audio_candidates':len(records),'audio_listening':'NOT_EXECUTED','runtime_integration':'NOT_EXECUTED','final_art':'INCOMPLETE','piece_sprites':'NOT_GENERATED','board_art':'NOT_GENERATED','concepts':'NOT_BROWSER_EVIDENCE'}
(out/'09_TEST_REPORTS/ASSET_QA_WIP02.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(out/'12_HANDOFF/ASSET_HANDOFF_AR.md').write_text('''# B02 — WIP02 — إنتاج الأصول\n\nحفظ WIP01 دون تعديل المحركات. استعيدت ثلاث صور شخصية أصلية 256×256 مطابقة SHA256 وبصمات Git blob. الوضعيات الكاملة ليست داخل الحزمة؛ تعذر نقلها من GitHub مباشرة بسبب DNS. لم تُقص اللوحة المرجعية.\n\nأيقونة 04 مرشح أصلي RGBA 1254×1254، شفافية فعلية؛ هامش الحواف يحتاج مراجعة. محاولات 05 و06 أعادت لوحات مجمعة؛ رفضت ولم تستخرج منها أي عناصر.\n\n18 ملف WAV أصلية مولدة اصطناعياً، ستة لكل محطة. فحص تقني فقط دون استماع أو دمج في محرك الصوت.\n\nتصورات المحطات الثلاث محفوظة كمرجع غير قابل للعب ولا تشكل دليل متصفح. بقية الأيقونات وقطع اللعب ولوحات اللعب والوضعيات الأصلية ودمج الأصول والاختبارات غير مكتملة. لا اعتماد نهائي.\n''')
m=json.loads((out/'BATCH_MANIFEST.json').read_text());m.update(version='WIP-02-ASSETS',status='IN_PRODUCTION / ASSETS_PARTIAL / BROWSER_BLOCKED',assets=report);(out/'BATCH_MANIFEST.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
files=sorted(p for p in out.rglob('*') if p.is_file() and p.name!='SHA256SUMS');(out/'SHA256SUMS').write_text(''.join(H(p.read_bytes())+'  '+str(p.relative_to(out))+'\n' for p in files))
zp=D/'MINDLAB6_DRAGONWAR3_B02_WIP02_ASSETS.zip'
with zipfile.ZipFile(zp,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(out.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(out))
with zipfile.ZipFile(zp) as z:
 assert z.testzip() is None
 for line in z.read('SHA256SUMS').decode().splitlines():h,n=line.split('  ',1);assert H(z.read(n))==h
 print('ZIP',zp,len(z.namelist()),zp.stat().st_size,H(zp.read_bytes()))
print('REPORT',json.dumps(report,ensure_ascii=False))
