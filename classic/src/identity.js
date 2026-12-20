// Accents echo each game's existing illustration. Semantic task colors remain authored by the games.
export const identities = Object.freeze({
 dual:{accent:'#20777d',night:'#73c8cb'},juggle:{accent:'#a65338',night:'#e8a184'},crash:{accent:'#5c774b',night:'#b6cd91'},
 loci:{accent:'#8b6838',night:'#dec38d'},faces:{accent:'#946147',night:'#e6af93'},cards:{accent:'#93652d',night:'#e4bc7c'},
 mylist:{accent:'#8d6e38',night:'#dbc692'},pm:{accent:'#947331',night:'#e3c575'},piano:{accent:'#586f77',night:'#a8c6cf'},
 scene:{accent:'#547a51',night:'#abd1a1'},symspan:{accent:'#526e8c',night:'#a9c5e8'},revspan:{accent:'#56876c',night:'#a9d8bc'},
 mmap:{accent:'#4d7c84',night:'#a4ced4'},compass:{accent:'#8d7040',night:'#debd7d'},nav:{accent:'#85683c',night:'#dbc18d'},
 fold:{accent:'#4d7f79',night:'#a6d0c6'},matrix:{accent:'#7f673d',night:'#dec48c'},series:{accent:'#87634d',night:'#dcbaa0'},
 xw:{accent:'#6d7951',night:'#c3d0a0'},deduce:{accent:'#8a5a41',night:'#deb297'},hawk:{accent:'#906039',night:'#e1b185'},
 glance:{accent:'#7c6945',night:'#d6bf90'},dd:{accent:'#4e7c68',night:'#a1d0b8'},racer:{accent:'#8a6438',night:'#dfb780'},
 steps:{accent:'#6d7c47',night:'#c0d292'},radar:{accent:'#4e7e7e',night:'#a5d2cc'},mot:{accent:'#5d7290',night:'#aec5e4'},
 brake:{accent:'#8b6742',night:'#dfbd8e'},conf:{accent:'#986f34',night:'#e5c080'},sw:{accent:'#597c6b',night:'#abd1b9'},
 dx_cargo:{accent:'#967039',night:'#e4c48c'},dx_pack:{accent:'#8e5e40',night:'#dfb090'},dx_sort:{accent:'#5c7b66',night:'#accdb3'},
 dx_route:{accent:'#577d4b',night:'#b3d09d'},dx_memory:{accent:'#4f7d86',night:'#a0d1d9'},dx_balance:{accent:'#997231',night:'#e6c97f'},
 dx_turn:{accent:'#657b64',night:'#b6d0af'},dx_order:{accent:'#806a48',night:'#ddc397'},dx_signal:{accent:'#4b7d81',night:'#a1ced1'},
 dx_search:{accent:'#8b684b',night:'#d9b694'}
});
export function gameIdentity(id) { return identities[id] || {accent:'#365f50',night:'#bdd3aa'}; }
