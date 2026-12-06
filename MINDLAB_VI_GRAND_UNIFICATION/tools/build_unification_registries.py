"""MASTER_ASSET_REGISTRY.json (DW8 registry + Grand Unification changes) and MASTER_MODULE_REGISTRY.json.
Run from repo root: python3 -I MINDLAB_VI_GRAND_UNIFICATION/tools/build_unification_registries.py"""
import json,hashlib,pathlib
R=pathlib.Path('.');U=R/'MINDLAB_VI_GRAND_UNIFICATION'
sha=lambda p:hashlib.sha256((R/p).read_bytes()).hexdigest()
reg=json.loads((R/'ATHRAN_FINAL_LOCK/01_REGISTRY/ATHRAN_MASTER_ASSET_REGISTRY.json').read_text())
proc={x['asset_id']:x for x in json.loads((U/'SACRED_ALPHA_PROCESSING.json').read_text())}
VIEW={'ml10_20':'view-b07.mjs gate board (drag/touch stamps onto guardian x cycle slots)','ml10_21':'view-b07.mjs lantern garden (touch tiles to mark, swipe the path)','ml10_22':'view-b07.mjs vessels, cups and basins (drag a cup onto a basin)','ml10_12':'art-skin.mjs: piece drawn on the B04 ice tile it stands on'}
changes=[]
for a in reg['assets']:
  aid=a['asset_id'];p=proc.get(aid);old=a['status']
  if aid=='ml10_13/scale_piece':
    a.update(status='INTEGRATED',binding='BOUND',current_path='ATHRAN/regenesis/art/sacred_lock/ml10_13/scale_piece.webp',sha256=sha('ATHRAN/regenesis/art/sacred_lock/ml10_13/scale_piece.webp'),real_source='SACRED ART LOCK R01 (Gemini) A-01, Drive 1cu13ELy7saOC8Hr_L-KV1LYLZLpFrTEG; PNG 1M2hoSY5YA3GpKAKdSTQPc8_oG9Dknskr',usage='view-b05.mjs: one 40px scale per engine count inside each dish',reason='A-01 corrected (no leaf veins); 6/6 package hashes verified; count mirrors state.h exactly; no piece is marked')
  elif aid=='ml10_23/board_and_pieces':
    a['files'].append({'phoenix_iv_file':'SACRED_ART_LOCK_R01 ml10_23/board_bg (A-03)','status':'INTEGRATED','webp_sha256':sha('ATHRAN/regenesis/art/sacred_lock/ml10_23/board_bg.webp'),'runtime_path':'ATHRAN/regenesis/art/sacred_lock/ml10_23/board_bg.webp','usage':'view-b08.mjs: state board (towers, placed tablets, library strip at contract coordinates; not interactive)','reason':'dashed lines removed (A-03); the old board was never bound, so this is a first binding, not a replacement'})
    a.update(status='INTEGRATED',reason=a['reason']+' | A-03 corrected board bound 2026-12-06')
  elif aid=='ml10_13/icon':
    a.update(reason=a['reason']+' | A-02 corrected candidate kept in ATHRAN_SOURCE/SACRED_ART_LOCK_R01 (owl kept); RESERVED until D-05 and D-ART-2')
  elif p and p['use'].startswith('runtime'):
    a.update(status='INTEGRATED',binding='BOUND',current_path=p['output'],sha256=p['output_sha256'],usage=VIEW.get(a['station']),reason=f"MINDLAB VI production view; {p['processing']} from {p['source']} (source sha {p['source_sha256'][:12]}…)")
  elif p:
    a.update(reason=a['reason']+f" | technical processing done ({p['processing']}): {p['output'] if isinstance(p['output'],str) else ', '.join(p['output'])}; {p['use']}")
  if a['status']!=old:changes.append({'asset_id':aid,'from':old,'to':a['status']})
cnt={}
for a in reg['assets']:cnt[a['status']]=cnt.get(a['status'],0)+1
reg['summary']['by_status']=cnt;reg['summary']['grand_unification_changes']=changes;reg['generated']='2026-12-06 (MINDLAB VI Grand Unification R01)'
(U/'MASTER_ASSET_REGISTRY.json').write_text(json.dumps(reg,ensure_ascii=False,indent=1))
# interaction audit (from the running screens at 390px, chromium + webkit, 2026-12-06)
A=[('ml10_01','PARTIAL_VISUAL_INTERACTION','drawn receivers and frequency plates (drag or touch); pulse order by letter buttons'),
('ml10_02','PARTIAL_VISUAL_INTERACTION','drawn cargo and docks with drag; crossing by a text button'),
('ml10_03','PARTIAL_VISUAL_INTERACTION','drawn landmarks placed on a grid whose cells carry text coordinates'),
('ml10_04','PARTIAL_VISUAL_INTERACTION','drawn weights; values chosen by number buttons'),
('ml10_05','PARTIAL_VISUAL_INTERACTION','drawn crystals; window/source slots are text buttons'),
('ml10_06','PARTIAL_VISUAL_INTERACTION','drawn seals; observation grid is text cells'),
('ml10_07','LEGACY_TEXT_INTERACTION','task labels and number buttons; ruler asset processed, no production view yet'),
('ml10_08','LEGACY_TEXT_INTERACTION','route choices as text buttons'),
('ml10_09','LEGACY_TEXT_INTERACTION','testimony index as text buttons'),
('ml10_10','LEGACY_TEXT_INTERACTION','relay icons beside text rows'),
('ml10_11','LEGACY_TEXT_INTERACTION','sliders; channel asset processed, no production view yet'),
('ml10_12','DIRECT_VISUAL_INTERACTION','touch the drawn ice tiles; carrier and record drawn on their tiles; support mode is a toggle'),
('ml10_13','PARTIAL_VISUAL_INTERACTION','scales drawn in the dishes (A-01); taking is by labelled take buttons'),
('ml10_14','DIRECT_VISUAL_INTERACTION','touch the wells of the drawn two-layer board'),
('ml10_16','PARTIAL_VISUAL_INTERACTION','drawn cargo cards, dock and stamp; choices are buttons'),
('ml10_17','LEGACY_TEXT_INTERACTION','text cards and a timeline slider'),
('ml10_18','LEGACY_TEXT_INTERACTION','word grid of text buttons'),
('ml10_19','LEGACY_TEXT_INTERACTION','pulley/load/rail text buttons; pulley, crate and counterweight art prepared (reserved)'),
('ml10_20','DIRECT_VISUAL_INTERACTION','drag or touch stamps onto the drawn guardian x cycle board (MINDLAB VI view)'),
('ml10_21','DIRECT_VISUAL_INTERACTION','touch drawn tiles to mark them, swipe the path across them (MINDLAB VI view)'),
('ml10_22','DIRECT_VISUAL_INTERACTION','choose a drawn vessel, drag a measuring cup onto a basin (MINDLAB VI view)'),
('ml10_23','PARTIAL_VISUAL_INTERACTION','drawn tablets on palette and shelves, state board (A-03); shelves are labelled buttons'),
('ml10_24','PARTIAL_VISUAL_INTERACTION','drawn mechanism shows state; controls are labelled buttons (contract touch zones overlap)'),
('ml10_25','LOCKED','never registered; no progress, no reward')]
mods={'generated':'2026-12-06','branch':'integration/mindlab-vi-grand-unification-r01','modules':[
 {'module':'Core puzzle library','path':'03_APPLICATION, 04_PUZZLES','scope':'86 engines, 78 public in the library','status':'STABLE','evidence':['browser.py','visual_audit.py','verified_packages.py','titan_visual_gate.py r03','play_monkey.py']},
 {'module':'Seven Seas (21 stations)','path':'SEVEN_SEAS/07_LAB/seven-seas-host','status':'STABLE','evidence':['titan_integration.py','unification_journey.py']},
 {'module':'Athran — Secrets of the Forgotten Memory (24 stations, 23 playable)','path':'ATHRAN/regenesis + ATHRAN_LOCK/workshops','status':'PLAYABLE_WITH_EXPLICIT_HOLD','interaction_audit':[{'station':s,'class':c,'note':n} for s,c,n in A],'evidence':['athran_browser.py','real_tap.py (8 production views)','full_solve.py (all stations)','identity_migration.py','audio_lock_check.py','skin_equivalence.py','ATHRAN_LOCK 297 delivered tests']},
 {'module':'NEUROGENESIS brain games','path':'NEUROGENESIS','status':'STABLE (research measures untouched)','evidence':['brain_resume.py','ng_art.py','ng_motion.py','ng_final.py','ng_phoenix.py']},
 {'module':'Research tools','path':'NEUROGENESIS research pages','status':'UNCHANGED','evidence':['ng_final.py']},
 {'module':'Characters, stories, journeys','path':'03_APPLICATION content, ATHRAN dialogues','status':'STABLE','evidence':['browser.py','athran_browser.py']},
 {'module':'Navigation, save, progress, rewards','path':'02_CORE, 03_APPLICATION, ATHRAN/regenesis/app.mjs','status':'STABLE','evidence':['unification_journey.py','full_solve.py','identity_migration.py','brain_resume.py','offline.py','update.py']},
 {'module':'Visual identity MINDLAB VI','path':'index.html, 03_APPLICATION/index.html, world titles','status':'APPLIED (titles, start screen); logo unchanged','evidence':['unification_journey.py titles']},
 {'module':'Audio','path':'02_CORE/audio.js, ATHRAN/regenesis/production/audio-adapter.mjs','status':'HOLD for B07 12 effects (silent adapter); brain-game audio unchanged','evidence':['audio.test.mjs','audio_lock_check.py']}]}
(U/'MASTER_MODULE_REGISTRY.json').write_text(json.dumps(mods,ensure_ascii=False,indent=1))
print(cnt,len(changes),{c:sum(1 for x in A if x[1]==c) for c in {x[1] for x in A}})
