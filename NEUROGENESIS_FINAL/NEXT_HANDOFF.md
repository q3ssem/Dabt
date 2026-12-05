# NEUROGENESIS FINAL — Next handoff

## For PHOENIX III (art production)
`PRODUCTION_REQUESTS.json` holds 38 requests:
- 16 covers
- 16 icons
- 6 shared sound events

Deliver into `NG_ART_R02/<game>/art/` and `NG_AUDIO_R01/sfx/`, with a MANIFEST and SHA-256 per file, as in R01.

## For the owner (decisions blocking linking)
1. **NG15:** which signal shape is the target (★), which is the distractor (◆), and which means no signal.
2. **NG17:** link the bin plaques (almond/scallop/hatch/dots) to the shape/texture labels.
3. **NG06:** link the messages and destinations to the engine's values and responses.

## For engineering, after the assets arrive
1. Import: `python3 -I TITAN/tools/import_ng_art.py <packages-folder>` (refuses on any hash mismatch).
2. Covers: add the cover path to `COVERS` in the list-page builder.
3. Sounds: link through `02_CORE/audio.js`, outside timed windows, respecting mute.
4. Regenerate the audit and evidence:
   - `09_PREVIEW_QA/ng_final.py`
   - `TITAN/tools/ng_final_audit.py`
   - `ng_missing.py`
   - `ng_evidence_board.py`

## Not done in this workshop (outside the brief or needing engine work)
- **Engine elements with no corresponding state:**
  - NG08 roads
  - NG09 fold faces
  - NG15 curves and car states
  - NG25 events and resources
- **Screen-reader audit of each lab page:** done only on the brain-games list.
- **Real iPhone test:** Safari, VoiceOver, airplane mode, memory.
