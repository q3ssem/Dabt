// 1.4.0: seven stages were made anew with the belt. What was done in the other eight stays; these seven are to be played again.
export const NEW = [6, 7, 8, 9, 10, 11, 14], WAS = 1502, NOW = 1503;
export function renew(sv) { if (sv?.set !== WAS) return sv; for (const i of NEW) delete sv.done?.[i]; if (NEW.includes(sv.half?.i)) delete sv.half; sv.set = NOW; return sv; }
