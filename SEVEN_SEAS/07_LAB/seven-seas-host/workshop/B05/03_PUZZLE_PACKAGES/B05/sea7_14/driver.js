import * as engine from "./engine.js";
import * as view from "./view.js";
import {makeDriver} from "../shared/driver.js";
const level={
  "n": 7,
  "rows": [
    [
      2
    ],
    [
      2,
      1
    ],
    [
      6
    ],
    [
      2,
      3
    ],
    [
      1,
      2
    ],
    [
      1,
      1,
      1
    ],
    [
      3,
      2
    ]
  ],
  "cols": [
    [
      1,
      1,
      1
    ],
    [
      3,
      2
    ],
    [
      4,
      1
    ],
    [
      1,
      1,
      1
    ],
    [
      3,
      1
    ],
    [
      5
    ],
    [
      1,
      1
    ]
  ],
  "void": 24
};
const meta={"stationId": "sea7_14", "engineId": "b05_stamp", "saveKey": "b05.v1.sea7_14", "title": "فسحة في قالب الريح", "leader": "ورد", "intro": "أبغى طبعة للسطور اللي بقيت، ومعها الفراغ اللي تركه النحاس. خلّوه يطلع مثل ما هو.", "success": "تطبع ورد الطرف الناقص وتحفظه في ختم الرياح. النسخة الأصلية عند حارس بحر الظلال.", "version": "0.2.0", "difficulty": "D8-target", "contract": "PROJECT ZERO createDriver adapter included; integration review pending", "assetsStatus": "generated transparent icon; approved REGENESIS leader and shared edge art; functional board markers", "id": "pz_sea7_14", "assets": {"icon": "assets/icon.webp", "leader": "assets/leader.webp", "audio": ["audio/move.wav", "../shared/audio/reject.wav", "../shared/audio/success.wav"], "pieces": ["assets/copper.webp"]}, "entry": "driver.js", "levelSource": "level.json", "coreEvent": "b05-action", "coreIdStatus": "proposed; coordinator must approve mapping"};
export function createDriver(context){return makeDriver(context,engine,view,level,meta,new URL("./",import.meta.url))}
export {level,meta};
