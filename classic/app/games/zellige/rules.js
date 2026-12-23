// A sliding tile wall. Whole rows and columns wrap around; rebuild the small pattern above.
// The rules alone: no drawing, no sound, no words.
export const W = 5, H = 6;
export function shift(m, col, i, k) { const o = m.slice(); if (col) for (let y = 0; y < H; y++) o[(y + k + H) % H * W + i] = m[y * W + i]; else for (let x = 0; x < W; x++) o[i * W + (x + k + W) % W] = m[i * W + x]; return o; }
