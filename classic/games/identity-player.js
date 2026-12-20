import {gameIdentity} from '../src/identity.js';
const id=new URLSearchParams(location.search).get('game');
if(window.__ML_CLASSIC_IDS.includes(id)) {
 const identity=gameIdentity(id),root=document.documentElement;
 root.dataset.classicIdentity=id;
 root.style.setProperty('--identity-art',`url("${new URL('../assets/icons/'+id+'.webp',import.meta.url).href}")`);
 root.style.setProperty('--game-accent-light',identity.accent);
 root.style.setProperty('--game-accent-dark',identity.night);
}
