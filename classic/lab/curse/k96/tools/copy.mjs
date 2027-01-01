// node tools/copy.mjs: puts rules.js and hand.js of every kind here beside its look in app/beta/curse/parts. --check only says what differs
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { dirname, resolve } from 'node:path';
const here = resolve(dirname(fileURLToPath(import.meta.url)), '..'), parts = resolve(here, '../../../app/beta/curse/parts'), only = process.argv.includes('--check'); let bad = 0;
for (const k of readdirSync(here)) { const r = resolve(here, k, 'rules.js'), d = resolve(parts, k); if (!existsSync(r) || !existsSync(d)) continue; for (const [a, b] of [[r, 'rules.js'], ...(existsSync(resolve(d, 'art')) ? [] : [[resolve(here, 'tools/hand.js'), 'hand.js']])]) { const t = readFileSync(a, 'utf8'), f = resolve(d, b); if (existsSync(f) && readFileSync(f, 'utf8') === t) continue; if (only) { bad++; console.log('يختلف', k, b); } else writeFileSync(f, t); } }
process.exit(bad ? 1 : 0);
