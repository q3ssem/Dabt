// R07 review has one visual variant. Older designR07 preview URLs intentionally
// resolve to the same portrait presentation; never fall back to superseded art.
export function isPortraitReview(search = globalThis.location?.search) {
  return new URLSearchParams(search).get('designR07') === '1';
}
