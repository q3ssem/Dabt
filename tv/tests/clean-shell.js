/* Read-only cleanup regression: report orphan assets; never silently delete. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const shell=read('sw.js'),assets=JSON.parse(shell.match(/const ASSETS=(\[[^\n]+\]);/)[1]),set=new Set(assets);
assert.equal(set.size,assets.length);assert.equal(assets.length,31);
for(const a of assets){assert(!a.includes('..'));assert(fs.statSync(path.join(root,a)).isFile(),'missing '+a)}
const removed=['tv/layout-231.css','tv/roster-242.css','tv/game-246.css','remote/layout-232.css','remote/guide-240.css','remote/identity-241.css','remote/simple-242.css','remote/fit-246.css','shared/themes-233.css','shared/majlis-brand.css'];
for(const p of removed){assert(!set.has(p));assert(!fs.existsSync(path.join(root,p)),'retired asset still exists '+p)}
for(const p of ['remote/remote.html','tv/index.html']){
 const html=read(p);for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){const v=m[1];if(/^(?:https?:|#|data:)/.test(v))continue;const rel=path.posix.normalize(path.posix.join(path.posix.dirname(p),v));assert(set.has(rel),'uncached dependency '+rel)}
}
for(const p of ['remote/styles.css','tv/styles.css'])assert(!/gradient\(|@import|url\(/.test(read(p)),'old decorative dependency '+p);
assert(!/majlis_personal_banks|majlis_write_studio/.test(read('shared/personal-bank.js')));
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)])}
const runtimeDirs=['assets','remote','tv','shared','vendor'];
const unused=runtimeDirs.flatMap(d=>walk(path.join(root,d))).map(p=>path.relative(root,p).split(path.sep).join('/')).filter(p=>/\.(?:png|jpg|jpeg|webp|svg|gif|avif|css|mp3|ogg|wav|woff2?)$/i.test(p)&&!set.has(p));
console.log(JSON.stringify({shellAssets:assets.length,retiredStyles:removed.length,unlistedVisualAudioAssets:unused},null,2));
assert.equal(unused.length,0,'review unlisted visual/audio assets before release');
console.log('PASS clean shell and dependency inventory');
