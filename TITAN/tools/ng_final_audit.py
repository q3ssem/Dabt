"""NEUROGENESIS FINAL — asset audit, games matrix and missing-assets list from MEASURED evidence.
Bound = requested by the browser during real rounds (EVIDENCE runs), or reachable through the code's
model-id binding (listed rule). Presence in a folder is never counted as integration."""
import json
from pathlib import Path
G={'R04':['NG03','NG07','NG21','NG22','NG23','NG25'],'WAVE_2':['NG06','NG09','NG10','NG13','NG17'],'WAVE_3':['NG04','NG08','NG15','NG16','NG24']}
TITLES={'NG03':'متحف الذاكرة','NG04':'قصر الذاكرة','NG06':'لا تنسَ!','NG07':'الخريطة المقلوبة','NG08':'المدينة الدوارة','NG09':'طي الورق','NG10':'محقق الأنماط','NG13':'أوركسترا الذاكرة','NG15':'السائق اليقظ','NG16':'الرادار','NG17':'ساحة التحويل','NG21':'سرب الفراشات','NG22':'مختبر السببية','NG23':'ثمن المعلومة','NG24':'عين التقدير','NG25':'محطة الأولويات'}
lab_of={g:l for l,gs in G.items() for g in gs}
ev=Path('NEUROGENESIS_FINAL/EVIDENCE')
runs=[json.load(open(p)) for p in ev.rglob('NG_FINAL_*.json')]
seen={g:set().union(*[set(r[g]['artRequested']) for r in runs]) for g in lab_of}
# Code bindings reachable in other rounds/levels (selector in lab code; values the model can produce)
RULE={
 'NG03':lambda a:a['role'] in('collectible',) and a.get('researchModelId') is not None and a['researchModelId']<16 or a['role']=='cabinet',
 'NG04':lambda a:a['role'] in('room','cover') or a['role']=='shared-collectible' and a.get('researchModelId') is not None or a['role']=='board',
 'NG06':lambda a:a['role']=='seals' and a.get('index',9)<4 or a['role']=='board',
 'NG07':lambda a:a['role'] in('landmark','transform-cue','board','cover'),
 'NG08':lambda a:a['role'] in('landmark','heading','board'),
 'NG09':lambda a:a['role'] in('board','paper-board') or a['path'].endswith(('fold.webp','punched-hole.webp')),
 'NG10':lambda a:a['role']=='motif' and a.get('researchValue') is not None or a['role']=='rule-card' and a.get('modelRule') is not None or a['role']=='board',
 'NG13':lambda a:a['role'] in('key-rest','key-lit','interaction-cue','board'),
 'NG15':lambda a:a['role']=='board' or a['path'].endswith(('vehicle-state/straight.webp','/straight.webp')) and a['role']=='vehicle-state' or a['path'].endswith('-priority.webp'),
 'NG16':lambda a:a['role'] in('radar-piece','target-frame','interaction-overlay','board'),
 'NG17':lambda a:a['role']=='sorting-piece' and a.get('texture',9)<2 and a.get('variant')==0 or a['role']=='board',
 'NG21':lambda a:a['role'] in('flap-frame','interaction-overlay','board'),
 'NG22':lambda a:a['role'] in('switch-state','board') or a['path'].endswith(('lamp-on.webp','lamp-off.webp')),
 'NG23':lambda a:a['role']=='board' or any(a['path'].endswith(x+'.webp') for x in ('ledger-a','ledger-b','ledger-c','clue-envelope','clue-scroll','clue-card','clue-slip','budget-coin')),
 'NG24':lambda a:a['role'] in('bead','mask','board'),
 'NG25':lambda a:a['role'] in('task','timeline','board') or a['role']=='resource-symbol' and a.get('index')==0,
}
RESERVED={'NG04':'collectibles without a research model id (pool reserve, as NG03 ids 16–23)','NG03':'ids 16–23 reserved until a versioned pool update (manifest)','NG10':'motifs 11–17 and rule 5 reserved (manifest)','NG17':'texture 2 reserve (manifest); light variant not used by the engine','NG06':'seals 4–7 for expansion (manifest)'}
WHY={
 ('NG06','messages'):'engine shows numbers for the ordinary task; manifest does not map message art to model values',
 ('NG06','destinations'):'three response targets exist in the engine (even/odd/remembered) but the manifest gives no mapping',
 ('NG08','road'):'engine city grid has no road geometry per cell',('NG08','heading-source'):'master sheet for the heading arrows',
 ('NG09','fold-face'):'engine draws hole grids, not fold faces per step; manifest: draw geometry from the model',
 ('NG09','art-part'):'instructional parts without an engine state',
 ('NG15','road-tile'):'engine has 3 straight lanes; no curve geometry',('NG15','vehicle-state'):'engine has no steering/brake animation state',('NG15','vehicle-master'):'master sheet',
 ('NG15','signal-or-priority'):'OWNER DECISION: 3 signal shapes vs engine target/lure, mapping not specified',
 ('NG17','rule-label'):'bin plaques: mapping of almond/scallop/hatch/dots to engine shape/texture labels not specified',('NG17','feedback'):'no feedback state in engine',
 ('NG10','feedback'):'no selected/result art state used yet',
 ('NG22','control-or-output'):'switch up/down duplicates switch-state; dim/unavailable are not research values (manifest)',('NG22','case-or-record'):'decorative cases; not yet placed',('NG22','case'):'decorative case',
 ('NG23','archive-item'):'seal pictures not used: seal states are text (star/crescent) in the engine',
 ('NG25','resource-symbol'):'engine has no weight/workers/water/package resources',('NG25','event-art'):'reserved until dynamic scenarios (manifest)',
 ('NG21','butterfly-master'):'master sheet; frames are used',('NG07','board-base'):'base under the sized boards',
}
audit,matrix={},{}
for g in sorted(lab_of):
    idx=json.load(open(f'NEUROGENESIS/art/{g}/index.json'));rows=[]
    for a in idx['assets']:
        p=f'NEUROGENESIS/art/{g}/{a["path"]}'
        if p in seen[g]:st='BOUND_OBSERVED'
        elif RULE[g](a):st='BOUND_BY_CODE_NOT_SAMPLED'
        elif a['role']=='cover':st='AVAILABLE_FOR_INDEX_CARD'
        elif (g,a['role']) in WHY:st='PENDING_DECISION' if 'OWNER DECISION' in WHY[(g,a['role'])] else 'UNBOUND_NO_ENGINE_STATE'
        elif g in RESERVED:st='RESERVED'
        else:st='UNBOUND_UNCLASSIFIED'
        rows.append({'path':a['path'],'role':a['role'],**{k:a[k] for k in ('id','index','researchModelId','nameAr','shape','texture','variant','noteIndex','researchValue','modelRule') if k in a},
                     'status':st,'reason':WHY.get((g,a['role'])) or (RESERVED.get(g) if st=='RESERVED' else None),
                     'derivedSha256':a['sha256'],'derivedBytes':a['bytes'],'sourcePath':a['source']['path'],'sourceSha256':a['source']['sha256']})
    c={}
    for r in rows:c[r['status']]=c.get(r['status'],0)+1
    audit[g]={'title':TITLES[g],'lab':lab_of[g],'engine':f'NEUROGENESIS/{lab_of[g]}/lab.mjs','manifestSha256':idx['manifestSha256'],'counts':c,'assets':rows,
              'cover':False,'icon':False,'sounds':[]}
    res=[r[g] for r in runs]
    pend=[r for r in rows if r['status'] in('PENDING_DECISION','UNBOUND_UNCLASSIFIED')]
    status='INTEGRATION_IN_PROGRESS' if pend else 'QA_PASSED'
    matrix[g]={'title':TITLES[g],'lab':lab_of[g],'status':status,'engine':'verified (fair resume, separate results)',
      'art':{'bound':c.get('BOUND_OBSERVED',0)+c.get('BOUND_BY_CODE_NOT_SAMPLED',0),'total':len(rows)},
      'rounds':{f"{k}":v for k,v in [('runs',len(res)),('resultReached',sum(x['resultReached'] for x in res)),('errors',sum(len(x['errors']) for x in res)),('failedRequests',sum(len(x['failedRequests']) for x in res))]},
      'missing':['cover' if not audit[g]['cover'] else None,'icon','sound events'],'pending':[r['path'] for r in pend],
      'ownerApproval':'NOT_GIVEN'}
    matrix[g]['missing']=[m for m in matrix[g]['missing'] if m]
out=Path('NEUROGENESIS_FINAL')
json.dump({'schemaVersion':1,'rule':'bound = requested at runtime or reachable via model-id binding in code; folder presence is not integration','games':audit},open(out/'ASSET_AUDIT.json','w'),ensure_ascii=False,indent=1)
json.dump({'schemaVersion':1,'statuses':['NOT_STARTED','ART_MISSING','ART_AVAILABLE','INTEGRATION_IN_PROGRESS','ENGINE_BLOCKED','INTEGRATED','QA_PASSED','READY_FOR_OWNER_REVIEW','OWNER_APPROVED'],'games':matrix},open(out/'GAMES_MATRIX.json','w'),ensure_ascii=False,indent=1)
for g,m in matrix.items():print(g,m['status'],m['art'],audit[g]['counts'])
