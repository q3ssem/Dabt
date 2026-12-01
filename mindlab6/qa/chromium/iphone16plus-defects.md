# مصفوفة عيوب MindLab 6 على مرجع iPhone 16 Plus

تغطية Chromium التجريبية 39/86 لغزًا و78/172 حالة.

التصنيف المشترك مبني على تكرار النمط. سبب الجذر المحتمل يحتاج التحقق من المصادر قبل التصحيح.

| النمط | التصنيف | الألغاز المتأثرة | السبب المحتمل |
|---|---|---|---|
| BROWSER_ERROR | خاص باللغز أو يحتاج عزلًا | pz_tent | يُراجع من دليل الحالة. |
| CONTENT_OVERFLOW | مرشح معماري مشترك | pz_aarch, pz_abridge, pz_acity, pz_acur, pz_aecho, pz_aflow, pz_agiant, pz_aheart, pz_aherd, pz_alayer, pz_alight, pz_aport, pz_arelic, pz_aring, pz_aroot, pz_laser, pz_pcrypt, pz_pdragon | الحجم الأدنى للوحة أو المحتوى الداخلي أكبر من مساحة العرض. |
| CONTROL_OVERLAP | مرشح معماري مشترك | pz_abridge, pz_aflow, pz_agiant, pz_aheart, pz_aherd, pz_alayer, pz_arelic, pz_laser, pz_plock | مستطيلات التحكم تتقاطع. افحص تخطيط الحاويات والتموضع المطلق. |
| CONTROL_TAP_BLOCKED | خاص باللغز أو يحتاج عزلًا | pz_peng | فشل لمس عنصر ظاهر. سبب الحجب يحتاج مراجعة سجل الحالة. |
| HINT_TAP_BLOCKED | خاص باللغز أو يحتاج عزلًا | pz_peng | افحص حجب زر التلميح ورسم حالة التلميح. |
| NAVIGATION_TAP_BLOCKED | خاص باللغز أو يحتاج عزلًا | pz_peng | ربما يغطي المشهد زر التنقل أو يتغير موضعه وقت اللمس. |
| OUTSIDE_VIEWPORT | مرشح معماري مشترك | pz_alayer, pz_arelic, pz_aring | اتساع محتوى اللوحة أو تثبيت الإحداثيات قد يتجاوز العرض المرئي. |
| SAFE_AREA_CONTROL | مرشح معماري مشترك | pz_aarch, pz_abridge, pz_acity, pz_acur, pz_aecho, pz_aflow, pz_agiant, pz_aheart, pz_aherd, pz_alayer, pz_alight, pz_aport, pz_arelic, pz_aring, pz_aroot, pz_laser, pz_pcrypt, pz_pipe, pz_river | زر قابل للمس يمتد داخل الحافة المحجوزة. افحص تطبيق قيم safe-area في موضع الزر. |
| THEME_UNCHANGED | مرشح معماري مشترك | pz_aarch, pz_abridge, pz_acity, pz_acur, pz_aecho, pz_aflow, pz_agiant, pz_aheart, pz_aherd, pz_alayer, pz_alight, pz_aport, pz_arelic, pz_aring, pz_aroot, pz_laser, pz_lock, pz_pboss1, pz_pclock, pz_pcrypt, pz_pdragon, pz_peng, pz_pgarden, pz_pheart, pz_pipe, pz_pjail, pz_plast, pz_pliar, pz_plock, pz_pmaze, pz_pmirror, pz_river, pz_scale, pz_soko, pz_stroke, pz_sudo, pz_tan, pz_tent, pz_untangle | ألوان جذر الصفحة قد تستخدم قيماً ثابتة أو لا تستجيب لتفضيل الثيم. |
| TOUCH_INTERCEPTED | مرشح معماري مشترك | pz_peng, pz_plock, pz_soko | عنصر يستقبل نقطة اللمس قبل عنصر التحكم. افحص ترتيب الطبقات والحاويات والقص. |
| WIN_PATH_INTERRUPTED | خاص باللغز أو يحتاج عزلًا | pz_pjail | تحقق من نقطة التوقف في مسار اللمس قبل نسبة الخلل إلى إشعار الفوز. |
