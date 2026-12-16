import definition from './definition.mjs';
import {create, act, hint} from './engine.js';
import {mount, render} from './authored-view.js';
import {replayModel} from '../replay-model.mjs';
import {createReplayView} from '../replay-view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

const model = replayModel({create, act, hint}, definition);

export const createDriver = options => createLegacyDriver(options, {
  E: model,
  number: '024',
  base: new URL('./', import.meta.url),
  createView: context => {
    let previous=null,current=null;
    const view=createReplayView(context,{mount,model,render:(main,state)=>{
      render(main,state,previous,current);
      previous=state;
    }});
    return {...view,setState(raw,action,error){
      current=error?null:action;
      try{view.setState(raw,action,error)}finally{current=null}
    }};
  }
});
