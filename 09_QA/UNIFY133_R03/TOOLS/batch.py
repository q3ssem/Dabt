import json,subprocess,sys,os,concurrent.futures as cf
EV='/home/claude/master/09_PREVIEW_QA/content_sync_r01/evidence.py'
NEW=sys.argv[1];BASE='/tmp/r02base';OUT=sys.argv[2];PZ=json.loads(sys.argv[3])
M={'pz_rush':json.load(open('/tmp/m09.json')),'pz_pvalve':json.load(open('/tmp/m58.json')),
 'pz_flow':['[data-action="cell:0"]','[data-action="cell:1"]'],'pz_xbridge':['[data-place="3"]'],
 'pz_xcave':['[data-action="pick:0"]'],'pz_asilent':['[data-action="next"]']}
def run(root,pz,moves,out,b,w,h,seed=None):
 cmd=['python3',EV,'--root',root,'--puzzle',pz,'--moves',json.dumps(moves),'--out',out,'--browser',b,'--vw',str(w),'--vh',str(h)]
 if seed:cmd+=['--seed',seed]
 p=subprocess.run(cmd,capture_output=True,text=True,timeout=900)
 try:return json.loads(p.stdout.strip().splitlines()[-1])
 except Exception:return {'error':(p.stderr or p.stdout)[-300:]}
jobs=[]
with cf.ThreadPoolExecutor(4) as ex:
 # step 1: old saves on the base build
 old={pz:ex.submit(run,BASE,pz,M[pz][:1],f'{OUT}/old_{pz}','chromium',430,932) for pz in PZ}
 old={k:v.result() for k,v in old.items()}
 for pz in PZ:
  f=f'{OUT}/old_{pz}/save_after_move.json'
  for b,w,h in [('chromium',430,932),('chromium',375,667),('webkit',430,932),('webkit',375,667)]:
   jobs.append((pz,b,w,'play',ex.submit(run,NEW,pz,M[pz],f'{OUT}/{pz}_{b}_{w}',b,w,h)))
   if os.path.exists(f):jobs.append((pz,b,w,'oldsave',ex.submit(run,NEW,pz,M[pz],f'{OUT}/seed_{pz}_{b}_{w}',b,w,h,f)))
 rows=[]
 for pz,b,w,kind,fu in jobs:
  r=fu.result()
  if kind=='play':s={k:r.get(k) for k in ['mounted','reopen_partial_save_equal','win','reopen_win_save_equal','reopen_offline_save_equal','reopen_offline_mounted','offline_assets_failed','assets_failed','errors','error','reopen_offline_error']}
  else:s={k:r.get(k) for k in ['seed_intact','assets_failed','errors','error']};s['seed_equal']=(r.get('seed_state_after_open')==json.load(open(f'{OUT}/old_{pz}/save_after_move.json')).get('mindlab6:'+pz))
  rows.append({'pz':pz,'browser':b,'w':w,'kind':kind,**s});print(json.dumps(rows[-1],ensure_ascii=False),flush=True)
json.dump(rows,open(f'{OUT}/SUMMARY.json','w'),ensure_ascii=False,indent=1)
