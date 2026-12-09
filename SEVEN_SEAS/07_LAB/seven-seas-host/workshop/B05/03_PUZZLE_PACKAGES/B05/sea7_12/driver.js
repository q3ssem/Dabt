import * as engine from "./engine.js";
import * as view from "./view.js";
import {makeDriver} from "../shared/driver.js";
const level={
  "n": 6,
  "start": 30,
  "goal": 5,
  "flag": 14,
  "masks": [
    0,
    2,
    2,
    0,
    7,
    7,
    7,
    5,
    0,
    6,
    0,
    3,
    2,
    5,
    7,
    1,
    4,
    1,
    6,
    1,
    1,
    5,
    2,
    5,
    4,
    2,
    5,
    3,
    5,
    4,
    7,
    1,
    2,
    2,
    3,
    7
  ],
  "anchors": [
    7,
    14,
    22,
    24,
    27,
    30,
    32
  ]
};
const meta={"stationId": "sea7_12", "engineId": "b05_storm", "saveKey": "b05.v1.sea7_12", "title": "عبور عيون العاصفة", "leader": "رواء", "intro": "علم الإنقاذ عندي. أبغاه يبان للمركب اللي ورانا قبل ما نطلع من عين الريح.", "success": "يرتفع العلم، وينعطف شكل هائل في السحاب عكس اتجاهه؛ في حافته علامة تشبه ما على بوابات القصر. تبقى رواء حتى يصل المركب الثاني.", "version": "0.2.0", "difficulty": "D8-target", "contract": "PROJECT ZERO createDriver adapter included; integration review pending", "assetsStatus": "generated transparent icon; approved REGENESIS leader and shared edge art; functional board markers", "id": "pz_sea7_12", "assets": {"icon": "assets/icon.webp", "leader": "assets/leader.webp", "audio": ["audio/move.wav", "../shared/audio/reject.wav", "../shared/audio/success.wav"], "pieces": ["assets/boat.webp", "assets/flag.webp"]}, "entry": "driver.js", "levelSource": "level.json", "coreEvent": "b05-action", "coreIdStatus": "proposed; coordinator must approve mapping"};
export function createDriver(context){return makeDriver(context,engine,view,level,meta,new URL("./",import.meta.url))}
export {level,meta};
