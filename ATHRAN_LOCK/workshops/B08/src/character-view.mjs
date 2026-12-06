// The resolvedAssets set must contain only paths whose original bytes were verified.
export function mountCharacter(target,{resolvedAssets=new Set(),baseURL=import.meta.url}={}) {
  const doc=target.ownerDocument, root=doc.createElement('section'); root.className='b08-character'; root.dir='rtl';
  const figure=doc.createElement('div'), img=doc.createElement('img'), copy=doc.createElement('div'), name=doc.createElement('strong'), line=doc.createElement('p'), notice=doc.createElement('small');
  figure.className='b08-character-art'; copy.className='b08-character-copy'; img.alt=''; line.setAttribute('aria-live','polite'); figure.append(img);copy.append(name,line,notice);root.append(figure,copy);target.append(root);
  let disposed=false;
  function render(view){if(disposed)throw new Error('disposed');const available=resolvedAssets.has(view.assetPath);const path=available?view.assetPath:view.portraitPath; const url=new URL(path,baseURL).href; if(img.src!==url)img.src=url;img.alt=view.name;name.textContent=view.name;line.textContent=view.dialogue;notice.textContent=available?'':'مرجع أصلي ثابت — الوضعية غير متاحة';root.dataset.phase=view.phase;root.dataset.poseAvailable=String(available);}
  function dispose(){if(disposed)return;disposed=true;img.removeAttribute('src');root.remove();}
  return Object.freeze({render,dispose});
}
