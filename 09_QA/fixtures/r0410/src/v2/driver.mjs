export const revision="v2";
export function createDriver({target}){const el=target.ownerDocument.createElement("div");el.className="r0410-board";el.dataset.revision="v2";return {mount(){target.appendChild(el)},dispose(){el.remove()},snapshot(){return {}},dispatch(){},isSolved(){return false}}}
