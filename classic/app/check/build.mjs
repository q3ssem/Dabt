// Reads the folders and writes app.json: which worlds and games there are, their looks, their files and versions.
//   node check/build.mjs            check everything and write app.json
//   node check/build.mjs --beta     also list the trials in beta/
//   node check/build.mjs --lock games/mot engines/door/1.js     approve: from now on a change there stops the build
//   node check/build.mjs --unlock games/mot                     open it again
//   node check/build.mjs --out /path                            also copy what the player's phone needs, and nothing else
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto'; import { dirname, join, normalize, relative } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), has = a => args.includes(a), after = a => { const i = args.indexOf(a), o = []; if (i >= 0) for (let k = i + 1; k < args.length && !args[k].startsWith('--'); k++) o.push(args[k]); return o; };
const read = p => readFileSync(join(root, p), 'utf8'), walk = d => existsSync(join(root, d)) ? readdirSync(join(root, d)).sort().flatMap(f => { const p = join(d, f); return statSync(join(root, p)).isDirectory() ? walk(p) : f.startsWith('.') ? [] : [p]; }) : [];
const hash = b => createHash('sha256').update(b).digest('hex').slice(0, 12), hashOf = p => hash(readFileSync(join(root, p))), hashAll = d => hash((statSync(join(root, d)).isDirectory() ? walk(d) : [d]).map(p => p + hashOf(p)).join());
const bad = [], warn = [], KEEP = /(^|\/)(check\.m?js|log\.md|icon\.js|badge\.webp|shots\.json)$/; // in the folder, not on the phone

/* ---------- approved things stay as they are ---------- */
const LOCK = 'check/locks.json', locks = existsSync(join(root, LOCK)) ? JSON.parse(read(LOCK)) : {}; for (const p of after('--unlock')) delete locks[p]; for (const p of after('--lock')) locks[p] = hashAll(p); if (has('--lock') || has('--unlock')) writeFileSync(join(root, LOCK), JSON.stringify(locks, null, 1) + '\n');
for (const [p, h] of Object.entries(locks)) if (!existsSync(join(root, p))) warn.push(`${p}: مقفل ومحذوف. ارفع قفله بـ --unlock`); else if (hashAll(p) !== h) bad.push(`${p}: معتمد ومقفل وتغيّر. افتح القفل عمدًا أو أرجعه`);

/* ---------- each game is a closed room ---------- */
const clean = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const imports = s => [...clean(s).matchAll(/(?:from\s*|import\s*\(?\s*)['"]([^'"]+)['"]/g)].map(m => m[1]);
/** import(`../${part}/app.mjs`): every file of the game it may mean */
const loose = (dir, p, s) => [...clean(s).matchAll(/import\(`([^`]*\$\{[^`]*)`\)/g)].flatMap(m => { const r = new RegExp('^' + normalize(join(dirname(p), m[1].replace(/\$\{[^{}]*\}/g, 'ANY'))).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/ANY/g, '[^/]+') + '$'); return walk(dir).filter(f => r.test(f)).map(f => './' + relative(dirname(p), f)); });
const FORBID = [[/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b/, 'يلمس مخزن الجهاز مباشرة'], [/\bparent\b\s*\.|\bwindow\.top\b|postMessage/, 'يتكلم خارج الباب'], [/https?:\/\/(?!www\.w3\.org)/, 'يطلب شيئًا من الإنترنت'], [/\beval\s*\(|new Function\b/, 'يشغّل نصًا']];
const engineOf = p => { const m = p.match(/^engines\/([a-z]+)\/(\d+)/); return m && `${m[1]}/${m[2]}`; };
const usedEngines = new Set(), games = [], order = JSON.parse(read('games/worlds.json')), ids = new Set();
function game(dir, beta) {
  const id = dir.split('/')[1], file = `${dir}/card.json`; if (!existsSync(join(root, file))) return bad.push(`${dir}: بلا بطاقة card.json`); let c; try { c = JSON.parse(read(file)); } catch (e) { return bad.push(`${file}: ${e.message}`); }
  for (const k of ['id', 'name', 'brief', 'world', 'ver', 'uses', 'save']) if (c[k] === undefined) bad.push(`${dir}: ينقص البطاقة ${k}`); if (c.id !== id) bad.push(`${dir}: المعرّف ${c.id} يخالف اسم المجلد`); if (ids.has(id)) bad.push(`${id}: مكرر`); ids.add(id); if (!order.some(w => w.id === c.world)) bad.push(`${dir}: عالم غير معروف ${c.world}`);
  const files = walk(dir), looks = files.map(f => f.match(/\/look-([a-z]+)\.js$/)?.[1]).filter(Boolean).sort((a, b) => Object.keys(c.looks || {}).indexOf(a) - Object.keys(c.looks || {}).indexOf(b)), uses = new Set(c.uses), need = new Set(), seen = new Set(), text = [];
  if (!looks.length) bad.push(`${dir}: لا يوجد فيه أي رسم look-*.js`); if (!files.includes(`${dir}/icon.webp`)) bad.push(`${dir}: بلا أيقونة، شغّل check/icons.py`);
  const visit = p => { if (seen.has(p)) return; seen.add(p); if (!existsSync(join(root, p))) return; const s = read(p); if (p.startsWith(dir)) { text.push(s); for (const [r, why] of FORBID) if (r.test(clean(s))) bad.push(`${p}: ${why}`); } const list = p.endsWith('.html') ? [...s.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]) : /\.m?js$/.test(p) ? [...imports(s), ...loose(dir, p, s)] : []; for (const i of list) { const t = normalize(join(dirname(p), i)); if (!existsSync(join(root, t))) { if (/look-[a-z]+\.js$/.test(t)) continue; bad.push(`${p}: يستورد ملفًا غير موجود ${i}`); continue; } const e = engineOf(t); if (e) { need.add(e); usedEngines.add(e); if (p.startsWith(dir) && !uses.has(e)) bad.push(`${p}: يستعمل ${e} وهو غير مكتوب في البطاقة`); } else if (!t.startsWith(dir + '/')) bad.push(`${p}: يخرج من مجلده إلى ${t}`); visit(t); } };
  visit(`${dir}/index.html`); for (const l of looks) visit(`${dir}/look-${l}.js`); for (const e of uses) if (!need.has(e)) warn.push(`${dir}: ${e} مكتوب في البطاقة ولا يستعمله أحد`);
  /* anything nobody reads any more is swept out */
  const lit = [...text, ...[...seen].filter(p => engineOf(p)).map(read)].join('\n'), names = [...lit.matchAll(/((?:[\w./-]|\$\{[^{}]*\})+\.(?:webp|png|jpg|json|svg|mp3|woff2))/g)].map(m => new RegExp('(^|/)' + m[1].replace(/\$\{[^{}]*\}/g, '\u0000').replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\u0000/g, '.*') + '$'));
  for (const f of files) if (!seen.has(f) && !KEEP.test(f) && !/\/(card\.json|icon(-n)?\.webp|logo\.webp)$/.test(f) && !names.some(r => r.test(f))) warn.push(`${f}: لا يستعمله أحد`);
  const ship = files.filter(f => !KEEP.test(f)), kb = Math.round(ship.reduce((n, f) => n + statSync(join(root, f)).size, 0) / 1024); if (c.limit?.kb && kb > c.limit.kb) bad.push(`${dir}: حجمه ${kb} ك.ب وحدّه ${c.limit.kb}`);
  for (const f of files.filter(f => /\/look-/.test(f) && /create\(/.test(read(`${dir}/rules.js`)))) for (const m of clean(read(f)).matchAll(/(?<![\w.])W\.[\w.]+\s*(?:[-+*\/|]?=(?![=>])|\+\+|--)/g)) bad.push(`${f}: الرسم يغيّر القواعد: ${m[0]}`);
  const words = clean(files.filter(f => /look-|rules|sound/.test(f) && f.endsWith('.js')).map(read).join('\n')).match(/['"`][^'"`\n]*[\u0600-\u06FF][^'"`\n]*['"`]/g); if (words) warn.push(`${dir}: كلمات خارج text.js: ${words.slice(0, 3).join(' ')}`);
  games.push({ id, logo: c.logo, later: c.later, first: c.first, tune: c.tune, name: c.name, brief: c.brief, world: c.world, order: c.order ?? 99, ver: c.ver, tags: c.tags || [], looks: Object.fromEntries(looks.map(l => [l, c.looks?.[l] || l])), has: looks, save: c.save, label: c.label, from: c.from, limit: c.limit, uses: [...need].sort(), ...beta ? { beta: true } : {}, kb, hash: hashAll(dir), files: ship });
}
const dirs = d => existsSync(join(root, d)) ? readdirSync(join(root, d)).filter(f => statSync(join(root, d, f)).isDirectory()).sort().map(f => `${d}/${f}`) : [];
dirs('games').forEach(d => game(d)); if (has('--beta')) dirs('beta').forEach(d => game(d, true));

/* ---------- shared tools nobody uses, names nobody calls ---------- */
const idle = []; const engines = walk('engines'), versions = [...new Set(engines.map(engineOf))]; for (const e of versions) if (!usedEngines.has(e)) warn.push(`engines/${e}: لا تستعمله أي لعبة`);
{ const js = [...engines, ...walk('games'), ...walk('beta'), ...walk('core')].filter(f => f.endsWith('.js')).map(f => [f, clean(read(f))]), all = js.map(j => j[1]).join('\n') + walk('check').filter(f => /\.(js|html|py)$/.test(f)).map(read).join('\n'); for (const [f, s] of js) for (const m of s.matchAll(/^(?:export\s+)?(?:async\s+)?(?:const|let|function)\s+([A-Za-z_$][\w$]*)/gm)) { const n = m[1]; if (n.includes('$') || /\/look-/.test(f) && ['mini', 'cover'].includes(n)) continue; const here = (s.match(new RegExp(`(?<![\\w$])${n}(?![\\w$])`, 'g')) || []).length; if (here > 1) continue; const door = m[0].startsWith('export'); if (door && new RegExp(`import[^;]*\\b${n}\\b[^;]*from|\\)\\.${n}\\(|\\bR\\.${n}\\b`).test(all)) continue; if (door && f.startsWith('engines/')) idle.push(n); else warn.push(`${f}: ${n} لا يستعمله أحد`); } }
{ const parts = JSON.parse(read('core/app.meta.json')).parts.map(p => p.id); for (const w of order) if (!parts.includes(w.part)) bad.push(`games/worlds.json: عالم ${w.name} بلا قسم`); }
games.sort((a, b) => order.findIndex(w => w.id === a.world) - order.findIndex(w => w.id === b.world) || a.order - b.order);
const live = versions.filter(e => usedEngines.has(e)), files = {}; for (const f of ['index.html', ...walk('core').filter(f => f !== 'core/app.meta.json'), ...engines.filter(f => live.includes(engineOf(f))), ...games.flatMap(g => g.files)]) if (existsSync(join(root, f))) files[f] = hashOf(f);
const meta = JSON.parse(read('core/app.meta.json')), build = hash(JSON.stringify(files)), kb = Math.round(Object.keys(files).reduce((n, f) => n + statSync(join(root, f)).size, 0) / 1024);
if (idle.length) console.log(has('--all') ? 'أدوات مشتركة بلا مستعمل الآن: ' + idle.join(' ') : `أدوات مشتركة بلا مستعمل الآن: ${idle.length} (اعرضها بـ --all)`); for (const w of warn) console.log('تنبيه  ' + w); for (const b of bad) console.log('مرفوض  ' + b); if (bad.length) { console.log(`\nتوقف: ${bad.length} خطأ. لم يُكتب app.json`); process.exit(1); }
const was = existsSync(join(root, 'app.json')) ? JSON.parse(read('app.json')) : { files: {} }, changed = Object.keys(files).filter(f => was.files[f] !== files[f]), gone = Object.keys(was.files).filter(f => !files[f]);
writeFileSync(join(root, 'app.json'), JSON.stringify({ ...meta, build, kb, sizes: Object.keys(files).map(f => statSync(join(root, f)).size), worlds: order.filter(w => games.some(g => g.world === w.id)), games: games.map(({ files: f, ...g }) => g), files }) + '\n');
console.log(`تم: ${games.length} ألعاب، ${Object.keys(files).length} ملف، ${kb} ك.ب، البناء ${build}. تغيّر ${changed.length} وحُذف ${gone.length}`); if (changed.length && changed.length < 12) console.log('  ' + changed.join('\n  '));
const out = after('--out')[0]; if (out) { rmSync(out, { recursive: true, force: true }); for (const f of [...Object.keys(files), 'app.json', 'switch.json', 'sw.js']) if (existsSync(join(root, f))) { mkdirSync(dirname(join(out, f)), { recursive: true }); cpSync(join(root, f), join(out, f)); } console.log('نُسخ إلى ' + out); }
