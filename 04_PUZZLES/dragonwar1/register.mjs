export const calibration=[
 {number:'001',id:'pz_tpath',title:'خريطة القرصان'},
 {number:'002',id:'pz_aheart',title:'قلب أَثْرَان'},
 {number:'003',id:'pz_laser',title:'الليزر والمرايا'},
 {number:'004',id:'pz_rush',title:'موقف السيارات'},
 {number:'005',id:'pz_pvalve',title:'صمامات الأعماق'},
 {number:'006',id:'pz_abridge',title:'جسور الضباب'},
 {number:'007',id:'pz_aport',title:'ميناء ما وراء المد'},
 {number:'008',id:'pz_aflow',title:'مفترقات التيار'},
 {number:'009',id:'pz_agiant',title:'عادات العمالقة'},
 {number:'010',id:'pz_aherd',title:'عبور القطيع'}
];
export function registerDragonWar(registry){for(const p of calibration)registry.register({id:p.id,version:'dragonwar1-v15-calibration-1'},()=>import('./'+p.number+'/driver.mjs'))}
