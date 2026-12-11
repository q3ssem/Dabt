import {makeReplayDriver} from './adapter.js';

export const seas = ['المرجان','الضباب','الرمال','الجليد','العواصف','الظلال','البحر الأخير'];
const artKeys = ['01-coral','02-fog','03-sand','04-ice','05-storm','06-shadow','07-dawn'];
const portraits = {رواء:'rawaa',ورد:'ward',نهى:'nuha'};
const names = [
  'أمانات السفينة الغارقة','سجل من خمس رقاع','الممر المضيء',
  'مرافئ لا تظهر معًا','ثلاث درجات للرنين','قالب المخطوطة المحروق',
  'ماء فوق ظهر المركب','ميزان شهود القافلة','حدّ الماء عند النخلة',
  'نوافذ الجليد','بلور الذاكرة','قياسات قبل انطفاء الساعة',
  'عبور عيون العاصفة','الصبّة الباردة','فسحة في قالب الريح',
  'حراسة الأمانات في الظل','مدار ضوء القمر','شهادة الحارس تحت القمر',
  'جرعات الفجر','بكرات نداء العودة','باب الطريق الثامن',
];
// G5 · W07 R02 stations_registry_21: the approved M6_SEA7 sprite of each station, keyed by station id (sea7_N =
// station index N in every catalogue), NOT by the sprite files' numbering (sea7_3 = 01_FOG_BRIDGE_ARCH,
// sea7_14 = 17_WIND_TOWER …). Sources sha-verified against the manifest; WebP 384 derivatives, alpha kept.
export const SPRITES = {sea7_0:'M6_SEA7_02_REEF_LANTERN_R01_384.webp',sea7_1:'M6_SEA7_03_CORAL_GATE_R01_384.webp',sea7_2:'M6_SEA7_04_TIDE_LOCK_R01_384.webp',sea7_3:'M6_SEA7_01_FOG_BRIDGE_ARCH_R01_384.webp',sea7_4:'M6_SEA7_05_KELP_ANCHOR_R01_384.webp',sea7_5:'M6_SEA7_06_COMPASS_BUOY_R01_384.webp',sea7_6:'M6_SEA7_07_WHIRLPOOL_CAIRN_R01_384.webp',sea7_7:'M6_SEA7_08_PEARL_SEXTANT_R01_384.webp',sea7_8:'M6_SEA7_09_DRIFTWOOD_BELL_R01_384.webp',sea7_9:'M6_SEA7_10_SALT_CRYSTAL_SPIRE_R01_384.webp',sea7_10:'M6_SEA7_11_MONSOON_SAIL_R01_384.webp',sea7_11:'M6_SEA7_12_TIDAL_HOURGLASS_R01_384.webp',sea7_12:'M6_SEA7_13_LIGHTHOUSE_BEACON_R01_384.webp',sea7_13:'M6_SEA7_14_SHIP_RUDDER_R01_384.webp',sea7_14:'M6_SEA7_17_WIND_TOWER_R01_384.webp',sea7_15:'M6_SEA7_15_NAUTILUS_SHELL_R01_384.webp',sea7_16:'M6_SEA7_16_CHART_CHEST_R01_384.webp',sea7_17:'M6_SEA7_18_SUSPENSION_BRIDGE_R01_384.webp',sea7_18:'M6_SEA7_19_ROOT_GATE_ARCH_R01_384.webp',sea7_19:'M6_SEA7_20_PEARL_PORTAL_R01_384.webp',sea7_20:'M6_SEA7_21_ASTROLABE_CROWN_R01_384.webp'};
const styles = ['style.css','09_LAB/B02/style.css','09_LAB/B03/style.css','style.css','09_LAB/B05/style.css','style.css','style.css'];

export const stations = names.map((title,index) => {
  const sea = Math.floor(index/3);
  const batch = 'B0'+(sea+1);
  const legacyId = 'sea7_'+index;
  return Object.freeze({index, title, sea, batch, legacyId,
    id:'pz_regenesis_'+legacyId, version:'r03-host.1',
    style:asset(batch+'/'+styles[sea]), edge:asset('art/'+artKeys[sea]+'.webp'),
    sprite:asset('art/w07/'+SPRITES[legacyId]),
  });
});

function asset(path) { return new URL('./workshop/'+path,import.meta.url).href; }
function folder(station) {
  return station.batch+'/03_PUZZLE_PACKAGES/'+station.batch+'/'+station.legacyId+'/';
}
async function json(path) {
  const response = await fetch(asset(path));
  if (!response.ok) throw new Error('ملف المستوى غير متاح. جهّز حزمة R03 أولًا.');
  return response.json();
}
const freshUI = () => ({});
const success = (result) => ({state:result.state,error:result.error ?? result.message});
function integers(action, ...keys) {
  return !!action && typeof action === 'object' && !Array.isArray(action) &&
    Object.keys(action).length === keys.length && keys.every(key=>Number.isInteger(action[key]));
}

function twoPoint(select, onMove) {
  return (button, ui, redraw, emit) => {
    const chosen = Number(button.dataset[select]);
    if (ui.selected === chosen || ui.selected === undefined) {
      ui.selected = ui.selected === chosen ? undefined : chosen;
      redraw();
      return;
    }
    const from = ui.selected;
    ui.selected = undefined;
    emit(onMove(from,chosen));
  };
}

function shellView(markup, select, translate) {
  return (board,state,ui,emit) => {
    function draw() {
      board.innerHTML = markup(state,ui);
      for (const button of board.querySelectorAll(select)) {
        button.addEventListener('click',()=>translate(button,ui,draw,emit));
      }
    }
    draw();
  };
}

function sand(engine,view,l,station) {
  const index = station.index;
  const pour = twoPoint('i',(from,to)=>({type:'pour',from,to}));
  const render = shellView((state,ui)=>view.default(state,l,ui.selected),'[data-act]',(b,ui,draw,emit)=>{
    const {act,i}=b.dataset;
    if (act==='jug') pour(b,ui,draw,emit);
    if (act==='tag') {
      ui.selected=ui.selected===Number(i)?undefined:Number(i);
      draw();
    }
    if (act==='bin'||act==='unassign') emit({type:'assign',item:ui.selected??-1,bin:act==='bin'?Number(i):-1});
    if (act==='turn') emit({type:'turn',index:Number(i)});
  });
  const validAction = a => {
    if (index===6) return a?.type==='pour' && integers({from:a.from,to:a.to},'from','to') && Object.keys(a).length===3;
    if (index===7) return a?.type==='assign' && integers({item:a.item,bin:a.bin},'item','bin') && Object.keys(a).length===3;
    return a?.type==='turn' && Number.isInteger(a.index) && Object.keys(a).length===2;
  };
  return {
    initial:()=>engine.default.initial(l), step:(s,a)=>success(engine.default.step(s,a,l)),
    won:s=>engine.default.win(s,l),hint:(s,n)=>engine.default.hint(s,l,n+1),
    render,validAction,freshUI,outcome:l.outcome,
    audio:k=>asset('B03/09_LAB/B03/audio/'+({move:index===6?'pour':'touch',success:'success',error:'reject'})[k]+'.wav'),
  };
}

function ice(engine,view,level,story,index) {
  const keys = [['to'],['index'],['from','to']][index-9];
  return {
    initial:()=>engine.initial(level),step:(s,a)=>success(engine.act(s,a,level)),
    won:s=>s.won===true,hint:(s,n)=>engine.hint(s,level,n+1),
    render:(board,s,ui,send)=>view.render(board,s,level,send,ui),
    validAction:a=>integers(a,...keys),freshUI,outcome:story.outcome,
    audio:k=>asset('B04/audio/'+k+'.wav'),
  };
}

function shadow(engine,view,manifest,index) {
  const fresh=()=>({selection:index===15?0:null,expanded:false});
  function render(board,s,ui,emit) {
    function draw() {
      view.render(board,s,{
        ...ui,select:x=>{ui.selection=x;draw();},
        clearSelection:()=>{ui.selection=null;},setExpanded:x=>{ui.expanded=x;},act:emit,
      });
    }
    draw();
  }
  function validAction(a) {
    if(index===15)return integers(a,'boat','cell');
    if(index===16)return integers(a,'cell');
    return (a?.kind==='swap' && Number.isInteger(a.a) && Number.isInteger(a.b) && Object.keys(a).length===3) ||
      (a?.kind==='type' && Number.isInteger(a.item) && Object.keys(a).length===2);
  }
  return {
    initial:engine.initial,step:(s,a)=>success(engine.act(s,a)),won:engine.won,hint:engine.hint,
    render,validAction,freshUI:fresh,outcome:manifest.outcome,
    audio:k=>asset('B06/05_ART_ASSETS/B06/audio/'+(k==='error'?'reject':k)+'.wav'),
  };
}

function last(engine,view,l,m,station) {
  const reel = station.index===19;
  const two = twoPoint('i',(from,to)=>({from,to}));
  return {
    initial:()=>engine.initial(l),step:(s,a)=>({state:engine.step(s,a,l)}),
    won:s=>engine.won(s,l),hint:(s,n)=>engine.hint(s,l,n),
    render:shellView((s,ui)=>view.view(s,l,ui.selected,asset(folder(station)+'assets/icon.webp')),'[data-i]',
      (b,ui,draw,emit)=>reel?emit({i:Number(b.dataset.i)}):two(b,ui,draw,emit)),
    validAction:a=>reel?integers(a,'i'):integers(a,'from','to'),freshUI,outcome:m.outcome,
    audio:k=>k==='error'?null:asset(folder(station)+'audio/'+k+'.wav'),
  };
}

export async function loadStation(station) {
  const base=folder(station);
  const {index,batch}=station;
  if(batch==='B01'||batch==='B02'||batch==='B05'){
    const driver=await import(asset(base+'driver.js'));
    let story;
    let bridge;
    if(batch==='B02'){
      const [view,manifest,controls]=await Promise.all([
        import(asset(base+'view.js')),import(asset(base+'manifest.js')),
        import(asset('B02/03_PUZZLE_PACKAGES/shared/host-bridge.js')),
      ]);
      story={leader:manifest.default.hero,intro:manifest.default.story.intro,
        outcome:manifest.default.story.success,instructions:view.instructions,controls:true};
      bridge=controls.bindB02Controls;
    }
    return {module:driver,story,bridge};
  }
  const [engine,view,l]=await Promise.all([import(asset(base+'engine.js')),import(asset(base+'view.js')),json(base+'level.json')]);
  let story, mechanics;
  if(batch==='B03'){
    story=l;
    mechanics=sand(engine,view,l,station);
  }else if(batch==='B04'){
    story=(await json('B04/story.json')).find(x=>x.id===station.legacyId);
    mechanics=ice(engine,view,l,story,index);
  }else{
    const m=await json(base+'manifest.json');
    story={leader:m.leader,intro:m.entry,outcome:m.outcome};
    mechanics=batch==='B06'?shadow(engine,view,m,index):last(engine,view,l,m,station);
  }
  return {story,module:{createDriver:ctx=>makeReplayDriver(ctx,mechanics)}};
}

export function portrait(leader) {
  return portraits[leader]&&asset('art/'+portraits[leader]+'.webp');
}
