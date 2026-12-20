# FINAL100 — resolve one stage's runtime art from the layered deliveries, newest layer wins per file:
#   base binding R03 (ice/reef expert 15–20) or R04 → R05 polish (replaced files) → R06 new background
#   → R07 ROLE_PATCH (blocking props re-pointed to the R07 sprite library) → R08 (markers: chosen per game).
# Only runtime WebP is returned. Every file is checked against the hash its layer records where one exists.
import json,os,hashlib
sha=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()
def resolve(A,sid,expect_cells=None):
  base='R03' if os.path.isdir(f'{A}/R03/{sid}') else 'R04'
  bind=None
  for r in ['R06','R05',base]:
    p=f'{A}/{r}/{sid}/ART_BINDING.json'
    if os.path.exists(p):bind=json.load(open(p));bind_rel=r;break
  files={}
  for n in ['background','surface','goal','gate_frame']:
    for r in ['R06','R05',base]:
      p=f'{A}/{r}/{sid}/{n}.webp'
      if os.path.exists(p):files[n]=(p,r);break
  props={};blocking=[x for x in bind['props'] if x.get('blocking',True)]
  patch=f'{A}/R07/stage_patches/{sid}/ROLE_PATCH.json';pat={}
  if os.path.exists(patch):
    P=json.load(open(patch));assert P['definitionSHA256']==bind['definitionSHA256'],sid
    for x in P['patches']:pat[tuple(x['cell'])]=x
  for x in blocking:
    c=tuple(x['cell'])
    if c in pat:
      q=pat[c];src=f'{A}/R07/{q["newAsset"]}';assert sha(src)==q['newSHA256'],src;props[c]=(src,'R07',q.get('fitCell',x.get('fitCell',.85)),q['newAsset'].split('/')[-1][:-5])
    else:
      nm=os.path.basename(x['asset'])
      for r in ['R05',base]:
        p=f'{A}/{r}/{sid}/{nm}'
        if os.path.exists(p):props[c]=(p,r,x.get('fitCell',.85),None);break
  if expect_cells is not None:assert set(props)==set(map(tuple,expect_cells)),(sid,'prop cells differ from definition')
  return {'base':base,'binding':bind_rel,'files':files,'props':props,'definitionSHA256':bind['definitionSHA256'],
          'title':bind.get('artTitleAr') or bind.get('titleAr'),'start':bind.get('startCell'),'goal':bind.get('goalCell')}
