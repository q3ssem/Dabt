# MINDLAB VI — OMEGA R02 «SACRED RECONSTRUCTION» — تقرير تسليم هندسي لورش Work
التاريخ: 14-12-2026 00:38 (الرياض) · الحالة: **عمل جارٍ — ليس إقفالًا** · لا دمج في main ولا نشر Production.

## 1) نقاط Git
| البند | القيمة |
|---|---|
| المستودع | q3ssem/Dabt |
| فرع العمل | `omega/r02-sacred-reconstruction-141220260030` (مرفوع) |
| أساس الفرع | 4a2426d (مرشح OMEGA R01) |
| نقطة استعادة الأساس | `restore/omega-r02-base-141220260030` → 4a2426d |
| Commit الواجهة | fbb9180 — SACRED LUXURY UI |
| Commit السفينة الغارقة | 716c983 — FIRST40 · pz_yhold |
| Commit التسليم | يلي 716c983 (هذا التقرير + الملحق 54 + الأدلة) |
| نقطة استعادة R02 | `restore/omega-r02-141220260038` → 716c983 |

## 2) حالة الاختبارات
| الاختبار | النتيجة |
|---|---|
| UXE UNIT (tools/experience.test.mjs) | 29 PASS |
| G1 GENERATION UNIT | 25 PASS |
| build-generation --check | fresh (buildId be1a9e2a…) |
| experience-registry --check | fresh — 133/133 معتمدة صوتيًا، 77 مشهدًا |
| ملفات المنطق المحمية (BASELINE_131220262154) | تغيّر ملف واحد فقط: `075/view.mjs` (طبقة عرض، §03؛ المحرك والمستوى والحفظ مطابقة بايتًا) |
| السفينة الغارقة داخل التطبيق | حل كامل 18 حركة → فوز وشاشة نتيجة، 0 أخطاء صفحة؛ 430×932 و375×812 |
| CI run 49166618827 على 716c983 | **FAIL متوقع**: build نجح؛ chromium/webkit فشلا في `09_PREVIEW_QA/g5_regression.py` السطر 41 لأن الاختبار ما زال يبحث عن زر `.g5-pill` «عوالم العقل» من الرئيسية القديمة. ليس عطلًا وظيفيًا؛ يلزم تحديث الاختبارات للتصميم الجديد (البند 5-أ). |

## 3) الأعمال المكتملة
### أ) الواجهة الفاخرة (fbb9180)
- الرئيسية بالتخطيط B وفق A_Royal_Home: شعار A ROYAL، «MINDLAB VI» وتحته «لكل لغز حكاية»، فن آخر لغز + «آخر لغز …»، لوحة مينا «مواصلة الرحلة»، بوابتا «عوالم الألغاز» (كرة أرضية) و«ألعاب العقل» (عقل). شاشة واحدة: تمرير رأسي 0 عند 430 و390 و375.
- شاشة البداية الملكية (A_Royal_Splash) عند `#launch`، بلا انتظار إجباري، Escape/نقرة للدخول، احترام تقليل الحركة.
- شريط سفلي مدمج 4 تبويبات: الرئيسية · المكتبة · السجل والإنجازات · الإعدادات، أيقونات UI R01 المفرّغة، تسمية نشطة برونزية مع خط سفلي.
- صفحة «عوالم الألغاز» (campaign) تبدأ بمحور العوالم القديم ثم الفصول.
- خامة الورق على كل صفحات القشرة؛ بطاقات ورق شفافة بخط برونزي؛ تعطيل إطار التركيز البرمجي الذهبي على main.
- قفل الثيم الفاتح: `color-scheme: only light` في index وNEUROGENESIS وroot، و`theme_color #F4EBDB` في manifest.
- خط Tajawal 500/700/800 محليًا مع الترخيص.

### ب) FIRST40 · السفينة الغارقة pz_yhold (716c983)
REMOVE OLD → INSTALL NEW → CREATIVE FUSION → MOTION → VALIDATE مكتملة؛ LOCK بانتظار معاينة المالك على الجهاز. التفاصيل في `GAME_LOG_R02.json`.

## 4) الملفات المعدلة
**fbb9180:** `03_APPLICATION/app.js` · `03_APPLICATION/index.html` · `03_APPLICATION/ui/omega-ui.css` (جديد) · `03_APPLICATION/ui/art/omega/mat/{paper,enamel,royal,olive,shell,home_scene,o_throne}.webp` · `ui/art/omega/nav/{book,prize,back,sound,search,star,progress}.webp` · `ui/art/omega/fonts/tajawal-t{500,700,800}.woff2 + Tajawal_LICENSE.txt` · `index.html` · `manifest.webmanifest` · `NEUROGENESIS/index.html` · ملفات البناء المولدة (PACKAGE_MANIFESTS، GENERATION_MANIFEST، sw.js، WORLD_OFFLINE_MANIFEST، EXPERIENCE_REGISTRY).
**716c983:** `04_PUZZLES/dragonwar1/075/view.mjs` · `075/style.css` · `075/assets/omega/{cargo,closed,open,key,lever_off,lever_on,wave}.webp` (جديدة) · حذف `075/assets/g5/*.webp` (6؛ key منقول لأنه مطابق بايتًا) · `09_QA/OMEGA/R02/GAME_LOG_R02.json` · ملفات البناء المولدة.

## 5) المحولات الهندسية المستخدمة
1. **Home adapter (CSS):** `.omega-home{block-size:calc(100dvh - 88px - var(--om-top) - (var(--om-bt) - 8px))}`، و99px تحت 420px لأن تسميات الشريط تلتف سطرين؛ حشوة main على الرئيسية `var(--om-top) 0`.
2. **Nav adapter:** شبكة 4 أعمدة كاملة العرض `1fr 1fr 1.55fr 1fr`، إخفاء مؤشر G5 المنزلق، التفاف التسميات تحت 420px.
3. **Active-tab mapping (app.js):** chapter/side/journal/campaign → home، section → library، downloads → settings.
4. **Scene-window board adapter (pz_yhold):** اللوحة تعرض نافذة من مشهد BG77 `L01_ship` (‎--uxe-scene الموروث داخل Shadow DOM) بإطار 430×520 من y=200..720 في مرجع 430×932؛ الشبكة 5×7 تجلس على (60,247)→(370,681) بحشوات نسبية `47/60/39 ÷ 430` من العرض، `background-size:100% auto`، `background-position:50% 48.544%` ⇒ لا تمطيط ولا قص لعناصر مهمة. الخانة 58.5px عند 430 و51px عند 375.
5. **State-binding adapter (pz_yhold):** باب closed↔open وذراع off↔on مرتبطان بـ `s.gate`؛ المفتاح يُزال عند `s.key`؛ صف القمة `crest` = خانة مغمورة لا يعلوها مغمور (من `E.flooded`)؛ نقاط ارتكاز الذراع 0.565/0.449 من BASE_GEOMETRY.
6. **Motion adapter:** فئة `turned` تُضاف فقط حين `animate && s.gate && !previous.gate` (انتقال يؤكده المحرك)؛ دوران 230ms حول المحور وفتح البابين معًا؛ Reduced Motion ⇒ الحالة النهائية دون حركة.

## 6) قرارات الدمج الفني
- مشهد BG77 `L01_ship` هو جسم السفينة (مطابق لإطار PROOF A)؛ لوحة الأطلال الصاري والحاجز تبقى في خلفية الصفحة فوق اللوحة.
- **ART DECISION مطلوب:** `hull.webp` الجديد (570×1544، نسبة 0.37) لا يتسع لشبكة 5×7 دون تشويه ⇒ غير مربوط.
- المخرج `prop_exit_hatch.png` واللاعب `prop_explorer.png` باقيان: لا WebP تشغيلي في التسليم (أرشيف MASTERS فقط، واللاعب بلا ترخيص مصدر حالي).
- `prop_barrel/door_red/gold_key/lever_red.png` و`hull_cutaway_frame.png` غير مستدعاة ومجهولة المصدر ⇒ لم تُحذف (لا دليل Gemini).
- `brass_cabin_key.webp` مطابق بايتًا لـ R02 `key.webp` ⇒ نُقل ولم يُستبدل.
- الرئيسية: فن آخر لغز من `ui/art/omega/menu/<id>.webp` مع استثناء `pz_zthrone → mat/o_throne.webp`؛ يُزال العنصر عند فشل التحميل.

## 7) المتبقي (بالأولوية)
أ. تحديث اختبارات QA للتصميم الجديد: `09_PREVIEW_QA/g5_regression.py` (pills/atlas/worldsFinal/nav 5→4، `nav_world_ng` لم يعد في الشريط، worldsFinal يُقاس الآن على `#campaign`)، و`omega_ui.py`، و`uxe_runtime.py`؛ ثم CI أخضر على المحركين.
ب. بقية الواجهة: ترويسة اللعب (back.webp/sound.webp على شريط ورق)، الإعدادات، التنزيلات، السجل، شاشة النتائج، التحميل/عدم الاتصال، قوائم NEUROGENESIS بالأسلوب الفاخر مع الشريط، 3–4 ألعاب في الصف، الانتقالات؛ تحقق 375/390/430/500 وDPR3.
ج. FIRST40: 39 لعبة متبقية (الأولوية: الجليد، الأنابيب، المتاهة الدوارة، الليزر والمرايا، عبور النهر، باب المعبد، برج الساعة، المنارة الأخيرة، قسمة الغنيمة، جسور الوادي).
د. LAST37 (R01+R02) كاملة · BRAIN56 R07 كاملة (مع حماية NG21/NG23/NG03/NG15/NG24).
هـ. HERO48 STATE CONTRACT · FEEL_MOTION لكل لعبة · نسخة A/B صوتية للفروقات (دون تفعيل) · GEMINI CLEANUP (94 معروضة / 33 مشحونة غير معروضة) مع تحديث سجل المصدر.
و. release gate من worktree نظيف · نقطة استعادة · معاينة محمية بفرع deploy جديد (تصحيح `paths:`) · تقرير نهائي.

## 8) تعليمات الاستئناف المباشر (Work)
```
git fetch origin && git checkout omega/r02-sacred-reconstruction-141220260030   # HEAD ≥ 716c983
# لا تعِد: الواجهة A (fbb9180) ولا pz_yhold (716c983) ولا استلام R01.
# ترتيب البناء بعد أي تعديل أصول/كود:
node TITAN/tools/build-engine-packages.mjs
node TITAN/tools/experience-registry.mjs
git add -A <المسارات المعدلة> 04_PUZZLES/PACKAGE_MANIFESTS.json 09_QA/UXE
node TITAN/tools/build-world-offline-manifest.mjs
node TITAN/tools/build-generation.mjs && git add -A GENERATION_MANIFEST.json sw.js 03_APPLICATION
node TITAN/tools/build-generation.mjs --check ; node TITAN/tools/experience-registry.mjs --check
node tools/experience.test.mjs ; node tools/g1-generation.test.mjs
```
- مصادر FIRST40 R02 لكل لعبة: `CLAUDE_03_P0x/<nn>_<id>/` فيها `WEBP_RUNTIME/`، `ART.csv` (بصمات)، `BASE_GEOMETRY.json` (pivot وأمثلة CSS على 430×932)، `FEEL.json` (الحركة والمراجعة)، `PROOF/A.jpg,B.jpg`، `RUNTIME.csv` (أصول Gemini المطلوب استبدالها ومقابلها). المرجع: Drive 15N0dEvqYacd4KSguAITsRE3dVSijs300.
- نموذج العمل لكل لعبة = pz_yhold: انسخ WEBP_RUNTIME إلى `<pkg>/assets/omega/` وطابق SHA مع ART.csv → اربط الحالات في view.mjs بشروط `L.number===N` دون لمس engine/level/driver → محول CSS مقيد بـ `.board[data-puzzle=<id>]` → احذف أصول Gemini بعد إثبات غياب الاستدعاء (grep ثابت وديناميكي) → العب الحل داخل التطبيق (Playwright) → أضف مدخلًا إلى `09_QA/OMEGA/R02/GAME_LOG_R02.json` → commit لكل لعبة.
- اختبار اللعب المرجعي: سكربت BFS + Playwright (موثق في GAME_LOG: «BFS solution played in-app»).
- `.bgt` رابط رمزي محلي غير متتبع: لا تودعه أبدًا؛ ابنِ المرشح من worktree نظيف.
- القيود الدائمة سارية: لا main، لا Production، لا --prod، لا دمج دون موافقة المالك، لا GOLD MASTER، لا تغيير قواعد/حلول/حفظ/CORE VI/SaveStore/المثيرات والتوقيت المحمي، ثيم فاتح فقط، مرجع iPhone 16 Plus 430×932 @3x.
