# MINDLAB VI — V02 intake and P21 isolated model audit
Status: PARTIAL / HOLD; date 2026-12-17.
GOLDEN pinned: 202bae0359d049df07296a2d258d2235ce83995c
Tree: c786d6518563f91d838e21fcc7dc7e367d21ac97
Claude protected head: f26dafddc37682c84c59a4210284e560b918c71b
No runtime edits, deletions, merge or production deployment. Audit branch only.
## Source register
W01: https://drive.google.com/file/d/1gTT57urQ6xlvU1dPK6mWzIqYqSzL2B9_/view
W02: https://drive.google.com/file/d/1kcIj82hOECL7cvgK7qpGDZmeLiQJYPdo/view
P | runtime ID | historical dir | tree blob count | approved art from handover | candidate
---|---|---|---:|---|---
P12|pz_grid|029|43|R08|R08
P13|pz_scale|054|45|R04|R05
P14|pz_laser|003|70|R10|R12
P15|pz_sudo|057|25|R01|R02
P16|pz_flow|028|27|R02|R02
P17|pz_tan|058|48|R02 background only|R03
P18|pz_tent|060|21|R02 concept only, R03 direction|R03
P19|pz_door|027|43|full signoff unverified|R09 + R18
P20|pz_lights|031|19|full signoff unverified|R03 + R18B
P21|pz_untangle|062|30|full signoff unverified|R02 + R17
371 blobs inventoried from ten non-truncated Git trees; this is not a byte-level dependency or art audit. Registry historical migration for all ten NOT_APPROVED_NOT_APPLIED. Never infer workshop P-number from historical folder number.
## P21
Master: https://drive.google.com/file/d/1lEZ1AaTuKEtPK-lHd_IsSDZ6YksSWDrV/view
Install: https://drive.google.com/file/d/1DjVvSNg22Q2VLozwauRjwlzEnP7OICni/view
Delta R17: https://drive.google.com/file/d/1zt_6k_pjNQbXT6poRpYRkrPin8WBXhNS/view
Archives identified but not extracted or independently SHA256 verified in this audit. The production driver imports model.mjs and stage-view.mjs; model imports engine.js, stages.mjs, master-stages.mjs and kind.mjs. Legacy view.mjs is not imported by this driver; global/static/dynamic use not ruled out. Do not delete. Asset list includes organic scene, identity rings/ropes/reward, character, fonts, and engage/settle/finish WAV/Opus pairs. Presence does not prove audio binding or approved composition.
Actual execution: retrieved engine and model source from pinned SHA, replaced import/export bindings in isolated JS execution; JSON clone substitute for structuredClone on JSON state. The Node script in this branch is a reproduction and has not itself run.
Stage,initial_conflicts,legal_moves_to_win
1,3,6
2,3,8
3,6,9
4,7,9
5,8,6
6,9,9
7,11,11
8,15,11
9,19,12
10,24,11
11,29,12
12,36,14
13,43,18
14,51,12
15,60,17
16,66,15
17,81,18
18,87,20
19,96,16
20,118,15
20/20 initial state, 80/80 invalid command rejection, 20/20 legal sample move, undo, redo, reset, state restore and schema 2 classic layout restore. 20/20 master victories, 249 accepted legal moves, 20/20 victory restore; all 20 completed and isSolved true. Not historical full win or app SaveStore migration.
## Open gates
Full approved scene extraction and comparison A/B/C; actual Chromium/WebKit touch at 430x932 DPR3, secondary sizes, physics and audio event binding, cold/warm performance, central save, offline, real device; full dependency reachability and reversible cleanup; remaining nine engines; deliverable packs and actual screenshot PDF. No asset deletion authorized by this evidence.
