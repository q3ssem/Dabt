"""Writes production-UI contracts for the gated Atheran stations from the locked engine files.
Facts (actions, state, save) are transcribed from the locked rules; sha256 pins the exact engine read."""
import hashlib,json,pathlib
R=pathlib.Path(__file__).resolve().parents[2];W=R/'ATHRAN_LOCK/workshops';O=R/'ATHRAN_LOCK/PRODUCTION_UI_CONTRACTS'
sha=lambda p:hashlib.sha256((W/p).read_bytes()).hexdigest()
lock=lambda s:json.loads((W/f"{'B05' if s in('13','14','16') else 'B08'}/ENGINE_LOCK/ml10_{s}.json").read_text())
common={"status":"DRAFT_FOR_OWNER_APPROVAL","host":"02_CORE Host/Registry/SaveStore/Progress/Scope/AudioService, unchanged",
 "input_rule":"every player move is a CustomEvent from inside #runtime, bridged by the preview host to Host.dispatch; the view never mutates state and never awards",
 "viewports":["375x667","390x844","430x932"],"browsers":["Chromium","WebKit"],"touch_target_min_px":44,"direction":"rtl",
 "art_rule":"only accepted drawn assets; no SVG/Canvas/CSS drawing as a substitute for final art; missing art blocks release, not play-testing",
 "acceptance":["opens with no failed request or page error","every action reachable by touch, keyboard and screen reader label","save after first move, reopen restores identical state","full solve records progress once and reward once; replay does not duplicate","no horizontal overflow at the three viewports","dispose removes DOM, listeners and audio (Scope/AbortSignal)","hint text comes from the engine, never from the solution witness","witness/proof files are outside the shipped import chain"]}
st={}
b05=dict(engine="B05/logic/rules.mjs",engine_sha256=sha('B05/logic/rules.mjs'),driver="B05/integration/driver.mjs",driver_sha256=sha('B05/integration/driver.mjs'),
 existing_ui="B05/integration/play.html + play.mjs (functional lab, temporary text controls; not final art)",leader="ward",
 driver_id_note="locked driver accepts only pz_b05_lab_<id>; production id pz_ml10_NN needs a registration-side mapping (host adapter), no engine edit",
 save={"schemaVersion":1,"stationId":"ml10_NN","actions":"[move history; restore replays through the rules]"},
 events=["START","INTERACT","ERROR","HINT","RESET","RESTORE","SUCCESS"],shared_actions=[{"type":"hint"},{"type":"reset"}],bridge_event="b05:action (proposed)")
st['ml10_13']={**b05,"name":"درس الحارس المستقل","mechanic":"three stone dishes [9,7,9]; dish 0 takes 1 or 2, dish 1 takes 1 or 3, dish 2 takes 2 or 3; the guardian answers with its best move after each take; whoever cannot move loses",
 "state":{"h":"[int,int,int] scales left","end":"null|'win'|'loss'"},"actions":[{"type":"take","i":"0..2","n":"allowed count for dish i"}],
 "win":"end==='win' (guardian left with no legal move)","loss_note":"loss is a recoverable ERROR; reset starts again",
 "ui_regions":["three dishes with scale counts","per-dish take buttons limited to its law","guardian reply shown after each move","law card for each dish","hint, reset"]}
st['ml10_14']={**b05,"name":"محاكاة الشاهد الغائب","mechanic":"place up to 10 blocks on a 3x3x2 grid so the three projections match the targets",
 "state":{"cells":"[[x,y,z]...] x,y in 0..2, z in 0..1, max 10"},"actions":[{"type":"toggle","x":"0..2","y":"0..2","z":"0..1"}],
 "win":"10 blocks; three projections equal the goals; bottom layer 3 blocks with 2 in the marked column; face-connected",
 "ui_regions":["two layer boards (z=0, z=1) 3x3 each","three live projection panels vs targets","block counter /10","engine hint (first failing condition)","hint, reset"],
 "open_art":"projection_frame BLOCKED: frame size and transparency mask need an art contract"}
st['ml10_16']={**b05,"name":"إذن الرحلة الأخيرة","mechanic":"assign six cargoes to six departure times and three warehouses (two each), then pick the single document (1..4) that contradicts the log",
 "state":{"t":"[6] time 0..5|null, unique","w":"[6] warehouse 0..2|null","doc":"1..4|null"},
 "actions":[{"type":"slot","cargo":"0..5","value":"0..5|null"},{"type":"warehouse","cargo":"0..5","value":"0..2|null"},{"type":"document","value":"1..4|null"}],
 "win":"all trusted clues satisfied and doc is the only contradicting document","ui_regions":["six shipping cards (drag or tap) onto time slots","three warehouse docks","clue log","four documents to stamp","hint, reset"]}
b08=dict(engine="B08/src/logic/rules.mjs",engine_sha256=sha('B08/src/logic/rules.mjs'),driver="B08/src/logic/host-adapter.mjs",driver_sha256=sha('B08/src/logic/host-adapter.mjs'),
 existing_ui="B08/diagnostic.html (engineering text view; must not be shown to players)",driver_id_note="locked adapter accepts only pz_qa_b08_23/24; production id needs registration-side mapping",
 save={"version":1,"stationId":"ml10_NN","state":"[full state; validated by rules]"},events=["START","INTERACT","ERROR","HINT","RESET","RESTORE","SUCCESS"],
 shared_actions=[{"type":"hint"},{"type":"reset"}],bridge_event="b08:action (proposed); adapter also emits b08:state for the view",
 note="driver requires mount before dispatch; view must render from b08:state")
st['ml10_23']={**b08,"leader":"ward","name":"شبكة المكتبات الخمس","mechanic":"five towers, two shelves each; place symbol tablets so every library still gets both its fragments if any single tower fails",
 "state":"5x[2] fragment 0..4|null; each symbol at most twice; no duplicate in a tower","actions":[{"type":"place","tower":"0..4","slot":"0..1","fragment":"0..4|null"}],
 "win":"all shelves filled and no single tower failure breaks a library","ui_regions":["five towers with two shelves","five symbol tablets (نجمة، هلال، موج، غصن، صدفة) with remaining count","five libraries with their towers and needed fragments","failure-simulation feedback from hint","hint, reset"],
 "open_art":"icon and board_and_pieces BLOCKED"}
st['ml10_24']={**b08,"leader":"noha","name":"فصل سلطة الكتابة","mechanic":"release three collars and set two bridges and two braces so the four pivots stay supported at every step",
 "state":"[collars 0..7, bridges 0..3, long brace 0..3, short brace 0..4]; start [7,0,0,0]; every step must stay valid","actions":[{"type":"collar","index":"0..2","on":"bool"},{"type":"bridge","index":"0..1","on":"bool"},{"type":"brace","index":"2|3","position":"0..3 (long) | 0..4 (short)"}],
 "win":"state equals [0,3,0,0]","ui_regions":["mechanism with three collars","two bridges","long and short brace tracks","four pivot support indicators","hint, reset"],
 "open_art":"icon and board_and_pieces BLOCKED"}
for k,v in st.items():
    v['asset_bindings']=lock(k[-2:])['asset_bindings'];v['design_status']=lock(k[-2:])['design_status']
    v['owner_decisions']=["approve the design specification (SPECIFICATION_PENDING)","approve production runtime id pz_"+k+" and its registry mapping","approve art bindings marked NEEDS_REFINEMENT/BLOCKED or supply replacements"]
out={"common":common,"stations":st,"excluded":{"ml10_25":"locked: needs owner evidence matrix from two independent sources; prototype has 3 solutions; never registered, no progress, no reward"}}
(O/'PRODUCTION_UI_CONTRACTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
print(len(st),'contracts')
