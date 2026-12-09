import * as engine from "./engine.js";
import * as view from "./view.js";
import {makeDriver} from "../shared/driver.js";
const level={
  "temps": [
    11,
    10,
    10,
    10,
    11
  ]
};
const meta={"stationId": "sea7_13", "engineId": "b05_cool", "saveKey": "b05.v1.sea7_13", "title": "الصبّة الباردة", "leader": "نهى", "intro": "نبرد القالب شوي شوي. أبغى حافة النحاس تطلع كاملة ومعها أثر القطعة المفقودة.", "success": "تكتشف نهى مجرى لسان نحاسي منزوع. تظهر «أغلقوا» عند موضع نداء العودة؛ تترك لورد طبعة الاختبار.", "version": "0.2.0", "difficulty": "D8-target", "contract": "PROJECT ZERO createDriver adapter included; integration review pending", "assetsStatus": "generated transparent icon; approved REGENESIS leader and shared edge art; functional board markers", "id": "pz_sea7_13", "assets": {"icon": "assets/icon.webp", "leader": "assets/leader.webp", "audio": ["audio/move.wav", "../shared/audio/reject.wav", "../shared/audio/success.wav"], "pieces": []}, "entry": "driver.js", "levelSource": "level.json", "coreEvent": "b05-action", "coreIdStatus": "proposed; coordinator must approve mapping"};
export function createDriver(context){return makeDriver(context,engine,view,level,meta,new URL("./",import.meta.url))}
export {level,meta};
