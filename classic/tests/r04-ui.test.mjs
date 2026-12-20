import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('settings use visible choice groups, not drop-down menus',async()=>{
 const html=await read('index.html');
 assert.equal(/<select/i.test(html),false);
 for(const name of ['text-size','motion','sound']){const n=[...html.matchAll(new RegExp(`name="${name}"`,'g'))].length;assert.ok(n>=2,`${name} has ${n} choices`);}
 const js=await read('src/settings.js');assert.match(js,/store\.textSize\(input\.value\)/);assert.match(js,/store\.motion\(input\.value\)/);assert.match(js,/store\.mute\(input\.value==='off'\)/);
});
test('library grid is four per row with free-standing icons',async()=>{
 const css=await read('src/styles.css');const r04=css.slice(css.indexOf('/* R04 library'));
 assert.match(r04,/\.grid\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)!important/);
 assert.match(r04,/\.game-card\{border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important/);
});
test('polished racer and tracking load before the game starts and keep saved level keys',async()=>{
 const html=await read('games/player.html');
 assert.ok(html.indexOf('polish/racer-mot.js')>0&&html.indexOf('polish/racer-mot.js')<html.indexOf('games/bridge.js'));
 const js=await read('games/polish/racer-mot.js');
 for(const key of ['S.st.lv.racer = nl','L.motK = k; L.motS = sp','timeBar(60,','Math.max(800, 1200 - lv * 60)','1500 + rnd(1100)','k * 30 + round * 5','const T = 6000'])assert.ok(js.includes(key),key);
});
test('library warms the player runtime without executing it and respects Data Saver',async()=>{
 const js=await read('src/warm.js');assert.match(js,/saveData/);assert.doesNotMatch(js,/<script|import\(/);
});
test('play settings persist with safe defaults and reject unknown values',async()=>{
 const {createStore}=await import('../src/store.js');const {playPreferences}=await import('../src/settings.js');
 const memory=new Map();const storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 const a=createStore(storage);assert.deepEqual(playPreferences(a.get()),{volume:'high',intro:'always',confirmExit:true,haptics:true});
 a.volume('low');a.intro('first');a.confirmExit(false);a.haptics(false);a.volume('loud');a.intro('never');
 const b=createStore(storage);assert.deepEqual(playPreferences(b.get()),{volume:'low',intro:'first',confirmExit:false,haptics:false});
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');for(const n of ['volume','intro','confirm-exit','haptics'])assert.ok(html.includes(`name="${n}"`),n);
});
test('bridge keeps the default volume at the original master level',async()=>{
 const js=await read('games/bridge.js');assert.match(js,/MASTER\.gain\.value=\.9\*VOLUME\[play\.volume\]/);assert.match(js,/high:1\}/);
});
