import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {games,byId} from '../src/catalog.js';
import {createStore,normalize} from '../src/store.js';
test('all forty approved classic games have unique IDs and existing original icons',async()=>{
 assert.equal(games.length,40);assert.equal(byId.size,40);
 for(const game of games){assert.ok(!game.id.startsWith('pz_'));assert.ok(game.name);assert.ok(game.category);await stat(new URL('../'+game.icon,import.meta.url));}
});
test('library state uses its own namespace, persists favorites and isolates returned values',()=>{
 const memory=new Map([['miran:v2','original-progress']]);const storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)};
 const store=createStore(storage);store.favorite('dual');store.played('dual');store.mute(true);
 const copy=store.get();copy.favorites.push('fake');assert.deepEqual(store.get().favorites,['dual']);assert.equal(memory.get('miran:v2'),'original-progress');assert.equal(createStore(storage).get().last,'dual');assert.equal(createStore(storage).get().muted,true);store.favorite('dual');assert.deepEqual(store.get().favorites,[]);
});
test('blocked or malformed storage does not stop the application',()=>{
 for(const value of ['null','[]','broken','{"favorites":2}']){const store=createStore({getItem:()=>value,setItem:()=>{throw Error('full')}});assert.deepEqual(store.get().favorites,[]);store.favorite('dual');}
});
test('Arabic search handles common spelling and diacritics',()=>{assert.equal(normalize('أَلعاب'),normalize('العاب'));assert.equal(normalize('الذّاكرة'),normalize('الذاكرة'));});
test('new entry does not import the old entry or any game engine before selection',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.ok(!html.includes('classic-capsule'));assert.ok(!html.includes('engine-core'));assert.ok(!html.includes('NEUROGENESIS/index.html'));
 const bridge=await readFile(new URL('../games/bridge.js',import.meta.url),'utf8');assert.ok(bridge.includes('event.source !== parent'));
});

test('theme preference persists without losing existing library preferences',()=>{
 const memory=new Map([['classic-brain:v1:library',JSON.stringify({favorites:['dual'],last:'cards',muted:true})]]);
 const storage={getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)};
 const store=createStore(storage);assert.equal(store.get().theme,'system');store.theme('dark');
 const next=createStore(storage);assert.equal(next.get().theme,'dark');assert.equal(next.get().muted,true);assert.deepEqual(next.get().favorites,['dual']);assert.equal(next.get().last,'cards');next.theme('unknown');assert.equal(next.get().theme,'dark');next.theme('light');assert.equal(createStore(storage).get().theme,'light');
});
test('system theme follows OS until an explicit light or dark choice',async()=>{
 const {resolveTheme}=await import('../src/theme.js');assert.equal(resolveTheme('system',true),'dark');assert.equal(resolveTheme('system',false),'light');assert.equal(resolveTheme('light',true),'light');assert.equal(resolveTheme('dark',false),'dark');
});

test('all forty classic games have individual day and night identities',async()=>{
 const {identities}=await import('../src/identity.js');assert.equal(Object.keys(identities).length,40);
 for(const game of games){assert.match(identities[game.id].accent,/^#[0-9a-f]{6}$/i);assert.match(identities[game.id].night,/^#[0-9a-f]{6}$/i);}
});
test('settings persist text, motion, theme and sound while retaining progress references',async()=>{
 const {resolvedPreferences}=await import('../src/settings.js');const memory=new Map();const storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 const store=createStore(storage);store.favorite('loci');store.played('dual');store.textSize('xlarge');store.motion('reduce');store.theme('light');store.mute(true);
 const next=createStore(storage);assert.deepEqual(resolvedPreferences(next.get(),{dark:true,reduced:false}),{theme:'light',textSize:'xlarge',reducedMotion:true,muted:true});assert.equal(next.get().last,'dual');assert.deepEqual(next.get().favorites,['loci']);
 next.motion('full');assert.equal(resolvedPreferences(next.get(),{reduced:true}).reducedMotion,false);next.motion('system');assert.equal(resolvedPreferences(next.get(),{reduced:true}).reducedMotion,true);
 next.textSize('bad');assert.equal(next.get().textSize,'xlarge');
});
