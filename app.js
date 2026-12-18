'use strict';
/* PLANET v9 — 収集系ローグライクシミュレーション */
const SAVE_KEY='return-window-v9';
const COLLECTION_KEY='return-window-collection-v9';
const OLD_KEYS=['return-window-v8','return-window-v7','return-window-v6','return-window-v5','return-window-v4','return-window-v2','return-window-v1'];
const W=30,H=22,TURN_MIN=20;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rnd(run){const r=mulberry(run.rngState)();run.rngState=(run.rngState+0x6D2B79F5)>>>0;return r;}
function ri(run,a,b){return a+Math.floor(rnd(run)*(b-a+1));}
function rf(run,a,b){return a+rnd(run)*(b-a);}
function pick(run,arr){return arr[Math.floor(rnd(run)*arr.length)];}
function shuffle(run,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(run)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

const RES=[['food','食料','#ffb347'],['water','水','#3fd8ff'],['metal','金属','#c9d6e8'],['fiber','繊維','#7dff8a'],['elec','電子部品','#ffe28a'],['energy','エネルギー','#c792ff'],['med','医薬品','#ff8ab0'],['bait','餌','#a8e063'],['trap','罠','#ff9de2']];
const RES_NAME=Object.fromEntries(RES.map(r=>[r[0],r[1]]));

const PLANETS=[
 {id:'jungle',name:'密林惑星',oxy:[18,30],food:[60,95],water:[55,90],temp:[20,34],tox:[20,55],rad:[0,20],storm:[20,50],grav:[0.9,1.2],pal:{sky:'#06281c',far:'#0b3d2a',ground:'#14532d',accent:'#2fe8c8'},tiles:{forest:30,water:10,rock:8,wreck:3,cave:5,ruin:3,crystal:4,hazard:5},note:'植物と水は豊富。毒性と病気に注意。'},
 {id:'desert',name:'砂漠惑星',oxy:[14,24],food:[10,35],water:[5,30],temp:[30,46],tox:[0,20],rad:[10,35],storm:[25,60],grav:[0.8,1.1],pal:{sky:'#2a1608',far:'#5a3410',ground:'#8a5a24',accent:'#ffb347'},tiles:{forest:6,water:4,rock:16,wreck:5,cave:6,ruin:4,crystal:6,hazard:6},note:'水と食料が乏しく高温。残骸と岩場が多い。'},
 {id:'ice',name:'氷結惑星',oxy:[16,28],food:[15,40],water:[50,85],temp:[-34,-12],tox:[0,15],rad:[5,25],storm:[30,65],grav:[0.9,1.3],pal:{sky:'#0a1a33',far:'#274b73',ground:'#9fc6e8',accent:'#bfe9ff'},tiles:{forest:8,water:12,rock:14,wreck:4,cave:6,ruin:3,crystal:7,hazard:5},note:'極寒。焚き火と空調なしでは体温が奪われる。'},
 {id:'volcano',name:'火山惑星',oxy:[8,18],food:[10,35],water:[10,35],temp:[34,52],tox:[35,70],rad:[10,40],storm:[10,35],grav:[1.0,1.4],pal:{sky:'#260a06',far:'#571f10',ground:'#3a2018',accent:'#ff7a59'},tiles:{forest:5,water:4,rock:18,wreck:4,cave:7,ruin:3,crystal:10,hazard:12},note:'金属とエネルギーは豊富。熱と溶岩地帯が危険。'},
 {id:'crystal',name:'結晶惑星',oxy:[12,22],food:[20,45],water:[25,55],temp:[2,20],tox:[10,35],rad:[15,45],storm:[5,30],grav:[0.6,1.0],pal:{sky:'#160a2e',far:'#35205e',ground:'#4a3577',accent:'#c792ff'},tiles:{forest:8,water:7,rock:12,wreck:3,cave:6,ruin:5,crystal:16,hazard:5},note:'エネルギーが豊富で重力が軽い。放射線に注意。'},
 {id:'swamp',name:'湿地惑星',oxy:[16,26],food:[50,85],water:[65,95],temp:[16,30],tox:[30,65],rad:[0,20],storm:[30,60],grav:[0.9,1.2],pal:{sky:'#0d2412',far:'#1d4423',ground:'#2c5a2e',accent:'#a8e063'},tiles:{forest:24,water:16,rock:6,wreck:3,cave:4,ruin:3,crystal:3,hazard:9},note:'食料と水は多いが毒性ガスと病気が多い。'},
 {id:'radiation',name:'放射線惑星',oxy:[10,20],food:[15,40],water:[20,50],temp:[0,24],tox:[25,55],rad:[55,90],storm:[15,45],grav:[0.9,1.3],pal:{sky:'#1c2408',far:'#3d4d14',ground:'#556b1e',accent:'#d8ff5e'},tiles:{forest:10,water:7,rock:15,wreck:7,cave:6,ruin:5,crystal:8,hazard:10},note:'放射線が強い。遮蔽板と防護スーツが命綱。'},
 {id:'ocean',name:'海洋惑星',oxy:[18,30],food:[45,80],water:[80,100],temp:[14,30],tox:[0,25],rad:[0,20],storm:[35,70],grav:[0.9,1.1],pal:{sky:'#06203d',far:'#0d3d66',ground:'#c2a86b',accent:'#3fd8ff'},tiles:{forest:14,water:8,rock:8,wreck:4,cave:3,ruin:3,crystal:4,hazard:4,sea:42},note:'海のみの惑星。島を渡り歩く。筏があれば海を渡れる。嵐に注意。'},
 {id:'gas',name:'ガス惑星',oxy:[4,12],food:[20,50],water:[20,50],temp:[-6,18],tox:[45,85],rad:[10,40],storm:[40,75],grav:[0.5,0.9],pal:{sky:'#241233',far:'#4a2566',ground:'#6b4a8a',accent:'#ff9de2'},tiles:{forest:12,water:6,rock:10,wreck:4,cave:4,ruin:4,crystal:9,hazard:8,gasgap:34},note:'ガスに包まれた浮遊島。酸素が薄く毒性が高い。橋キットでガス帯を渡れる。'},
 {id:'rock',name:'岩石惑星',oxy:[8,18],food:[5,30],water:[10,35],temp:[-10,26],tox:[0,20],rad:[10,35],storm:[10,40],grav:[1.1,1.5],pal:{sky:'#14161f',far:'#2e3242',ground:'#4c5064',accent:'#c9d6e8'},tiles:{forest:5,water:5,rock:24,wreck:5,cave:9,ruin:4,crystal:6,hazard:6},note:'金属は豊富だが食料と酸素が乏しい。重力が強い。'},
 {id:'fungus',name:'菌類惑星',oxy:[14,26],food:[55,90],water:[45,80],temp:[10,26],tox:[40,75],rad:[0,25],storm:[15,45],grav:[0.8,1.1],pal:{sky:'#1d0f2b',far:'#3a1d54',ground:'#4f2d6e',accent:'#7dffce'},tiles:{forest:28,water:10,rock:7,wreck:3,cave:7,ruin:4,crystal:5,hazard:9},note:'食べられる菌類が多いが毒性も高い。'},
 {id:'storm',name:'嵐惑星',oxy:[14,26],food:[25,55],water:[35,70],temp:[4,26],tox:[10,40],rad:[5,30],storm:[65,95],grav:[0.9,1.3],pal:{sky:'#0d1626',far:'#24365a',ground:'#3d5578',accent:'#ffe28a'},tiles:{forest:14,water:9,rock:13,wreck:6,cave:5,ruin:4,crystal:7,hazard:7},note:'嵐が頻繁に来る。遮蔽と拠点の備えが重要。'},
];
const NAME_A=['ロギ','ケプラ','ヴェガ','ノクス','アストラ','ミラ','セレス','オルフェ','タリ','ゼノ','ルーメ','カイロ'];
const NAME_B=['ティ','オン','ア','イス','エラ','ウム','オス','イナ','エク','アラ'];

const TILE={
 plain:{name:'平地',yield:{fiber:1},charges:2},
 forest:{name:'植物群',yield:{food:2,fiber:1},charges:3},
 water:{name:'水源',yield:{water:3},charges:3},
 rock:{name:'岩場',yield:{metal:2},charges:3},
 wreck:{name:'船の残骸',yield:{elec:2,metal:1},charges:2},
 crystal:{name:'結晶',yield:{energy:2},charges:3},
 cave:{name:'洞窟',yield:{metal:2,energy:1},charges:2},
 ruin:{name:'古代遺跡',yield:{elec:3,energy:1},charges:1,xp:14},
 hazard:{name:'危険地帯',yield:{},charges:0},
 sea:{name:'海',yield:{food:1},charges:2},
 gasgap:{name:'ガス帯',yield:{energy:1},charges:2},
 base:{name:'宇宙船（拠点）',yield:{},charges:0},
 seed:{name:'惑星の種の聖域',yield:{},charges:0},
};
const FACILITIES=[
 {id:'campfire',name:'焚き火',cost:{fiber:6,metal:2},desc:'餌作りと休息の拠点。生物が寄ってきやすい'},
 {id:'purifier',name:'浄水装置',cost:{metal:8,elec:3},desc:'水を自動生産'},
 {id:'greenhouse',name:'温室',cost:{metal:6,fiber:8,elec:2},desc:'食料を自動生産'},
 {id:'generator',name:'発電機',cost:{metal:10,elec:5},desc:'エネルギーを自動生産'},
 {id:'filter',name:'空気フィルター',cost:{metal:6,elec:4,fiber:4},desc:'ガス惑星へ行くための準備になる'},
 {id:'aircon',name:'空調ユニット',cost:{metal:8,elec:4,energy:4},desc:'氷結・火山惑星へ行くための準備になる'},
 {id:'shield',name:'遮蔽板',cost:{metal:12,elec:3},desc:'放射線・嵐惑星へ行くための準備になる'},
 {id:'storage',name:'飼育スペース',cost:{metal:6,fiber:6},desc:'船内の生物の元気度が回復しやすい。毎朝食料と水を少量補給'},
 {id:'workbench',name:'作業台',cost:{metal:8,fiber:4},desc:'製作と施設のコスト-20%'},
 {id:'antenna',name:'スキャナー塔',cost:{metal:6,elec:8},desc:'生物のスキャン範囲と捕獲率UP、経験値UP'},
];
const TOOLS=[
 {id:'tool',name:'工具',cost:{metal:6,fiber:3},desc:'採集量+1'},
 {id:'suit',name:'防護スーツ',cost:{fiber:8,elec:3},desc:'放射線・火山惑星へ行くための準備になる'},
 {id:'raft',name:'筏',cost:{fiber:10,metal:2},desc:'海を渡れる'},
 {id:'bridge',name:'橋キット',cost:{metal:6,fiber:6},desc:'ガス帯を渡れる'},
 {id:'tank',name:'酸素タンク',cost:{metal:6,elec:2},desc:'ガス惑星へ行くための準備になる'},
 {id:'pack',name:'大容量パック',cost:{fiber:8,metal:2},desc:'採集の副産物が増える'},
 {id:'lamp',name:'照明キット',cost:{elec:4,energy:2},desc:'夜の視界が広がる'},
 {id:'boots',name:'踏破ブーツ',cost:{fiber:6,metal:4},desc:'移動時の消費DOWN'},
 {id:'scanner',name:'携帯スキャナー',cost:{elec:5,energy:2},desc:'生物を遠くからスキャンでき、捕獲率UP'},
 {id:'net',name:'捕獲ネット',cost:{fiber:8,metal:3},desc:'手捕りと罠の捕獲率UP'},
 {id:'engine',name:'エンジン強化',cost:{metal:14,elec:8,energy:6},desc:'遠い惑星へ移動できる'},
 {id:'diving',name:'潜水装備',cost:{fiber:8,elec:4},desc:'海洋惑星の深部へ行ける'},
];
const SKILLS=[
 ['gather1','採集の達人','採集量+1'],['gather2','資源探知','資源タイルが霧の中でも見える'],
 ['move1','健脚','移動で経験値を得やすくなる'],['move2','夜目','夜の視界+2'],
 ['surv1','昼の探査','昼行性の生物の捕獲率UP'],['surv2','夜の探査','夜行性の生物の捕獲率UP'],
 ['surv3','環境適応','準備が必要な惑星の条件を一部満たす'],['surv4','生物の世話','船内生物の元気度が回復しやすい'],
 ['craft1','省材料','製作・施設のコスト-15%'],['craft2','餌作りの達人','餌と罠の製作量UP'],
 ['base1','拠点整備','拠点での回復量UP'],['base2','自動化','施設の自動生産+50%'],
 ['explore1','地図作成','視界+1、探索経験値UP'],['explore2','危険察知','危険地帯でも採集できる'],
 ['food1','餌の工夫','餌で捕獲率UP'],['food2','保存技術','毎朝食料+1・水+1'],
 ['capture1','捕獲の達人','捕獲率UP'],['capture2','生物との共感','餌の効果と船内生物の元気度UP'],
 ['scan1','スキャン強化','スキャン範囲と捕獲率UP'],['seed1','種の感知','惑星の種の方向が分かる'],
].map(s=>({id:s[0],name:s[1],desc:s[2]}));


/* ---------- 生物 ---------- */
const RARITY=[['common','よくいる',60,1],['uncommon','少し珍しい',25,2],['rare','珍しい',11,4],['legendary','幻級',4,9]];
const PERSONALITIES=['臆病','好奇心旺盛','食いしん坊','のんびり','警戒心が強い','人懐こい'];
const FOODS=['植物','果実','魚','菌','結晶','水草'];
const BODY_BY_TYPE={ocean:['swim','swim','blob','wing'],gas:['float','wing','blob','float'],
 ice:['quad','blob','quad','insect'],volcano:['quad','insect','blob','quad'],
 jungle:['quad','wing','insect','blob'],swamp:['swim','blob','insect','quad'],
 fungus:['blob','insect','blob','quad'],crystal:['insect','blob','wing','quad'],
 desert:['quad','insect','blob','wing'],radiation:['insect','blob','quad','wing'],
 rock:['quad','insect','blob','quad'],storm:['wing','quad','wing','blob']};
const SP_A=['モフ','ピコ','ルン','サラ','ノミ','キラ','ポワ','テト','ミル','フワ','コロ','ユラ','シロ','アオ','ヒカリ','モリ'];
const SP_B=['リン','スケ','モチ','バナ','ドリ','ネコ','ウサ','ガメ','ヒヨ','ムシ','クジ','トカ','フグ','リス','ペン','モグラ'];
const TRAIT_TEXT={swim:'水辺を好み、泳ぎが得意',float:'ガスの中をふわりと漂う',wing:'空を舞い、風に乗る',
 quad:'四本足で地表を駆ける',insect:'小さな羽と触角を持つ',blob:'柔らかい体で跳ねて進む'};
function genSpecies(run){
 const type=run.planet.type,bodies=BODY_BY_TYPE[type]||['blob','quad','wing','insect'];
 const used=new Set(),list=[];
 for(let i=0;i<5;i++){
  let name;do{name=pick(run,SP_A)+pick(run,SP_B);}while(used.has(name));used.add(name);
  const roll=rnd(run)*100;let acc=0,rar=RARITY[0];
  for(const r of RARITY){acc+=r[2];if(roll<acc){rar=r;break;}}
  if(i===0)rar=RARITY[0];
  const hue=ri(run,0,359);
  list.push({id:'sp'+run.stage+'_'+i+'_'+run.seed,name,body:pick(run,bodies),
   color:'hsl('+hue+',75%,62%)',dark:'hsl('+hue+',60%,34%)',
   personality:pick(run,PERSONALITIES),rarity:rar[0],rarityName:rar[1],rarityScore:rar[3],
   favorite:pick(run,FOODS),size:pick(run,['小さい','中くらい','大きい']),
   tempPref:run.planet.temp+ri(run,-8,8),humPref:clamp(run.planet.water+ri(run,-20,20),0,100),
   trait:TRAIT_TEXT[pick(run,bodies)]||'この惑星に適応している',planetType:type,
   active:['day','night','both','day','night'][i]});
 }
 // trait must match body
 list.forEach(sp=>{sp.trait=TRAIT_TEXT[sp.body];});
 // 惑星によって昼夜の傾向を変える
 if(['fungus','gas','crystal'].includes(type)){list[3].active='night';}
 if(['desert','storm','ocean'].includes(type)){list[1].active='day';}
 return list;
}
function speciesById(run,id){return run.species.find(sp=>sp.id===id);}
function creaturePassable(run,sp,x,y){
 const t=tileAt(run,x,y);if(!t||t.t==='base'||t.t==='hazard'||t.t==='seed')return false;
 if(t.t==='sea')return sp.body==='swim'||sp.body==='wing'||sp.body==='float';
 if(t.t==='gasgap')return sp.body==='float'||sp.body==='wing';
 return true;
}
function spawnCreatures(run){
 run.creatures=[];
 const weights={common:60,uncommon:25,rare:11,legendary:4};
 let guard=0;
 while(run.creatures.length<14&&guard++<800){
  const x=ri(run,1,W-2),y=ri(run,1,H-2);
  if(Math.abs(x-run.base.x)+Math.abs(y-run.base.y)<5)continue;
  if(run.creatures.some(c=>c.x===x&&c.y===y))continue;
  let total=0;for(const sp of run.species)total+=weights[sp.rarity];
  let roll=rnd(run)*total,sp=run.species[0];
  for(const cand of run.species){roll-=weights[cand.rarity];if(roll<=0){sp=cand;break;}}
  if(!creaturePassable(run,sp,x,y))continue;
  run.creatures.push({id:'c'+run.stage+'_'+run.creatures.length+'_'+ri(run,1000,9999),
   speciesId:sp.id,x,y,scanned:false,alert:0});
 }
}
function isActive(run,sp){return sp.active==='both'||(sp.active==='night')===isNight(run);}
function activeLabel(sp){return sp.active==='day'?'昼行性':sp.active==='night'?'夜行性':'昼夜どちらも';}
function dist(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
function registerEncounter(run,sp){
 if(!run.encountered.includes(sp.id)){
  run.encountered.push(sp.id);
  const entry=dexEntryOf(run);
  if(entry&&!entry.encountered.includes(sp.name))entry.encountered.push(sp.name);
  log(run,'生物を発見: '+sp.name+'（'+sp.rarityName+'・'+sp.personality+'）','good');
  gainXp(run,4);
 }
}
function moveCreatures(run){
 for(const c of run.creatures.slice()){
  const sp=speciesById(run,c.speciesId);if(!sp||!isActive(run,sp))continue;
  const d=dist(c,run.player);
  if(d<=viewRadius(run)+1)registerEncounter(run,sp);
  if(c.alert>0)c.alert--;
  let mx=0,my=0;
  const flee=(sp.personality==='臆病'||sp.personality==='警戒心が強い'||c.alert>0)&&d<=3;
  const approach=(sp.personality==='好奇心旺盛'||sp.personality==='人懐こい')&&d>1&&d<=4;
  if(flee){mx=Math.sign(c.x-run.player.x);my=Math.sign(c.y-run.player.y);
   if(mx&&my){if(rnd(run)<0.5)my=0;else mx=0;}}
  else if(approach&&rnd(run)<0.6){mx=Math.sign(run.player.x-c.x);my=Math.sign(run.player.y-c.y);
   if(mx&&my){if(rnd(run)<0.5)my=0;else mx=0;}}
  else if(rnd(run)<(sp.personality==='のんびり'?0.25:0.55)){
   const dirs=[[1,0],[-1,0],[0,1],[0,-1],[0,0]];const dir=pick(run,dirs);mx=dir[0];my=dir[1];
  }
  const nx=c.x+mx,ny=c.y+my;
  if((mx||my)&&creaturePassable(run,sp,nx,ny)&&!(nx===run.player.x&&ny===run.player.y)){c.x=nx;c.y=ny;}
 }
}
function captureRate(run,c,method){
 const sp=speciesById(run,c.speciesId),d=dist(c,run.player);
 let rate={common:0.62,uncommon:0.48,rare:0.34,legendary:0.2}[sp.rarity];
 if(sp.personality==='人懐こい')rate+=0.18;
 if(sp.personality==='好奇心旺盛')rate+=0.1;
 if(sp.personality==='のんびり')rate+=0.08;
 if(sp.personality==='臆病')rate-=0.12;
 if(sp.personality==='警戒心が強い')rate-=0.15;
 if(sp.personality==='食いしん坊'&&method==='bait')rate+=0.15;
 rate-=Math.max(0,d-1)*0.12;
 if(method==='bait')rate+=0.22;
 if(method==='trap')rate+=0.3;
 if(c.scanned)rate+=0.12;
 if(hasTool(run,'net')&&(method==='hand'||method==='trap'))rate+=0.12;
 if(hasTool(run,'scanner'))rate+=0.05;
 if(hasFac(run,'antenna'))rate+=0.05;
 rate+=0.07*skillCount(run,'capture1')+0.04*skillCount(run,'scan1');
 if(method==='bait')rate+=0.06*skillCount(run,'capture2')+0.05*skillCount(run,'food1');
 if(sp.active==='day')rate+=0.06*skillCount(run,'surv1');
 if(sp.active==='night')rate+=0.06*skillCount(run,'surv2');
 if(sp.active==='night'&&isNight(run))rate+=0.06;
 if(sp.active==='day'&&!isNight(run))rate+=0.04;
 return clamp(rate,0.05,0.95);
}
function scanRange(run){return 2+(hasTool(run,'scanner')?2:0)+skillCount(run,'scan1')+(hasFac(run,'antenna')?1:0);}
function nearestCreature(run,maxD){
 let best=null,bd=1e9;
 for(const c of run.creatures){const sp=speciesById(run,c.speciesId);if(!sp||!isActive(run,sp))continue;const d=dist(c,run.player);if(d<=maxD&&d<bd){bd=d;best=c;}}
 return best;
}
function scanCreature(run){
 const c=nearestCreature(run,scanRange(run));
 if(!c||run.ended||run.event||run.pendingLevel||run.pendingName)return false;
 const sp=speciesById(run,c.speciesId);
 c.scanned=true;registerEncounter(run,sp);
 gainXp(run,6);
 log(run,'スキャン: '+sp.name+'／'+sp.rarityName+'／'+sp.personality+'／'+activeLabel(sp)+'／好物は'+sp.favorite+'／'+sp.trait,'good');
 advance(run,1);maybeEvent(run);return true;
}
function captureCreature(run,method){
 const c=nearestCreature(run,method==='trap'?2:1);
 if(!c||run.ended||run.event||run.pendingLevel||run.pendingName||run.returnChoice)return false;
 if(method==='bait'&&run.res.bait<1)return false;
 if(method==='trap'&&run.res.trap<1)return false;
 const sp=speciesById(run,c.speciesId);
 if(method==='bait')run.res.bait--;
 if(method==='trap')run.res.trap--;
 const rate=captureRate(run,c,method);
 registerEncounter(run,sp);
 if(rnd(run)<rate){
  run.creatures=run.creatures.filter(x=>x.id!==c.id);
  run.pendingName={speciesId:sp.id,speciesName:sp.name,body:sp.body,color:sp.color,dark:sp.dark,
   personality:sp.personality,rarity:sp.rarity,rarityName:sp.rarityName,rarityScore:sp.rarityScore,
   favorite:sp.favorite,size:sp.size,tempPref:sp.tempPref,humPref:sp.humPref,trait:sp.trait,active:sp.active,
   planetName:run.planet.name,planetType:run.planet.typeName,defaultName:sp.name};
  run.stats.captured++;
  gainXp(run,10+sp.rarityScore*4);
  log(run,sp.name+'を捕獲した。名前をつけよう。','good');
 }else{
  c.alert=6;
  log(run,sp.name+'に逃げられた（成功率'+Math.round(rate*100)+'%）。','warn');
  // flee a few tiles
  for(let i=0;i<3;i++){const nx=c.x+Math.sign(c.x-run.player.x||ri(run,-1,1)),ny=c.y+Math.sign(c.y-run.player.y);
   if(creaturePassable(run,sp,nx,ny)){c.x=nx;c.y=ny;}}
  gainXp(run,2);
 }
 advance(run,1);maybeEvent(run);return true;
}
function confirmName(run,name){
 if(!run.pendingName)return false;
 const p=run.pendingName;
 const creature=Object.assign({},p,{id:'pet'+Date.now()+'_'+Math.floor(Math.random()*9999),
  name:(name||'').trim().slice(0,16)||p.defaultName,vitality:78,envTemp:p.tempPref,envHum:p.humPref,
  caughtDay:run.day,stage:run.stage});
 delete creature.defaultName;
 run.collection.creatures.push(creature);
 const entry=dexEntryOf(run);
 if(entry&&!entry.captured.includes(creature.speciesName+'「'+creature.name+'」'))
  entry.captured.push(creature.speciesName+'「'+creature.name+'」');
 log(run,'「'+creature.name+'」を宇宙船に迎えた。','good');
 run.pendingName=null;
 return creature;
}
function renameCreature(run,id,name){
 const c=run.collection.creatures.find(x=>x.id===id);
 if(!c||!(name||'').trim())return false;
 c.name=name.trim().slice(0,16);return true;
}
function feedCreature(run,id){
 const c=run.collection.creatures.find(x=>x.id===id);
 if(!c||run.res.food<1)return false;
 run.res.food--;c.vitality=clamp(c.vitality+18+6*skillCount(run,'capture2'),0,100);
 log(run,'「'+c.name+'」に餌をあげた。元気度'+Math.round(c.vitality),'good');return true;
}
function adjustEnv(run,id,temp,hum){
 const c=run.collection.creatures.find(x=>x.id===id);if(!c)return false;
 c.envTemp=clamp(temp,-40,60);c.envHum=clamp(hum,0,100);
 const match=100-Math.abs(c.envTemp-c.tempPref)*1.2-Math.abs(c.envHum-c.humPref)*0.4;
 c.vitality=clamp(c.vitality+(match>75?8:match>50?2:-4),0,100);
 return true;
}
function releaseCreature(run,id){
 const i=run.collection.creatures.findIndex(x=>x.id===id);if(i<0)return false;
 const c=run.collection.creatures[i];
 run.collection.creatures.splice(i,1);
 log(run,'「'+c.name+'」を自然に帰した。','info');return true;
}
function craftConsumable(run,kind){
 if(!atBase(run))return false;
 if(kind==='bait'){
  const cost={food:1,fiber:1};if(!canPay(run,cost))return false;
  pay(run,cost);const n=2+skillCount(run,'craft2');run.res.bait+=n;
  log(run,'餌を'+n+'個作った。','good');
 }else if(kind==='trap'){
  const cost={metal:2,fiber:2};if(!canPay(run,cost))return false;
  pay(run,cost);const n=1+(skillCount(run,'craft2')>0?1:0);run.res.trap+=n;
  log(run,'罠を'+n+'個作った。','good');
 }else return false;
 gainXp(run,4);advance(run,1);return true;
}
function collectSeed(run){
 const t=tileAt(run,run.player.x,run.player.y);
 if(!t||t.t!=='seed'||run.seedCollected||run.ended)return false;
 run.seedCollected=true;run.stats.seeds++;
 run.collection.seeds=(run.collection.seeds||0)+1;
 const entry=dexEntryOf(run);if(entry)entry.seed=true;
 gainXp(run,40);
 log(run,'惑星の種を回収した。宇宙船へ戻ろう。','good');
 advance(run,3);maybeEvent(run);
 if(atBase(run))run.returnChoice=true;
 return true;
}
function emptyCollection(){return {creatures:[],dex:[],seeds:0,planets:0};}

function skillCount(run,id){return run.skills[id]||0;}
function hasFac(run,id){return !!run.facilities[id];}
function hasTool(run,id){return !!run.tools[id];}
function costMult(run,kind){
 let m=1;
 if(kind!=='signal'&&hasFac(run,'workbench'))m*=0.8;
 
 if(skillCount(run,'craft1'))m*=Math.pow(0.85,skillCount(run,'craft1'));
 
 return m;
}
function scaledCost(run,cost,kind){
 const stageM=(1+0.3*(run.stage-1)),m=costMult(run,kind)*stageM,out={};
 for(const k in cost)out[k]=Math.max(1,Math.round(cost[k]*m));
 return out;
}
function canPay(run,cost){return Object.keys(cost).every(k=>(run.res[k]||0)>=cost[k]);}
function pay(run,cost){for(const k in cost)run.res[k]-=cost[k];}
function costText(cost){return Object.keys(cost).map(k=>RES_NAME[k]+cost[k]).join(' ');}
function log(run,text,kind){run.log.push({day:run.day,text,kind:kind||'info'});if(run.log.length>120)run.log.splice(0,run.log.length-120);}
function gainXp(run,n){
 if(run.flags&&run.flags.noXp)return;
 if(hasFac(run,'antenna'))n=Math.round(n*1.2);
 run.xp+=n;
 while(run.xp>=run.xpNext&&!run.pendingLevel){
  run.xp-=run.xpNext;run.level++;run.xpNext=Math.round(run.xpNext*1.35+10);
  run.pendingLevel=shuffle(run,SKILLS).slice(0,3).map(s=>s.id);
  log(run,'レベル'+run.level+'になった。スキルを選べる。','good');
 }
}
function hurt(run,n,cause){/* 生存要素なし: ダメージもゲームオーバーもない */}
function idx(x,y){return y*W+x;}
function inMap(x,y){return x>=0&&y>=0&&x<W&&y<H;}
function tileAt(run,x,y){return inMap(x,y)?run.map[idx(x,y)]:null;}
function passable(run,x,y){
 const t=tileAt(run,x,y);if(!t)return false;
 if(t.t==='sea')return hasTool(run,'raft');
 if(t.t==='gasgap')return hasTool(run,'bridge');
 return true;
}
function findPath(run,sx,sy,tx,ty){
 if(!passable(run,tx,ty))return null;
 const prev=new Map(),q=[[sx,sy]],seen=new Set([sx+','+sy]);
 while(q.length){
  const [x,y]=q.shift();
  if(x===tx&&y===ty){
   const path=[];let cur=x+','+y;
   while(cur!==sx+','+sy){const [cx,cy]=cur.split(',').map(Number);path.unshift([cx,cy]);cur=prev.get(cur);}
   return path;
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy,k=nx+','+ny;
   if(inMap(nx,ny)&&!seen.has(k)&&passable(run,nx,ny)){seen.add(k);prev.set(k,x+','+y);q.push([nx,ny]);}
  }
 }
 return null;
}
function reachableCount(run){
 const seen=new Set(),q=[[run.base.x,run.base.y]];seen.add(run.base.x+','+run.base.y);
 while(q.length){const [x,y]=q.shift();
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;
   if(inMap(nx,ny)&&!seen.has(k)&&passable(run,nx,ny)){seen.add(k);q.push([nx,ny]);}}}
 return seen;
}
function genPlanet(run,override){
 const type=(override&&PLANETS.find(p=>p.id===override.type))||pick(run,PLANETS),R=r=>Math.round(rf(run,r[0],r[1]));
 const p={type:type.id,typeName:type.name,pal:type.pal,note:type.note,
  name:(override&&override.name)||pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99),
  oxygen:R(type.oxy),food:R(type.food),water:R(type.water),temp:R(type.temp),
  toxicity:R(type.tox),radiation:R(type.rad),storm:R(type.storm),
  gravity:Math.round(rf(run,type.grav[0],type.grav[1])*100)/100};
 p.hazard=Math.round(clamp((p.toxicity+p.radiation+p.storm)/3+Math.abs(p.temp-18)*0.7+Math.max(0,16-p.oxygen)*1.4+(run.stage-1)*5,5,100));
 p.multiplier=Math.round((1+p.hazard/100)*100)/100;
 return p;
}
function genMap(run){
 const type=PLANETS.find(p=>p.id===run.planet.type);
 const weights=Object.assign({plain:100},type.tiles);
 const bag=[];for(const k in weights)for(let i=0;i<weights[k];i++)bag.push(k);
 const map=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const t=pick(run,bag);
  map.push({t,amt:TILE[t].charges,seen:false});
 }
 run.map=map;
 run.base={x:3,y:Math.floor(H/2)};
 let cy=run.base.y;
 for(let x=run.base.x;x<W-1;x++){
  cy=clamp(cy+ri(run,-1,1),1,H-2);
  for(let dy=-1;dy<=1;dy++){const t=tileAt(run,x,cy+dy);if(t&&(t.t==='sea'||t.t==='gasgap')){t.t='plain';t.amt=TILE.plain.charges;}}
 }
 const bt=tileAt(run,run.base.x,run.base.y);bt.t='base';bt.amt=0;
 const need={forest:16,water:8,rock:13,wreck:4,cave:4,ruin:3,crystal:6};
 const reach=reachableCount(run);
 const spots=shuffle(run,map.map((t,i)=>({t,i})).filter(o=>o.t.t==='plain'&&reach.has((o.i%W)+','+Math.floor(o.i/W))));
 for(const k in need){
  let have=map.filter(t=>t.t===k).length;
  while(have<need[k]&&spots.length){const s=spots.pop();s.t.t=k;s.t.amt=TILE[k].charges;have++;}
 }
 run.player={x:run.base.x,y:run.base.y};
 // 種の聖域: 拠点から遠い到達可能タイル
 const reach2=reachableCount(run);
 let seedSpot=null,bestD=-1;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(!reach2.has(x+','+y))continue;
  const t=tileAt(run,x,y);
  if(t.t==='sea'||t.t==='gasgap'||t.t==='hazard')continue;
  const d=Math.abs(x-run.base.x)+Math.abs(y-run.base.y)+rnd(run)*6;
  if(d>bestD){bestD=d;seedSpot=[x,y];}
 }
 if(seedSpot){const st=tileAt(run,seedSpot[0],seedSpot[1]);st.t='seed';st.amt=0;run.seedPos={x:seedSpot[0],y:seedSpot[1]};}
 spawnCreatures(run);
 reveal(run);
}
function isNight(run){const h=run.min/60;return h>=19||h<6;}
function viewRadius(run){
 let r=isNight(run)?2:4;
 r+=skillCount(run,'explore1');
 if(isNight(run)){r+=2*skillCount(run,'move2');if(hasTool(run,'lamp'))r+=2;}
 return r;
}
function reveal(run){
 const r=viewRadius(run);
 for(let y=run.player.y-r;y<=run.player.y+r;y++)for(let x=run.player.x-r;x<=run.player.x+r;x++){
  if(!inMap(x,y))continue;
  if(Math.abs(x-run.player.x)+Math.abs(y-run.player.y)<=r+1){
   const t=tileAt(run,x,y);
   if(!t.seen){t.seen=true;run.stats.explored++;gainXp(run,1+skillCount(run,'explore1'));}
  }
 }
}
function atBase(run){return run.player.x===run.base.x&&run.player.y===run.base.y;}
function newRun(seed,stage,carry,collection,planetOverride){
 const run={v:9,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:stage||1,
  day:1,min:8*60,turn:0,phase:'play',popupSeen:false,
  res:{food:3,water:3,metal:0,fiber:0,elec:0,energy:8,med:1,bait:2,trap:1},nearby:[],seedDone:false,
  facilities:{},tools:{},skills:{},level:1,xp:0,xpNext:34,pendingLevel:null,
  log:[],weather:null,forecast:null,event:null,nextEvent:24,pendingName:null,seedCollected:false,seedPos:null,species:[],creatures:[],encountered:[],
  stats:{gathered:0,built:0,crafted:0,explored:0,events:0,deaths:0,captured:0,seeds:0},collection:collection||emptyCollection(),dexId:null,
  ended:null,returnChoice:false,flags:{}};
 run.rngState=run.seed>>>0;
 if(carry){run.skills=Object.assign({},carry.skills);run.tools=Object.assign({},carry.tools);
  run.facilities=Object.assign({},carry.facilities||{});run.level=carry.level;run.xpNext=carry.xpNext;run.xp=carry.xp||0;
  if(carry.res)run.res=Object.assign({},carry.res);}
 run.planet=genPlanet(run,planetOverride);
 run.species=genSpecies(run);
 run.flags.noXp=true;genMap(run);delete run.flags.noXp;
 run.dexId=run.planet.name+'#'+run.seed;
 if(!run.collection.dex.some(e=>e.id===run.dexId)){
  run.collection.dex.push({id:run.dexId,name:run.planet.name,type:run.planet.typeName,
   oxygen:run.planet.oxygen,food:run.planet.food,water:run.planet.water,temp:run.planet.temp,
   gravity:run.planet.gravity,toxicity:run.planet.toxicity,radiation:run.planet.radiation,
   storm:run.planet.storm,note:run.planet.note,pal:run.planet.pal,encountered:[],captured:[],seed:false,stage:run.stage});
  run.collection.planets=(run.collection.planets||0)+1;
 }
 log(run,'惑星に降り立った。宇宙船が拠点になる。この惑星の種を守り、生物を捕獲しよう。','warn');
 log(run,run.planet.name+'（'+run.planet.typeName+'）。'+run.planet.note,'info');
 run.nearby=genNearby(run);
 return run;
}

/* ---------- 宇宙マップ ---------- */
function planetRequirement(typeId,distance){
 const reqs=[];
 if(typeId==='radiation')reqs.push({kind:'suit',label:'防護スーツ または 遮蔽板'});
 if(typeId==='gas')reqs.push({kind:'gas',label:'酸素タンク または 空気フィルター（浮遊生物でも可）'});
 if(typeId==='ocean')reqs.push({kind:'ocean',label:'筏 または 潜水装備（水生生物でも可）'});
 if(typeId==='ice'||typeId==='volcano')reqs.push({kind:'climate',label:'防護スーツ または 空調ユニット'});
 if(typeId==='storm')reqs.push({kind:'shield',label:'遮蔽板'});
 if(distance>=4)reqs.push({kind:'engine',label:'エンジン強化（遠い惑星）'});
 return reqs;
}
function requirementMet(run,req){
 if(skillCount(run,'surv3')>0&&(req.kind==='climate'||req.kind==='shield'))return true;
 switch(req.kind){
  case 'suit':return hasTool(run,'suit')||hasFac(run,'shield');
  case 'gas':return hasTool(run,'tank')||hasFac(run,'filter')||run.collection.creatures.some(c=>c.body==='float');
  case 'ocean':return hasTool(run,'raft')||hasTool(run,'diving')||run.collection.creatures.some(c=>c.body==='swim');
  case 'climate':return hasTool(run,'suit')||hasFac(run,'aircon');
  case 'shield':return hasFac(run,'shield');
  case 'engine':return hasTool(run,'engine');
 }
 return true;
}
function travelCost(node){return node.distance*3;}
function canTravel(run,node){
 const reasons=[];
 for(const req of node.requirements)if(!requirementMet(run,req))reasons.push(req.label+'が必要');
 if(run.res.energy<travelCost(node))reasons.push('燃料（エネルギー）'+travelCost(node)+'が必要');
 return {ok:reasons.length===0,reasons};
}
function genNearby(run){
 const nodes=[];let guard=0;
 while(nodes.length<6&&guard++<200){
  const type=pick(run,PLANETS);
  const distance=nodes.length<2?ri(run,1,2):ri(run,1,5);
  const name=pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99);
  if(nodes.some(n=>n.name===name))continue;
  nodes.push({id:'node'+run.stage+'_'+nodes.length+'_'+ri(run,1000,9999),name,
   type:type.id,typeName:type.name,pal:type.pal,note:type.note,distance,
   requirements:planetRequirement(type.id,distance),
   x:ri(run,8,92),y:ri(run,10,90)});
 }
 // 近くて準備なしで行ける惑星を最低2つ保証
 let easy=nodes.filter(n=>n.requirements.length===0&&n.distance<=2).length;
 for(let i=0;easy<2&&i<nodes.length;i++){
  if(nodes[i].requirements.length||nodes[i].distance>2){
   const easyId=pick(run,['jungle','desert','swamp','rock','fungus','crystal']);const type=PLANETS.find(p=>p.id===easyId);
   nodes[i].type=type.id;nodes[i].typeName=type.name;nodes[i].pal=type.pal;nodes[i].note=type.note;
   nodes[i].distance=ri(run,1,2);nodes[i].requirements=[];easy++;
  }
 }
 return nodes;
}
function travelTo(run,nodeId){
 const node=(run.nearby||[]).find(n=>n.id===nodeId);
 if(!node||run.pendingName||run.pendingLevel)return null;
 const check=canTravel(run,node);
 if(!check.ok)return null;
 run.res.energy-=travelCost(node);
 const carry={skills:run.skills,tools:run.tools,facilities:run.facilities,res:run.res,
  level:run.level,xpNext:run.xpNext,xp:run.xp};
 const nr=newRun((Math.random()*1e9)|0,run.stage+1,carry,run.collection,
  {type:node.type,name:node.name});
 nr.stats=run.stats;nr.flags=run.flags;
 log(nr,node.name+'へ移動した。種を守り、生物を捕獲しよう。','warn');
 return nr;
}

function dexEntryOf(run){return run.collection.dex.find(e=>e.id===run.dexId)||null;}
function nextPlanet(run){
 const node=(run.nearby||[]).find(n=>canTravel(run,n).ok)||(run.nearby||[])[0];
 if(node){run.res.energy=Math.max(run.res.energy,travelCost(node));return travelTo(run,node.id);}
 return run;
}
function dawn(run){
 run.day++;
 for(const t of run.map){const cap=TILE[t.t].charges;if(cap&&t.amt<cap&&rnd(run)<0.35)t.amt++;}
 if(hasFac(run,'storage')){run.res.food+=1;run.res.water+=1;}
 if(skillCount(run,'food2')){run.res.food+=skillCount(run,'food2');run.res.water+=skillCount(run,'food2');}
 const p=run.planet;
 run.forecast=null;
 if(rnd(run)*100<p.storm*0.5)run.forecast=pick(run,['嵐','寒波','熱波','毒性霧']);
 log(run,'DAY '+run.day+' 朝。'+(run.forecast?'今日は'+run.forecast+'の予報。対策を。':'天候は安定している。'),run.forecast?'warn':'info');
 if(run.forecast&&rnd(run)<0.75)run.weather={type:run.forecast,left:ri(run,10,20),startIn:ri(run,6,18)};
}
function advance(run,turns,opts){
 opts=opts||{};
 for(let i=0;i<turns;i++){
  run.turn++;
  const wasNight=isNight(run);
  run.min+=TURN_MIN;
  if(run.min>=24*60){run.min-=24*60;dawn(run);}
  if(isNight(run)!==wasNight){
   log(run,isNight(run)?'夜になった。夜行性の生物が出てくる。':'朝になった。昼行性の生物が出てくる。','info');
  }
  const prod=1+0.5*skillCount(run,'base2');
  if(hasFac(run,'purifier'))run.res.water+=0.045*prod;
  if(hasFac(run,'greenhouse'))run.res.food+=0.04*prod;
  if(hasFac(run,'generator'))run.res.energy+=0.05*prod;
  if(run.weather){
   const w=run.weather;
   if(w.startIn>0)w.startIn--;
   else if(--w.left<=0){log(run,w.type+'が去った。','info');run.weather=null;}
  }
  reveal(run);
  moveCreatures(run);
  for(const c of run.collection.creatures){
   const match=100-Math.abs((c.envTemp==null?c.tempPref:c.envTemp)-c.tempPref)*1.2-Math.abs((c.envHum==null?c.humPref:c.envHum)-c.humPref)*0.4;
   c.vitality=clamp(c.vitality+(match>75?0.06:hasFac(run,'storage')?0.02:-0.03),5,100);
  }
  if(run.seedCollected&&atBase(run)&&!run.returnChoice&&!run.seedDone){run.returnChoice=true;log(run,'種を持ち帰った。宇宙マップで次の惑星を選べる。','good');}
 }
}
function maybeEvent(run){
 if(run.ended||run.event||run.pendingLevel||run.returnChoice)return;
 if(run.turn<run.nextEvent)return;
 run.nextEvent=run.turn+ri(run,18,32);
 const pool=EVENTS.filter(e=>!e.cond||e.cond(run));
 if(!pool.length)return;
 const e=pick(run,pool);
 run.event={id:e.id,title:e.title,text:typeof e.text==='function'?e.text(run):e.text,
  choices:e.choices.map(c=>({label:c[0],eff:c[1],result:c[2],need:c[3]||null}))};
}
function applyEff(run,eff){
 for(const k in eff||{}){
  const v=eff[k];
  if(RES_NAME[k])run.res[k]=Math.max(0,(run.res[k]||0)+v);
  else if(k==='hp'||k==='sat'||k==='hyd'||k==='oxy'){/* 生存要素なし */}
  else if(k==='xp')gainXp(run,v);
  else if(k==='flag')run.flags[v]=true;
 }
}
const EVENTS=[
 {id:'creature',title:'大きな生物の気配',text:'夜の闇から、大きな生物の気配が近づいてくる。捕獲は難しそうだ。',cond:r=>isNight(r)&&!atBase(r),
  choices:[['静かに隠れる',{xp:4},'息を殺してやり過ごした。'],['食料を置いて離れる',{food:-1,xp:6},'生物は食料に夢中になった。','food'],['音を立てて追い払う',{xp:8},'追い払えた。']]},
 {id:'drift',title:'漂着物',text:'風に乗って、船の破片らしいものが転がってきた。',
  choices:[['漁る',{elec:3,metal:2,xp:5},'使える部品が残っていた。'],['放置する',{},'何も起きなかった。']]},
 {id:'signal_echo',title:'種の共鳴',text:'惑星の種が、かすかに共鳴している気がする。',
  choices:[['耳を澄ます',{xp:16},'種のある方向が少し分かった。'],['休む',{xp:5},'少し眠れた。']]},
 {id:'sick',title:'体調不良',text:'頭が重い。異星の環境に体が慣れていない。',
  choices:[['医薬品を使う',{med:-1,xp:10},'回復した。','med'],['我慢して進む',{sat:0},'少し休みながら進んだ。'],['休養する',{xp:6},'少し良くなった。']]},
 {id:'breakdown',title:'施設の故障',text:'拠点の設備から異音がする。',cond:r=>Object.keys(r.facilities).length>0,
  choices:[['修理する',{metal:-3,xp:8},'直った。','metal'],['放置する',{energy:-4},'出力が落ちた。']]},
 {id:'fruit',title:'見知らぬ果実',text:'鮮やかな色の果実が実っている。食べられるだろうか。',
  choices:[['食べる',{food:3},'甘くて腹にたまった。'],['持ち帰る',{food:3},'食料として確保した。'],['避ける',{},'安全策を取った。']]},
 {id:'spring',title:'澄んだ泉',text:'岩の間から、澄んだ水が湧き出ている。',
  choices:[['飲んで汲む',{water:4},'生き返る心地だ。'],['顔を洗う',{water:2},'気分が晴れた。']]},
 {id:'ruin_echo',title:'遺跡の記録',text:'古代の記録装置が、かすかに光っている。',
  choices:[['読み取る',{xp:20,elec:2},'未知の技術の断片を得た。'],['部品を外す',{elec:5},'電子部品を回収した。']]},
 {id:'storm_warn',title:'嵐の前兆',text:'空の色が変わってきた。大きな嵐が近づいている。',
  choices:[['拠点へ急ぐ',{xp:4},'備えを固めた。'],['採集を続ける',{food:2,water:2},'物資を得た。']]},
 {id:'lonely',title:'孤独な夜',text:'星空を見上げると、帰りたい気持ちが強くなる。',
  choices:[['日誌を書く',{xp:12},'気持ちが整理できた。'],['早く寝る',{xp:8},'よく眠れた。']]},
 {id:'cache',title:'先人の備蓄',text:'岩陰に、誰かが残した備蓄箱があった。',
  choices:[['開ける',{food:3,water:2,med:1,xp:6},'ありがたい備蓄だった。'],['罠を警戒して開ける',{food:2,water:2},'慎重に開けた。中身は無事だった。']]},
 {id:'gas_pocket',title:'ガスの噴出',text:'地面の割れ目からガスが噴き出した。',cond:r=>r.planet.toxicity>35,
  choices:[['息を止めて離れる',{xp:4},'なんとか逃れた。'],['ガスを集める',{energy:5},'エネルギー資源を回収した。']]},
];
function resolveEvent(run,idx){
 const e=run.event;if(!e)return false;
 const c=e.choices[idx];if(!c)return false;
 if(c.need&&(run.res[c.need]||0)<1)return false;
 applyEff(run,c.eff);
 log(run,e.title+': '+c.result,'info');
 run.stats.events++;run.event=null;
 advance(run,1);
 return true;
}
function moveStep(run,dx,dy){
 if(run.ended||run.event||run.pendingLevel||run.pendingName||run.returnChoice)return false;
 const nx=run.player.x+dx,ny=run.player.y+dy;
 if(!passable(run,nx,ny))return false;
 run.player.x=nx;run.player.y=ny;
 let cost=1;
 if(run.weather&&run.weather.type==='嵐'&&run.weather.startIn<=0&&rnd(run)<0.4)cost=2;
 advance(run,cost);
 maybeEvent(run);
 return true;
}
function gather(run){
 if(run.ended||run.event||run.pendingLevel||run.pendingName||run.returnChoice)return false;
 const t=tileAt(run,run.player.x,run.player.y);
 const info=TILE[t.t];
 if(!info||!Object.keys(info.yield).length||t.amt<=0)return false;
 t.amt--;
 const bonus=(hasTool(run,'tool')?1:0)+skillCount(run,'gather1');
 const got={};
 for(const k in info.yield){
  let amt=info.yield[k]+1+(k==='food'||k==='metal'||k==='water'?bonus:0);
  if(hasTool(run,'pack')&&rnd(run)<0.5)amt+=1;
  if(k==='food')amt=Math.max(1,Math.round(amt*(0.5+run.planet.food/100)));
  if(k==='water')amt=Math.max(1,Math.round(amt*(0.5+run.planet.water/100)));
  got[k]=amt;run.res[k]=(run.res[k]||0)+amt;
 }
 run.stats.gathered++;
 gainXp(run,(info.xp||3));
 log(run,info.name+'で採集: '+Object.keys(got).map(k=>RES_NAME[k]+'+'+got[k]).join(' '),'good');
 advance(run,2);
 maybeEvent(run);
 return true;
}
function waitTime(run){
 advance(run,6);
 log(run,isNight(run)?'夜の時間を過ごした。':'時間を過ごした。','info');maybeEvent(run);return true;
}
function rest(run){return waitTime(run);}
function sleep(run){
 // 朝/夕方まで時間を進めて、昼夜の生物を切り替える
 const target=isNight(run)?7*60:19*60;
 let turns=0;
 while(run.min!==target&&turns<80){advance(run,1);turns++;}
 log(run,isNight(run)?'夕方になった。夜行性の生物を探そう。':'朝になった。昼行性の生物を探そう。','good');
 return true;
}
function buildFacility(run,id){
 const f=FACILITIES.find(x=>x.id===id);
 if(!f||run.facilities[id]||!atBase(run))return false;
 const cost=scaledCost(run,f.cost,'facility');
 if(!canPay(run,cost))return false;
 pay(run,cost);run.facilities[id]=1;run.stats.built++;
 gainXp(run,10);log(run,f.name+'を建設した。'+f.desc,'good');
 advance(run,3);return true;
}
function craftTool(run,id){
 const t=TOOLS.find(x=>x.id===id);
 if(!t||run.tools[id]||!atBase(run))return false;
 const cost=scaledCost(run,t.cost,'tool');
 if(!canPay(run,cost))return false;
 pay(run,cost);run.tools[id]=1;run.stats.crafted++;
 
 gainXp(run,8);log(run,t.name+'を製作した。'+t.desc,'good');
 advance(run,2);return true;
}
function chooseSkill(run,id){
 if(!run.pendingLevel||!run.pendingLevel.includes(id))return false;
 run.skills[id]=(run.skills[id]||0)+1;
 run.pendingLevel=null;
 const s=SKILLS.find(x=>x.id===id);
 log(run,'スキル取得: '+s.name+'（'+s.desc+'）','good');
 reveal(run);
 return true;
}
function objective(run){
 if(run.returnChoice)return '種を回収した。次の惑星へ進める';
 if(run.seedCollected)return '種を宇宙船へ持ち帰る';
 let hint='';
 if(skillCount(run,'seed1')&&run.seedPos){
  const dx=run.seedPos.x-run.player.x,dy=run.seedPos.y-run.player.y;
  hint='（種は'+(dy<-2?'北':dy>2?'南':'')+(dx<-2?'西':dx>2?'東':'')+'の方角）';
 }
 return '惑星の種を回収する'+hint+'／捕獲 '+run.stats.captured+'匹';
}
function timeText(run){
 const h=Math.floor(run.min/60),m=run.min%60;
 return 'DAY '+run.day+' '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(isNight(run)?' 夜':'');
}
function autoPlay(seed,policy){
 const run=newRun(seed||1,1,null,emptyCollection());run.popupSeen=true;
 let guard=0,lastTurn=-1,stuck=0;
 const goTo=(tx,ty)=>{
  const path=findPath(run,run.player.x,run.player.y,tx,ty);
  if(path&&path.length){const [nx,ny]=path[0];return moveStep(run,nx-run.player.x,ny-run.player.y);}
  return false;
 };
 while(!run.ended&&!run.returnChoice&&guard++<6000){
  if(run.turn===lastTurn){if(++stuck>80)break;}else{stuck=0;lastTurn=run.turn;}
  if(run.pendingName){confirmName(run,null);continue;}
  if(run.pendingLevel){chooseSkill(run,run.pendingLevel[0]);continue;}
  if(run.event){const i=run.event.choices.findIndex(c=>!c.need||(run.res[c.need]||0)>=1);resolveEvent(run,Math.max(0,i));continue;}
  if(policy==='idle'){advance(run,6);continue;}
  const hour=run.min/60,night=isNight(run),duskSoon=hour>=16.5&&hour<19;
  const cur=tileAt(run,run.player.x,run.player.y);
  if(cur.t==='seed'&&!run.seedCollected){collectSeed(run);continue;}
  // capture nearby
  const near=nearestCreature(run,2);
  if(near&&!near.scanned&&dist(near,run.player)<=scanRange(run)){scanCreature(run);continue;}
  if(near&&dist(near,run.player)<=1){
   if(run.res.bait>=1)captureCreature(run,'bait');else captureCreature(run,'hand');
   continue;
  }
  if(atBase(run)){
   if(run.seedCollected){run.returnChoice=true;break;}
   if(run.res.bait<2&&craftConsumable(run,'bait'))continue;
   if(night&&run.stats.captured>=3){sleep(run);continue;}
  }else if(policy==='returnNight'&&(duskSoon||night)){
   if(goTo(run.base.x,run.base.y))continue;
  }
  // gather food/water if low
  const needFood=run.res.food<3,needWater=run.res.water<3;
  if(cur.amt>0&&((needFood&&TILE[cur.t].yield.food)||(needWater&&TILE[cur.t].yield.water))){gather(run);continue;}
  // head to seed (auto player uses scanner knowledge of direction, explores toward it)
  if(!run.seedCollected&&run.seedPos){
   // detour to nearby creature within 4
   const c4=nearestCreature(run,4);
   if(c4&&policy!=='seedonly'&&run.stats.captured<6){if(goTo(c4.x,c4.y))continue;}
   if(goTo(run.seedPos.x,run.seedPos.y))continue;
  }
  if(run.seedCollected){if(goTo(run.base.x,run.base.y))continue;}
  // explore nearest unseen
  let target=null,td=1e9;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const t=tileAt(run,x,y);
   if(t.seen||!passable(run,x,y))continue;
   const d=Math.abs(x-run.player.x)+Math.abs(y-run.player.y);
   if(d<td){td=d;target=[x,y];}
  }
  if(target&&goTo(target[0],target[1]))continue;
  if(atBase(run))sleep(run);else if(!goTo(run.base.x,run.base.y))advance(run,1);
 }
 return {cleared:!!run.returnChoice,dead:!!run.ended,turns:run.turn,days:run.day,
  captured:run.stats.captured,collection:run.collection.creatures.length,dex:run.collection.dex.length,
  seed:run.seedCollected,planet:run.planet.type,stuck:stuck>80};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={newRun,nextPlanet,moveStep,gather,rest,sleep,buildFacility,craftTool,
  chooseSkill,resolveEvent,findPath,passable,reachableCount,autoPlay,advance,
  genSpecies,spawnCreatures,moveCreatures,captureRate,captureCreature,scanCreature,scanRange,
  confirmName,renameCreature,feedCreature,adjustEnv,releaseCreature,craftConsumable,collectSeed,
  emptyCollection,dexEntryOf,nearestCreature,objective,genNearby,canTravel,travelTo,travelCost,planetRequirement,requirementMet,isActive,activeLabel,waitTime,
  PLANETS,TILE,FACILITIES,TOOLS,SKILLS,W,H,atBase,isNight,tileAt,scaledCost};
}

/* ---------- UI ---------- */
if(typeof document!=='undefined'){
const app=document.getElementById('app');
let run=null,oldDiscarded=false,tab='act',moving=false,showPlanet=false,collection=emptyCollection();
function saveCollection(){
 try{localStorage.setItem(COLLECTION_KEY,JSON.stringify(collection));}catch(e){}
}
function loadCollection(){
 try{
  const raw=localStorage.getItem(COLLECTION_KEY);
  if(raw){const c=JSON.parse(raw);if(c&&Array.isArray(c.creatures)&&Array.isArray(c.dex))return c;}
 }catch(e){}
 return emptyCollection();
}
collection=loadCollection();
function save(){
 if(!run)return;
 collection=run.collection;saveCollection();
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(run));}catch(e){}
}
function loadSave(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(raw){const r=JSON.parse(raw);if(r&&r.v===9&&r.map&&r.planet){r.collection=collection;return r;}}
  for(const k of OLD_KEYS){if(localStorage.getItem(k)){oldDiscarded=true;localStorage.removeItem(k);}}
 }catch(e){}
 return null;
}
function bar(label,val,max,color){
 const pct=clamp(val/max*100,0,100);
 return '<div class="stat"><span>'+label+'</span><div class="bar"><i style="width:'+pct+'%;background:'+color+'"></i></div><b>'+Math.round(val)+'</b></div>';
}
function resChips(){
 return RES.map(r=>'<span class="chip" style="border-color:'+r[2]+'">'+r[1]+' <b>'+Math.floor(run.res[r[0]]||0)+'</b></span>').join('');
}
function tileColor(t){
 const pal=run.planet.pal;
 switch(t){
  case 'forest':return '#1e6b3a';case 'water':return '#155e8a';case 'rock':return '#5a5f73';
  case 'wreck':return '#7a5a2e';case 'crystal':return '#5e3d99';case 'cave':return '#2b2b3a';
  case 'ruin':return '#8a7a3a';case 'hazard':return '#8a2e1e';case 'sea':return '#0d4d7a';
  case 'gasgap':return '#6e3d8a';case 'base':return '#274b73';default:return pal.ground;
 }
}
function drawTile(ctx,x,y,s,t,seen){
 if(!seen){ctx.fillStyle='#0a0f1c';ctx.fillRect(x*s,y*s,s,s);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(x*s+s/2-1,y*s+s/2-1,2,2);return;}
 ctx.fillStyle=tileColor(t.t);ctx.fillRect(x*s,y*s,s,s);
 ctx.fillStyle='rgba(0,0,0,.18)';
 if((x+y)%2===0)ctx.fillRect(x*s,y*s+s/2,s,s/2);
 const hash=((x*73856093)^(y*19349663))>>>0;
 ctx.fillStyle='rgba(255,255,255,.14)';
 ctx.fillRect(x*s+(hash%6)*s/8,y*s+((hash>>3)%6)*s/8,s/8,s/8);
 ctx.fillStyle='rgba(0,0,0,.22)';
 ctx.fillRect(x*s+((hash>>5)%6)*s/8,y*s+((hash>>7)%6)*s/8,s/8,s/8);
 const u=s/8;
 ctx.fillStyle='rgba(255,255,255,.85)';
 if(t.t==='forest'){ctx.fillStyle='#2fe87a';ctx.fillRect(x*s+2*u,y*s+1*u,4*u,4*u);ctx.fillStyle='#5a3a1e';ctx.fillRect(x*s+3.5*u,y*s+5*u,1*u,2*u);}
 else if(t.t==='water'||t.t==='sea'){ctx.fillStyle='#7ad8ff';ctx.fillRect(x*s+1*u,y*s+3*u,6*u,1*u);ctx.fillRect(x*s+2*u,y*s+5*u,4*u,1*u);}
 else if(t.t==='rock'){ctx.fillStyle='#c9d6e8';ctx.fillRect(x*s+2*u,y*s+3*u,4*u,3*u);ctx.fillRect(x*s+3*u,y*s+2*u,2*u,1*u);}
 else if(t.t==='crystal'){ctx.fillStyle='#e0b8ff';ctx.fillRect(x*s+3*u,y*s+1*u,2*u,6*u);ctx.fillRect(x*s+1*u,y*s+4*u,1.5*u,3*u);ctx.fillRect(x*s+5.5*u,y*s+4*u,1.5*u,3*u);}
 else if(t.t==='wreck'){ctx.fillStyle='#ffb347';ctx.fillRect(x*s+1*u,y*s+4*u,6*u,2*u);ctx.fillRect(x*s+4*u,y*s+2*u,2*u,2*u);}
 else if(t.t==='cave'){ctx.fillStyle='#05070f';ctx.fillRect(x*s+2*u,y*s+2*u,4*u,5*u);}
 else if(t.t==='ruin'){ctx.fillStyle='#ffe28a';ctx.fillRect(x*s+1*u,y*s+2*u,1.5*u,5*u);ctx.fillRect(x*s+5.5*u,y*s+2*u,1.5*u,5*u);ctx.fillRect(x*s+1*u,y*s+1*u,6*u,1*u);}
 else if(t.t==='hazard'){ctx.fillStyle='#ff5a3a';ctx.fillRect(x*s+2*u,y*s+5*u,4*u,2*u);ctx.fillRect(x*s+3*u,y*s+3*u,2*u,2*u);}
 else if(t.t==='gasgap'){ctx.fillStyle='rgba(255,157,226,.7)';ctx.fillRect(x*s+1*u,y*s+2*u,6*u,1.5*u);ctx.fillRect(x*s+2*u,y*s+5*u,5*u,1.5*u);}
 else if(t.t==='seed'){
  ctx.fillStyle='#7dff8a';ctx.fillRect(x*s+3*u,y*s+2*u,2*u,4*u);
  ctx.fillStyle='#ffe28a';ctx.fillRect(x*s+2*u,y*s+1*u,4*u,1.5*u);
  ctx.fillStyle='#2fe8c8';ctx.fillRect(x*s+1*u,y*s+6*u,6*u,1*u);
 }
 else if(t.t==='base'){
  ctx.fillStyle='#e2e8f0';ctx.fillRect(x*s+1*u,y*s+3*u,6*u,4*u);
  ctx.fillStyle='#ff5a3a';ctx.fillRect(x*s+5*u,y*s+1*u,2*u,2*u);
  ctx.fillStyle='#3fd8ff';ctx.fillRect(x*s+2*u,y*s+4*u,2*u,2*u);
  const facN=Object.keys(run.facilities).length;
  ctx.fillStyle='#7dff8a';
  for(let i=0;i<Math.min(facN,6);i++)ctx.fillRect(x*s+(0.5+i)*u,y*s+7*u,0.7*u,0.7*u);
  if(run.seedCollected){ctx.fillStyle='#7dff8a';ctx.fillRect(x*s+3.7*u,y*s-1*u,0.6*u,2*u);}
 }
 if(t.amt>0&&TILE[t.t].charges>0){
  ctx.fillStyle='rgba(255,255,255,.9)';
  for(let i=0;i<t.amt;i++)ctx.fillRect(x*s+0.6*u+i*1.1*u,y*s+0.6*u,0.8*u,0.8*u);
 }
}
function drawCreature(ctx,px,py,s,sp){
 const u=s/8;
 ctx.fillStyle=sp.color;
 if(sp.body==='wing'||sp.body==='float'){
  ctx.fillRect(px+2.5*u,py+2.5*u,3*u,3*u);
  ctx.fillStyle=sp.dark;ctx.fillRect(px+0.5*u,py+2*u,2*u,1.2*u);ctx.fillRect(px+5.5*u,py+2*u,2*u,1.2*u);
 }else if(sp.body==='swim'){
  ctx.fillRect(px+1.5*u,py+3*u,5*u,2.5*u);
  ctx.fillStyle=sp.dark;ctx.fillRect(px+6*u,py+2.5*u,1.5*u,3.5*u);
 }else if(sp.body==='insect'){
  ctx.fillRect(px+2.5*u,py+3*u,3*u,3*u);
  ctx.fillStyle=sp.dark;ctx.fillRect(px+3*u,py+1*u,0.7*u,2*u);ctx.fillRect(px+4.5*u,py+1*u,0.7*u,2*u);
  ctx.fillRect(px+1.5*u,py+6*u,1*u,1.5*u);ctx.fillRect(px+5.5*u,py+6*u,1*u,1.5*u);
 }else if(sp.body==='quad'){
  ctx.fillRect(px+1.5*u,py+3*u,5*u,2.5*u);ctx.fillRect(px+5.5*u,py+2*u,2*u,2*u);
  ctx.fillStyle=sp.dark;ctx.fillRect(px+2*u,py+5.5*u,1*u,2*u);ctx.fillRect(px+5*u,py+5.5*u,1*u,2*u);
 }else{
  ctx.fillRect(px+2*u,py+2.5*u,4*u,4*u);
  ctx.fillStyle=sp.dark;ctx.fillRect(px+2*u,py+5.5*u,4*u,1*u);
 }
 ctx.fillStyle='#05070f';ctx.fillRect(px+3.4*u,py+3.4*u,0.8*u,0.8*u);ctx.fillRect(px+4.8*u,py+3.4*u,0.8*u,0.8*u);
 if(sp.rarity==='rare'||sp.rarity==='legendary'){
  ctx.fillStyle='#ffe28a';ctx.fillRect(px+3.6*u,py+0.4*u,0.8*u,0.8*u);
 }
}
function drawMap(){
 const cv=document.getElementById('map');if(!cv)return;
 const ctx=cv.getContext('2d');
 const s=cv.width/W;
 ctx.fillStyle=run.planet.pal.sky;ctx.fillRect(0,0,cv.width,cv.height);
 const detect=skillCount(run,'gather2')>0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const t=tileAt(run,x,y);
  const seen=t.seen||(detect&&t.amt>0&&TILE[t.t].charges>0);
  drawTile(ctx,x,y,s,t,seen);
 }
 // creatures
 for(const c of run.creatures){
  const t=tileAt(run,c.x,c.y);
  if(!t||!t.seen)continue;
  const sp=speciesById(run,c.speciesId);if(!sp||!isActive(run,sp))continue;
  drawCreature(ctx,c.x*s,c.y*s,s,sp);
 }
 // player
 const px=run.player.x*s,py=run.player.y*s,u=s/8;
 ctx.fillStyle='#fff';ctx.fillRect(px+2.5*u,py+1*u,3*u,3*u);
 ctx.fillStyle='#ffb347';ctx.fillRect(px+2*u,py+4*u,4*u,3*u);
 ctx.fillStyle='#05070f';ctx.fillRect(px+3.2*u,py+2*u,0.8*u,0.8*u);ctx.fillRect(px+4.6*u,py+2*u,0.8*u,0.8*u);
 ctx.strokeStyle='#ffe28a';ctx.lineWidth=2;ctx.strokeRect(px+1,py+1,s-2,s-2);
 if(isNight(run)){ctx.fillStyle='rgba(2,4,16,.38)';ctx.fillRect(0,0,cv.width,cv.height);
  const r=viewRadius(run)*s,g=ctx.createRadialGradient(px+s/2,py+s/2,s,px+s/2,py+s/2,r);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,4,16,.55)');
  ctx.fillStyle=g;ctx.fillRect(0,0,cv.width,cv.height);}
 if(run.weather&&run.weather.startIn<=0){
  ctx.fillStyle='rgba(200,220,255,.25)';
  for(let i=0;i<40;i++){const wx=(i*97+run.turn*31)%cv.width,wy=(i*57+run.turn*47)%cv.height;ctx.fillRect(wx,wy,8,2);}
 }
}
function drawPixelPlanet(ctx,cx,cy,r,pal,seed,dim){
 let sd=seed||7;const sr=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
 const u=Math.max(3,Math.round(r/14));
 for(let y=-r;y<r;y+=u)for(let x=-r;x<r;x+=u){
  if(x*x+y*y>r*r)continue;
  const shade=(x+y)/(r*2)+0.5;
  ctx.fillStyle=shade>0.72?'rgba(0,0,0,.45)':pal.far;
  ctx.fillRect(cx+x,cy+y,u,u);
 }
 for(let i=0;i<30;i++){
  const a=sr()*6.28,d=sr()*r*0.82,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;
  ctx.fillStyle=pal.ground;ctx.fillRect(Math.round(x/u)*u,Math.round(y/u)*u,u*2,u);
 }
 for(let i=0;i<14;i++){
  const a=sr()*6.28,d=sr()*r*0.8,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;
  ctx.fillStyle=pal.accent;ctx.fillRect(Math.round(x/u)*u,Math.round(y/u)*u,u,u);
 }
 if(dim){ctx.fillStyle='rgba(2,4,10,.55)';ctx.fillRect(cx-r,cy-r,r*2,r*2);}
}
function drawPixelShip(ctx,x,y,u){
 const px=(dx,dy,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+dx*u,y+dy*u,w*u,h*u);};
 px(3,0,2,2,'#ff5a3a');px(2,2,4,5,'#e2e8f0');px(3,3,2,2,'#3fd8ff');
 px(0,5,2,3,'#ffb347');px(6,5,2,3,'#ffb347');px(3,7,2,2,'#ffe28a');
}
function drawPlanet(cvId){
 const cv=document.getElementById(cvId);if(!cv)return;
 const ctx=cv.getContext('2d'),pal=run.planet.pal;
 ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#05070f';ctx.fillRect(0,0,cv.width,cv.height);
 let seed=run.seed;const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
 ctx.fillStyle='#fff';
 for(let i=0;i<90;i++){const sz=sr()<0.15?4:2;ctx.fillRect(Math.round(sr()*cv.width/2)*2,Math.round(sr()*cv.height/2)*2,sz,sz);}
 const cx=cv.width/2,cy=cv.height/2,r=Math.min(cv.width,cv.height)*0.36;
 drawPixelPlanet(ctx,cx,cy,r,pal,run.seed,false);
 drawPixelShip(ctx,cx+r*0.85,cy-r*1.25,4);
}
function drawUniverse(){
 const cv=document.getElementById('universeCv');if(!cv||!run)return;
 const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#04070d';ctx.fillRect(0,0,cv.width,cv.height);
 let seed=999;const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
 ctx.fillStyle='#fff';
 for(let i=0;i<160;i++){const sz=sr()<0.12?4:2;ctx.fillRect(Math.round(sr()*cv.width/2)*2,Math.round(sr()*cv.height/2)*2,sz,sz);}
 // 航路（点線ピクセル）
 const hx=cv.width/2,hy=cv.height/2;
 (run.nearby||[]).forEach(n=>{
  const x=n.x/100*cv.width,y=n.y/100*cv.height;
  ctx.fillStyle='rgba(127,216,255,.5)';
  for(let t=0.08;t<0.95;t+=0.07)ctx.fillRect(hx+(x-hx)*t-2,hy+(y-hy)*t-2,4,4);
 });
 (run.nearby||[]).forEach(n=>{
  const x=n.x/100*cv.width,y=n.y/100*cv.height,chk=canTravel(run,n);
  drawPixelPlanet(ctx,x,y,24+n.distance*4,n.pal,n.name.length*131+n.distance,!chk.ok);
  if(!chk.ok){ // 鍵ピクセルアイコン
   ctx.fillStyle='#ffe28a';ctx.fillRect(x-3,y-14,6,6);ctx.fillRect(x-6,y-8,12,10);
   ctx.fillStyle='#05070f';ctx.fillRect(x-2,y-5,4,5);
  }
  ctx.fillStyle='#e2e8f0';ctx.font='19px DotGothic16,monospace';ctx.textAlign='center';
  ctx.fillText(n.name,x,y+44+n.distance*4);
 });
 drawPixelPlanet(ctx,hx,hy,38,run.planet.pal,run.seed,false);
 drawPixelShip(ctx,hx+22,hy-34,3);
 ctx.fillStyle='#ffe28a';ctx.font='13px DotGothic16,monospace';ctx.textAlign='center';
 ctx.fillText(run.planet.name+'（現在地）',hx,hy+60);
}
function drawDexThumbs(){
 document.querySelectorAll('canvas.dexCv').forEach(cv=>{
  const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#05070f';ctx.fillRect(0,0,cv.width,cv.height);
  let seed=parseInt(cv.dataset.seed||'7',10);const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  ctx.fillStyle='#fff';for(let i=0;i<24;i++)ctx.fillRect(sr()*cv.width,sr()*cv.height,2,2);
  const pal={far:cv.dataset.far,ground:cv.dataset.ground,accent:cv.dataset.accent};
  drawPixelPlanet(ctx,cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*0.38,pal,parseInt(cv.dataset.seed||'7',10),false);
 });
}
function drawShipScene(){
 const cv=document.getElementById('shipCv');if(!cv||!run)return;
 const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#07101f';ctx.fillRect(0,0,cv.width,cv.height);
 let seed=4242;const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
 ctx.fillStyle='#fff';for(let i=0;i<60;i++)ctx.fillRect(sr()*cv.width,sr()*cv.height*0.6,2,2);
 ctx.fillStyle=run.planet.pal.ground;ctx.fillRect(0,cv.height-26,cv.width,26);
 ctx.fillStyle=run.planet.pal.accent;for(let i=0;i<20;i++)ctx.fillRect(sr()*cv.width,cv.height-26+sr()*18,6,3);
 drawPixelShip(ctx,cv.width/2-32,cv.height-104,8);
 run.collection.creatures.slice(0,8).forEach((c,i)=>{
  drawCreature(ctx,24+i*((cv.width-64)/7),cv.height-58,34,{body:c.body,color:c.color,dark:c.dark,rarity:c.rarity});
 });
}
function planetRows(){
 const p=run.planet;
 const q=(v,lo,hi)=>v<lo?'少ない':v>hi?'豊富':'普通';
 return '<div class="prows">'+
  '<div><span>酸素</span><b>'+p.oxygen+'%</b></div>'+
  '<div><span>食物</span><b>'+q(p.food,35,65)+'（'+p.food+'）</b></div>'+
  '<div><span>水</span><b>'+q(p.water,35,65)+'（'+p.water+'）</b></div>'+
  '<div><span>重力</span><b>'+p.gravity+'G</b></div>'+
  '<div><span>気温</span><b>'+p.temp+'℃</b></div>'+
  '<div><span>大気毒性</span><b>'+p.toxicity+'</b></div>'+
  '<div><span>放射線</span><b>'+p.radiation+'</b></div>'+
  '<div><span>嵐頻度</span><b>'+p.storm+'</b></div>'+
  '<div><span>環境の厳しさ</span><b>'+p.hazard+'</b></div></div>'+
  '<p class="note">'+esc(p.note)+'</p>';
}
function warnings(){
 const w=[];
 w.push(isNight(run)?'夜行性の生物が出ている':'昼行性の生物が出ている');
 if(run.weather&&run.weather.startIn<=0)w.push(run.weather.type+'が来ている');
 else if(run.weather)w.push(run.weather.type+'が近づいている');
 if(run.seedCollected)w.push('種を宇宙船へ持ち帰ろう');
 return w;
}
function render(){
 if(!run){renderTitle();return;}
 const t=tileAt(run,run.player.x,run.player.y),info=TILE[t.t];
 const canGather=info&&Object.keys(info.yield).length&&t.amt>0;
 const warn=warnings();
 let html='<header><div class="ttl">PLANET</div><div class="clock">'+timeText(run)+'　'+esc(run.planet.name)+'</div></header>';
 html+='<div class="objective">目的: '+esc(objective(run))+'　船内生物 '+run.collection.creatures.length+'匹'+(warn.length?'　<span class="warn">'+esc(warn.join(' ／ '))+'</span>':'')+'</div>';
 html+='<div class="stats">'+
  '<div class="stat"><span>時刻</span><b>'+(isNight(run)?'夜':'昼')+'</b></div>'+
  '<div class="stat"><span>Lv</span><div class="bar"><i style="width:'+clamp(run.xp/run.xpNext*100,0,100)+'%;background:#c792ff"></i></div><b>'+run.level+'</b></div>'+
  '<div class="stat"><span>船内生物</span><b>'+run.collection.creatures.length+'匹</b></div>'+
  '<div class="stat"><span>種</span><b>'+(run.collection.seeds||0)+'個</b></div>'+
  '<div class="stat"><span>図鑑</span><b>'+run.collection.dex.length+'惑星</b></div></div>';
 html+='<div class="res">'+resChips()+'</div>';
 html+='<main><section class="mapwrap"><canvas id="map" width="900" height="660"></canvas>'+
  '<div class="here">現在地: '+info.name+(t.amt>0&&info.charges?'（残り'+t.amt+'回）':'')+
  (atBase(run)?'　施設'+Object.keys(run.facilities).length+'基':'')+'</div></section>';
 html+='<aside><nav class="tabs">'+
  [['act','行動'],['universe','宇宙マップ'],['ship','宇宙船'],['dex','図鑑'],['build','施設'],['craft','製作'],['skill','ビルド'],['log','ログ']].map(x=>
   '<button data-tab="'+x[0]+'" class="'+(tab===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</nav>';
 html+='<div class="panel">'+panelHtml(canGather,info)+'</div></aside></main>';
 html+='<div class="logbox"><div class="loghead">LOG</div><div class="log" id="log">'+
  run.log.slice(-30).map(l=>'<div class="l-'+l.kind+'">[DAY '+l.day+'] '+esc(l.text)+'</div>').join('')+'</div></div>';
 app.innerHTML=html+modalHtml();
 drawMap();drawUniverse();drawDexThumbs();drawShipScene();
 const lg=document.getElementById('log');if(lg)lg.scrollTop=lg.scrollHeight;
 if(!run.popupSeen||showPlanet)drawPlanet('planetCv');
 bind();
}
function t_seed(run){const t=tileAt(run,run.player.x,run.player.y);return t&&t.t==='seed'&&!run.seedCollected;}
function creatureCard(c){
 return '<div class="item creature"><div><b>'+esc(c.name)+'</b> <small>'+esc(c.speciesName)+'／'+esc(c.rarityName)+'</small><br>'+
  '<small>出身: '+esc(c.planetName)+'（'+esc(c.planetType)+'）／'+esc(c.personality)+'／'+(c.active==='day'?'昼行性':c.active==='night'?'夜行性':'昼夜どちらも')+'／好物:'+esc(c.favorite)+'／'+esc(c.size)+'</small><br>'+
  '<small>'+esc(c.trait)+'／元気度 '+Math.round(c.vitality)+'</small>'+
  '<div class="envrow"><label>温度<input type="number" id="envT-'+c.id+'" value="'+Math.round(c.envTemp==null?c.tempPref:c.envTemp)+'"></label>'+
  '<label>湿度<input type="number" id="envH-'+c.id+'" value="'+Math.round(c.envHum==null?c.humPref:c.envHum)+'"></label>'+
  '<button data-env="'+c.id+'">環境調整</button></div>'+
  '<div class="envrow"><input type="text" id="name-'+c.id+'" value="'+esc(c.name)+'" maxlength="16" aria-label="名前">'+
  '<button data-rename="'+c.id+'">名前変更</button></div></div>'+
  '<div class="colbtns"><button data-feed="'+c.id+'" '+(run.res.food>=1?'':'disabled')+'>餌をあげる</button>'+
  '<button data-release="'+c.id+'">逃がす</button></div></div>';
}
function panelHtml(canGather,info){
 if(tab==='act'){
  let h='<div class="actions">';
  h+='<button data-act="gather" '+(canGather?'':'disabled')+'>採集する'+(canGather?'（'+Object.keys(info.yield).map(k=>RES_NAME[k]).join('・')+'）':'')+'</button>';
  h+='<button data-act="rest">時間を進める（2時間）</button>';
  h+='<button data-act="sleep">'+(isNight(run)?'朝まで待つ':'夕方まで待つ（夜行性を探す）')+'</button>';
  const nearC=nearestCreature(run,2);
  if(nearC){
   const sp=speciesById(run,nearC.speciesId),d=dist(nearC,run.player);
   h+='<p class="hint">近くに生物: '+(nearC.scanned?esc(sp.name)+'（'+sp.rarityName+'・'+sp.personality+'・好物:'+sp.favorite+'）':'未スキャンの生物')+' 距離'+d+'</p>';
   h+='<button data-act="scan" '+(d<=scanRange(run)?'':'disabled')+'>スキャンする</button>';
   h+='<button data-act="captureHand" '+(d<=1?'':'disabled')+'>手で捕獲（成功率'+Math.round(captureRate(run,nearC,'hand')*100)+'%）</button>';
   h+='<button data-act="captureBait" '+(d<=1&&run.res.bait>=1?'':'disabled')+'>餌で捕獲（餌'+Math.floor(run.res.bait)+'・成功率'+Math.round(captureRate(run,nearC,'bait')*100)+'%）</button>';
   h+='<button data-act="captureTrap" '+(d<=2&&run.res.trap>=1?'':'disabled')+'>罠で捕獲（罠'+Math.floor(run.res.trap)+'・成功率'+Math.round(captureRate(run,nearC,'trap')*100)+'%）</button>';
  }
  if(info&&t_seed(run))h+='<button data-act="seed">惑星の種を回収する</button>';
  h+='<button data-act="planet">惑星情報</button>';
  h+='<button data-act="title">タイトルへ</button>';
  h+='</div><p class="hint">マップをタップで移動。矢印キー／WASDでも移動。昼と夜で出る生物が変わる。</p>';
  return h;
 }
 if(tab==='universe'){
  let h='<p class="hint">近辺の惑星。選んで移動できる（燃料=エネルギー）。準備が必要な惑星は条件を表示。</p>';
  h+='<canvas id="universeCv" width="640" height="360" class="universeCv"></canvas>';
  h+='<div class="list">'+(run.nearby||[]).map(n=>{
   const chk=canTravel(run,n);
   return '<div class="item"><div><b>'+esc(n.name)+'</b> <small>'+esc(n.typeName)+'／距離'+n.distance+'</small><br>'+
    '<small>'+esc(n.note)+'</small><br>'+
    (n.requirements.length?'<small>準備: '+esc(n.requirements.map(r=>r.label).join('、'))+'</small><br>':'')+
    (chk.ok?'<small class="ok">移動できる</small>':'<small class="warn">'+esc(chk.reasons.join('／'))+'</small>')+
    '</div><button data-travel="'+n.id+'" '+(chk.ok?'':'disabled')+'>移動（燃料'+travelCost(n)+'）</button></div>';
  }).join('')+'</div>';
  return h;
 }
 if(tab==='ship'){
  let h='<canvas id="shipCv" width="640" height="200" class="shipCv"></canvas><p class="hint">宇宙船で管理中の生物 '+run.collection.creatures.length+'匹／回収した種 '+(run.collection.seeds||0)+'個</p>';
  h+=run.collection.creatures.length?'<div class="list">'+run.collection.creatures.map(creatureCard).join('')+'</div>'
   :'<p class="hint">まだ生物がいない。マップで生物に近づいて捕獲しよう。</p>';
  return h;
 }
 if(tab==='dex'){
  let h='<p class="hint">訪れた惑星の記録（'+run.collection.dex.length+'惑星）</p>';
  h+='<div class="list">'+run.collection.dex.slice().reverse().map(e=>
   '<div class="item"><canvas class="dexCv" width="84" height="84" data-seed="'+(e.name.length*97+e.stage*13)+'" data-far="'+((e.pal&&e.pal.far)||'#274b73')+'" data-ground="'+((e.pal&&e.pal.ground)||'#14532d')+'" data-accent="'+((e.pal&&e.pal.accent)||'#2fe8c8')+'"></canvas><div><b>'+esc(e.name)+'</b> <small>'+esc(e.type)+'</small><br>'+
   '<small>酸素'+e.oxygen+'% 気温'+e.temp+'℃ 重力'+e.gravity+'G 毒性'+e.toxicity+' 放射線'+e.radiation+' 嵐'+e.storm+'</small><br>'+
   '<small>'+esc(e.note)+'</small><br>'+
   '<small>出会った生物: '+(e.encountered.length?esc(e.encountered.join('、')):'まだいない')+'</small><br>'+
   '<small>捕獲: '+(e.captured.length?esc(e.captured.join('、')):'まだいない')+'／種: '+(e.seed?'回収済み':'未回収')+'</small></div></div>'
  ).join('')+'</div>';
  return h;
 }
 if(tab==='build'){
  if(!atBase(run))return '<p class="hint">施設は拠点で建設できる。拠点へ戻ろう。</p>';
  return '<div class="list">'+FACILITIES.map(f=>{
   const owned=run.facilities[f.id],cost=scaledCost(run,f.cost,'facility');
   return '<div class="item"><div><b>'+f.name+'</b>'+(owned?' <span class="ok">建設済み</span>':'')+'<br><small>'+f.desc+'</small></div>'+
    (owned?'':'<button data-build="'+f.id+'" '+(canPay(run,cost)?'':'disabled')+'>'+costText(cost)+'</button>')+'</div>';
  }).join('')+'</div>';
 }
 if(tab==='craft'){
  if(!atBase(run))return '<p class="hint">製作は拠点でできる。拠点へ戻ろう。</p>';
  let ch='<div class="list">'+
   '<div class="item"><div><b>餌</b> 所持'+Math.floor(run.res.bait)+'<br><small>生物の捕獲率UP</small></div><button data-consume="bait" '+(canPay(run,{food:1,fiber:1})?'':'disabled')+'>食料1 繊維1</button></div>'+
   '<div class="item"><div><b>罠</b> 所持'+Math.floor(run.res.trap)+'<br><small>離れた生物も捕獲できる</small></div><button data-consume="trap" '+(canPay(run,{metal:2,fiber:2})?'':'disabled')+'>金属2 繊維2</button></div>';
  return ch+TOOLS.map(t=>{
   const owned=run.tools[t.id],cost=scaledCost(run,t.cost,'tool');
   return '<div class="item"><div><b>'+t.name+'</b>'+(owned?' <span class="ok">所持</span>':'')+'<br><small>'+t.desc+'</small></div>'+
    (owned?'':'<button data-craft="'+t.id+'" '+(canPay(run,cost)?'':'disabled')+'>'+costText(cost)+'</button>')+'</div>';
  }).join('')+'</div>';
 }
 if(tab==='skill'){
  const owned=SKILLS.filter(s=>skillCount(run,s.id)>0);
  let h='<p class="hint">Lv'+run.level+'　経験値 '+run.xp+'/'+run.xpNext+'</p>';
  h+=owned.length?'<div class="list">'+owned.map(s=>'<div class="item"><div><b>'+s.name+'</b> ×'+skillCount(run,s.id)+'<br><small>'+s.desc+'</small></div></div>').join('')+'</div>'
   :'<p class="hint">スキルはまだない。探索・採集・製作で経験値を得よう。</p>';
  const tools=TOOLS.filter(t=>run.tools[t.id]);
  if(tools.length)h+='<p class="hint">装備: '+tools.map(t=>t.name).join('、')+'</p>';
  return h;
 }
 return '<div class="log full">'+run.log.slice().reverse().map(l=>'<div class="l-'+l.kind+'">[DAY '+l.day+'] '+esc(l.text)+'</div>').join('')+'</div>';
}
function modalHtml(){
 if(run.pendingName){
  const p=run.pendingName;
  return '<div class="modal"><div class="card"><h2>'+esc(p.speciesName)+'を捕獲した</h2>'+
   '<p>'+esc(p.rarityName)+'／'+esc(p.personality)+'／好物:'+esc(p.favorite)+'<br>'+esc(p.trait)+'</p>'+
   '<p>名前をつけよう</p><input type="text" id="petName" value="'+esc(p.defaultName)+'" maxlength="16" class="nameinput">'+
   '<div class="choices"><button data-act="confirmName">この名前で宇宙船へ</button></div></div></div>';
 }
 if(run.returnChoice){
  return '<div class="modal"><div class="card"><h2>種を守った</h2><p>'+esc(run.planet.name)+'の種を回収した。生物は宇宙船で管理され、図鑑に記録された。</p>'+
   '<p>船内生物 '+run.collection.creatures.length+'匹／回収した種 '+(run.collection.seeds||0)+'個／図鑑 '+run.collection.dex.length+'惑星</p>'+
   '<div class="choices"><button data-act="choosePlanet">宇宙マップで次の惑星を選ぶ</button>'+
   '<button data-act="stay">この惑星で収集を続ける</button>'+
   '<button data-act="title">タイトルへ</button></div></div></div>';
 }
 if(run.pendingLevel){
  return '<div class="modal"><div class="card"><h2>レベル'+run.level+'</h2><p>スキルを1つ選ぶ。</p><div class="choices">'+
   run.pendingLevel.map(id=>{const s=SKILLS.find(x=>x.id===id);
    return '<button data-skill="'+id+'"><b>'+s.name+'</b>'+(skillCount(run,id)?' ×'+(skillCount(run,id)+1):'')+'<br><small>'+s.desc+'</small></button>';}).join('')+
   '</div></div></div>';
 }
 if(run.event){
  const e=run.event;
  return '<div class="modal"><div class="card"><h2>'+esc(e.title)+'</h2><p>'+esc(e.text)+'</p><div class="choices">'+
   e.choices.map((c,i)=>'<button data-event="'+i+'" '+((c.need&&(run.res[c.need]||0)<1)?'disabled':'')+'>'+esc(c.label)+
    (c.need?'（'+RES_NAME[c.need]+'必要）':'')+'</button>').join('')+'</div></div></div>';
 }
 if(!run.popupSeen||showPlanet){
  const p=run.planet;
  return '<div class="modal"><div class="card planet"><canvas id="planetCv" width="420" height="300"></canvas>'+
   '<h2>'+esc(p.name)+'（'+esc(p.typeName)+'）</h2>'+planetRows()+
   '<p class="note">目的: この惑星の種を回収し、生物を捕獲して宇宙船で守ること。昼に探索し、夜は宇宙船へ戻ろう。</p>'+
   '<button data-act="closePlanet">探索開始</button></div></div>';
 }
 return '';
}

function drawLogo(){
 const cv=document.getElementById('logoCv');if(!cv)return;
 const ctx=cv.getContext('2d');
 ctx.clearRect(0,0,cv.width,cv.height);
 const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 // --- P = 虫取りあみ（丸い部分が網の輪、縦棒が柄） ---
 const cx=105,cy=88,r=62,u=8;
 // 網の中の生物
 px(cx-14,cy-6,28,22,'#7dffce');px(cx-20,cy-16,12,10,'#2fe8c8');px(cx+10,cy-16,12,10,'#2fe8c8');
 px(cx-8,cy+2,5,5,'#05070f');px(cx+5,cy+2,5,5,'#05070f');
 // 網の目（輪の内側だけに斜め格子）
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-6,0,7);ctx.clip();
 ctx.strokeStyle='rgba(127,216,255,.55)';ctx.lineWidth=3;
 for(let i=-8;i<9;i++){
  ctx.beginPath();ctx.moveTo(cx+i*16-r,cy-r);ctx.lineTo(cx+i*16+r,cy+r);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx+i*16+r,cy-r);ctx.lineTo(cx+i*16-r,cy+r);ctx.stroke();
 }
 ctx.restore();
 // 輪（bit絵の円）
 for(let a=0;a<Math.PI*2;a+=0.09){
  const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
  px(Math.round(x/u)*u-u/2,Math.round(y/u)*u-u/2,u,u,'#ffe28a');
 }
 // 柄（Pの縦棒）：輪の左下から下へ
 for(let i=0;i<12;i++){
  const x=cx-r+6-i*2,y=cy+18+i*10;
  px(x,y,13,12,i%2?'#a86f35':'#c98a4b');
 }
 px(cx-r-22,cy+132,17,14,'#8a5a24');
 // --- LANET（bit絵文字） ---
 const GLYPH={
  L:['10000','10000','10000','10000','10000','10000','11111'],
  A:['01110','10001','10001','11111','10001','10001','10001'],
  N:['10001','11001','10101','10011','10001','10001','10001'],
  E:['11111','10000','10000','11110','10000','10000','11111'],
  T:['11111','00100','00100','00100','00100','00100','00100']};
 const word='LANET',cell=15,gx0=205,gy=42;
 word.split('').forEach((ch,li)=>{
  const g=GLYPH[ch];
  g.forEach((row,ry)=>{row.split('').forEach((bit,rx)=>{
   if(bit!=='1')return;
   const x=gx0+li*108+rx*cell,y=gy+ry*cell;
   px(x+4,y+4,cell-2,cell-2,'#274b73');
   px(x,y,cell-2,cell-2,'#ffe28a');
  });});
 });
 // 星のきらめき
 [[190,30],[700,36],[640,190],[180,205]].forEach(pt=>{
  px(pt[0],pt[1],4,14,'#fff');px(pt[0]-5,pt[1]+5,14,4,'#fff');
 });
}

function renderTitle(){
 const saved=loadSave();
 app.innerHTML='<div class="title"><canvas id="titleCv" width="720" height="360"></canvas>'+
  '<canvas id="logoCv" width="760" height="250" aria-label="PLANET"></canvas><p>惑星の種を守り、生物を捕獲する宇宙探査</p>'+
  (oldDiscarded?'<p class="warn">旧バージョンの進行中データは仕様変更のため破棄されました。</p>':'')+
  '<p>船内生物 '+collection.creatures.length+'匹　図鑑 '+collection.dex.length+'惑星　種 '+(collection.seeds||0)+'個</p><div class="choices">'+
  (saved?'<button data-act="continue">続きから（DAY '+saved.day+'・'+esc(saved.planet.name)+'）</button>':'')+
  '<button data-act="new">新規開始</button></div>'+
  '<p class="hint">タップ／クリックで移動し、生物を捕獲して名前をつけ、宇宙船で管理する。惑星の種を回収したら次の惑星へ。図鑑は行くほど増える。敵はいない。</p></div>';
 drawLogo();
 const cv=document.getElementById('titleCv');
 if(cv){const ctx=cv.getContext('2d');ctx.fillStyle='#05070f';ctx.fillRect(0,0,720,360);
  let seed=12345;const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  ctx.fillStyle='#fff';for(let i=0;i<140;i++)ctx.fillRect(sr()*720,sr()*300,2,2);
  drawPixelPlanet(ctx,560,110,72,{far:'#0d3d66',ground:'#14532d',accent:'#2fe8c8'},777,false);
  ctx.fillStyle='#1b2b45';ctx.fillRect(0,300,720,60);
  ctx.fillStyle='#2fe8c8';for(let i=0;i<24;i++)ctx.fillRect(sr()*720,292+sr()*14,4,10);
  drawPixelShip(ctx,120,222,8);
  ctx.fillStyle='#fff';ctx.fillRect(210,272,14,14);ctx.fillStyle='#ffb347';ctx.fillRect(208,286,18,16);}
 bind();
}
function after(){save();render();}
function startMove(path){
 if(moving||!path||!path.length)return;
 moving=true;
 const step=()=>{
  if(!path.length||run.ended||run.event||run.pendingLevel||run.pendingName||run.returnChoice){moving=false;after();return;}
  const [nx,ny]=path.shift();
  if(!moveStep(run,nx-run.player.x,ny-run.player.y)){moving=false;after();return;}
  save();render();
  setTimeout(step,80);
 };
 step();
}
function bind(){
 app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});
 app.querySelectorAll('[data-build]').forEach(b=>b.onclick=()=>{buildFacility(run,b.dataset.build);after();});
 app.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{craftTool(run,b.dataset.craft);after();});
 app.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{chooseSkill(run,b.dataset.skill);after();});
 app.querySelectorAll('[data-travel]').forEach(b=>b.onclick=()=>{
  const nr=travelTo(run,b.dataset.travel);
  if(nr){run=nr;tab='act';showPlanet=false;after();}
 });
 app.querySelectorAll('[data-consume]').forEach(b=>b.onclick=()=>{craftConsumable(run,b.dataset.consume);after();});
 app.querySelectorAll('[data-feed]').forEach(b=>b.onclick=()=>{feedCreature(run,b.dataset.feed);after();});
 app.querySelectorAll('[data-release]').forEach(b=>b.onclick=()=>{releaseCreature(run,b.dataset.release);after();});
 app.querySelectorAll('[data-rename]').forEach(b=>b.onclick=()=>{const inp=document.getElementById('name-'+b.dataset.rename);renameCreature(run,b.dataset.rename,inp?inp.value:'');after();});
 app.querySelectorAll('[data-env]').forEach(b=>b.onclick=()=>{const t=document.getElementById('envT-'+b.dataset.env),h=document.getElementById('envH-'+b.dataset.env);
  adjustEnv(run,b.dataset.env,t?parseFloat(t.value):0,h?parseFloat(h.value):0);after();});
 app.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>{resolveEvent(run,parseInt(b.dataset.event,10));after();});
 app.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{
  const a=b.dataset.act;
  if(a==='new'){run=newRun(null,1,null,collection);tab='act';showPlanet=false;after();}
  else if(a==='continue'){run=loadSave();tab='act';render();}
  else if(a==='title'){save();run=null;renderTitle();}
  else if(a==='closePlanet'){run.popupSeen=true;showPlanet=false;after();}
  else if(a==='planet'){showPlanet=true;render();}
  else if(a==='gather'){gather(run);after();}
  else if(a==='rest'){rest(run);after();}
  else if(a==='sleep'){sleep(run);after();}
  else if(a==='scan'){scanCreature(run);after();}
  else if(a==='captureHand'){captureCreature(run,'hand');after();}
  else if(a==='captureBait'){captureCreature(run,'bait');after();}
  else if(a==='captureTrap'){captureCreature(run,'trap');after();}
  else if(a==='seed'){collectSeed(run);after();}
  else if(a==='confirmName'){const inp=document.getElementById('petName');confirmName(run,inp?inp.value:'');tab='ship';after();}
  else if(a==='choosePlanet'){run.returnChoice=false;run.seedDone=true;tab='universe';after();}
  else if(a==='stay'){run.returnChoice=false;run.seedDone=true;after();}
  else if(a==='next'){run=nextPlanet(run);tab='act';showPlanet=false;after();}
  else if(a==='return'){save();try{localStorage.removeItem(SAVE_KEY);}catch(e){}collection=run.collection;saveCollection();run=null;renderTitle();}
 });
 const cv=document.getElementById('map');
 if(cv)cv.onclick=e=>{
  if(moving||run.ended||run.event||run.pendingLevel||run.pendingName||run.returnChoice||!run.popupSeen)return;
  const r=cv.getBoundingClientRect();
  const x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H);
  if(!inMap(x,y))return;
  if(x===run.player.x&&y===run.player.y){gather(run);after();return;}
  const path=findPath(run,run.player.x,run.player.y,x,y);
  if(path)startMove(path);
  else{log(run,'そこへは行けない。'+(tileAt(run,x,y).t==='sea'?'筏が必要だ。':tileAt(run,x,y).t==='gasgap'?'橋キットが必要だ。':''),'warn');render();}
 };
}
document.addEventListener('keydown',e=>{
 if(!run||moving||run.ended||run.event||run.pendingLevel||run.pendingName||run.returnChoice||!run.popupSeen)return;
 const k=e.key.toLowerCase();
 const dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
 if(dirs[k]){e.preventDefault();moveStep(run,dirs[k][0],dirs[k][1]);after();}
 else if(k===' '||k==='e'){e.preventDefault();gather(run);after();}
});
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js?v=9').catch(()=>{});}
renderTitle();
}
