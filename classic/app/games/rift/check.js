// The three parts prove their own answers; here also that the app's side agrees with them and that nothing kept is lost on the way.
import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { PARTS, ALL, give, put } from './rules.js';
export default async ok => {
  try { const h = execFileSync(process.execPath, [fileURLToPath(new URL('parts/home/check.mjs', import.meta.url))], { encoding: 'utf8', maxBuffer: 1e8 }); ok(h.split('\n').filter(l => l.startsWith('الفصل ')).length === 11, 'البيت: الفصول 2–12 وعينة 14'); } catch (e) { ok(false, `البيت: ${(e.stdout || e.message).slice(-200)}`); }
  for (const [p, q] of Object.entries(PARTS)) {
    let out = ''; try { out = execFileSync(process.execPath, [fileURLToPath(new URL(`parts/${p}/check.mjs`, import.meta.url))], { encoding: 'utf8', maxBuffer: 1e8 }); ok(true); } catch (e) { ok(false, `${p}: ${(e.stdout || '').split('\n').filter(l => l.startsWith('خطأ'))[0]}`); }
    ok(out.split('\n').filter(l => l.includes(': أقصر حل') || l.includes(': أقل')).length >= q.n - 1, `${p}: كل المشاهد مفحوصة`); const { STAGES } = await import(`./parts/${p}/stages.mjs`), src = readFileSync(new URL(`parts/${p}/app.mjs`, import.meta.url), 'utf8'), rev = +src.match(/rev: (\d+)/)[1], redo = +src.match(/redo: \[(\d+)/)[1];
    ok(STAGES.length === q.n, `${p}: عدد المشاهد`); ok(STAGES.length * 100 + rev === q.set && redo === q.redo, `${p}: علامة الحفظ`);
  }
  ok(Object.values(PARTS).reduce((n, q) => n + q.n, 0) === ALL, 'العدد كله'); const d = {}, K = p => `lab-story-${p}:v1`; ok(give(d, K('meet')) === undefined, 'لا شيء بعد');
  ok(put(d, K('meet'), { set: 1205, redo: 8, last: 2, done: { 0: 6, 1: 9 } }).length === 2, 'مشهدان'); put(d, K('end'), { set: 601, redo: 1, done: { 3: 5 } }); put(d, 'lab-story:v1', { seen: 2 });
  ok(JSON.stringify(give(d, K('meet')).done) === '{"0":6,"1":9}' && give(d, K('meet')).last === 2 && give(d, K('end')).done[3] === 5 && give(d, 'lab-story:v1').seen === 2 && Object.keys(d.done).length === 3, 'يرجع كما حُفظ');
  ok(put(d, 'lab-story-house:v1', { half: { i: 1, s: {} } }).length === 0 && give(d, 'lab-story-house:v1').half.i === 1 && give(d, K('meet')).last === 2, 'منتصف الفصل يُحفظ وحده'); put(d, 'lab-story-house:v1', {}); ok(!('house' in d) && Object.keys(d.done).length === 3, 'ويُمسح حين يكتمل');
  const j = { done: { 'before.4': 7 } }; ok(give(j, K('before')).set === 1801 && give(j, K('before')).done[4] === 7, 'تقدم جاء من جوال آخر لا يُمسح');
};
