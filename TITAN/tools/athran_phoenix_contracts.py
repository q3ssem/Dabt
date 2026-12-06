"""Builds the PHOENIX CENTRAL art-production contracts for every Atheran asset that is not an
accepted candidate (ENGINE_LOCK asset_bindings), plus the concrete piece breakdown the production
views of 13/14/16/23/24 need. Station 25 items are listed as HOLD and must not be produced."""
import json,glob,pathlib
R=pathlib.Path(__file__).resolve().parents[2];O=R/'ATHRAN_LOCK/PHOENIX_CENTRAL_ART_CONTRACTS'
slots=json.loads((O/'MEASURED_SLOTS_CSS_PX.json').read_text())
man={}
for f in glob.glob('/home/claude/extract/SACRED_ALPHA_B0*_R01/WORKSHOP_MANIFEST.json'):
    for a in json.load(open(f)):man[a['asset_id']]=a
COMMON={"style":"DRAGON WAR III / SACRED ALPHA: hand-painted watercolor and ink, warm parchment palette, same light direction as accepted candidates",
 "format":"PNG RGBA, real transparency (alpha 0 at corners), sRGB","native_size":"short side >= 1024 px; keep native pixels (no upscale)",
 "margins":"visible alpha bbox >= 24 px from every edge","forbidden":["text, letters or digits inside the art","characters or faces (heroines come from the verified originals)","drop shadows baked outside the object","composite sheets — one object per file","copies of the old expedition10 art"],
 "delivery":"file named exactly as output_path, with sha256 and a provenance json (generator id, prompt summary, revision)",
 "acceptance":["alpha check passes (corners 0, margin >= 24 px)","reads clearly at the measured slot size on 375 and 430 widths at DPR 3","owner visual review — no asset counts as approved before this review"],
 "not_approved_until_reviewed":True}
items=[]
def add(sid,aid,status,role,need,slot=None,note=None):
    m=man.get(aid,{})
    items.append({"asset_id":aid,"station":sid,"status":status,"role":role,"need":need,
      "function":m.get('function'),"perspective":m.get('perspective','front orthographic'),"output_path":m.get('output_path',f"{sid.split('_')[0]}/{aid}.png"),
      "prior_attempts":[{k:r.get(k) for k in ('file','status','visual_review','technical_flags')} for r in m.get('generated_revisions',[])],
      "display_slot_css_px":slot,"note":note,"priority":"HOLD" if sid=='ml10_25' else m.get('priority','P1')})
for f in sorted(glob.glob(str(R/'ATHRAN_LOCK/workshops/B0*/ENGINE_LOCK/ml10_*.json'))):
    d=json.load(open(f))
    for a in d.get('asset_bindings',[]):
        if a['status']=='ACCEPTED_CANDIDATE':continue
        role=man.get(a['id'],{}).get('role','asset')
        need='refine the existing candidate per its review notes' if a['status']=='NEEDS_REFINEMENT' else 'produce from an approved design brief'
        note=None
        if a['id'].endswith('character_transfer'):note='character transfer blocked: use only the verified original poses; supply a transfer only if the owner asks for it'
        if d['station_id']=='ml10_25':note='HOLD: station 25 evidence matrix not settled — do not produce'
        if a['id']=='ml10_14/projection_frame':note='frame for 3x3 (top) and 3x2 (front/side) projection panels; inner window transparent so the live cells show through; one frame scales to both by 9-slice'
        if a['id'].endswith('board_and_pieces'):note='split into the separate pieces listed under production_pieces; no single composite image'
        add(d['station_id'],a['id'],a['status'],role,need,note=note)
# concrete pieces the production views of 23/24 and 13/14 will bind once approved
P=[('ml10_13','ml10_13/scale_piece','single stone scale token shown inside each dish count',slots['ml10_13']['.gx-dish-art']),
 ('ml10_14','ml10_14/layer_base','3x3 stone layer plate behind each layer grid (two plates on screen)',{k:[v[0]*3+8,v[1]*3+8] for k,v in slots['ml10_14']['.gx-cell'].items()}),
 ('ml10_23','ml10_23/tower','one library tower with two shelf niches (used 5 times)',slots['ml10_23']['.gx-tower']),
 ('ml10_23','ml10_23/tablet_star','clay tablet — نجمة motif (no letters)',slots['ml10_23']['.gx-token']),
 ('ml10_23','ml10_23/tablet_crescent','clay tablet — هلال motif',slots['ml10_23']['.gx-token']),
 ('ml10_23','ml10_23/tablet_wave','clay tablet — موج motif',slots['ml10_23']['.gx-token']),
 ('ml10_23','ml10_23/tablet_branch','clay tablet — غصن motif',slots['ml10_23']['.gx-token']),
 ('ml10_23','ml10_23/tablet_shell','clay tablet — صدفة motif',slots['ml10_23']['.gx-token']),
 ('ml10_23','ml10_23/library_marker','small library emblem for the five library list (used 5 times)',None),
 ('ml10_24','ml10_24/mechanism_frame','writing-arm mechanism frame with four pivot points, empty sockets',None),
 ('ml10_24','ml10_24/collar','one collar ring, attached and detached states as two files',slots['ml10_24']['[data-testid=collar-0]']),
 ('ml10_24','ml10_24/bridge','one bridge link, attached and detached states as two files',None),
 ('ml10_24','ml10_24/brace_long','double brace bar',slots['ml10_24']['[data-testid=brace-2-1]']),
 ('ml10_24','ml10_24/brace_short','single brace bar',slots['ml10_24']['[data-testid=brace-2-1]']),
 ('ml10_24','ml10_24/pivot','pivot point, supported and unsupported states as two files',slots['ml10_24']['.gx-pivots span'])]
pieces=[]
for sid,aid,need,slot in P:
    pieces.append({"asset_id":aid,"station":sid,"status":"NEW_REQUEST","need":need,"display_slot_css_px":slot,"output_path":f"B0{'5' if sid in('ml10_13','ml10_14') else '8'}/{aid}.png","priority":"P0" if sid in('ml10_23','ml10_24') else "P1"})
out={"to":"PHOENIX CENTRAL","from":"Claude — ATHRAN GRAND FINAL integration","date":"2026-12-06","branch":"integration/athran-regenesis-rc5",
 "common_requirements":COMMON,"pending_bindings":items,"production_pieces":pieces,
 "already_bound_for_preview":json.loads((R/'ATHRAN/regenesis/art/ART_BINDINGS.json').read_text()),
 "counts":{"pending_bindings":len(items),"hold_station_25":sum(i['priority']=='HOLD' for i in items),"production_pieces":len(pieces)}}
(O/'PHOENIX_CENTRAL_ART_CONTRACTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
print(out['counts'])
