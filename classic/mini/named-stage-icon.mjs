const svgNS = 'http://www.w3.org/2000/svg';

// Each motif is drawn on the same 18-unit, transparent stroke grid.
const motifs = {
  car:'M2 7L4 4H13L16 7V13H2Z M5 7H13 M5 13V15 M13 13V15 M4 10H6 M12 10H14',
  gate:'M3 16V8a6 6 0 0 1 12 0v8 M7 16V8a2 2 0 0 1 4 0v8 M2 16h4m6 0h4',
  crown:'M2 5L6 9 9 3 12 9 16 5 14 14H4Z M5 16H13',
  trophy:'M5 3h8v5a4 4 0 0 1-8 0z M5 5H2v2a3 3 0 0 0 3 3m8-5h3v2a3 3 0 0 1-3 3 M9 12v4m-4 0h8',
  arrow:'M2 9h13m-5-4 5 4-5 4',
  stamp:'M4 12h10v4H4z M6 12l1-4-1-3a3 3 0 0 1 6 0l-1 3 1 4',
  fish:'M3 9q5-7 11 0-6 7-11 0zm0 0-2-3v6z M11 8h.1',
  crate:'M3 3h12v12H3z M3 3l12 12M15 3 3 15',
  ship:'M9 2v10 M9 2l6 8H9m-1-7-5 7h5 M2 12h14l-3 4H5z',
  sun:'M12 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M9 2v1m0 10v1m-6-6h1m10 0h1M2 16h14',
  tank:'M3 6v6a6 2 0 0 0 12 0V6a6 2 0 0 0-12 0 6 2 0 0 0 12 0 M5 10c2 2 6 2 8 0',
  rings:'M11 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm4 3a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  gear:'M9 2v2m0 10v2M2 9h2m10 0h2M4 4l1 1m8 8 1 1M4 14l1-1m8-8 1-1M14 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
  pipe:'M2 11h5V4h8m0-2v5 M2 9v5m13-8H9v7H2',
  waves:'M2 6q2.3-3 4.7 0T11.4 6 16 6M2 10q2.3-3 4.7 0T11.4 10 16 10M2 14q2.3-3 4.7 0T11.4 14 16 14',
  branch:'M9 16V3m0 6H3V5m6 7h6V8 M2 5h2m10 3h2',
  gauge:'M3 14V9a6 6 0 0 1 12 0v5z M9 11l3-4m-3 4h.1',
  cross:'M2 4l14 10M2 14 16 4m-2-1 2 1-1 2m-2 7 3 1-1 2',
  mirror:'M4 3h10v12H4z M6 11l6-6m-4 8 4-4',
  basin:'M2 7h14l-2 6H4z M6 10q1.5-2 3 0t3 0m-7 5h8',
  tree:'M9 2 5 9h2l-4 4h12l-4-4h2z M9 13v3',
  drop:'M9 2q5 6 5 9a5 5 0 1 1-10 0q0-3 5-9z M6 11q0 2 2 2',
  house:'M2 8 9 2l7 6m-2-1v9H4V7m3 9v-5h4v5',
  leaf:'M3 15Q2 3 15 3q0 11-12 12zm0 0 9-9',
  maze:'M2 2h14v14H2z M5 13V5h8v8H8V8h2',
  tower:'M5 16V7h8v9m-9-9V3h2v2h2V3h2v2h2V3h2v4m-6 9v-4h2v4',
  split:'M3 16V5h4v11m4 0V3h4v13M2 16h5m4 0h5',
  lamp:'M6 5V3h6v2m-7 0h8l2 9H3z M6 16h6M9 8v3',
  balcony:'M3 3h12v8H3z M2 10h14v5H2z m3 1v3m4-3v3m4-3v3',
  letter:'M2 4h14v10H2z M2 5l7 5 7-5',
  chimney:'M3 15l2-8h8l2 8z M7 5q-2-2 0-3m4 3q-2-2 0-3',
  flag:'M4 16V2q5-2 10 1v7q-5-3-10-1',
  compass:'M9 2v14M2 9h14M6 12l2-4 4-2-2 4z',
  moon:'M12 13A6 6 0 0 1 7 3a6 6 0 1 0 5 10z M14 4v4m-2-2h4',
  pen:'M3 15l3-7 7-5 2 2-5 7z M3 15l5-5',
  sail:'M8 2l7 11H8z M6 5l-4 8h4z M2 15h14',
  clock:'M15 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M9 5v4l3 2',
  wind:'M2 6h9a2 2 0 1 0-2-2M2 10h12a2 2 0 1 1-2 2M3 14h5',
  key:'M10 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm-1 2 6 6m-3-3 2-2m0 4 2-2',
};

const pipeTitles = [
  'drop sun','pipe waves','branch leaf','gate waves','gate pipe','pipe maze','drop house','branch waves','basin rings','mirror pipe',
  'pipe clock','gauge pipe','cross waves','waves mirror','rings waves','drop pipe','rings pipe','maze drop','gear drop','pipe mirror',
];
const windTitles = [
  'letter house','chimney split','compass tower','flag cross','house moon','letter letter','sail arrow','balcony arrow','clock moon','tower ship',
  'wind compass','key ship','pen moon','compass drop','tower flag','letter crown','balcony key','stamp waves','lamp moon','sail stamp',
];
const featured = {
  'PIPE-CAMPAIGN-01':'tank rings','PIPE-X-01':'drop tree','PIPE-X-02':'waves house','PIPE-X-03':'branch pipe','PIPE-X-04':'leaf waves',
  'WIND-CAMPAIGN-01':'split wind','WIND-X-01':'sail sun','WIND-X-02':'letter stamp','WIND-X-03':'chimney moon','WIND-X-04':'stamp sun',
  'PARK-X-01':'fish ship','PARK-X-02':'car crate','PARK-X-03':'crate gate','PARK-X-04':'ship sun',
};
const defaults = {pipes:'pipe drop',wind:'sail wind',parking:'car gate'};

export function stageMotifs(game, stage) {
  if (Object.hasOwn(featured, stage.id)) return featured[stage.id].split(' ');
  const pipe = /^PIPE-(\d\d)$/.exec(stage.id);
  const wind = /^WIND-EXPERT-R02-(\d\d)$/.exec(stage.id);
  if (pipe && pipeTitles[Number(pipe[1])-1]) return pipeTitles[Number(pipe[1])-1].split(' ');
  if (wind && windTitles[Number(wind[1])-1]) return windTitles[Number(wind[1])-1].split(' ');
  const title = stage.title ?? stage.titleAr ?? '';
  const historicParking = game === 'parking' && (
    title.includes('سيد الموقف') ? 'crown car' :
    title.includes('المحترفين') ? 'trophy car' :
    title.includes('ختمان') ? 'stamp stamp' :
    title.includes('ختم واحد') ? 'stamp car' : 'gate arrow'
  );
  return (historicParking || defaults[game]).split(' ');
}

export function namedStageIcon(doc, game, stage) {
  const icon = doc.createElementNS(svgNS,'svg');
  icon.setAttribute('viewBox','0 0 44 36');
  icon.setAttribute('class','mini-named-stage-icon');
  icon.setAttribute('aria-hidden','true');
  icon.setAttribute('focusable','false');
  const add = (tag, attrs) => {
    const node = doc.createElementNS(svgNS,tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    icon.append(node);
  };
  const [main,detail] = stageMotifs(game,stage);
  add('path',{d:motifs[main],transform:'translate(2 1) scale(1.72)'});
  const sharedTitle = game === 'parking' && !Object.hasOwn(featured,stage.id);
  add('path',{
    d:motifs[detail],class:'mini-stage-icon-detail',
    transform:sharedTitle?'translate(30 2) scale(.7)':'translate(27 16) scale(.80)',
  });
  if (sharedTitle) {
    // The repeated title has the same pictogram, but its open bays differ.
    const cell = 14 / stage.boardSize;
    stage.cars.forEach(([row,col,length,vertical],index)=>{
      add('rect',{
        x:29+col*cell+.24,y:20+row*cell+.24,
        width:cell*(vertical?1:length)-.48,height:cell*(vertical?length:1)-.48,
        rx:.48,'stroke-width':index===0?.85:.47,
        class:index===0?'mini-stage-icon-detail':'',
      });
    });
  }
  return icon;
}
