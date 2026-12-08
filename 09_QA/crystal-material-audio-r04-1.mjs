import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PUZZLE_SOUND_PROFILES,puzzleTone,interactionTone} from '../02_CORE/tone.js';
globalThis.Audio=class{constructor(src){this.src=src}};
const manifest=JSON.parse(readFileSync(new URL('../04_PUZZLES/PACKAGE_MANIFESTS.json',import.meta.url),'utf8'));
const shared=manifest.packages.filter(p=>p.code.some(f=>f.path==='04_PUZZLES/dragonwar1/runtime.mjs')).map(p=>p.number).sort();
assert.deepEqual(Object.keys(PUZZLE_SOUND_PROFILES).sort(),shared);
const waves=new Set(),materials=new Set();
for(const [id,p] of Object.entries(PUZZLE_SOUND_PROFILES)){
 materials.add(p.material);
 for(const kind of ['tap','error','hint','success']){
  const a=puzzleTone(id,kind),b=Buffer.from(a.src.split(',')[1],'base64');
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.readUInt32LE(24),22050);
  assert.equal(b.readUInt32LE(40),b.length-44);assert.equal(b.readInt16LE(44),0);
  assert.equal(b.readInt16LE(b.length-2),0);
  let peak=0,energy=0;for(let i=44;i<b.length;i+=2){const x=b.readInt16LE(i);peak=Math.max(peak,Math.abs(x));energy+=x*x}
  assert.ok(peak>150&&peak<16384,id+':'+kind);assert.ok(energy>0);
  assert.ok(!waves.has(a.src),'duplicate waveform '+id+':'+kind);waves.add(a.src);
  assert.equal(puzzleTone(id,kind).src,a.src,'deterministic identity');
 }
}
assert.equal(puzzleTone('999').src,interactionTone().src);
assert.equal(waves.size,shared.length*4);
console.log(JSON.stringify({profiles:shared.length,materials:materials.size,uniqueWaveforms:waves.size,sampleRate:22050,authoredAudioPriority:'runtime'}));
