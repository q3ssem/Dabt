# V02 R10 — Consolidated source browser evidence
2026-12-17. Baseline 6ff6bd2ecda53731e2b90c9b1cfe686d1f646dec. Scope: original workshop fixtures from W01 R13.11 and W02 R18C; no central browser certification.
| Puzzle | Source | stages per viewport | 3 viewports | status |
|---|---|---:|---:|---|
| P12 | W01 R08 | 1 | 3 | PASS_SOURCE |
| P13 | W01 R05 | 1 | 3 | PASS_SOURCE |
| P14 | W01 R12 master/classic | 40 | 120 | PASS_SOURCE |
| P17 | W01 R03 standalone | 1 | 3 | PASS_SOURCE |
| P19 | W02 R09 seven stage bank | 7 | 21 | PASS_SOURCE |
| P21 | W02 R02 first historical stage only | 1 | 3 | PASS_SOURCE_SAMPLE |
Total 153 actual simulated-touch stage/viewport wins; zero page errors or external HTTP requests in final successful runs. Three CSS viewports 430x932,390x844,375x667; DPR3. Source selectors programmatic. P21 remaining 19 historical stages not newly browser tested; P17 remaining central stages not tested by this fixture. P14 min tested mirror control 44 CSS px. P19/P21 fixture close/reopen memory restore checked, not native persistent saves. Earlier P12/P13 unsuccessful harness attempts retained and labeled. Prior R05/R06/R08 evidence not counted again.
## Verified artifacts
- MINDLAB_VI_V02_R10_EVIDENCE_PART_01.zip: https://drive.google.com/file/d/1XC37cbmgoe-kWj5gLHzNAvAAP6hq72HN/view ; 52481110 bytes; SHA256 4e8b2618e93b6c18c01cb08153ca53eabd1507282d4e3aa74c9fe5339d0cbc1f
- MINDLAB_VI_V02_R10_EVIDENCE_PART_02.zip: https://drive.google.com/file/d/18sunbZvJKc2Ycu8Fpp312PKbm8jGzEb_/view ; 52440223 bytes; SHA256 c85f56f73cc998832d3b2ffbc8627423045410f4beb8cc539c7b4939a2b4afd2
- MINDLAB_VI_V02_R10_EVIDENCE_PART_03.zip: https://drive.google.com/file/d/1MdG2C-hsaESupIC1SGbmqw3wvfbpaF8Y/view ; 53083885 bytes; SHA256 ff5fe07dbd28254204de4feecbdb62da7e1a3e097c4505c179c1914297a7146f
- MINDLAB_VI_V02_R10_EVIDENCE_PART_04.zip: https://drive.google.com/file/d/1SIP9z9XLna8ZkiCMtwi0XHcFQM35AmFg/view ; 7885457 bytes; SHA256 d91a8d836ffb13198c498eb5bd1a59a7d4dff849dc92f414f977add17b952932
All four parts CRC checked locally; Drive metadata SHA256 matched after upload. Full monolithic upload rejected for size, split into smaller independent ZIPs.
## R09 installed identity tile readback
Six official P15/P16 WebP files read back by exact Git path with matching blob IDs, non-LFS and expected base64 lengths. Runtime patch 6cc7c137751ac0407bb55338101f81f21dfd4ba2. Full rebuild/browser QA of audit runtime still not established. No runtime edits in R10. P18/P20 adapters remain nonactivated. No GOLDEN/Claude changes; respective pinned heads 202bae0359d049df07296a2d258d2235ce83995c and f26dafddc37682c84c59a4210284e560b918c71b verified.
## Gate
PARTIAL / HOLD. Next: fully runnable pinned audit checkout and actual A/B/C comparisons, all modern and historical stages as applicable, WebKit, native saves/offline, actual audio and performance, Gemini independent review. P06 FROZEN, NG21/NG23 HOLD. No publish or main merge.
