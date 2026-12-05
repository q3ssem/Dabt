from pathlib import Path
import json,re,hashlib,zlib
root=Path('project-zero');previous=json.loads((root/'04_PUZZLES/PUZZLE_REGISTRY.json').read_text());old={p['id']:p for p in previous.get('puzzles',[])};catalog=json.loads((root/'03_APPLICATION/content/routes.json').read_text());ledger=json.loads(Path('downloads/DRAGONWAR1_ACTIVE_OWNER_V15.json').read_text())
ordered='''tpath aheart laser rush pvalve abridge aport aflow agiant aherd alayer alight aarch acity acur aecho arelic aring aroot ashade ashell asilent asong aswarm avsong binary door flow grid ice lights lock parm pboss1 pclock pcrypt pdragon peng pgarden phall pheart pipe pjail plast pliar plib plock pmaze pmirror pobs pqueen rid river scale soko stroke sudo tan tdig tent tmap untangle wbone wfirst wlake wlog wspore xbridge xcave xlock xloot xreef ybell ydoor yhold ymap ytide zcode zcomp zcur zharp znim zroute zshadow zstars zthrone'''.split()
assert len(ordered)==86 and len(set(ordered))==86
byid={p['id']:p for p in catalog['puzzles']};assert set(byid)=={'pz_'+x for x in ordered}
sources={}
for package in ledger['packages']:
 bounds=[int(v) for v in re.findall(r'\d+',package['puzzles'])];low=bounds[0];high=bounds[-1]
 for number in range(low,high+1):
  assert number not in sources;sources[number]=package
assert set(sources)==set(range(1,87))
records=[];assets=[]
for number,stem in enumerate(ordered,1):
 n=f'{number:03}';id='pz_'+stem;p=byid[id];directory=root/'04_PUZZLES/dragonwar1'/n;source=sources[number]
 stations=[{'id':s['id'],'chapterId':c['id'],'route':'campaign' if c in catalog['campaign'] else 'side','order':s['order']} for c in catalog['campaign']+catalog['sideJourneys'] for s in c['stations'] if s['puzzleId']==id]
 record={'historicalNumber':n,'id':id,'engineId':id,'runtimeVersion':'dragonwar1-v15-calibration-1','arabicName':p['title'],'sourceRelease':source['release'],'sourceDriveId':source['driveId'],'stationBindings':stations,'catalogVisibility':p['visibility'],'sourceGroup':p['sourceGroup'],'integrationStatus':'ADAPTER_IMPLEMENTED' if directory.exists() else 'NOT_INTEGRATED','identityVerification':'APPROVED_SOURCE_AND_CATALOG' if directory.exists() else 'PENDING_SOURCE_VERIFICATION','browserStatus':'CHROMIUM_PARTIAL' if number<=5 else 'NOT_EXECUTED','legacySaveKeys':[],'centralSaveKey':'mindlab6:'+id,'progressNamespace':'dragonwar1-library','historicalMigration':'NOT_APPROVED_NOT_APPLIED','assets':[]}
 if directory.exists():
  sourceDir=Path('source-b01/puzzles' if number<=5 else 'source-b02/puzzles' if number<=10 else 'source-b03/puzzles')/n
  if number in [1,2]:record['legacySaveKeys']=['mindlab/D8_R01/'+re.search(r'<title>(.*?)</title>',(sourceDir/'index.html').read_text()).group(1)]
  elif number in [3,4]:record['legacySaveKeys']=['mindlab/'+id+'/D8_R01/v1']
  elif number in [5,6]:record['legacySaveKeys']=['mindlab/D8_R01/'+id]
  elif number in [7,8]:record['legacySaveKeys']=['mindlab.D8_R01.'+n]
  elif number in [11]:record['legacySaveKeys']=['mindlab6:experimental:clean:pz_alayer:r01']
  elif number in [12,13]:record['legacySaveKeys']=['mindlab-clean-'+id+'-r01']
  elif number in [14,15]:record['legacySaveKeys']=['mindlab6:experimental-rebuild:work:'+json.loads((sourceDir/'definition.json').read_text())['revision']]
  elif number in [9,10]:record['legacySaveKeys']=['mindlab6:difficulty8:'+id+':D8_R01']
  for file in sorted((directory/'assets').rglob('*')):
   if not file.is_file():continue
   path=str(file.relative_to(root));b=file.read_bytes();record['assets'].append(path);assets.append({'puzzle':n,'path':path,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'crc32':f'{zlib.crc32(b):08x}'})
 if number in [33,52]:record['identityNote']='Historical Astra title differs from catalog title; verify against exact source before activation.'
 record['browserStatus']=old.get(id,{}).get('browserStatus',record['browserStatus'])
 records.append(record)
assert records[72]['catalogVisibility']=='owner-hidden' and records[75]['catalogVisibility']=='owner-hidden'
out={'schemaVersion':2,'release':'DRAGONWAR1_V15_INTEGRATION_CANDIDATE','baseCommit':'de3d7c89d4d799d118b44590d49b8eaf1edf5cc0','sourcePackageCount':len(ledger['packages']),'expectedIdentities':86,'active':[r['id'] for r in records if r['integrationStatus']=='ADAPTER_IMPLEMENTED'],'approval':'PENDING_INDEPENDENT_REVIEW','puzzles':records}
(root/'04_PUZZLES/PUZZLE_REGISTRY.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
(root/'09_QA/DRAGONWAR1_ASSET_INVENTORY.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2)+'\n')
(root/'09_QA/DRAGONWAR1_V15_SOURCE_LEDGER.json').write_text(json.dumps(ledger,ensure_ascii=False,indent=2)+'\n')
print({'identities':len(records),'sourcePackages':len(ledger['packages']),'adapters':len(out['active']),'assets':len(assets),'campaignMappings':'retained verbatim'})
