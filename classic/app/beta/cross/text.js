const n3 = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n < 11 ? `${n} ${few}` : `${n} ${many}`);
export default {
  won: 'مرّت كل السيارات',
  unit: 'التغييرات',
  help: 'المس سيارة في الأسفل لتؤخّر خروجها. لا تلتقي سيارتان في ميدان واحد',
  hud: (st, s) => {
    let c = 0,
      L = st.routes[0].length + st.lim;
    for (let t = 0; t < L; t++) {
      const m = {};
      st.routes.forEach((r, i) => {
        const q = r[t - s[i]];
        if (q !== undefined) m[q] = (m[q] || 0) + 1;
      });
      for (const q in m) if (m[q] > 1 || st.shut.some(([a, b]) => a === t && b === +q)) c++;
    }
    return c ? `التصادمات ${c}` : 'لا تصادم';
  },
  end: () => 'لم تلتقِ سيارتان في ميدان.',
  shut: 'الميدان الذي عليه حاجز مغلق في تلك الدقّة وحدها',
  think: 'ابدأ بهذا التصادم. أي السيارتين تستطيع أن تنتظر؟',
  this: 'وقت هذه السيارة ليس في مكانه',
  set: v => (v ? `أخّرها ${n3(v, 'دقّة', 'دقّتين', 'دقّات', 'دقّة')}` : 'أخرجها من غير تأخير')
};
