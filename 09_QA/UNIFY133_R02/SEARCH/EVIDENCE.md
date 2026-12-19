# Library search across sections (batch r02 / item 3)

Change: 03_APPLICATION/app.js (library draw) + omega-ui.css (.ml-lib-elsewhere).
When a search in one tab also matches another section, the list ends with a link
«نتيجة واحدة في «ألغاز المرحلة الواحدة» — اعرضها». Tapping it opens that tab and keeps the search text.
Cards are never duplicated across tabs; no catalog, board, stage, expansion or save change.

Evidence (Chromium, real taps, 430×932 and 375×667), before = c1ca91ca, after = this commit:
- «ممر الشعاب» from «ألغاز المراحل»: before → only «لا توجد نتائج في هذا القسم.»; after → link → tab «single», search kept, 1 card, card opens the puzzle.
- «الطريق الآمن»: same result.
Files: before_*/after_* JSON + screenshots, SEARCH_BEFORE_AFTER.jpg.
