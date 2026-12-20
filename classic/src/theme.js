export function resolveTheme(preference, prefersDark = false) {
  return preference === 'dark' || (preference !== 'light' && prefersDark) ? 'dark' : 'light';
}
