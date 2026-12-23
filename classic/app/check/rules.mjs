// Runs each game's own check.js, without a browser.   node check/rules.mjs [game ...]
import { readdirSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), want = process.argv.slice(2); let bad = 0;
for (const d of ['games', 'beta']) for (const g of existsSync(join(root, d)) ? readdirSync(join(root, d)) : []) { const f = join(root, d, g, 'check.js'); if (!existsSync(f) || want.length && !want.includes(g)) continue; let n = 0; const miss = []; await (await import(pathToFileURL(f))).default((v, why) => { n++; if (!v) miss.push(why); }); console.log(`${miss.length ? 'فشل' : 'نجح'}  ${g}: ${n} فحصًا`); miss.slice(0, 5).forEach(m => console.log('   ' + m)); bad += miss.length; }
process.exit(bad ? 1 : 0);
