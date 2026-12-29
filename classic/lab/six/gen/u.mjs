export const rng = q => () => (q = (q * 48271) % 2147483647) / 2147483647;
export const R_ = r => ({ int: n => Math.floor(r() * n), pick: a => a[Math.floor(r() * a.length)], shuf: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });
