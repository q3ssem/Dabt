# ربط ألغاز المختبر بألعاب العقل

المعتمد للإضافة: `statues` (قاعة التماثيل) و`gears` (خزنة التروس)، 15 مرحلة لكل منهما.

- بطاقتاهما في `classic/puzzles/app.js`، في قائمة `LAB`، وتفتحان `../lab/statues/` و`../lab/gears/`.
- `lab` في قائمة النسخ داخل `classic/tools/build-static.mjs`.
- كل لغز صفحة مستقلة. `data-home` في `index.html` يحدد وجهة زر الرجوع، ووجوده يجعل المظهر والصوت من إعدادات المكتبة `classic-brain:v1:library`. حذفه يعيد اللغز صفحة مستقلة بإعداداتها.
- الحفظ: `lab-statues:v1` و`lab-gears:v1`. الفحص: `node check.mjs` داخل كل مجلد.
