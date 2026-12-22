# ربط ألغاز الساحل بألعاب العقل

الحالة: موقوف حتى أمر المالك «ابدأ» مع اسم آخر فرع معتمد. الورشة تعمل داخل classic/coast فقط، ولا يوجد رابط من المكتبة إلى هذه الألعاب الآن.

عند الدمج خطوتان خارج هذا المجلد:

1. في classic/index.html، قبل قسم البحث والتصنيف (class="tools")، يضاف:

```html
<section class="mini-shelf" aria-labelledby="coast-title"><div class="section-title"><h2 id="coast-title">ألغاز الساحل</h2><span>سبع ألعاب جديدة</span></div><div class="mini-cards">
<a data-coast="light" href="coast/#light"><img alt="" src="coast/icons/light.webp" width="88" height="88" decoding="async"><strong>منارات الضوء</strong></a>
<a data-coast="boats" href="coast/#boats"><img alt="" src="coast/icons/boats.webp" width="88" height="88" decoding="async"><strong>قوارب الشعاب</strong></a>
<a data-coast="ropes" href="coast/#ropes"><img alt="" src="coast/icons/ropes.webp" width="88" height="88" decoding="async"><strong>حبال المرسى</strong></a>
<a data-coast="tide" href="coast/#tide"><img alt="" src="coast/icons/tide.webp" width="88" height="88" decoding="async"><strong>صخور المدّ</strong></a>
<a data-coast="mosaic" href="coast/#mosaic"><img alt="" src="coast/icons/mosaic.webp" width="88" height="88" decoding="async"><strong>فسيفساء الجدار</strong></a>
<a data-coast="sky" href="coast/#sky"><img alt="" src="coast/icons/sky.webp" width="88" height="88" decoding="async"><strong>شمس وقمر</strong></a>
<a data-coast="zellige" href="coast/#zellige"><img alt="" src="coast/icons/zellige.webp" width="88" height="88" decoding="async"><strong>زليج الجدار</strong></a></div></section>
```

2. في classic/tools/build-static.mjs يضاف 'coast' إلى قائمة المجلدات المنسوخة بعد 'mini'.

فحص المراحل: node classic/coast/check.mjs

حفظ التقدم في المفتاح coast-puzzles:v1. المظهر والصوت والحركة تُقرأ من classic-brain:v1:library.
