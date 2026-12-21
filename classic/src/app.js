import { games, byId } from './catalog.js';
import { createStore, normalize } from './store.js';
import { createHost } from './host.js';
import { resolveTheme } from './theme.js';
import {gameIdentity} from './identity.js';
import {installSettings,resolvedPreferences,playPreferences} from './settings.js';
import {warmPlayer} from './warm.js';
let storage; try { storage = localStorage; } catch {}
const store = createStore(storage), $ = id => document.getElementById(id);
const media = matchMedia('(prefers-color-scheme: dark)'), motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
const preferences=()=>({...resolvedPreferences(store.get(),{dark:media.matches,reduced:motionMedia.matches}),...playPreferences(store.get())});
let miniShell=null, miniSerial=0, lastMini=null;
const miniShape=/^#mini\/(parking|river|pipes|wind)(?:\/([^/?#]+))?$/;
function sendPlayer(message){document.querySelector('#frame-host iframe')?.contentWindow.postMessage(message,location.origin);}
function updateTheme() {
  const pref=preferences(),theme=pref.theme;
  document.documentElement.dataset.textSize=pref.textSize;
  document.documentElement.dataset.motion=pref.reducedMotion?'reduce':'full';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101f20' : '#f8f5ed';
  for (const button of document.querySelectorAll('[data-theme-toggle]')) {
    button.textContent = theme === 'dark' ? 'فاتح' : 'داكن';
    button.setAttribute('aria-label', theme === 'dark' ? 'تفعيل المظهر الفاتح' : 'تفعيل المظهر الداكن');
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  sendPlayer({type:'classic:preferences',...pref});
  miniShell?.sync(pref);
  const muted=store.get().muted;$('sound').textContent=muted?'الصوت مكتوم':'الصوت مفعّل';$('sound').setAttribute('aria-pressed',String(muted));
}
for (const button of document.querySelectorAll('[data-theme-toggle]')) button.onclick = () => {store.theme(resolveTheme(store.get().theme, media.matches) === 'dark' ? 'light' : 'dark'); updateTheme();};
media.addEventListener('change',()=>{if(store.get().theme==='system')updateTheme();});
motionMedia.addEventListener('change',()=>{if(store.get().motion==='system')updateTheme();});
updateTheme();
let category = 'الكل', favoriteOnly = false, returnFocus = null;
const categories = ['الكل', ...new Set(games.map(game => game.category)), 'المفضلة'];
function node(tag, text, className) { const element = document.createElement(tag); if (text) element.textContent = text; if (className) element.className = className; return element; }
// Latin terms such as N-Back stay on one line and in reading order inside Arabic names.
function gameName(name){const title=node('h3');for(const part of name.split(/([A-Za-z][A-Za-z0-9-]*)/)){if(!part)continue;if(/^[A-Za-z]/.test(part)){const latin=node('bdi',part.replace(/-/g,'\u2011'),'latin');title.append(latin);}else title.append(part);}return title;}
function render() {
  const state = store.get(), query = normalize($('search').value);
  const visible = games.filter(game => (!favoriteOnly || state.favorites.includes(game.id)) && (category === 'الكل' || favoriteOnly || game.category === category) && normalize(`${game.name} ${game.category}`).includes(query));
  $('filters').replaceChildren(...categories.map(name => {
    const button = node('button', name); button.type = 'button'; button.setAttribute('aria-pressed', String(name === (favoriteOnly ? 'المفضلة' : category)));
    button.onclick = () => { favoriteOnly = name === 'المفضلة'; category = favoriteOnly ? 'الكل' : name; render(); }; return button;
  }));
  $('grid').replaceChildren(...visible.map(game => {
    const card = node('article', null, 'game-card'), link = node('a', null, 'game-link'); link.href = `#game/${game.id}`; link.dataset.game = game.id; const identity=gameIdentity(game.id);card.style.setProperty('--game-accent-light',identity.accent);card.style.setProperty('--game-accent-dark',identity.night);
    const image = node('img'); image.src = game.icon; image.alt = ''; image.width = image.height = 112; image.loading = 'lazy'; image.decoding = 'async';
    link.append(image, node('small', game.category, 'game-category'), gameName(game.name));
    const favorite = node('button', null, 'favorite');
    favorite.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="'+(state.favorites.includes(game.id)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9Z"/></svg>'; favorite.type = 'button'; favorite.setAttribute('aria-label', `المفضلة: ${game.name}`); favorite.setAttribute('aria-pressed', String(state.favorites.includes(game.id))); favorite.onclick = () => { store.favorite(game.id); render(); $('grid').querySelector(`[data-game="${game.id}"]`)?.parentElement.querySelector('button')?.focus(); };
    card.append(link, favorite); return card;
  }));
  $('section-label').textContent = favoriteOnly ? 'ألعابك المفضّلة' : category === 'الكل' ? 'كل الألعاب' : category;
  $('count').textContent = `${visible.length.toLocaleString('ar')} لعبة`; $('empty').hidden = visible.length !== 0;
  $('continue').replaceChildren();
  if (byId.has(state.last)) { const game = byId.get(state.last), link = node('a', null, 'continue'); link.href = `#game/${game.id}`; link.append(node('span','آخر جولة'), node('strong',game.name), node('span','العب مجددًا')); $('continue').append(link); }
  $('sound').textContent = state.muted ? 'الصوت مكتوم' : 'الصوت مفعّل'; $('sound').setAttribute('aria-pressed', String(state.muted));
}
const host = createHost({ container: $('frame-host'), status: $('status'), retry: $('retry'), onReady:id=>{store.played(id);updateTheme();if(settings.isOpen())sendPlayer({type:'classic:settings-open'});}, onClose: () => { location.hash = ''; }, onExitAsk: inRound => { clearTimeout(exitTimer); exitTimer=0; if(!inRound){ location.hash=''; return; } $('exit-confirm').showModal(); $('exit-stay').focus(); } });
// R04: confirm before leaving a running round. The game pauses while the question is open.
let exitTimer=0;
function leaveGame(){ if(!store.get().confirmExit||!document.querySelector('#frame-host iframe:not([hidden])')){ location.hash=''; return; } sendPlayer({type:'classic:exit-ask'}); clearTimeout(exitTimer); exitTimer=setTimeout(()=>{exitTimer=0;location.hash='';},600); }
$('exit-stay').onclick=()=>{ $('exit-confirm').close(); };
$('exit-leave').onclick=()=>{ $('exit-confirm').dataset.leave='1'; $('exit-confirm').close(); };
$('exit-confirm').addEventListener('close',()=>{ const leave=$('exit-confirm').dataset.leave==='1'; delete $('exit-confirm').dataset.leave; if(leave) location.hash=''; else { sendPlayer({type:'classic:exit-cancel'}); $('back').focus({preventScroll:true}); } });
const settings=installSettings({store,onChange:()=>{updateTheme();settings.sync();},onOpen:()=>sendPlayer({type:'classic:settings-open'}),onClose:()=>sendPlayer({type:'classic:settings-close'})});
async function route() {
  const serial=++miniSerial, mini=miniShape.exec(location.hash);
  if(mini){
    host.dispose(); lastMini=mini[1]; $('library').hidden=true;$('player').hidden=true;$('mini-player').hidden=false;document.body.classList.add('playing');
    if(!miniShell)$('mini-content').textContent='جارٍ فتح المغامرة…';
    try {
      const mod=await import('../mini/shell.mjs');if(serial!==miniSerial)return;
      miniShell??=mod.createMiniShell({root:$('mini-content'),title:$('mini-title'),prefs:preferences,storage,toggleMute:()=>{store.mute(!store.get().muted);updateTheme();settings.sync();}});
      await miniShell.open(mini[1],mini[2]?decodeURIComponent(mini[2]):null);
    } catch(e){if(serial===miniSerial)$('mini-content').textContent='تعذّر فتح المغامرة. ارجع للمكتبة وأعد المحاولة.';}
    return;
  }
  miniShell?.close();$('mini-player').hidden=true;
  if(lastMini&&!location.hash){const id=lastMini;lastMini=null;requestAnimationFrame(()=>document.querySelector('[data-mini-game="'+id+'"]')?.focus({preventScroll:true}));}

  const match = /^#game\/([a-z_]+)$/.exec(location.hash), game = match && byId.get(match[1]);
  if (!game) { host.dispose(); $('player').hidden = true; $('library').hidden = false; document.body.classList.remove('playing'); render(); if (returnFocus) { $('grid').querySelector(`[data-game="${returnFocus}"]`)?.focus(); returnFocus = null; } return; }
  returnFocus = game.id; $('library').hidden = true; $('player').hidden = false; document.body.classList.add('playing'); $('game-title').textContent = game.name; const pref=preferences();const identity=gameIdentity(game.id);$('player').style.setProperty('--game-accent-light',identity.accent);$('player').style.setProperty('--game-accent-dark',identity.night);host.open(game.id,pref); $('back').focus();
}
$('search').addEventListener('input', render);
$('back').onclick = leaveGame;
$('sound').onclick=()=>{store.mute(!store.get().muted);updateTheme();settings.sync();};
window.addEventListener('hashchange', route);
window.addEventListener('pagehide', () => { ++miniSerial;host.dispose();miniShell?.close(); });
window.addEventListener('pageshow', event => { if (event.persisted) route(); });
route();
warmPlayer();
