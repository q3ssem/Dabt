import {resolveTheme} from './theme.js';
export function resolvedPreferences(state, environment = {}) {
  return {theme:resolveTheme(state.theme, environment.dark === true),textSize:state.textSize || 'normal',reducedMotion:state.motion === 'reduce' || (state.motion !== 'full' && environment.reduced === true),muted:state.muted === true};
}
// R04 play settings: each one changes real behaviour inside the game frame.
export function playPreferences(state){return {volume:state.volume||'high',intro:state.intro||'always',confirmExit:state.confirmExit!==false,haptics:state.haptics!==false};}
export function installSettings({store,onChange,onOpen,onClose}) {
 const dialog=document.getElementById('settings'); let opener=null;
 function sync(){const state=store.get(); for(const button of dialog.querySelectorAll('[data-theme-choice]'))button.setAttribute('aria-pressed',String(button.dataset.themeChoice===state.theme));for(const input of dialog.querySelectorAll('input[name=sound]'))input.checked=input.value===(state.muted?'off':'on');for(const input of dialog.querySelectorAll('input[name=text-size]'))input.checked=input.value===state.textSize;for(const input of dialog.querySelectorAll('input[name=motion]'))input.checked=input.value===state.motion;const set=(name,value)=>{for(const input of dialog.querySelectorAll(`input[name=${name}]`))input.checked=input.value===value;};set('volume',state.volume);set('intro',state.intro);set('confirm-exit',state.confirmExit?'on':'off');set('haptics',state.haptics?'on':'off');for(const input of dialog.querySelectorAll('input[name=volume]'))input.disabled=state.muted;}
 for(const button of document.querySelectorAll('[data-open-settings]'))button.addEventListener('click',()=>{if(dialog.open)return;opener=button;sync();dialog.showModal();onOpen?.();});
 for(const button of dialog.querySelectorAll('[data-theme-choice]'))button.addEventListener('click',()=>{store.theme(button.dataset.themeChoice);sync();onChange();});
 for(const input of dialog.querySelectorAll('input[name=sound]'))input.addEventListener('change',()=>{if(input.checked){store.mute(input.value==='off');onChange();}});
 // R04: visible radio groups replace the former select menus; arrow keys move within a group.
 for(const input of dialog.querySelectorAll('input[name=text-size]'))input.addEventListener('change',()=>{if(input.checked){store.textSize(input.value);onChange();}});
 for(const input of dialog.querySelectorAll('input[name=motion]'))input.addEventListener('change',()=>{if(input.checked){store.motion(input.value);onChange();}});
 const bind=(name,apply)=>{for(const input of dialog.querySelectorAll(`input[name=${name}]`))input.addEventListener('change',()=>{if(input.checked){apply(input.value);onChange();}});};
 bind('volume',v=>store.volume(v));bind('intro',v=>store.intro(v));bind('confirm-exit',v=>store.confirmExit(v==='on'));bind('haptics',v=>store.haptics(v==='on'));
 dialog.addEventListener('close',()=>{onClose?.();if(opener?.isConnected)opener.focus({preventScroll:true});});
 return {sync,isOpen:()=>dialog.open};
}
