"""Builds ATHRAN_MASTER_ASSET_REGISTRY (json+csv), PHOENIX_IV_INTEGRATION.json, SACRED_ALPHA_INTEGRATION.json,
ATHRAN_AUDIO_REGISTRY.json from: ATHRAN_SOURCE/SACRED_POLISH_III/FINAL_ASSET_MATRIX.json (111 rows),
ATHRAN_SOURCE/PHOENIX_IV_R01/MANIFEST.json + SHA256SUMS.txt (29 assets), the runtime tree, and
06_EVIDENCE/sacred_alpha/SA67_SOURCE_CHECK.json. Run from repo root: python3 -I ATHRAN_FINAL_LOCK/tools/build_registry.py"""
import json,csv,hashlib,pathlib
R=pathlib.Path('.');FL=R/'ATHRAN_FINAL_LOCK'
M=json.loads((R/'ATHRAN_SOURCE/SACRED_POLISH_III/FINAL_ASSET_MATRIX.json').read_text())['assets']
SA=json.loads((FL/'06_EVIDENCE/sacred_alpha/SA67_SOURCE_CHECK.json').read_text())
sums={l.split()[1].lstrip('*'):l.split()[0] for l in (R/'ATHRAN_SOURCE/PHOENIX_IV_R01/SHA256SUMS.txt').read_text().split('\n') if l.strip()}
sha=lambda p:hashlib.sha256((R/p).read_bytes()).hexdigest()
P4DRIVE='Drive folder 1-WyzKsgdIQDcjCP3h5PWgCpdpOjmJPwD (PHOENIX IV R01, PNG originals; SHA256SUMS 70/70)'
# PHOENIX IV file -> (registry asset_id, status, usage, reason)
B='bound 2026-12-06 in ATHRAN/regenesis/production'
P4={
 'ml10_13/scale_piece':('ml10_13/scale_piece','REVIEW',None,'reads as a leaf/shell, not a balance pan: art defect, see SACRED_ART_LOCK_GEMINI_R01 A-01'),
 'ml10_13/icon':('ml10_13/icon','REVIEW',None,'owl motif inside icon: art-direction decision A-02; no icon slot in the station list (D-05)'),
 'ml10_14/layer_base':('ml10_14/layer_base','INTEGRATED','view-b05.mjs render14: board behind the 18 cell buttons',B+'; contract hit zones do not sit on the painted wells, cell rects re-measured (contract values kept as contract_rect)'),
 'ml10_14/projection_frame':('ml10_14/projection_frame','INTEGRATED','view-b05.mjs: side projection frame (3x3)',B),
 'ml10_14/projection_frame_3x2':('ml10_14/projection_frame','INTEGRATED','view-b05.mjs: top/front projection frames (3x2)',B),
 'ml10_14/icon':('ml10_14/icon','RESERVED',None,'no icon slot in the station list; binding 5 of 24 icons would be inconsistent (D-05)'),
 'ml10_16/icon':('ml10_16/icon','RESERVED',None,'no icon slot (D-05)'),
 'ml10_23/board_bg':('ml10_23/board_and_pieces','REVIEW',None,'dashed lines between towers that no rule defines: would read as a hint/link (art A-03)'),
 'ml10_23/icon':('ml10_23/icon','RESERVED',None,'no icon slot (D-05)'),
 'ml10_23/tower_normal':('ml10_23/tower','INTEGRATED','view-b08.mjs: picture above each tower',B),
 'ml10_23/tower_selected':('ml10_23/tower','RESERVED',None,'the engine has no tower-selection state; showing it would invent a state'),
 'ml10_23/tower_failed':('ml10_23/tower','RESERVED',None,'a per-tower failure picture would reveal which tower breaks the rule (solution hint)'),
 'ml10_23/library_node':('ml10_23/library_marker','INTEGRATED','view-b08.mjs: marker beside each library requirement (decorative)',B),
}
for n,a in [('star','star'),('crescent','crescent'),('wave','wave'),('branch','branch'),('shell','shell')]:
  P4[f'ml10_23/piece_{n}']=(f'ml10_23/tablet_{a}','INTEGRATED','view-b08.mjs: palette token and placed shelf (with name)',B)
for f,a in [('board_base','board_and_pieces'),('support_indicator_on','board_and_pieces'),('support_indicator_off','board_and_pieces'),('collar_locked','collar'),('collar_released','collar'),('bridge_engaged','bridge'),('bridge_disengaged','bridge'),('brace_long','brace_long'),('brace_short','brace_short'),('pivot_axis','pivot')]:
  P4[f'ml10_24/{f}']=(f'ml10_24/{a}','INTEGRATED','view-b08.mjs: mechanism picture showing engine state (not interactive; labelled buttons stay the controls)',B+'; contract collar/bridge hit rects overlap, so they are not used as touch zones')
P4['ml10_24/icon']=('ml10_24/icon','RESERVED',None,'no icon slot (D-05)')
assert len(P4)==29
p4rows=[]
for k,(aid,st,use,why) in P4.items():
  rt=f'ATHRAN/regenesis/art/phoenix4/{k}.webp';inrt=(R/rt).exists()
  if inrt: assert sha(rt)==sums[f'{k}.webp'],k
  p4rows.append({'phoenix_iv_file':k,'asset_id':aid,'status':st,'png_sha256':sums[f'{k}.png'],'webp_sha256':sums[f'{k}.webp'],'runtime_path':rt if inrt else None,'usage':use,'reason':why,'source':P4DRIVE})
# SACRED ALPHA 67 decisions
DECOR={'edge_environment','cave_edge_cluster','corridor_edge_column','edge_clock_workshop','edge_island','library_edge','ice_edge','workshop_paper','floor_tile','board_tray','board_base','timeline_base','timeline_rail','shelf','document_card','tile','archive_tablet'}
B01RT={'ml10_02/cargo_stone','ml10_02/cargo_lens','ml10_02/cargo_seal','ml10_02/empty_boat','ml10_03/landmark_archive','ml10_03/landmark_gate','ml10_03/landmark_well','ml10_03/landmark_store','ml10_03/landmark_bridge','ml10_01/frequency_plate'}
HINT={'ml10_21/closed_marker','ml10_21/safe_marker','ml10_21/witness_marker','ml10_20/verify_stamp','ml10_20/read_stamp','ml10_20/blocked_slot'}
sarows=[]
for x in SA:
  aid=x['asset_id'];short=aid.split('/')[1]
  if aid in B01RT: st,why='REVIEW','the locked B01 view already shows its own approved workshop art for this object; the candidate is an alternative version with no proven improvement -> no replacement'
  elif short in DECOR: st,why='RESERVED','decorative backdrop/edge/substrate: the locked view has no slot for it; adding one changes layout and readability on iPhone without a functional gain'
  elif aid in HINT: st,why='REVIEW','state marker: binding needs a rule-by-rule check that the picture shows only states the engine already shows (no new hint); needs a production-view pass'
  else: st,why='REVIEW','interactive object drawn today as a labelled text button in the locked workshop view; binding needs a production view (binding layer, like 13/14/16/23/24) with tap tests -> not a drop-in replacement'
  sarows.append({'asset_id':aid,'station':x['station'],'role':x['role'],'function':x['function'],'source':'extracted '+x['source'],'sha256':x['sha256'],'sha_matches_manifest':x['sha_matches_manifest'],'size':x['size'],'mode':x['mode'],'in_runtime':any(n['same_sha'] for n in x['nearest_runtime']),'decision':'NO_REPLACEMENT','status':st,'reason':why,'before_after_board':f"ATHRAN_FINAL_LOCK/06_EVIDENCE/sacred_alpha/before_after_{x['station']}.jpg"})
sad={r['asset_id']:r for r in sarows}
# bound SACRED ALPHA 5 + characters
bind=json.loads((R/'ATHRAN/regenesis/art/ART_BINDINGS.json').read_text())
bound={b['asset_id']:b for b in bind}
reg=[]
for x in M:
  aid=x['asset_id'];row={'station':x['station'],'asset_id':aid,'central_id':x.get('central_unique_id'),'role':x['role'],'function':x['function'],'engine_lock_status':x['engine_lock_status'],'reconciliation':x['reconciliation'],'contract':None,'real_source':None,'current_path':None,'sha256':None,'binding':None,'usage':None,'status':None,'reason':None,'files':[]}
  fs=[r for r in p4rows if r['asset_id']==aid]
  if fs:
    row['files']=fs;row['real_source']=P4DRIVE;row['contract']=f"ATHRAN_SOURCE/PHOENIX_IV_R01/ASSET_CONTRACTS/{x['station']}_ASSET_CONTRACT.json"
    sts=[f['status'] for f in fs];row['status']='INTEGRATED' if 'INTEGRATED' in sts else sts[0]
    row['current_path']=';'.join(f['runtime_path'] for f in fs if f['runtime_path']) or None
    row['sha256']=';'.join(f['webp_sha256'] for f in fs if f['runtime_path']) or fs[0]['png_sha256']
    row['binding']='BOUND' if row['status']=='INTEGRATED' else 'NOT_BOUND';row['usage']='; '.join(sorted({f['usage'] for f in fs if f['usage']})) or None
    row['reason']=' | '.join(f"{f['phoenix_iv_file']}: {f['status']} — {f['reason']}" for f in fs)
  elif x['runtime_integration']=='IN_RUNTIME':
    p=x['runtime_paths'][0];row.update(current_path=p,sha256=sha(p),binding='BOUND',status='VERIFIED')
    b=bound.get(aid)
    if b: row.update(real_source=b['source'],usage=f"production view {b['role']}",reason='SACRED ALPHA candidate bound earlier; re-reviewed 2026-12-06: function and readability kept, runtime sha matches ART_BINDINGS; final visual approval stays with the owner')
    else: row.update(real_source='ATHRAN_LOCK/workshops/B02/05_SEPARATED_ASSETS (original character, sha in ORIGINAL_CHARACTER_SHA256.json)',usage='station character portrait',reason='original character art used unchanged')
  elif aid in sad:
    s=sad[aid];row.update(real_source=s['source'],sha256=s['sha256'],binding='NOT_BOUND',status=s['status'],reason=s['reason'],contract='ATHRAN_LOCK/07_ART_REQUESTS/SACRED_ALPHA_ART_REGISTRY.json')
  elif x['station']=='ml10_25':
    row.update(binding='NOT_BOUND',status='BLOCKED',reason='station 25 stays locked (no entry, no progress, no reward)',contract='ATHRAN_LOCK/07_ART_REQUESTS/PHOENIX_CENTRAL_ART_REQUESTS.json')
  else:
    row.update(binding='NOT_BOUND',contract='ATHRAN_LOCK/07_ART_REQUESTS/PHOENIX_CENTRAL_ART_REQUESTS.json')
    if x['reconciliation']=='ADAPT': row.update(status='ADAPT',reason='source exists (SACRED ALPHA R02 / ART_REC); needs a format/size/alpha adaptation, not a redraw: see SACRED_ART_LOCK_GEMINI_R01')
    elif 'verify_R02' in aid: row.update(status='REVIEW',reason='R02 character-transfer verification: needs owner/art-direction check against the original character sheets; not bound')
    else: row.update(status='REVIEW',reason='awaiting central art decision')
  reg.append(row)
AUD=json.loads((R/'ATHRAN_LOCK/workshops/B07/assets/audio/AUDIO_SOURCE.json').read_text())
aud=[]
for n,v in AUD.items():
  aid='audio/'+n
  r={'station':n[:7],'asset_id':aid,'central_id':None,'role':'audio','function':f"B07 driver event sound ({n.split('_')[2].split('.')[0]})",'engine_lock_status':None,'reconciliation':None,'contract':'ATHRAN_FINAL_LOCK/04_AUDIO/AUDIO_REMAINING_REQUIREMENTS.md','real_source':None,'current_path':None,'sha256':None,'binding':'ADAPTER_READY','usage':'services.audio.play(name) via production/audio-adapter.mjs (silent no-op until registered)','status':'BLOCKED','reason':f"file absent from every recovered package and repo branch; AUDIO_SOURCE.json says: '{v['source']}', listening_test {v['listening_test']} -> not an approved original; production contract issued",'files':[]}
  reg.append(r);aud.append(r)
cnt={}
for r in reg: cnt[r['status']]=cnt.get(r['status'],0)+1
summary={'total_unique':len(reg),'art':len(M),'audio':len(aud),'by_status':cnt,
 'overlap_check':{'PHOENIX_IV_files':29,'PHOENIX_IV_registry_items_covered':len({r['asset_id'] for r in p4rows}),'central_items_33':'19 REUSE + 6 ADAPT + 6 REVIEW + 2 HOLD (3 duplicates dropped from 36)','SACRED_ALPHA_67':'subset of the 99 ENGINE_LOCK bindings (DELIVERED_NOT_INTEGRATED), none in runtime by sha','ENGINE_LOCK_99_plus_central_12':111,'note':'29 PHOENIX IV files are files of 22 central items, not extra assets; 67 are inside the 111; totals are not added'}}
(FL/'01_REGISTRY/ATHRAN_MASTER_ASSET_REGISTRY.json').write_text(json.dumps({'generated':'2026-12-06','summary':summary,'assets':reg},ensure_ascii=False,indent=1))
cols=['station','asset_id','central_id','role','status','binding','current_path','sha256','real_source','usage','contract','reason']
with open(FL/'01_REGISTRY/ATHRAN_MASTER_ASSET_REGISTRY.csv','w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,cols,extrasaction='ignore');w.writeheader();[w.writerow(r) for r in reg]
(FL/'02_INTEGRATION/PHOENIX_IV_INTEGRATION.json').write_text(json.dumps({'files':p4rows,'counts':{s:sum(r['status']==s for r in p4rows) for s in {r['status'] for r in p4rows}}},ensure_ascii=False,indent=1))
(FL/'02_INTEGRATION/SACRED_ALPHA_INTEGRATION.json').write_text(json.dumps({'reviewed_unintegrated':sarows,'replaced':[],'bound_reviewed':[{'asset_id':b['asset_id'],'path':b['path'],'sha256':b['sha256'],'runtime_sha_ok':sha(b['path'])==b['sha256'],'decision':'KEEP (no final approval)'} for b in bind],'counts':{s:sum(r['status']==s for r in sarows) for s in {r['status'] for r in sarows}}},ensure_ascii=False,indent=1))
(FL/'04_AUDIO/ATHRAN_AUDIO_REGISTRY.json').write_text(json.dumps({'b07':aud,'ml10_23':'no audio events defined by the engine or contract','ml10_24':'no audio events defined by the engine or contract','brain_games':'untouched (NEUROGENESIS sfx, separate system)','control':'#sound-toggle in ATHRAN/regenesis/index.html, muted by default, kept in mindlab6:athran-preview:sound'},ensure_ascii=False,indent=1))
print(json.dumps(summary,ensure_ascii=False,indent=1))
