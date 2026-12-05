export const revision="v1";
export function createDriver({target}){const el=target.ownerDocument.createElement("div");el.className="r0410-board";el.dataset.revision="v1";return {mount(){target.appendChild(el)},dispose(){el.remove()},snapshot(){return {}},dispatch(){},isSolved(){return false}}}
