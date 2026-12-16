import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCatalog,publicItems,searchPublic} from '../../03_APPLICATION/navigation.js';
const catalog=validateCatalog(JSON.parse(readFileSync(new URL('../../03_APPLICATION/content/routes.json',import.meta.url))));
const rows=query=>searchPublic(catalog,query);
const ids=query=>rows(query).map(p=>p.id);
const visible=catalog.sections.filter(s=>s.visibility==='normal');
for(const section of visible){
 const expected=publicItems(catalog,section).map(p=>p.id);
 assert.deepEqual(ids(section.title),expected,section.title);
 assert.ok(rows(section.title).every(r=>r.sectionId===section.id&&r.sectionTitle===section.title));
}
assert.deepEqual(ids('ارْض اثْران'),ids('أرض أَثْرَان'));
assert.deepEqual(ids('الاشكال والمسارات'),ids('تحديات الأشكال والمسارات'));
assert.deepEqual(ids('القرصان'),['pz_tpath']); // Keep title results before section fallback.
assert.deepEqual(ids('الليزر والمرايا'),['pz_laser']);
for(const q of ['  ','ـ','ً','الأثر الأول','أجراس الحطام','الخريطة الممزقة','كوكبة المعبد'])assert.deepEqual(ids(q),[]);
const test={sections:[{title:'خاص',puzzleIds:['a'],visibility:'secret'},{title:'عام',puzzleIds:['b','c'],visibility:'normal'}],puzzles:[{id:'a',title:'واحد',visibility:'normal'},{id:'b',title:'اثنان',visibility:'owner-hidden'},{id:'c',title:'ثلاثة',visibility:'normal'}]};
assert.deepEqual(searchPublic(test,'خاص'),[]);
assert.deepEqual(searchPublic(test,'عام').map(x=>x.id),['c']);
console.log('PASS section search, normalized Arabic, title-first results and visibility',visible.length);
