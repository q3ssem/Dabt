export function createHost({ container, status, retry, onReady, onClose, onExitAsk }) {
  let frame = null, timer = null, gameId = null;
  function dispose() {
    clearTimeout(timer); timer = null;
    if (frame) { try { frame.contentWindow?.classicDispose?.(); } catch {} frame.remove(); }
    frame = null; gameId = null; container.replaceChildren();
  }
  function error() { clearTimeout(timer); status.hidden = false; status.textContent = 'تعذّر فتح اللعبة. أعد المحاولة.'; retry.hidden = false; }
  function open(id, preferences) {
    dispose(); gameId = id; status.hidden = false; retry.hidden = true; status.textContent = 'جارٍ تجهيز اللعبة…';
    frame = document.createElement('iframe'); frame.title = 'اللعبة الكلاسيكية'; frame.allow = 'autoplay'; frame.hidden = true;
    const query=new URLSearchParams({game:id,theme:preferences.theme,muted:preferences.muted?'1':'0',textSize:preferences.textSize,motion:preferences.reducedMotion?'reduce':'full',volume:preferences.volume||'high',intro:preferences.intro||'always',haptics:preferences.haptics===false?'0':'1'});
    frame.src=`games/player.html?${query}`;
    container.append(frame); timer = setTimeout(error, 20000);
    retry.onclick = () => open(id, preferences);
  }
  function message(event) {
    if (!frame || event.source !== frame.contentWindow || event.origin !== location.origin || event.data?.game !== gameId) return;
    if (event.data.type === 'classic:ready') { clearTimeout(timer); status.hidden = true; retry.hidden = true; frame.hidden = false; onReady(gameId); }
    if (event.data.type === 'classic:error') error();
    if (event.data.type === 'classic:close') onClose();
    if (event.data.type === 'classic:exit-reply') onExitAsk?.(event.data.inRound === true);
  }
  window.addEventListener('message', message);
  return { open, dispose, destroy() { dispose(); window.removeEventListener('message', message); } };
}
