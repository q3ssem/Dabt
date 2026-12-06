# أمر التوليد المقيد — B02
لا تعِد إنتاج أي أصل مسجل في BATCH_MANIFEST.json. أرسل كل وصف تالٍ في طلب صورة منفصل؛ لا تُرسل سجل المشروع أو لوحة التصور المجمعة إلى المولد. لا تُدخل أسماء المشروع أو العبارات المتعلقة بالإقفال والاختبارات في وصف الرسم.

## شرط موحد
Single isolated game-art asset, one object only. Hand-painted watercolor and dark ink, weathered natural archaeological materials, pale warm palette, crisp readable silhouette. Transparent background, native high resolution, safe margins. No text, no typography, no numbers, no UI, no phone mockup, no collage, no asset sheet, no characters, no other objects, no watermark. Return only the requested object.

## قائمة الانتظار (منفصلة)
- ml10_05/cave_edge_cluster.png: One small natural blue-violet crystal cluster emerging from a weathered rock at the foot of a cave, no stand or device. Decorative edge accent only.
- ml10_06/corridor_edge_column.png: One weathered sandstone column fragment with restrained pale turquoise patina, a few vines, no mirror, no other structures. Decorative edge accent only.
- ml10_06/floor_tile.png: One square pale beige sandstone floor tile, top-down orthographic view, subtle natural texture, empty center, no markings, no grid.
- ml10_05/timeline_rail.png: One horizontal aged bronze rail on stone, unmarked, no slots or events; use only as non-interactive ornament; functional coordinates stay in the engine.
- ml10_04/board_tray.png: One shallow horizontal aged wood and bronze calibration tray, empty, no weights or labels, front view.

## بوابة القبول
تحقق من أن الناتج صورة أصل واحد لا ملصق؛ PNG RGBA بألفا حقيقية وهوامش غير مقصوصة؛ احفظ الأصل غير المعدل، الأبعاد، بصمة SHA256، معرف التوليد، ووظيفة الأصل. لا تستخدم صورة غير مطابقة، لا تقص عناصر من ملصق. لا تستبدل الكود أو تغير عدد المواضع. لا تعيد توليد أصل ناجح. لا تعد نتائج اختبار مطبوعة داخل صورة أدلة فعلية.
