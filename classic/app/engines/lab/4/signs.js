// The small signs on the key of a stage, drawn by code: what is special about it. The games with cars share them.
const P = {
  gas: ['#d8432f', '<path d="M7 20V6.500Q7 5 8.500 5H14q1.500 0 1.500 1.500V20zM5.500 20.500h11.500" fill="#fff6e0"/><path d="M9 7.500h4.500v4H9z" fill="#d8432f" stroke="none"/><path d="M15.500 13q2.500 0 2.500 2v1.500q.3 1.700 1.800.6V9.500L17.500 7" fill="none"/>'],
  box: ['#b9782f', '<path d="M5.500 9 12 5.500 18.500 9v7L12 19.500 5.500 16z" fill="#fff6e0"/><path d="M5.500 9 12 12.500 18.500 9M12 12.500v7" fill="none" stroke="#7a4a1c" stroke-width="1.300"/>'],
  lim: ['#8a3fa0', '<circle cx="12" cy="13" r="6.500" fill="#fff6e0"/><path d="M12 9.500V13l2.600 1.800M10.500 4.500h3" fill="none" stroke="#5b2470"/>'],
  solo: ['#2f6fb0', '<circle cx="12" cy="8.700" r="3.300" fill="#fff6e0"/><path d="M5.800 19q.4-6 6.200-6t6.200 6z" fill="#fff6e0"/>'],
  big: ['#6f4a28', '<path d="M5 9.500h14v9H5z" fill="#fff6e0"/><path d="M9.300 9.500V6.200h5.400v3.300" fill="none"/><path d="M8.500 9.800v8.500M15.500 9.800v8.500" stroke="#6f4a28" stroke-width="1.300"/>'],
  mud: ['#3f7fa6', '<path d="M7.500 13.500q-3 0-3-2.600t3-2.600Q8.500 5.300 12 5.300q3.300 0 4.300 2.800 3.200-.1 3.200 2.700t-3 2.700z" fill="#fff6e0"/><path d="M8.500 16l-1 2.800M12.300 16l-1 2.800M16.100 16l-1 2.800" fill="none"/>'],
  who: ['#d99a1c', '<path d="M4.500 15.500v-3l2.300-.9 1.700-3.400h7l1.700 3.400 2.300.9v3z" fill="#fff6e0"/><circle cx="8.300" cy="16" r="1.700" fill="#2a1a12" stroke="#fff6e0"/><circle cx="15.700" cy="16" r="1.700" fill="#2a1a12" stroke="#fff6e0"/>'],
  pair: ['#c2497c', '<path d="M12 12Q7 5.500 5 8t1.500 5.500T12 12q4.500 4 5.500 1.500T19 8t-7 4z" fill="#fff6e0"/><path d="M11 13l-2.500 5.500M13 13l2.500 5.500" fill="none"/>'],
  amb: ['#d23a26', '<path d="M9.800 5.500h4.400v4.300h4.300v4.400h-4.300v4.300H9.800v-4.300H5.500V9.800h4.300z" fill="#fff6e0" stroke="none"/>'],
  two: ['#6a4bb0', '<path d="M12 4.500v15M6 8.700h12M6 15.300h12" fill="none" stroke-width="2.300"/>'],
  one: ['#3b7d4a', '<path d="M12 5v14M5 12h14" fill="none" stroke-width="2.600"/>'],
  bus: ['#2f6fb0', '<path d="M4.500 8.500h15v7.500h-15z" fill="#fff6e0"/><path d="M8.200 8.800v3.200M12 8.800v3.200M15.800 8.800v3.200M5 12.200h14" stroke="#2f6fb0" stroke-width="1.300"/><circle cx="8" cy="16.300" r="1.600" fill="#2a1a12"/><circle cx="16" cy="16.300" r="1.600" fill="#2a1a12"/>'],
  walk: ['#1f8c86', '<circle cx="12.500" cy="6.500" r="1.900" fill="#fff6e0"/><path d="M12.300 9.500v4.200l-2.800 4.800M12.300 13.700l3 4.800M8.800 12.300l3.500-2.800 3.300 2.500" fill="none"/>'],
  shut: ['#b5401f', '<path d="M5 9.500h14v5H5z" fill="#fff6e0"/><path d="M8 14l2.500-4M12.500 14l2.500-4" stroke="#b5401f"/><path d="M7 15v3.500M17 15v3.500" fill="none"/>'],
  bell: ['#b9852a', '<path d="M7 16q1.200-1.300 1.200-5T12 6.200t3.800 4.800T17 16z" fill="#fff6e0"/><path d="M10.800 18.600h2.400" fill="none"/>'],
  wave: ['#8a5a34', '<path d="M6 7l4 5-4 5M12 7l4 5-4 5" fill="none" stroke-width="2.300"/>'],
  lamp: ['#37306b', '<path d="M9 8.500h6l1.200 7H7.800z" fill="#fff6e0"/><path d="M10 8.300q2-3.800 4 0M12 4.600v1M8.800 18h6.400" fill="none"/>']
};
export const sign = k => `<svg class="sg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.200" fill="${P[k][0]}" stroke="#2a1a12" stroke-width="1.200"/><g stroke="#fff6e0" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round">${P[k][1]}</g></svg>`;
/** the signs of those that hold, at most four; else the one of an ordinary stage */
export const signs = (L, plain) => { const S = L.filter(q => q[1]).slice(0, 4); return (S.length ? S : [[plain]]).map(q => sign(q[0])).join(''); };
