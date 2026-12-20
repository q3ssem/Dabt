const KEY = 'classic-brain:v1:library';
export function createStore(storage) {
  let state;
  try { state = JSON.parse(storage?.getItem(KEY) || '{}'); } catch { state = {}; }
  if (!state || typeof state !== 'object' || Array.isArray(state)) state = {};
  state = { favorites: Array.isArray(state.favorites) ? state.favorites.filter(id => typeof id === 'string') : [], last: typeof state.last === 'string' ? state.last : null, theme: ['light', 'dark'].includes(state.theme) ? state.theme : 'system', textSize: ['normal','large','xlarge'].includes(state.textSize) ? state.textSize : 'normal', motion: ['reduce','full'].includes(state.motion) ? state.motion : 'system', muted: state.muted === true, volume: ['low','mid','high'].includes(state.volume) ? state.volume : 'high', intro: ['always','first'].includes(state.intro) ? state.intro : 'always', confirmExit: state.confirmExit !== false, haptics: state.haptics !== false };
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } };
  return {
    get: () => structuredClone(state),
    favorite(id) { state.favorites = state.favorites.includes(id) ? state.favorites.filter(item => item !== id) : [...state.favorites, id]; save(); },
    played(id) { state.last = id; save(); },
    theme(value) { if (['light', 'dark', 'system'].includes(value)) { state.theme = value; save(); } },
    textSize(value) { if (['normal','large','xlarge'].includes(value)) { state.textSize = value; save(); } },
    motion(value) { if (['system','reduce','full'].includes(value)) { state.motion = value; save(); } },
    mute(value) { state.muted = value === true; save(); },
    volume(value) { if (['low','mid','high'].includes(value)) { state.volume = value; save(); } },
    intro(value) { if (['always','first'].includes(value)) { state.intro = value; save(); } },
    confirmExit(value) { state.confirmExit = value === true; save(); },
    haptics(value) { state.haptics = value === true; save(); }
  };
}
export function normalize(text) { return text.normalize('NFKD').replace(/[\u064b-\u065f\u0670ـ]/g, '').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase().trim(); }
