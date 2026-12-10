import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const [n,name] of [['042','aquatic-forge'],['005','abyssal-world']])test('verified stylesheet parity '+n,async()=>{const base=new URL('../04_PUZZLES/dragonwar1/'+n+'/view/'+name,import.meta.url).href;assert.equal((await import(base+'-style.mjs')).default,readFileSync(new URL(base+'.css'),'utf8'));});
