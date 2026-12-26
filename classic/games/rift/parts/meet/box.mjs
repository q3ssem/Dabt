// مكان حفظ القصة. في التطبيق تعطيه اللعبة خزنتها، ووحدها تحفظ في الذاكرة إلى أن تُغلق
let get = null, set = null; const own = {};
export const box = {
  use(g, s) { get = g; set = s; },
  read(k) { try { const v = get ? get(k) : own[k]; return v ? structuredClone(v) : {}; } catch { return {}; } },
  write(k, v) { const c = JSON.parse(JSON.stringify(v)); set ? set(k, c) : own[k] = c; }
};
