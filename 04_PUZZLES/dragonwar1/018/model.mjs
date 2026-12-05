import rules from './engine.module.mjs';

export default {
  rules,
  initial: () => rules.restore(null),
  restore: rules.restore,
  won: rules.won,
  hint: () => 'ابدأ بأقصر حلقة في العينة، ثم قارن الحلقتين اللي بعدها بنفس الترتيب.',
  transition(raw, action) {
    const state = rules.restore(raw);
    const slot = state.sample;
    if (action.type === 'sample' && [0, 1].includes(action.index)) {
      state.sample = action.index;
    } else if (action.type === 'move' && state.confirmed[slot] === null && rules.legal(action.position)) {
      state.positions[slot] = action.position;
    } else if (action.type === 'check' && state.confirmed[slot] === null) {
      if (!rules.check(state)) return { state, error: 'ما تطابق النمط. حرّك الإطار وحاول من جديد.' };
    }
    return { state };
  }
};
