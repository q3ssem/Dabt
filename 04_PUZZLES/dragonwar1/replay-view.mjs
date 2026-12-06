import {renderStable} from './runtime.mjs';
import { noteSequence } from '../../02_CORE/tone.js';

// Keep puzzle-specific rendering and click binding from the active source package.
export function createReplayView({ document, scope, signal, send, audio }, { mount, render, model }) {
  const board = document.querySelector('main');
  const feedback = document.getElementById('feedback');
  const check = document.getElementById('check');
  const undo = document.getElementById('undo');
  let releaseHighlight = () => {};
  let playbackGeneration = 0;

  function clearHighlights() {
    playbackGeneration++;
    releaseHighlight();
    releaseHighlight = () => {};
  }

  async function playNotes({ notes, owner }) {
    clearHighlights();
    if (!audio || !Array.isArray(notes) || !notes.length || document.hidden) return;
    const generation = playbackGeneration;
    const media = noteSequence(notes);
    const started = await audio.play(media);
    if (!started || generation !== playbackGeneration || signal.aborted) return;
    const button = Array.from(board.querySelectorAll('[data-action]')).find(node => node.dataset.action === owner);
    if (!button) return;
    const spans = Array.from(button.querySelectorAll('.pitch span'));
    button.classList.add('playing');
    const clear = () => {
      button.classList.remove('playing');
      for (const span of spans) span.classList.remove('note-playing');
    };
    const cleanup = scope.add(clear);
    const timers = spans.map((span, i) => scope.timeout(() => {
      spans.forEach(node => node.classList.toggle('note-playing', node === span));
    }, i * 200));
    const remaining = scope.timeout(clearHighlights, notes.length * 200 + 50);
    releaseHighlight = () => {
      cleanup();
      timers.forEach(cancel => cancel());
      remaining();
    };
  }

  function handle(action) {
    if (action.type === 'sound') void playNotes(action);
    else send(action);
  }

  mount(board, handle, signal);
  scope.listen(document, 'visibilitychange', () => {
    if (document.hidden) clearHighlights();
  });
  for (const type of ['check', 'hint', 'undo', 'reset']) {
    const control = document.getElementById(type);
    if (control) scope.listen(control, 'click', () => send({ type }));
  }

  return {
    setState(raw, action, error) {
      clearHighlights();
      for (const effect of board.getAnimations({ subtree: true })) effect.cancel();
      const state = model.snapshot(raw);
      renderStable(board, stage => render(stage, state));
      feedback.textContent = action.type === 'hint' ? model.hint(raw) : error || state.message || 'ابدأ بالملاحظة، ثم اختبر فكرتك.';
      feedback.dataset.phase = error ? 'error' : action.type === 'hint' ? 'hint' : state.phase || 'start';
      if (undo) undo.disabled = !raw.actions.length;
      if (check) check.disabled = state.won;
    },
    dispose() {
      clearHighlights();
      for (const effect of board.getAnimations({ subtree: true })) effect.cancel();
      board.replaceChildren();
    }
  };
}
