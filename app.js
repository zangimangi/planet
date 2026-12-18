'use strict';
/* RETURN WINDOW v5 — side-scrolling survival roguelike (no enemies) */
const SAVE_KEY='return-window-v5';
const OLD_KEYS=['return-window-v4','return-window-v2','return-window-v1'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function hash2(a,b){let h=(a*374761393+b*668265263)>>>0;h=(h^(h>>13))*1274126177>>>0;return((h^(h>>16))>>>0)/4294967296}

/* ---------- data ---------- */
const PLANET_TYPES=[
 {id:'jungle',name:'密林惑星',temp:[18,34],oxy:[19,27],food:[60,95],water:[55,90],grav:[0.9,1.2],tox:[10,40],rad:[0,25],storm:[25,55],resource:[35,65],
  pal:{sky1:'#06182b',sky2:'#0d3a3a',far:'#12453c',mid:'#175c46',ground:'#1d6b4a',ground2:'#123f2c',accent:'#2fe8a8',planet:'#37d99a',planet2:'#157a55'},decor:'tree',hazard:'thorn'},
 {id:'desert',name:'砂漠惑星',temp:[34,52],oxy:[13,20],food:[10,35],water:[5,30],grav:[0.8,1.1],tox:[5,30],rad:[15,45],storm:[30,65],resource:[45,80],
  pal:{sky1:'#160f2e',sky2:'#5e2a3a',far:'#7a4038',mid:'#9c5a38',ground:'#c98a4b',ground2:'#7d5228',accent:'#ffb347',planet:'#e8a04c',planet2:'#9c5a28'},decor:'cactus',hazard:'thorn'},
 {id:'ice',name:'氷結惑星',temp:[-38,-14],oxy:[15,23],food:[15,40],water:[40,75],grav:[0.7,1.05],tox:[0,20],rad:[5,35],storm:[35,70],resource:[30,60],
  pal:{sky1:'#050d24',sky2:'#123a5e',far:'#2a5a86',mid:'#3d7cae',ground:'#bfe6f7',ground2:'#6fa8c9',accent:'#8fe8ff',planet:'#a8dcf5',planet2:'#4d8ab5'},decor:'pine',hazard:'pool'},
 {id:'volcano',name:'火山惑星',temp:[30,55],oxy:[9,16],food:[5,30],water:[10,35],grav:[1.0,1.4],tox:[35,70],rad:[20,55],storm:[15,40],resource:[60,95],
  pal:{sky1:'#14060f',sky2:'#3d1020',far:'#4a1a24',mid:'#5e2426',ground:'#3a2a30',ground2:'#1f161c',accent:'#ff7a45',planet:'#e85d3a',planet2:'#7d2a1a'},decor:'rock',hazard:'pool'},
 {id:'crystal',name:'結晶惑星',temp:[-6,16],oxy:[12,20],food:[20,45],water:[25,55],grav:[0.55,0.9],tox:[15,45],rad:[30,65],storm:[10,35],resource:[65,100],
  pal:{sky1:'#0a0624',sky2:'#241452',far:'#35206e',mid:'#472e8c',ground:'#5a449e',ground2:'#2c1f57',accent:'#c792ff',planet:'#a878f0',planet2:'#5a35a8'},decor:'crystal',hazard:'vent'},
 {id:'swamp',name:'湿地惑星',temp:[14,30],oxy:[14,21],food:[45,80],water:[65,100],grav:[0.85,1.15],tox:[40,75],rad:[0,30],storm:[40,75],resource:[25,55],
  pal:{sky1:'#07161c',sky2:'#14382e',far:'#1a4a3a',mid:'#22604a',ground:'#2a6b4f',ground2:'#173d2c',accent:'#a8e85a',planet:'#6fc95a',planet2:'#35703a'},decor:'reed',hazard:'pool'},
 {id:'rad',name:'放射線惑星',temp:[-2,24],oxy:[10,17],food:[10,35],water:[15,45],grav:[0.95,1.35],tox:[30,60],rad:[60,100],storm:[20,50],resource:[55,90],
  pal:{sky1:'#0d1406',sky2:'#2e3d10',far:'#42541c',mid:'#576e24',ground:'#6b7d33',ground2:'#3a471c',accent:'#d8f55a',planet:'#b8d84a',planet2:'#6b8c24'},decor:'rock',hazard:'vent'},
];
const NAME_A=['ロギ','ケプラ','ヴェガ','ノクス','アストラ','ミラ','セレス','オルフェ','タリ','ゼノ','ルーメ','カイロ'];
const NAME_B=['ティ','オン','ア','イス','エラ','ウム','オス','イナ','エク','アラ'];

const KITS=[
 {id:'gatherer',name:'採集者キット',desc:'異星植物の見分けがつく。食料と水を多めに持ち、採集量が多い。',stats:'採集量+1 / 食料・水+2 / 満腹・水分消費-10%',
  inv:{food:3,water:3,med:1,metal:0,elec:0},mods:{gather:1,hungerRate:.9,thirstRate:.9}},
 {id:'engineer',name:'技術者キット',desc:'船の部品を持ち出せた。製作が安く、資源探知ドローン付き。',stats:'製作コスト-1 / 金属・電子部品+3 / 資源探知',
  inv:{food:1,water:1,med:1,metal:3,elec:3},mods:{craftDiscount:1,detector:1}},
 {id:'survivor',name:'耐久キット',desc:'防護スーツと医薬品。環境に強く、体力が高い。',stats:'体力+30 / 環境耐性+40% / 医薬品+2',
  inv:{food:2,water:2,med:3,metal:1,elec:0},mods:{maxHp:30,envResist:.4}},
];

const SKILLS=[
 {id:'speed',name:'健脚',tag:'移動',desc:'移動速度 +12%'},
 {id:'jump',name:'跳躍ブースト',tag:'移動',desc:'ジャンプ力 +15%'},
 {id:'double',name:'二段ジャンプ',tag:'移動',desc:'空中でもう一度ジャンプできる（2回目以降は滞空時間+）'},
 {id:'glide',name:'滑空膜',tag:'移動',desc:'ジャンプ長押しでゆっくり落下する'},
 {id:'fall',name:'衝撃吸収',tag:'耐久',desc:'落下ダメージ無効、穴落下ダメージ半減'},
 {id:'oxy',name:'酸素節約',tag:'生存',desc:'酸素消費 -25%'},
 {id:'hunger',name:'少食適応',tag:'生存',desc:'満腹の減り -25%'},
 {id:'thirst',name:'水分保持',tag:'生存',desc:'水分の減り -25%'},
 {id:'temp',name:'体温調整',tag:'生存',desc:'気温への耐性 +50%'},
 {id:'gather',name:'採集の達人',tag:'採集',desc:'採集量 +1'},
 {id:'carry',name:'大容量パック',tag:'採集',desc:'持ち物上限 +4'},
 {id:'hazard',name:'危険耐性',tag:'耐久',desc:'危険地帯・天候ダメージ -40%'},
 {id:'regen',name:'自然治癒',tag:'耐久',desc:'体力が少しずつ回復する'},
 {id:'maxhp',name:'頑健',tag:'耐久',desc:'最大体力 +25、体力回復'},
 {id:'detector',name:'資源探知',tag:'探索',desc:'画面端に近い資源の方向を表示'},
 {id:'xp',name:'学習装置',tag:'探索',desc:'経験値 +40%'},
 {id:'stamina',name:'持久力',tag:'移動',desc:'スタミナ上限+40、回復速度UP'},
 {id:'sprint',name:'疾走',tag:'移動',desc:'ダッシュ速度 +20%（スタミナ消費）'},
];
const SKILL_BY_ID=Object.fromEntries(SKILLS.map(s=>[s.id,s]));

const EQUIPMENT=[
 {id:'suit_insul',slot:'suit',name:'断熱スーツ',desc:'気温耐性 +60%',mods:{envResist:.6}},
 {id:'suit_shield',slot:'suit',name:'遮蔽スーツ',desc:'危険地帯・放射線ダメージ -50%',mods:{hazardResist:.5}},
 {id:'suit_oxy',slot:'suit',name:'酸素タンク',desc:'酸素上限 +50',mods:{maxOxy:50}},
 {id:'boots_jump',slot:'boots',name:'跳躍ブーツ',desc:'ジャンプ力 +25%',mods:{jumpMul:.25}},
 {id:'boots_speed',slot:'boots',name:'高速ブーツ',desc:'移動速度 +18%',mods:{speedMul:.18}},
 {id:'boots_grip',slot:'boots',name:'吸着ブーツ',desc:'落下ダメージ無効、危険地帯で滑らない',mods:{fallImmune:1}},
 {id:'pack_big',slot:'pack',name:'拡張パック',desc:'持ち物上限 +6',mods:{carry:6}},
 {id:'pack_filter',slot:'pack',name:'浄水フィルター',desc:'水源で水+2、毒性霧の影響半減',mods:{waterBonus:2,toxResist:.5}},
 {id:'pack_med',slot:'pack',name:'医療パック',desc:'医薬品の回復量2倍、自動回復',mods:{medMul:1,regen:.25}},
 {id:'drone_scan',slot:'drone',name:'探知ドローン',desc:'資源と遺跡の方向を表示',mods:{detector:1}},
 {id:'drone_gather',slot:'drone',name:'採集ドローン',desc:'採集量 +1',mods:{gather:1}},
 {id:'drone_light',slot:'drone',name:'照明ドローン',desc:'夜でも周囲が明るい、経験値+20%',mods:{light:1,xpMul:.2}},
];
const EQUIP_BY_ID=Object.fromEntries(EQUIPMENT.map(e=>[e.id,e]));
const SLOT_NAMES={suit:'スーツ',boots:'ブーツ',pack:'パック',drone:'ドローン'};

const NODE_TYPES={
 food:{name:'食用植物',inv:'food',color:'#ffb347'},
 water:{name:'水源',inv:'water',color:'#4da3ff'},
 med:{name:'薬草',inv:'med',color:'#7dff8a'},
 oxy:{name:'酸素結晶',inv:'oxy',color:'#3fd8ff'},
 metal:{name:'金属鉱脈',inv:'metal',color:'#c9d6e8'},
 elec:{name:'電子部品',inv:'elec',color:'#ffe28a'},
};
const INV_NAMES={food:'食料',water:'水',med:'医薬品',metal:'金属',elec:'電子部品',part:'信号部品',ration:'保存食'};

/* ---------- planet / map generation ---------- */
function rngOf(run){if(!run._rng)run._rng=mulberry(run.rngState||run.seed);return run._rng}
function rnd(run){const r=rngOf(run)();run.rngState=(run.rngState+0x6D2B79F5)>>>0;return r}
function ri(run,a,b){return a+Math.floor(rnd(run)*(b-a+1))}
function rf(run,a,b){return a+rnd(run)*(b-a)}
function pick(run,arr){return arr[Math.floor(rnd(run)*arr.length)]}
function shuffle(run,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(run)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function genPlanet(run,stage){
  const type=pick(run,PLANET_TYPES);
  const R=range=>Math.round(rf(run,range[0],range[1]));
  const p={
    name:pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99),
    type:type.id,typeName:type.name,pal:type.pal,decor:type.decor,hazardType:type.hazard,
    temp:R(type.temp),oxygen:R(type.oxy),food:R(type.food),water:R(type.water),
    gravity:Math.round(rf(run,type.grav[0],type.grav[1])*100)/100,
    toxicity:R(type.tox),radiation:R(type.rad),storm:R(type.storm),resource:R(type.resource),
    goal:Math.round((2400+stage*250+ri(run,0,600))/100)*100,
    seed:ri(run,1,999999),
  };
  p.hazard=Math.round(clamp((p.toxicity+p.radiation+p.storm)/3+Math.abs(p.temp-18)*.7+Math.max(0,16-p.oxygen)*1.6+(stage-1)*6,5,100));
  p.multiplier=Math.round((1+p.hazard/100)*100)/100;
  return p;
}
function planetWarnings(p){
  const w=[];
  if(p.oxygen<13)w.push('酸素が薄い。酸素結晶をこまめに回収すること');
  if(p.food<30)w.push('食物が乏しい。食用植物を見逃さないこと');
  if(p.water<30)w.push('水が少ない。水源の位置を覚えておくこと');
  if(p.temp<-10)w.push('極寒。体温が下がり続ける。焚き火と断熱が命綱');
  if(p.temp>38)w.push('高温。体温と水分の消耗が激しい');
  if(p.toxicity>55)w.push('大気毒性が高い。毒性霧に注意');
  if(p.radiation>55)w.push('放射線が強い。体力がじわじわ削られる');
  if(p.storm>55)w.push('嵐が多い。シェルターか洞窟に避難すること');
  if(p.gravity>1.25)w.push('重力が強い。ジャンプが低く、落下が速い');
  if(p.gravity<0.75)w.push('重力が弱い。高く跳べるが、落下はゆっくり');
  if(!w.length)w.push('比較的穏やかな惑星。資源を集めてビルドを育てやすい');
  return w;
}

const SEG_W=12;
function genMap(run){
  const p=run.planet,goal=p.goal;
  const segments=[];let h=0;
  for(let x=-60;x<goal+120;x+=SEG_W){
    const nearStart=x<60,nearGoal=x>goal-60;
    let gap=false;
    if(!nearStart&&!nearGoal&&rnd(run)<0.04)gap=true;
    if(!gap){
      const dh=nearStart||nearGoal?0:ri(run,-1,1)*(rnd(run)<.3?1.2:0.6);
      h=clamp(h+dh,-2,7);
    }
    const maxGap=Math.round(clamp(9.5/p.gravity,6,10));
    segments.push({x,w:SEG_W,h,gap,gapW:gap?ri(run,5,maxGap):0});
  }
  const segAt=x=>segments.find(s=>x>=s.x&&x<s.x+s.w)||null;
  const groundY=x=>{const s=segAt(x);if(!s)return null;
    if(s.gap){const gx=s.x+(s.w-(s.gapW||s.w))/2;if(x>=gx&&x<gx+(s.gapW||s.w))return null}
    return s.h};
  // platforms: upper route chains + gap bridges
  const platforms=[];
  for(let x=140;x<goal-80;x+=ri(run,170,300)){
    const base=groundY(x);if(base==null)continue;
    const n=ri(run,3,6);let px=x,py=base+3.4;
    for(let i=0;i<n;i++){
      platforms.push({x:px,y:py,w:ri(run,10,16),upper:true});
      px+=ri(run,13,19);py=clamp(py+rf(run,-1.1,1.4),base+2.6,base+7.5);
    }
  }
  segments.forEach(s=>{
    if(s.gap&&rnd(run)<.55)platforms.push({x:s.x-2,y:s.h+2.2,w:s.w+4,upper:false});
  });
  // hazards on ground
  const hazards=[];
  for(let x=180;x<goal-120;x+=ri(run,190,340)){
    const gy=groundY(x);if(gy==null)continue;
    const type=rnd(run)<.55?p.hazardType:pick(run,['pool','thorn','vent','rockfall']);
    hazards.push({x,w:type==='rockfall'?26:ri(run,7,11),type,seed:ri(run,1,9999)});
  }
  // resource nodes: guaranteed rotation so food/water/oxy never starve too long
  const nodes=[];let nid=0;
  const weights=[];
  const addW=(t,n)=>{for(let i=0;i<n;i++)weights.push(t)};
  addW('food',3+Math.round(p.food/25));addW('water',3+Math.round(p.water/25));
  addW('oxy',p.oxygen<14?5:3);addW('med',2);addW('metal',1+Math.round(p.resource/35));addW('elec',1+Math.round(p.resource/45));
  let cycle=shuffle(run,weights),ci=0;
  const nextType=()=>{if(ci>=cycle.length){cycle=shuffle(run,weights);ci=0}return cycle[ci++]};
  for(let x=70;x<goal-40;x+=ri(run,95,150)){
    const type=nextType();
    const onPlatform=platforms.length&&rnd(run)<.22;
    if(onPlatform){
      const cand=platforms.filter(pl=>Math.abs(pl.x-x)<160);
      if(cand.length){const pl=pick(run,cand);nodes.push({id:nid++,x:pl.x+pl.w/2,y:pl.y,type,taken:false,upper:true});continue}
    }
    let nx=x;let gy=groundY(nx);
    if(gy==null){nx+=SEG_W;gy=groundY(nx)}
    if(gy==null)continue;
    nodes.push({id:nid++,x:nx,y:gy,type,taken:false,upper:false});
  }
  // camps / ruins / signal parts
  const camps=[];
  for(let x=650;x<goal-200;x+=ri(run,600,800)){
    let cx=x;if(groundY(cx)==null)cx+=SEG_W;
    if(groundY(cx)!=null)camps.push({x:cx,fire:false,shelter:false,filter:false});
  }
  const ruins=[];
  for(let x=420;x<goal-150;x+=ri(run,550,850)){
    let rx=x;if(groundY(rx)==null)rx+=SEG_W;
    if(groundY(rx)!=null)ruins.push({x:rx,used:false});
  }
  const parts=[];
  for(let i=0;i<3;i++){
    const px=goal*(0.25+0.25*i)+ri(run,-120,120);
    const cand=platforms.filter(pl=>Math.abs(pl.x-px)<220);
    if(cand.length){const pl=pick(run,cand);parts.push({x:pl.x+pl.w/2,y:pl.y+1,taken:false})}
    else{const gy=groundY(px);if(gy!=null)parts.push({x:px,y:gy+1,taken:false})}
  }
  return {segments,platforms,hazards,nodes,camps,ruins,parts};
}
function groundAt(map,x){
  const s=map.segments.find(sg=>x>=sg.x&&x<sg.x+sg.w);
  if(!s)return null;
  if(s.gap){const gx=s.x+(s.w-(s.gapW||s.w))/2;if(x>=gx&&x<gx+(s.gapW||s.w))return null}
  return s.h;
}
function surfaceAt(map,x,feetY){
  // highest surface at x that is at or below feetY+0.6 (for landing/step)
  let best=groundAt(map,x);
  for(const pl of map.platforms){
    if(x>=pl.x&&x<=pl.x+pl.w&&pl.y<=feetY+0.6&&(best==null||pl.y>best))best=pl.y;
  }
  return best;
}

/* ---------- run state ---------- */
function newRun(seed,kitId){
  const kit=KITS.find(k=>k.id===kitId)||KITS[0];
  const run={v:5,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:1,kit:kit.id,
    phase:'play',popupSeen:false,elapsed:0,level:1,xp:0,skills:{},equip:{},
    inv:Object.assign({food:0,water:0,med:0,metal:0,elec:0,part:0,ration:0},kit.inv),
    stats:{gathered:0,ruins:0,crafted:0,levels:0,planetsCleared:0,maxDist:0},
    log:[],pendingChoice:null,ended:null,distMilestone:0,
    weather:{type:'clear',timer:0,nextIn:70,warned:false},
    player:null,planet:null,map:null};
  run.rngState=run.seed>>>0;
  setupPlanet(run,true);
  log(run,'不時着した。信号塔を目指して東へ進む。','warn');
  return run;
}
function setupPlanet(run,first){
  run.planet=genPlanet(run,run.stage);
  run.map=genMap(run);
  run.popupSeen=false;run.phase='play';run.pendingChoice=null;run.ended=null;
  run.elapsed=0;run.distMilestone=0;
  run.weather={type:'clear',timer:0,nextIn:ri(run,60,95),warned:false};
  const st=derivedStats(run);
  const prev=run.player;
  run.player={
    x:0,y:0,vx:0,vy:0,face:1,grounded:true,jumps:0,coyote:0,animT:0,
    hp:first?st.maxHp:clamp((prev?prev.hp:st.maxHp)+st.maxHp*.5,1,st.maxHp),
    oxy:st.maxOxy,hunger:first?92:clamp(prev?prev.hunger:92,45,100),
    thirst:first?92:clamp(prev?prev.thirst:92,45,100),
    temp:50,stamina:st.maxStamina,hurtCd:0,lastGroundX:0,gatherCd:0,
  };
  if(!first)log(run,'新たな惑星へ不時着した。信号塔まで'+run.planet.goal+'m。','warn');
}
function derivedStats(run){
  const kit=KITS.find(k=>k.id===run.kit)||KITS[0];
  const sk=id=>run.skills[id]||0;
  const mods=Object.assign({},kit.mods);
  Object.values(run.equip).forEach(id=>{
    const e=EQUIP_BY_ID[id];if(!e)return;
    Object.entries(e.mods).forEach(([k,v])=>{mods[k]=(mods[k]||0)+v});
  });
  return {
    maxHp:100+(mods.maxHp||0)+sk('maxhp')*25,
    maxOxy:100+(mods.maxOxy||0),
    maxStamina:100+sk('stamina')*40,
    speed:8.6*(1+sk('speed')*.12+(mods.speedMul||0)),
    sprintMul:1.35+sk('sprint')*.2,
    jumpVel:13.2*(1+sk('jump')*.15+(mods.jumpMul||0)),
    doubleJump:sk('double')>0,glide:sk('glide')>0,
    fallImmune:sk('fall')>0||!!mods.fallImmune,fallHalf:sk('fall')>0,
    oxyRate:Math.pow(.75,sk('oxy')),
    hungerRate:(mods.hungerRate||1)*Math.pow(.75,sk('hunger')),
    thirstRate:(mods.thirstRate||1)*Math.pow(.75,sk('thirst')),
    envResist:clamp((mods.envResist||0)+sk('temp')*.5,0,.92),
    hazardResist:clamp((mods.hazardResist||0)+sk('hazard')*.4,0,.9),
    toxResist:clamp(mods.toxResist||0,0,.9),
    gather:1+(mods.gather||0)+sk('gather'),
    carry:6+(mods.carry||0)+sk('carry')*4,
    regen:sk('regen')*.35+(mods.regen||0),
    detector:!!mods.detector||sk('detector')>0,
    xpMul:(1+sk('xp')*.4+(mods.xpMul||0)),
    craftDiscount:mods.craftDiscount||0,
    waterBonus:mods.waterBonus||0,
    medMul:1+(mods.medMul||0),
    light:!!mods.light,
    staminaRegen:16+sk('stamina')*8,
  };
}
function log(run,text,kind){
  run.log.push({t:Math.round(run.elapsed),text,kind:kind||'info'});
  if(run.log.length>60)run.log.splice(0,run.log.length-60);
}
function scoreOf(run){
  const dist=Math.round(clamp(run.player?run.player.x:0,0,run.planet.goal));
  const invValue=Object.entries(run.inv).reduce((s,[k,v])=>s+v*(k==='part'?400:k==='ration'?80:40),0);
  const parts=[
    ['到達距離',dist*4],
    ['惑星クリア',run.stats.planetsCleared*6000+(run.ended&&run.ended.type==='clear'?6000:0)],
    ['レベル',run.level*500],
    ['残存物資',invValue],
    ['遺跡・製作',(run.stats.ruins*600)+(run.stats.crafted*300)],
  ];
  const base=parts.reduce((s,p)=>s+p[1],0);
  const total=Math.round(base*run.planet.multiplier);
  return {parts,base,multiplier:run.planet.multiplier,total,dist};
}
function gainXP(run,n,why){
  const st=derivedStats(run);
  run.xp+=Math.round(n*st.xpMul);
  const need=()=>80+(run.level-1)*45;
  while(run.xp>=need()&&!run.pendingChoice){
    run.xp-=need();run.level++;run.stats.levels++;
    const options=shuffle(run,SKILLS).slice(0,3).map(s=>s.id);
    run.pendingChoice={type:'level',options};
    log(run,'レベル'+run.level+'。スキルを選べる。','good');
  }
}
function chooseSkill(run,id){
  if(!SKILL_BY_ID[id])return false;
  run.skills[id]=(run.skills[id]||0)+1;
  const st=derivedStats(run);
  if(id==='maxhp')run.player.hp=clamp(run.player.hp+25,0,st.maxHp);
  if(id==='stamina')run.player.stamina=st.maxStamina;
  log(run,'スキル取得: '+SKILL_BY_ID[id].name+'（'+SKILL_BY_ID[id].desc+'）','good');
  run.pendingChoice=null;
  // chained level-ups
  const need=80+(run.level-1)*45;
  if(run.xp>=need){run.xp-=need;run.level++;run.stats.levels++;
    run.pendingChoice={type:'level',options:shuffle(run,SKILLS).slice(0,3).map(s=>s.id)}}
  return true;
}
function chooseEquip(run,id){
  const e=EQUIP_BY_ID[id];if(!e)return false;
  run.equip[e.slot]=id;
  log(run,'装備入手: '+e.name+'（'+e.desc+'）','good');
  run.pendingChoice=null;
  return true;
}
function hurt(run,amount,cause){
  const p=run.player;if(run.ended||amount<=0)return;
  p.hp-=amount;
  if(p.hp<=0){p.hp=0;run.ended={type:'dead',cause};run.phase='ended';
    log(run,'力尽きた。'+cause,'err')}
}

/* ---------- interactions ---------- */
function nearestNode(run){
  const p=run.player;let best=null,bd=3.2;
  for(const n of run.map.nodes){
    if(n.taken)continue;
    const d=Math.abs(n.x-p.x)+Math.abs(n.y-p.y)*.7;
    if(d<bd){bd=d;best=n}
  }
  return best;
}
function nearestCamp(run){
  const p=run.player;
  return run.map.camps.find(c=>Math.abs(c.x-p.x)<4&&Math.abs((groundAt(run.map,c.x)||0)-p.y)<3)||null;
}
function nearestRuin(run){
  const p=run.player;
  return run.map.ruins.find(r=>!r.used&&Math.abs(r.x-p.x)<4&&Math.abs((groundAt(run.map,r.x)||0)-p.y)<3.5)||null;
}
function gather(run,node){
  const st=derivedStats(run),p=run.player,planet=run.planet;
  node.taken=true;run.stats.gathered++;
  if(node.type==='oxy'){
    const amt=55;const before=p.oxy;p.oxy=clamp(p.oxy+amt,0,st.maxOxy);
    log(run,'酸素結晶で酸素を補給した（+'+Math.round(p.oxy-before)+'）。','good');
  }else{
    const key=NODE_TYPES[node.type].inv;
    let amt=st.gather;
    if(key==='food'&&planet.food>65)amt+=1;
    if(key==='water')amt+=st.waterBonus+(planet.water>70?1:0);
    if((key==='metal'||key==='elec')&&planet.resource>70)amt+=1;
    const room=Math.max(0,st.carry-(run.inv[key]||0));
    const got=Math.min(amt,room);
    run.inv[key]=(run.inv[key]||0)+got;
    log(run,NODE_TYPES[node.type].name+'から'+INV_NAMES[key]+'+'+got+(got<amt?'（持ち物上限）':'')+'。',got?'good':'warn');
  }
  gainXP(run,8,'採集');
  return true;
}
function eat(run){
  const p=run.player;
  if(run.inv.ration>0&&p.hunger<55){run.inv.ration--;p.hunger=clamp(p.hunger+62,0,100);
    p.hp=clamp(p.hp+12,0,derivedStats(run).maxHp);log(run,'保存食を食べた。','info');return true}
  if(run.inv.food<=0)return false;
  run.inv.food--;p.hunger=clamp(p.hunger+38,0,100);log(run,'食料を食べた。','info');return true;
}
function drink(run){
  const p=run.player;if(run.inv.water<=0)return false;
  run.inv.water--;p.thirst=clamp(p.thirst+40,0,100);log(run,'水を飲んだ。','info');return true;
}
function useMed(run){
  const p=run.player,st=derivedStats(run);if(run.inv.med<=0)return false;
  run.inv.med--;p.hp=clamp(p.hp+30*st.medMul,0,st.maxHp);log(run,'医薬品を使った。','good');return true;
}
const CRAFTS=[
 {id:'fire',name:'焚き火',cost:{metal:1},desc:'このキャンプで体温が回復し、体力も少し戻る'},
 {id:'shelter',name:'簡易シェルター',cost:{metal:2},desc:'このキャンプで嵐・毒性霧を回避できる'},
 {id:'filter',name:'酸素フィルター',cost:{metal:1,elec:1},desc:'このキャンプで酸素が回復する'},
 {id:'ration',name:'保存食を作る',cost:{food:2},desc:'食料2→保存食1（満腹+62、体力+12）'},
 {id:'medkit',name:'医薬品を作る',cost:{food:1,elec:1},desc:'食料1+電子部品1→医薬品1'},
];
function craftCost(run,craft){
  const st=derivedStats(run);const cost={};
  Object.entries(craft.cost).forEach(([k,v])=>{
    cost[k]=Math.max(k==='food'?v:0,v-(k==='metal'||k==='elec'?st.craftDiscount:0));
    if(cost[k]<=0)delete cost[k];
  });
  return cost;
}
function doCraft(run,camp,craftId){
  const craft=CRAFTS.find(c=>c.id===craftId);if(!craft||!camp)return false;
  if((craftId==='fire'&&camp.fire)||(craftId==='shelter'&&camp.shelter)||(craftId==='filter'&&camp.filter))return false;
  const cost=craftCost(run,craft);
  if(!Object.entries(cost).every(([k,v])=>(run.inv[k]||0)>=v))return false;
  Object.entries(cost).forEach(([k,v])=>run.inv[k]-=v);
  if(craftId==='fire')camp.fire=true;
  else if(craftId==='shelter')camp.shelter=true;
  else if(craftId==='filter')camp.filter=true;
  else if(craftId==='ration')run.inv.ration++;
  else if(craftId==='medkit')run.inv.med++;
  run.stats.crafted++;
  log(run,craft.name+'を製作した。','good');
  gainXP(run,15,'製作');
  return true;
}
function craftEquip(run,camp,equipId){
  const e=EQUIP_BY_ID[equipId];if(!e||!camp)return false;
  if(run.equip[e.slot]===equipId)return false;
  const st=derivedStats(run);
  const cost={metal:Math.max(0,2-st.craftDiscount),elec:Math.max(0,2-st.craftDiscount)};
  if(run.inv.metal<cost.metal||run.inv.elec<cost.elec)return false;
  run.inv.metal-=cost.metal;run.inv.elec-=cost.elec;
  run.equip[e.slot]=equipId;run.stats.crafted++;
  log(run,e.name+'を製作して装備した。','good');
  gainXP(run,20,'装備製作');
  return true;
}
function openRuin(run,ruin){
  ruin.used=true;run.stats.ruins++;
  const pool=EQUIPMENT.filter(e=>run.equip[e.slot]!==e.id);
  const options=shuffle(run,pool).slice(0,3).map(e=>e.id);
  run.pendingChoice={type:'equip',options};
  log(run,'遺跡で装備を見つけた。','good');
  gainXP(run,40,'遺跡');
}

/* ---------- simulation update ---------- */
const WEATHER_NAMES={clear:'晴天',storm:'嵐',cold:'寒波',heat:'熱波',toxic:'毒性霧'};
function updateWeather(run,dt){
  const w=run.weather,p=run.planet;
  if(w.type==='clear'){
    w.nextIn-=dt;
    if(w.nextIn<12&&!w.warned){w.warned=true;
      const kinds=['storm','toxic'];
      if(p.temp<8)kinds.push('cold','cold');
      if(p.temp>26)kinds.push('heat','heat');
      if(p.storm>55)kinds.push('storm');
      w.pending=pick(run,kinds);
      log(run,WEATHER_NAMES[w.pending]+'が近づいている。','warn');
    }
    if(w.nextIn<=0){w.type=w.pending||'storm';w.timer=rf(run,22,34);w.warned=false;
      log(run,WEATHER_NAMES[w.type]+'が発生した。','err')}
  }else{
    w.timer-=dt;
    if(w.timer<=0){w.type='clear';w.nextIn=rf(run,55,95)*(1.25-p.storm/160);
      log(run,'天候が回復した。','info')}
  }
}
function atShelter(run){
  const camp=nearestCamp(run);
  return !!(camp&&camp.shelter);
}
function update(run,dt,input){
  if(run.ended||run.pendingChoice||!run.popupSeen)return;
  const p=run.player,planet=run.planet,map=run.map,st=derivedStats(run);
  run.elapsed+=dt;
  updateWeather(run,dt);
  const weather=run.weather.type;
  const sheltered=atShelter(run);
  const camp=nearestCamp(run);

  /* movement */
  const move=(input.right?1:0)-(input.left?1:0);
  const sprinting=move!==0&&input.sprint&&p.stamina>1;
  let speed=st.speed*(sprinting?st.sprintMul:1);
  if(weather==='storm'&&!sheltered)speed*=.72;
  if(p.hunger<=0||p.thirst<=0)speed*=.75;
  if(sprinting)p.stamina=clamp(p.stamina-22*dt,0,st.maxStamina);
  else p.stamina=clamp(p.stamina+st.staminaRegen*dt,0,st.maxStamina);
  if(move!==0)p.face=move;
  const targetVx=move*speed;
  const accel=p.grounded?42:26;
  p.vx+=clamp(targetVx-p.vx,-accel*dt,accel*dt);
  if(Math.abs(p.vx)<.05&&move===0)p.vx=0;

  const grav=20*planet.gravity;
  if(p.grounded)p.coyote=.12;else p.coyote-=dt;
  if(input.jumpPressed){
    if(p.grounded||p.coyote>0){
      p.vy=st.jumpVel;p.grounded=false;p.jumps=1;p.coyote=0;
    }else if(st.doubleJump&&p.jumps<2){
      p.vy=st.jumpVel*.88;p.jumps=2;
    }
  }
  if(!p.grounded){
    let g=grav;
    if(st.glide&&input.jump&&p.vy<0)g=grav*.22;
    else if(input.jump&&p.vy>0)g=grav*.72;
    p.vy-=g*dt;
    p.vy=Math.max(p.vy,-26);
  }

  const prevY=p.y,prevX=p.x;
  p.x+=p.vx*dt;
  p.x=clamp(p.x,-30,planet.goal+40);
  // wall / step handling
  const surfHere=surfaceAt(map,p.x,p.y);
  if(p.grounded){
    if(surfHere==null){p.grounded=false;p.vy=Math.min(p.vy,0)}
    else if(surfHere>p.y+1.45){p.x=prevX;p.vx=0}
    else p.y=surfHere;
  }
  if(!p.grounded){
    p.y+=p.vy*dt;
    if(p.vy<=0){
      const surf=surfaceAt(map,p.x,prevY);
      if(surf!=null&&prevY>=surf-.01&&p.y<=surf){
        const fallSpeed=-p.vy;
        p.y=surf;p.grounded=true;p.jumps=0;
        if(fallSpeed>17&&!st.fallImmune){
          const dmg=(fallSpeed-17)*1.1;
          hurt(run,dmg,'落下の衝撃');
          log(run,'落下で傷を負った（体力-'+Math.round(dmg)+'）。','warn');
        }
        p.vy=0;
      }
    }
    if(p.y<-7){
      const dmg=st.fallHalf?3:6;
      hurt(run,dmg,'穴への落下');
      if(!run.ended){
        p.x=p.lastGroundX;p.y=(groundAt(map,p.x)??0);p.vx=0;p.vy=0;p.grounded=true;p.jumps=0;
        log(run,'穴に落ちたが這い上がった（体力-'+dmg+'）。','warn');
      }
    }
  }
  if(p.grounded&&groundAt(map,p.x)!=null)p.lastGroundX=p.x;
  if(p.grounded&&Math.abs(p.vx)>.5)p.animT+=dt*Math.abs(p.vx)*1.15;
  p.hurtCd-=dt;p.gatherCd-=dt;

  /* hazards */
  let inHazard=null;
  if(p.grounded){
    for(const hz of map.hazards){
      if(p.x>=hz.x&&p.x<=hz.x+hz.w){inHazard=hz;break}
    }
  }
  if(inHazard){
    const resist=1-st.hazardResist;
    if(inHazard.type==='pool'){hurt(run,7*resist*dt,'危険な液体');p.vx*=(1-1.6*dt)}
    else if(inHazard.type==='thorn'){hurt(run,4.5*resist*dt,'棘植物');p.vx*=(1-1.2*dt)}
    else if(inHazard.type==='vent'){p.oxy=clamp(p.oxy-6*dt,0,st.maxOxy);hurt(run,2.5*resist*dt,'毒性ガス')}
    else if(inHazard.type==='rockfall'&&p.hurtCd<=0&&hash2(inHazard.seed,Math.floor(run.elapsed*1.4))<.16){
      hurt(run,9*resist,'落石');p.hurtCd=1.2;log(run,'落石に当たった。','warn');
    }
  }

  /* survival */
  const moving=Math.abs(p.vx)>1;
  const exert=moving?1.18:0.82;
  p.hunger=clamp(p.hunger-0.42*st.hungerRate*exert*dt,0,100);
  p.thirst=clamp(p.thirst-0.50*st.thirstRate*exert*dt*(planet.temp>36?1.25:1),0,100);
  let oxyDrain=(0.16+Math.max(0,19-planet.oxygen)*0.026)*st.oxyRate*exert;
  if(planet.oxygen>=25)oxyDrain=-0.25;
  if(camp&&camp.filter)oxyDrain=-4;
  p.oxy=clamp(p.oxy-oxyDrain*dt,0,st.maxOxy);
  // body temperature: 50 comfortable
  let envTemp=50+(planet.temp-18)*0.85;
  if(weather==='cold')envTemp-=26;
  if(weather==='heat')envTemp+=26;
  if(weather==='storm')envTemp-=8;
  const nightFrac=((run.elapsed%240)/240);
  if(nightFrac>.55&&nightFrac<.95)envTemp-=7;
  if(camp&&camp.fire)envTemp=50;
  else if(sheltered)envTemp=50+(envTemp-50)*.35;
  const tempRate=0.55*(1-st.envResist)*(camp&&camp.fire?4:1);
  p.temp+=clamp(envTemp-p.temp,-tempRate*dt*3,tempRate*dt*3);
  p.temp=clamp(p.temp,0,100);
  if(p.hunger<=0)hurt(run,1.15*dt,'飢餓');
  if(p.thirst<=0)hurt(run,1.45*dt,'脱水');
  if(p.oxy<=0)hurt(run,2.0*dt,'酸素不足');
  if(p.temp<18)hurt(run,(18-p.temp)*.030*dt,'低体温');
  if(p.temp>82)hurt(run,(p.temp-82)*.030*dt,'熱中症');
  if(planet.radiation>60)hurt(run,(planet.radiation-60)*.007*(1-st.hazardResist)*dt,'放射線');
  if(weather==='storm'&&!sheltered)hurt(run,1.1*(1-st.hazardResist)*dt,'嵐');
  if(weather==='toxic'&&!sheltered)hurt(run,1.0*(1-st.toxResist)*(1-st.hazardResist)*dt,'毒性霧');
  if(st.regen>0&&p.hunger>15&&p.thirst>15)p.hp=clamp(p.hp+st.regen*dt,0,st.maxHp);
  if(camp&&camp.fire)p.hp=clamp(p.hp+.7*dt,0,st.maxHp);

  /* distance milestones / parts / goal */
  const dist=Math.floor(clamp(p.x,0,planet.goal));
  if(dist>run.stats.maxDist)run.stats.maxDist=dist;
  const milestone=Math.floor(dist/250);
  if(milestone>run.distMilestone){run.distMilestone=milestone;gainXP(run,25,'距離')}
  for(const part of map.parts){
    if(!part.taken&&Math.abs(part.x-p.x)<2&&Math.abs(part.y-p.y)<2.4){
      part.taken=true;run.inv.part++;
      log(run,'信号部品を回収した（'+run.inv.part+'/3）。','good');
      gainXP(run,30,'信号部品');
    }
  }
  if(p.x>=planet.goal&&!run.ended){
    run.ended={type:'clear',cause:'信号塔に到達した'};run.phase='ended';
    log(run,'信号塔に到達した。救助信号を送信できる。','good');
  }
}

/* ---------- autoplay balance simulation ---------- */
function simulate(seed,policy){
  const kitId=policy.kit||pick(mulberry(seed),KITS).id;
  const run=newRun(seed,kitId);
  run.popupSeen=true;
  const dt=.1;let t=0;let stuckT=0,lastX=0;
  const skillPref=policy.skills||['oxy','hunger','thirst','gather','speed','temp','hazard','regen','carry','jump','double','detector'];
  while(!run.ended&&t<900){
    if(run.pendingChoice){
      if(run.pendingChoice.type==='level'){
        const opts=run.pendingChoice.options;
        const chosen=skillPref.find(id=>opts.includes(id))||opts[0];
        chooseSkill(run,chosen);
      }else{
        chooseEquip(run,run.pendingChoice.options[0]);
      }
      continue;
    }
    const p=run.player,planet=run.planet,st=derivedStats(run);
    const input={left:false,right:true,jump:false,jumpPressed:false,sprint:policy.sprint&&p.stamina>30};
    if(policy.eat!==false){
      if(p.hunger<38)eat(run);
      if(p.thirst<38)drink(run);
      if(p.hp<42)useMed(run);
    }
    // gather nearby node if useful
    if(policy.gather!==false&&p.gatherCd<=0){
      const node=nearestNode(run);
      if(node){
        const useful=node.type==='oxy'?p.oxy<st.maxOxy-18:
          (run.inv[NODE_TYPES[node.type].inv]||0)<st.carry;
        if(useful&&Math.abs(node.x-p.x)<2.4&&Math.abs(node.y-p.y)<2){
          gather(run,node);p.gatherCd=policy.gatherDelay||0.7;
          input.right=false;
        }
      }
    }
    const ruin=nearestRuin(run);
    if(ruin&&policy.gather!==false)openRuin(run,ruin);
    const camp=nearestCamp(run);
    if(camp&&policy.craft!==false&&!camp._simDone){
      camp._simDone=true;
      if(planet.temp<2)doCraft(run,camp,'fire');
      if(planet.storm>50||planet.toxicity>55)doCraft(run,camp,'shelter');
      if(planet.oxygen<13)doCraft(run,camp,'filter');
    }
    // jump decisions
    if(p.grounded){
      const aheadX=p.x+2.2;
      const aheadSurf=surfaceAt(run.map,aheadX,p.y+3);
      const gapAhead=groundAt(run.map,p.x+1.6)==null&&surfaceAt(run.map,p.x+1.6,p.y+.6)==null;
      const wallAhead=aheadSurf!=null&&aheadSurf>p.y+1.45;
      const hazardAhead=run.map.hazards.some(hz=>hz.type!=='rockfall'&&p.x+1.8>=hz.x&&p.x<hz.x);
      const nodeAbove=policy.gather!==false&&run.map.nodes.some(n=>!n.taken&&n.upper&&Math.abs(n.x-p.x)<3&&n.y>p.y+2);
      if(gapAhead||wallAhead||hazardAhead||nodeAbove){input.jump=true;input.jumpPressed=true}
    }else if(policy.gather!==false&&derivedStats(run).doubleJump&&p.jumps===1&&p.vy<1){
      const aheadSurf=surfaceAt(run.map,p.x+4,p.y+3);
      if(aheadSurf==null||aheadSurf>p.y+1.6){input.jump=true;input.jumpPressed=true}
    }
    update(run,dt,input);
    t+=dt;
    if(Math.abs(p.x-lastX)<.01&&p.grounded){stuckT+=dt;
      if(stuckT>2.5){ // nudge like a player retrying
        p.x+=3;p.y=(surfaceAt(run.map,p.x,p.y+4)??p.y);stuckT=0;
      }
    }else stuckT=0;
    lastX=p.x;
  }
  return {clear:!!(run.ended&&run.ended.type==='clear'),dist:Math.round(run.stats.maxDist),
    goal:run.planet.goal,time:Math.round(t),hp:Math.round(run.player.hp),level:run.level,
    cause:run.ended?run.ended.cause:'timeout',planet:run.planet.typeName};
}

/* ---------- browser UI ---------- */
if(typeof document!=='undefined'){
const app=document.getElementById('app');
let save={best:0,run:null,oldNotice:false};
let screen='title'; // title | kit | game
let modal=null; // popup | planet | level | equip | craft | build | pause | clear | over
let input={left:false,right:false,jump:false,jumpPressed:false,sprint:false};
let rafId=null,lastTs=0,saveTimer=0,camX=0,camY=0;
let pendingKit=null;

function loadSave(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(raw){const data=JSON.parse(raw);
      if(data&&typeof data==='object'){save.best=data.best||0;save.run=data.run||null;save.oldNotice=!!data.oldNotice}}
  }catch(e){save={best:0,run:null,oldNotice:false}}
  // inherit best from old versions, discard old runs
  let oldBest=0,hadOld=false;
  for(const key of OLD_KEYS){
    try{const raw=localStorage.getItem(key);if(!raw)continue;hadOld=true;
      const data=JSON.parse(raw);if(data&&data.best)oldBest=Math.max(oldBest,data.best);
    }catch(e){hadOld=true}
  }
  if(oldBest>save.best)save.best=oldBest;
  if(hadOld&&!save.oldNotice)save.oldNotice=true;
  if(save.run&&(!save.run.planet||!save.run.map||!save.run.player))save.run=null;
}
function persist(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({best:save.best,run:save.run,oldNotice:save.oldNotice}))}catch(e){}
}
function run(){return save.run}
function fmtTime(sec){const m=Math.floor(sec/60),s=Math.floor(sec%60);return m+':'+String(s).padStart(2,'0')}

function renderTitle(){
  screen='title';modal=null;stopLoop();
  const r=run();
  app.innerHTML=
  '<div class="title-wrap">'+
    '<h1 class="game-title">RETURN WINDOW</h1>'+
    '<p class="title-sub">一人で信号塔まで生き延びろ</p>'+
    (save.best?'<div class="title-best">BEST '+save.best.toLocaleString()+'</div>':'')+
    (save.oldNotice&&!r?'<div class="notice">旧バージョンの進行中データは仕様変更のため破棄されました。自己ベストは保持されています。</div>':'')+
    '<div class="title-actions">'+
      (r&&!r.ended?'<button class="btn primary" id="btnContinue">続きから（'+esc(r.planet.name)+' / '+Math.round(clamp(r.player.x,0,r.planet.goal))+'m）</button>':'')+
      '<button class="btn '+(r&&!r.ended?'':'primary')+'" id="btnNew">新規開始</button>'+
    '</div>'+
  '</div>';
  const bc=document.getElementById('btnContinue');
  if(bc)bc.onclick=()=>{screen='game';renderGame();startLoop();
    if(!r.popupSeen)openModal('popup');
    else if(r.pendingChoice)openModal(r.pendingChoice.type==='level'?'level':'equip')};
  document.getElementById('btnNew').onclick=renderKit;
}
function renderKit(){
  screen='kit';stopLoop();
  app.innerHTML='<h2 class="screen-head">キット選択</h2><p class="screen-sub">持ち出せる装備は1つだけ</p>'+
    '<div class="kit-grid">'+KITS.map(k=>
      '<button class="kit-card frame" data-kit="'+k.id+'">'+
      '<span class="kit-name">'+k.name+'</span>'+
      '<span class="kit-desc">'+k.desc+'</span>'+
      '<span class="kit-stats">'+k.stats+'</span></button>').join('')+'</div>';
  app.querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{
    pendingKit=b.dataset.kit;
    save.run=newRun(null,pendingKit);save.oldNotice=false;persist();
    screen='game';renderGame();startLoop();openModal('popup');
  });
}

function barHTML(id,label){
  return '<div class="bar-box frame" id="bar-'+id+'"><div class="bar-label"><span>'+label+'</span><b id="barv-'+id+'">-</b></div>'+
    '<div class="bar-track"><div class="bar-fill '+id+'" id="barf-'+id+'"></div></div></div>';
}
function renderGame(){
  const r=run();if(!r){renderTitle();return}
  app.innerHTML=
  '<div class="game-wrap">'+
    '<div class="hud frame">'+
      '<span class="planet-name">'+esc(r.planet.name)+'</span>'+
      '<span class="dist" id="hudDist">0m / '+r.planet.goal+'m</span>'+
      '<span class="dist" id="hudLevel">Lv'+r.level+'</span>'+
      '<span class="dist" id="hudTime">0:00</span>'+
      '<span class="spacer"></span>'+
      '<button class="btn small" id="btnPlanet">惑星情報</button>'+
      '<button class="btn small" id="btnBuild">ビルド</button>'+
      '<button class="btn small" id="btnPause">一時停止</button>'+
    '</div>'+
    '<div class="bars">'+barHTML('hp','体力')+barHTML('oxy','酸素')+barHTML('food','満腹')+barHTML('water','水分')+barHTML('temp','体温')+'</div>'+
    '<div class="progress"><div class="progress-fill" id="progFill"></div><span id="progText"></span></div>'+
    '<div class="stage"><canvas id="gameCanvas"></canvas>'+
      '<div class="weather-tag" id="weatherTag" style="display:none"></div>'+
      '<div class="prompt" id="prompt" style="display:none"></div>'+
      '<div class="log" id="logBox"><div class="log-head">LOG</div><div id="logLines"></div></div>'+
    '</div>'+
    '<div class="inv-row" id="invRow"></div>'+
    '<div class="controls">'+
      '<div class="ctrl-group">'+
        '<button class="ctrl-btn" data-ctl="left">◀</button>'+
        '<button class="ctrl-btn" data-ctl="right">▶</button>'+
      '</div>'+
      '<div class="ctrl-group">'+
        '<button class="ctrl-btn wide" data-ctl="action">採集</button>'+
        '<button class="ctrl-btn wide" data-ctl="jump">ジャンプ</button>'+
      '</div>'+
    '</div>'+
    '<div class="keys-hint">左右キー/AD 移動 ・ Space ジャンプ ・ Shift ダッシュ ・ E 採集/調べる ・ 1 食べる ・ 2 飲む ・ 3 医薬品 ・ B ビルド</div>'+
  '</div><div id="modalRoot"></div>';
  document.getElementById('btnPlanet').onclick=()=>openModal('planet');
  document.getElementById('btnBuild').onclick=()=>openModal('build');
  document.getElementById('btnPause').onclick=()=>openModal('pause');
  bindControls();
  resizeCanvas();
  updateHUD(true);
}
function bindControls(){
  app.querySelectorAll('[data-ctl]').forEach(btn=>{
    const ctl=btn.dataset.ctl;
    const on=e=>{e.preventDefault();btn.classList.add('on');
      if(ctl==='left')input.left=true;
      else if(ctl==='right')input.right=true;
      else if(ctl==='jump'){if(!input.jump)input.jumpPressed=true;input.jump=true}
      else if(ctl==='action')doAction();
    };
    const off=e=>{e.preventDefault();btn.classList.remove('on');
      if(ctl==='left')input.left=false;
      else if(ctl==='right')input.right=false;
      else if(ctl==='jump')input.jump=false;
    };
    btn.addEventListener('pointerdown',on);
    btn.addEventListener('pointerup',off);
    btn.addEventListener('pointerleave',off);
    btn.addEventListener('pointercancel',off);
    btn.addEventListener('contextmenu',e=>e.preventDefault());
  });
}
document.addEventListener('keydown',e=>{
  if(screen!=='game')return;
  const k=e.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup',' '].includes(k))e.preventDefault();
  if(k==='arrowleft'||k==='a')input.left=true;
  else if(k==='arrowright'||k==='d')input.right=true;
  else if(k===' '||k==='arrowup'||k==='w'){if(!input.jump)input.jumpPressed=true;input.jump=true}
  else if(k==='shift')input.sprint=true;
  else if(e.repeat)return;
  else if(k==='e')doAction();
  else if(k==='1'){if(run()&&eat(run()))updateHUD(true)}
  else if(k==='2'){if(run()&&drink(run()))updateHUD(true)}
  else if(k==='3'){if(run()&&useMed(run()))updateHUD(true)}
  else if(k==='b')openModal(modal==='build'?null:'build');
  else if(k==='escape')openModal(modal?null:'pause');
});
document.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')input.left=false;
  else if(k==='arrowright'||k==='d')input.right=false;
  else if(k===' '||k==='arrowup'||k==='w')input.jump=false;
  else if(k==='shift')input.sprint=false;
});
function doAction(){
  const r=run();if(!r||modal||r.ended||r.pendingChoice)return;
  const ruin=nearestRuin(r);
  if(ruin){openRuin(r,ruin);persist();updateHUD(true);
    if(r.pendingChoice)openModal('equip');return}
  const camp=nearestCamp(r);
  const node=nearestNode(r);
  if(node&&(!camp||Math.abs(node.x-r.player.x)<2.4)){
    if(r.player.gatherCd<=0){gather(r,node);r.player.gatherCd=.45;persist();updateHUD(true);
      if(r.pendingChoice)openModal('level')}
    return;
  }
  if(camp)openModal('craft');
}
function promptText(r){
  if(modal||r.ended)return '';
  if(nearestRuin(r))return '遺跡を調べる（E / 採集）';
  const node=nearestNode(r);
  if(node&&Math.abs(node.x-r.player.x)<2.6)return NODE_TYPES[node.type].name+'を採集（E / 採集）';
  if(nearestCamp(r))return 'キャンプで製作（E / 採集）';
  return '';
}
function updateHUD(force){
  const r=run();if(!r||screen!=='game')return;
  const p=r.player,st=derivedStats(r);
  const setBar=(id,val,max,low)=>{
    const f=document.getElementById('barf-'+id),v=document.getElementById('barv-'+id),box=document.getElementById('bar-'+id);
    if(!f)return;
    f.style.transform='scaleX('+clamp(val/max,0,1)+')';
    v.textContent=Math.round(val);
    box.classList.toggle('low',!!low);
  };
  setBar('hp',p.hp,st.maxHp,p.hp<30);
  setBar('oxy',p.oxy,st.maxOxy,p.oxy<25);
  setBar('food',p.hunger,100,p.hunger<25);
  setBar('water',p.thirst,100,p.thirst<25);
  setBar('temp',p.temp,100,p.temp<22||p.temp>78);
  const dist=Math.round(clamp(p.x,0,r.planet.goal));
  const hd=document.getElementById('hudDist');if(hd)hd.textContent=dist+'m / '+r.planet.goal+'m';
  const hl=document.getElementById('hudLevel');if(hl)hl.textContent='Lv'+r.level+' XP'+r.xp;
  const ht=document.getElementById('hudTime');if(ht)ht.textContent=fmtTime(r.elapsed);
  const pf=document.getElementById('progFill');if(pf)pf.style.width=(dist/r.planet.goal*100)+'%';
  const pt=document.getElementById('progText');if(pt)pt.textContent='信号塔まであと'+(r.planet.goal-dist)+'m';
  const wt=document.getElementById('weatherTag');
  if(wt){
    if(r.weather.type!=='clear'){wt.style.display='';wt.textContent=WEATHER_NAMES[r.weather.type]+' '+Math.ceil(r.weather.timer)+'s'}
    else if(r.weather.warned&&r.weather.pending){wt.style.display='';wt.textContent=WEATHER_NAMES[r.weather.pending]+'接近中'}
    else wt.style.display='none';
  }
  const pr=document.getElementById('prompt');
  if(pr){const t=promptText(r);pr.style.display=t?'':'none';pr.textContent=t}
  const inv=document.getElementById('invRow');
  if(inv){
    const chip=(key,label,btn,fn)=>'<span class="inv-chip">'+label+' <b>'+(r.inv[key]||0)+'</b>'+
      (btn?'<button data-inv="'+fn+'">'+btn+'</button>':'')+'</span>';
    inv.innerHTML=
      chip('food','食料','食べる','eat')+chip('ration','保存食',null)+
      chip('water','水','飲む','drink')+chip('med','医薬品','使う','med')+
      chip('metal','金属',null)+chip('elec','電子部品',null)+chip('part','信号部品',null)+
      '<span class="inv-chip">上限 <b>'+st.carry+'</b></span>';
    inv.querySelectorAll('[data-inv]').forEach(b=>b.onclick=()=>{
      const fn=b.dataset.inv;
      if(fn==='eat')eat(r);else if(fn==='drink')drink(r);else if(fn==='med')useMed(r);
      persist();updateHUD(true);
    });
  }
  const ll=document.getElementById('logLines');
  if(ll)ll.innerHTML=r.log.slice(-4).map(l=>'<div class="'+l.kind+'">['+fmtTime(l.t)+'] '+esc(l.text)+'</div>').join('');
}

/* ---------- canvas rendering ---------- */
let canvas=null,ctx=null,canvasCssW=960,canvasDpr=1;
function resizeCanvas(){
  canvas=document.getElementById('gameCanvas');if(!canvas)return;
  ctx=canvas.getContext('2d');
  const rect=canvas.getBoundingClientRect();
  canvasCssW=rect.width;canvasDpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.max(320,Math.round(rect.width*canvasDpr));
  canvas.height=Math.max(240,Math.round(rect.height*canvasDpr));
}
window.addEventListener('resize',()=>{if(screen==='game')resizeCanvas()});
function drawScene(){
  const r=run();if(!r||!canvas||!ctx)return;
  const W=canvas.width,H=canvas.height;
  const pal=r.planet.pal,p=r.player,map=r.map;
  const scale=clamp(canvasCssW/38,8,24)*canvasDpr; // px per meter
  const viewW=W/scale;
  const targetCamX=clamp(p.x-viewW*.38,-40,r.planet.goal+60-viewW);
  camX+=(targetCamX-camX)*.12;
  const targetCamY=p.y;
  camY+=(targetCamY-camY)*.08;
  const groundScreenY=H*.72;
  const X=wx=>(wx-camX)*scale;
  const Y=wy=>groundScreenY-(wy-camY)*scale;
  // sky
  const grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,pal.sky1);grad.addColorStop(.65,pal.sky2);grad.addColorStop(1,pal.far);
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  // stars
  ctx.fillStyle='#cfeaff';
  for(let i=0;i<90;i++){
    const sx=((hash2(i,7)*1600-camX*scale*.05)%W+W)%W;
    const sy=hash2(i,13)*H*.55;
    const s=hash2(i,29)>.85?3:2;
    ctx.globalAlpha=.35+hash2(i,41)*.65;
    ctx.fillRect(sx,sy,s,s);
  }
  ctx.globalAlpha=1;
  // big planet in sky
  const px=W*.78-(camX*scale*.02)%(W*.3),py=H*.2,pr=Math.min(W,H)*.13;
  ctx.fillStyle=pal.planet;ctx.beginPath();ctx.arc(px,py,pr,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=pal.planet2;
  for(let i=0;i<5;i++){
    const a=hash2(i,r.planet.seed)*Math.PI*2,d=hash2(i,r.planet.seed+3)*pr*.65;
    ctx.beginPath();ctx.arc(px+Math.cos(a)*d,py+Math.sin(a)*d,pr*(.12+hash2(i,5)*.16),0,Math.PI*2);ctx.fill();
  }
  ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(px,py,pr*1.55,pr*.34,-.25,0,Math.PI*2);ctx.stroke();
  // mountain layers
  const layer=(par,color,base,amp,seed)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,H);
    for(let sx=0;sx<=W;sx+=14){
      const wx=(sx+camX*scale*par)/scale;
      const hgt=base+Math.sin(wx*.021+seed)*amp+Math.sin(wx*.007+seed*2)*amp*.8+Math.abs(Math.sin(wx*.11+seed*3))*amp*.55;
      ctx.lineTo(sx,H-hgt*scale);
    }
    ctx.lineTo(W,H);ctx.closePath();ctx.fill();
  };
  ctx.globalAlpha=.7;layer(.25,pal.mid,10.5,3,3);ctx.globalAlpha=1;
  ctx.globalAlpha=.55;layer(.5,pal.ground,6.8,2,9);ctx.globalAlpha=1;
  // terrain
  for(const seg of map.segments){
    const sx=X(seg.x);if(sx+seg.w*scale<0||sx>W)continue;
    if(seg.gap){
      const gw=(seg.gapW||seg.w)*scale,gx=sx+(seg.w*scale-gw)/2;
      ctx.fillStyle=pal.ground2;ctx.fillRect(sx,Y(seg.h),seg.w*scale+1,H-Y(seg.h));
      ctx.fillStyle=pal.ground;ctx.fillRect(sx,Y(seg.h),seg.w*scale+1,Math.max(5,scale*.42));
      ctx.fillStyle='rgba(0,0,0,.55)';
      ctx.fillRect(gx,Y(seg.h),gw,H-Y(seg.h));
      continue;
    }
    const sy=Y(seg.h);
    ctx.fillStyle=pal.ground2;ctx.fillRect(sx,sy,seg.w*scale+1,H-sy);
    ctx.fillStyle=pal.ground;ctx.fillRect(sx,sy,seg.w*scale+1,Math.max(5,scale*.42));
    ctx.fillStyle=pal.accent;ctx.globalAlpha=.5;
    ctx.fillRect(sx,sy,seg.w*scale+1,2);ctx.globalAlpha=1;
    // pixel texture
    ctx.fillStyle='rgba(0,0,0,.22)';
    for(let i=0;i<4;i++){
      const tx=sx+hash2(seg.x,i)*seg.w*scale,ty=sy+8+hash2(seg.x,i+9)*(H-sy-14);
      if(ty<H-4)ctx.fillRect(tx,ty,5,4);
    }
    // decor
    if(hash2(seg.x,77)<.5)drawDecor(sx+seg.w*scale*hash2(seg.x,78),sy,scale,r.planet.decor,pal,seg.x);
  }
  // hazards
  for(const hz of map.hazards){
    const sx=X(hz.x);if(sx+hz.w*scale<0||sx>W)continue;
    const gy=groundAt(map,hz.x+hz.w/2);if(gy==null)continue;
    const sy=Y(gy);
    if(hz.type==='pool'){
      ctx.fillStyle=r.planet.type==='volcano'?'#ff5a2a':r.planet.type==='ice'?'#8fe8ff':'#7de85a';
      ctx.globalAlpha=.85;ctx.fillRect(sx,sy-3,hz.w*scale,6);ctx.globalAlpha=1;
      ctx.fillStyle='rgba(255,255,255,.5)';
      for(let i=0;i<4;i++)ctx.fillRect(sx+((r.elapsed*22+i*hz.w*scale/4)%(hz.w*scale)),sy-3,7,2);
    }else if(hz.type==='thorn'){
      ctx.strokeStyle='#2a4a2a';ctx.lineWidth=3;
      for(let i=0;i<hz.w;i+=1.4){
        const tx=sx+i*scale;
        ctx.beginPath();ctx.moveTo(tx,sy);ctx.lineTo(tx+scale*.3,sy-scale*1.1);ctx.lineTo(tx+scale*.6,sy);ctx.stroke();
      }
      ctx.fillStyle='#ff5a6e';
      for(let i=0;i<hz.w;i+=2.8)ctx.fillRect(sx+i*scale+3,sy-scale*1.15,4,4);
    }else if(hz.type==='vent'){
      ctx.fillStyle='rgba(168,232,90,.35)';
      for(let i=0;i<5;i++){
        const vx=sx+hz.w*scale*(i/5)+Math.sin(r.elapsed*2+i)*4;
        const vh=(Math.sin(r.elapsed*1.6+i*1.7)*.5+.5)*scale*2.6+scale;
        ctx.fillRect(vx,sy-vh,7,vh);
      }
    }else if(hz.type==='rockfall'){
      ctx.fillStyle='#8a93a8';
      for(let i=0;i<3;i++){
        const cycle=(r.elapsed*1.4+hash2(hz.seed,i)*3)%3;
        const rx=sx+hash2(hz.seed,i+4)*hz.w*scale;
        const ry=sy-scale*9+cycle/3*scale*9;
        if(cycle<2.7)ctx.fillRect(rx,ry,7,7);
      }
    }
  }
  // platforms
  for(const pl of map.platforms){
    const sx=X(pl.x);if(sx+pl.w*scale<0||sx>W)continue;
    const sy=Y(pl.y);
    ctx.fillStyle=pal.ground2;ctx.fillRect(sx,sy,pl.w*scale,Math.max(6,scale*.5));
    ctx.fillStyle=pal.accent;ctx.globalAlpha=.75;ctx.fillRect(sx,sy,pl.w*scale,3);ctx.globalAlpha=1;
    ctx.fillStyle='rgba(0,0,0,.3)';
    ctx.fillRect(sx+4,sy+Math.max(6,scale*.5),5,8);
    ctx.fillRect(sx+pl.w*scale-9,sy+Math.max(6,scale*.5),5,8);
  }
  // camps / ruins / parts / nodes
  for(const camp of map.camps){
    const sx=X(camp.x);if(sx<-80||sx>W+80)continue;
    const gy=groundAt(map,camp.x);if(gy==null)continue;const sy=Y(gy);
    if(camp.shelter){
      ctx.fillStyle='#2a4a6e';ctx.beginPath();
      ctx.moveTo(sx-scale*2.4,sy);ctx.lineTo(sx,sy-scale*2.6);ctx.lineTo(sx+scale*2.4,sy);ctx.closePath();ctx.fill();
      ctx.fillStyle='#0a1424';ctx.fillRect(sx-scale*.55,sy-scale*1.5,scale*1.1,scale*1.5);
    }
    ctx.fillStyle='#5a4632';ctx.fillRect(sx-scale*1.5,sy-4,scale*3,4);
    if(camp.fire){
      const fl=Math.sin(r.elapsed*11)*3;
      ctx.fillStyle='#ff7a45';ctx.beginPath();
      ctx.moveTo(sx-8,sy-4);ctx.lineTo(sx,sy-scale*1.5-fl);ctx.lineTo(sx+8,sy-4);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffd23f';ctx.beginPath();
      ctx.moveTo(sx-4,sy-4);ctx.lineTo(sx,sy-scale*.9-fl);ctx.lineTo(sx+4,sy-4);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(255,160,60,.14)';ctx.beginPath();ctx.arc(sx,sy-scale,scale*4.2,0,Math.PI*2);ctx.fill();
    }
    if(camp.filter){
      ctx.fillStyle='#3fd8ff';ctx.fillRect(sx+scale*1.8,sy-scale*1.8,7,scale*1.8);
      ctx.fillStyle='rgba(63,216,255,.3)';ctx.beginPath();ctx.arc(sx+scale*1.8+3,sy-scale*2.1,9+Math.sin(r.elapsed*3)*2,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#dff4ff';ctx.font='700 '+Math.max(10,scale*.62)+'px sans-serif';ctx.textAlign='center';
    ctx.fillText('CAMP',sx,sy-scale*3.1);
  }
  for(const ruin of map.ruins){
    const sx=X(ruin.x);if(sx<-90||sx>W+90)continue;
    const gy=groundAt(map,ruin.x);if(gy==null)continue;const sy=Y(gy);
    ctx.fillStyle=ruin.used?'#3a4258':'#5a6a8c';
    ctx.fillRect(sx-scale*2.2,sy-scale*3.4,scale*.8,scale*3.4);
    ctx.fillRect(sx+scale*1.4,sy-scale*2.6,scale*.8,scale*2.6);
    ctx.fillRect(sx-scale*2.6,sy-scale*3.9,scale*5.2,scale*.6);
    if(!ruin.used){
      ctx.fillStyle='#c792ff';ctx.globalAlpha=.65+Math.sin(r.elapsed*4)*.3;
      ctx.fillRect(sx-5,sy-scale*2.1,10,10);ctx.globalAlpha=1;
    }
  }
  for(const part of map.parts){
    if(part.taken)continue;
    const sx=X(part.x);if(sx<-40||sx>W+40)continue;
    const sy=Y(part.y)+Math.sin(r.elapsed*3+part.x)*4;
    ctx.fillStyle='#ffe28a';ctx.fillRect(sx-7,sy-7,14,14);
    ctx.fillStyle='#7d5a10';ctx.fillRect(sx-3,sy-3,6,6);
  }
  for(const node of map.nodes){
    if(node.taken)continue;
    const sx=X(node.x);if(sx<-50||sx>W+50)continue;
    const sy=Y(node.y);
    const bob=Math.sin(r.elapsed*2.6+node.id)*2;
    const col=NODE_TYPES[node.type].color;
    if(node.type==='food'){
      ctx.strokeStyle='#2a7a4a';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy-scale*1.2);ctx.stroke();
      ctx.fillStyle=col;
      ctx.beginPath();ctx.arc(sx-6,sy-scale*1.25+bob,6,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(sx+6,sy-scale*1.05+bob,6,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(sx,sy-scale*1.6+bob,6,0,Math.PI*2);ctx.fill();
    }else if(node.type==='water'){
      ctx.fillStyle=col;ctx.globalAlpha=.85;
      ctx.beginPath();ctx.ellipse(sx,sy-3,scale*1.5,6,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
      ctx.fillStyle='#dff4ff';ctx.fillRect(sx-8,sy-5+bob*.4,16,2);
    }else if(node.type==='oxy'){
      ctx.fillStyle=col;
      ctx.beginPath();ctx.moveTo(sx,sy-scale*2+bob);ctx.lineTo(sx+8,sy);ctx.lineTo(sx-8,sy);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.65)';ctx.fillRect(sx-2,sy-scale*1.5+bob,4,scale);
    }else if(node.type==='med'){
      ctx.strokeStyle='#2a7a4a';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy-scale);ctx.stroke();
      ctx.fillStyle=col;ctx.fillRect(sx-3,sy-scale*1.5+bob,6,14);ctx.fillRect(sx-7,sy-scale*1.5+4+bob,14,6);
    }else{
      ctx.fillStyle='#4a5468';
      ctx.beginPath();ctx.moveTo(sx-scale*1.1,sy);ctx.lineTo(sx-scale*.4,sy-scale*1.1);
      ctx.lineTo(sx+scale*.7,sy-scale*.8);ctx.lineTo(sx+scale*1.1,sy);ctx.closePath();ctx.fill();
      ctx.fillStyle=col;
      ctx.fillRect(sx-6,sy-scale*.75+bob*.3,5,5);ctx.fillRect(sx+3,sy-scale*.5,5,5);
    }
  }
  // crashed ship at start
  if(camX<90){
    const sx=X(-14),sy=Y(groundAt(map,-14)||0);
    ctx.fillStyle='#8a93a8';
    ctx.beginPath();ctx.moveTo(sx-scale*3,sy);ctx.lineTo(sx-scale*1,sy-scale*2.6);
    ctx.lineTo(sx+scale*2.6,sy-scale*1.8);ctx.lineTo(sx+scale*3.4,sy);ctx.closePath();ctx.fill();
    ctx.fillStyle='#3fd8ff';ctx.fillRect(sx-scale*.2,sy-scale*2,scale*.9,scale*.7);
    ctx.fillStyle='rgba(255,122,69,.8)';
    ctx.beginPath();ctx.moveTo(sx+scale*2.4,sy-scale*1.6);
    ctx.lineTo(sx+scale*3.1,sy-scale*2.6-Math.sin(r.elapsed*9)*4);
    ctx.lineTo(sx+scale*3.6,sy-scale*1.4);ctx.closePath();ctx.fill();
  }
  // signal tower at goal
  {
    const sx=X(r.planet.goal+14);
    if(sx>-160&&sx<W+160){
      const gy=groundAt(map,r.planet.goal+14)??0,sy=Y(gy);
      ctx.strokeStyle='#9fc6e8';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(sx-scale*2,sy);ctx.lineTo(sx,sy-scale*11);ctx.lineTo(sx+scale*2,sy);ctx.stroke();
      ctx.lineWidth=2;
      for(let i=1;i<6;i++){
        const yy=sy-scale*11*i/6,ww=scale*2*(1-i/7);
        ctx.beginPath();ctx.moveTo(sx-ww,yy);ctx.lineTo(sx+ww,yy);ctx.stroke();
      }
      const pulse=(r.elapsed%1.6)/1.6;
      ctx.strokeStyle='rgba(63,216,255,'+(1-pulse)+')';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(sx,sy-scale*11,8+pulse*scale*3.4,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#3fd8ff';ctx.fillRect(sx-4,sy-scale*11-4,8,8);
      ctx.fillStyle='#dff4ff';ctx.font='700 '+Math.max(11,scale*.7)+'px sans-serif';ctx.textAlign='center';
      ctx.fillText('信号塔',sx,sy-scale*12.2);
    }
  }
  drawPlayer(X(p.x),Y(p.y),scale,r);
  // detector arrows
  const st=derivedStats(r);
  if(st.detector){
    const targets=[];
    for(const n of map.nodes)if(!n.taken&&Math.abs(n.x-p.x)>viewW*.5&&Math.abs(n.x-p.x)<260)targets.push({x:n.x,col:NODE_TYPES[n.type].color});
    for(const ru of map.ruins)if(!ru.used&&Math.abs(ru.x-p.x)>viewW*.5)targets.push({x:ru.x,col:'#c792ff'});
    targets.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    targets.slice(0,3).forEach((t,i)=>{
      const right=t.x>p.x;
      const ax=right?W-18:18,ay=54+i*24;
      ctx.fillStyle=t.col;ctx.beginPath();
      if(right){ctx.moveTo(ax,ay);ctx.lineTo(ax-13,ay-7);ctx.lineTo(ax-13,ay+7)}
      else{ctx.moveTo(ax,ay);ctx.lineTo(ax+13,ay-7);ctx.lineTo(ax+13,ay+7)}
      ctx.closePath();ctx.fill();
    });
  }
  // weather / night overlays
  const nightFrac=((r.elapsed%240)/240);
  let dark=0;
  if(nightFrac>.55&&nightFrac<.95)dark=Math.sin((nightFrac-.55)/.4*Math.PI)*.5;
  if(st.light)dark*=.45;
  if(dark>0){ctx.fillStyle='rgba(2,4,16,'+dark+')';ctx.fillRect(0,0,W,H)}
  const weather=r.weather.type;
  if(weather==='storm'){
    ctx.strokeStyle='rgba(180,220,255,.55)';ctx.lineWidth=2;
    for(let i=0;i<70;i++){
      const rx=((hash2(i,3)*W-r.elapsed*520)%W+W)%W;
      const ry=((hash2(i,9)*H+r.elapsed*760)%H+H)%H;
      ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-9,ry+18);ctx.stroke();
    }
  }else if(weather==='toxic'){
    ctx.fillStyle='rgba(140,220,90,.16)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(190,255,140,.35)';
    for(let i=0;i<26;i++){
      const rx=((hash2(i,21)*W-r.elapsed*36)%W+W)%W;
      const ry=H*.35+hash2(i,23)*H*.55+Math.sin(r.elapsed+i)*7;
      ctx.beginPath();ctx.arc(rx,ry,13+hash2(i,27)*20,0,Math.PI*2);ctx.fill();
    }
  }else if(weather==='cold'||weather==='heat'){
    ctx.fillStyle=weather==='cold'?'rgba(160,220,255,.13)':'rgba(255,150,70,.13)';
    ctx.fillRect(0,0,W,H);
  }
}
function drawDecor(sx,sy,scale,kind,pal,seedX){
  const s=scale*(0.8+hash2(seedX,55)*.7);
  if(kind==='tree'){
    ctx.fillStyle='#3a2a1c';ctx.fillRect(sx-3,sy-s*1.6,6,s*1.6);
    ctx.fillStyle=pal.mid;
    ctx.beginPath();ctx.arc(sx,sy-s*2.2,s*.95,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=pal.accent;ctx.globalAlpha=.5;
    ctx.beginPath();ctx.arc(sx-s*.3,sy-s*2.5,s*.5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }else if(kind==='cactus'){
    ctx.fillStyle='#2a7a4f';
    ctx.fillRect(sx-5,sy-s*2.1,10,s*2.1);
    ctx.fillRect(sx-s*.75,sy-s*1.6,7,s*.8);ctx.fillRect(sx-s*.75,sy-s*1.6,s*.75,7);
    ctx.fillRect(sx+s*.45,sy-s*1.35,7,s*.65);ctx.fillRect(sx+5,sy-s*1.35,s*.45,7);
  }else if(kind==='pine'){
    ctx.fillStyle='#3a2a1c';ctx.fillRect(sx-3,sy-s*.7,6,s*.7);
    ctx.fillStyle='#1d5a6e';
    for(let i=0;i<3;i++){
      const w=s*(1.15-i*.28),yy=sy-s*.6-i*s*.75;
      ctx.beginPath();ctx.moveTo(sx-w/2,yy);ctx.lineTo(sx,yy-s*1.05);ctx.lineTo(sx+w/2,yy);ctx.closePath();ctx.fill();
    }
    ctx.fillStyle='#eaf6ff';ctx.fillRect(sx-4,sy-s*2.85,8,5);
  }else if(kind==='crystal'){
    ctx.fillStyle=pal.accent;ctx.globalAlpha=.8;
    ctx.beginPath();ctx.moveTo(sx,sy-s*2.3);ctx.lineTo(sx+s*.42,sy);ctx.lineTo(sx-s*.42,sy);ctx.closePath();ctx.fill();
    ctx.globalAlpha=.55;
    ctx.beginPath();ctx.moveTo(sx+s*.55,sy-s*1.4);ctx.lineTo(sx+s*.85,sy);ctx.lineTo(sx+s*.25,sy);ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;
  }else if(kind==='reed'){
    ctx.strokeStyle='#2a7a4f';ctx.lineWidth=3;
    for(let i=-1;i<=1;i++){
      ctx.beginPath();ctx.moveTo(sx+i*7,sy);
      ctx.quadraticCurveTo(sx+i*10,sy-s*1.2,sx+i*13,sy-s*1.9);ctx.stroke();
    }
    ctx.fillStyle='#a8e85a';ctx.fillRect(sx-3,sy-s*2.05,6,9);
  }else{
    ctx.fillStyle=pal.mid;
    ctx.beginPath();ctx.moveTo(sx-s*.8,sy);ctx.lineTo(sx-s*.25,sy-s*1.15);
    ctx.lineTo(sx+s*.55,sy-s*.8);ctx.lineTo(sx+s*.85,sy);ctx.closePath();ctx.fill();
  }
}
function drawPlayer(sx,sy,scale,r){
  const p=r.player;
  const u=Math.max(3,scale*.16); // pixel unit
  const f=p.face;
  const run=p.grounded&&Math.abs(p.vx)>.6;
  const legSwing=run?Math.sin(p.animT*2.4)*3.2:0;
  const air=!p.grounded;
  ctx.save();
  ctx.translate(sx,sy);
  ctx.scale(f,1);
  // shadow handled by ground proximity
  // legs
  ctx.fillStyle='#2a3a5e';
  if(air){
    ctx.fillRect(-3.4*u,-4.6*u,2.6*u,4.2*u);
    ctx.fillRect(1.2*u,-4.2*u,2.6*u,3.6*u);
  }else{
    ctx.fillRect((-2.6+legSwing*.55)*u,-4.8*u,2.6*u,4.8*u);
    ctx.fillRect((.4-legSwing*.55)*u,-4.8*u,2.6*u,4.8*u);
  }
  // boots
  ctx.fillStyle='#141c30';
  if(air){ctx.fillRect(-3.4*u,-.9*u,3.4*u,.9*u);ctx.fillRect(1.2*u,-1.1*u,3.4*u,.9*u)}
  else{ctx.fillRect((-2.6+legSwing*.55)*u,-.9*u,3.6*u,.9*u);ctx.fillRect((.4-legSwing*.55)*u,-.9*u,3.6*u,.9*u)}
  // backpack
  ctx.fillStyle='#b85c2a';ctx.fillRect(-5.2*u,-10.6*u,2.8*u,5.6*u);
  ctx.fillStyle='#8a421c';ctx.fillRect(-5.2*u,-10.6*u,2.8*u,1.4*u);
  // suit body
  ctx.fillStyle='#e8eef7';ctx.fillRect(-2.8*u,-11*u,5.6*u,6.4*u);
  ctx.fillStyle='#3fd8ff';ctx.fillRect(-2.8*u,-9.2*u,5.6*u,1.5*u);
  ctx.fillStyle='#ffb347';ctx.fillRect(.6*u,-7.4*u,1.5*u,1.5*u);
  // arm
  ctx.fillStyle='#d5deec';
  const armSwing=run?-legSwing*.5:0;
  if(air)ctx.fillRect(2.2*u,-11.6*u,2.3*u,4.6*u);
  else ctx.fillRect((2.2+armSwing*.4)*u,-10.6*u,2.3*u,5*u);
  // helmet
  ctx.fillStyle='#f2f6fc';
  ctx.beginPath();ctx.arc(.4*u,-13.4*u,3.5*u,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#123a5e';
  ctx.beginPath();ctx.arc(1.5*u,-13.4*u,2.5*u,-1.15,1.15);ctx.lineTo(1.5*u,-13.4*u);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(160,230,255,.85)';ctx.fillRect(2.2*u,-15*u,1.4*u,.9*u);
  // drone
  if(r.equip.drone){
    const dx=-7*u,dy=-15.5*u+Math.sin(r.elapsed*5)*1.6*u;
    ctx.fillStyle='#9fc6e8';ctx.fillRect(dx-2*u,dy-1*u,4*u,2*u);
    ctx.fillStyle='#3fd8ff';ctx.fillRect(dx-.7*u,dy-.5*u,1.4*u,1.1*u);
    ctx.strokeStyle='rgba(220,240,255,.7)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(dx-3.4*u,dy-1.5*u);ctx.lineTo(dx+3.4*u,dy-1.5*u);ctx.stroke();
  }
  ctx.restore();
}

/* ---------- modals ---------- */
function planetStatRows(p){
  const label=(v,lo,hi)=>v<lo?'乏しい':v>hi?'豊富':'普通';
  return '<div class="stat-grid">'+
    row('タイプ',p.typeName)+row('信号塔まで',p.goal+'m')+
    row('酸素',p.oxygen+'%')+row('食物',label(p.food,30,65)+' ('+p.food+')')+
    row('水',label(p.water,30,65)+' ('+p.water+')')+row('重力',p.gravity.toFixed(2)+'G')+
    row('気温',p.temp+'℃')+row('大気毒性',p.toxicity)+
    row('放射線',p.radiation)+row('嵐の頻度',p.storm)+
    row('資源',label(p.resource,35,70)+' ('+p.resource+')')+row('危険度',p.hazard+'（スコア×'+p.multiplier+'）')+
  '</div>';
  function row(k,v){return '<div class="row"><span class="k">'+k+'</span><span class="v">'+v+'</span></div>'}
}
function drawPlanetCanvas(cv,p){
  const c=cv.getContext('2d');const W=cv.width,H=cv.height;
  c.fillStyle='#05070f';c.fillRect(0,0,W,H);
  c.fillStyle='#cfeaff';
  for(let i=0;i<60;i++)c.fillRect(hash2(i,p.seed)*W,hash2(i,p.seed+7)*H,2,2);
  const cx=W/2,cy=H/2,rad=Math.min(W,H)*.36;
  c.fillStyle=p.pal.planet;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.fill();
  c.save();c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.clip();
  c.fillStyle=p.pal.planet2;
  for(let i=0;i<9;i++){
    const a=hash2(i,p.seed+11)*Math.PI*2,d=hash2(i,p.seed+13)*rad*.8;
    c.beginPath();c.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,rad*(.1+hash2(i,17)*.22),0,Math.PI*2);c.fill();
  }
  c.fillStyle='rgba(255,255,255,.16)';
  for(let i=0;i<4;i++)c.fillRect(cx-rad,cy-rad*.7+i*rad*.42,rad*2,rad*.13);
  c.fillStyle='rgba(0,0,20,.38)';c.fillRect(cx+rad*.25,cy-rad,rad*.75,rad*2);
  c.restore();
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=3;
  c.beginPath();c.ellipse(cx,cy,rad*1.5,rad*.32,-.22,0,Math.PI*2);c.stroke();
  // pixel rocket
  const rx=cx+rad*1.05,ry=cy-rad*.95;
  c.fillStyle='#e8eef7';c.fillRect(rx-4,ry-16,8,22);
  c.fillStyle='#ff5a6e';c.beginPath();c.moveTo(rx-4,ry-16);c.lineTo(rx,ry-26);c.lineTo(rx+4,ry-16);c.closePath();c.fill();
  c.fillStyle='#3fd8ff';c.fillRect(rx-2,ry-11,4,5);
  c.fillStyle='#ffb347';c.beginPath();c.moveTo(rx-3,ry+6);c.lineTo(rx,ry+16);c.lineTo(rx+3,ry+6);c.closePath();c.fill();
}
function openModal(name){
  modal=name;
  const root=document.getElementById('modalRoot');
  if(!root)return;
  if(!name){root.innerHTML='';return}
  const r=run();if(!r){root.innerHTML='';return}
  let html='';
  if(name==='popup'||name==='planet'){
    const p=r.planet;
    html='<h2>'+esc(p.name)+'</h2><p class="sub">'+(name==='popup'?'不時着した。信号塔まで生き延びて到達すること':'惑星情報')+'</p>'+
      '<canvas class="planet-canvas" id="planetCanvas" width="300" height="210"></canvas>'+
      planetStatRows(p)+
      '<ul class="warn-list">'+planetWarnings(p).map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul>'+
      '<div class="modal-actions"><button class="btn primary" id="mClose">'+(name==='popup'?'出発する':'閉じる')+'</button></div>';
  }else if(name==='level'){
    const opts=(r.pendingChoice&&r.pendingChoice.options)||[];
    html='<h2>レベル'+r.level+'</h2><p class="sub">スキルを1つ選ぶ</p><div class="choice-grid">'+
      opts.map(id=>{const s=SKILL_BY_ID[id];const owned=r.skills[id]||0;
        return '<button class="choice-card frame" data-skill="'+id+'">'+
        '<span class="choice-tag">'+s.tag+(owned?' / 所持×'+owned:'')+'</span>'+
        '<span class="choice-name">'+s.name+'</span>'+
        '<span class="choice-desc">'+s.desc+'</span></button>'}).join('')+'</div>';
  }else if(name==='equip'){
    const opts=(r.pendingChoice&&r.pendingChoice.options)||[];
    html='<h2>装備を発見</h2><p class="sub">1つ選んで装備する</p><div class="choice-grid">'+
      opts.map(id=>{const e=EQUIP_BY_ID[id];const cur=r.equip[e.slot];
        return '<button class="choice-card frame" data-equip="'+id+'">'+
        '<span class="choice-tag">'+SLOT_NAMES[e.slot]+(cur?' / 現在: '+EQUIP_BY_ID[cur].name:'')+'</span>'+
        '<span class="choice-name">'+e.name+'</span>'+
        '<span class="choice-desc">'+e.desc+'</span></button>'}).join('')+'</div>';
  }else if(name==='craft'){
    const camp=nearestCamp(r);
    if(!camp){modal=null;root.innerHTML='';return}
    const costText=cost=>Object.entries(cost).map(([k,v])=>INV_NAMES[k]+v).join(' + ')||'無料';
    const canAfford=cost=>Object.entries(cost).every(([k,v])=>(r.inv[k]||0)>=v);
    html='<h2>キャンプ</h2><p class="sub">金属 '+r.inv.metal+' / 電子部品 '+r.inv.elec+' / 食料 '+r.inv.food+'</p><div class="list-rows">'+
      CRAFTS.map(c=>{
        const done=(c.id==='fire'&&camp.fire)||(c.id==='shelter'&&camp.shelter)||(c.id==='filter'&&camp.filter);
        const cost=craftCost(r,c);
        return '<div class="list-row"><div class="grow"><div class="name">'+c.name+'</div>'+
          '<div class="desc">'+c.desc+'（'+costText(cost)+'）</div></div>'+
          '<button class="btn small" data-craft="'+c.id+'" '+((done||!canAfford(cost))?'disabled':'')+'>'+(done?'設置済み':'製作')+'</button></div>';
      }).join('')+
      EQUIPMENT.filter(e=>r.equip[e.slot]!==e.id).map(e=>{
        const st=derivedStats(r);
        const cost={metal:Math.max(0,2-st.craftDiscount),elec:Math.max(0,2-st.craftDiscount)};
        return '<div class="list-row"><div class="grow"><div class="name">'+e.name+'<span class="muted">（'+SLOT_NAMES[e.slot]+'）</span></div>'+
          '<div class="desc">'+e.desc+'（'+costText(cost)+'）</div></div>'+
          '<button class="btn small" data-craftequip="'+e.id+'" '+(canAfford(cost)?'':'disabled')+'>製作</button></div>';
      }).join('')+
      '</div><div class="modal-actions"><button class="btn primary" id="mClose">出発する</button></div>';
  }else if(name==='build'){
    const st=derivedStats(r);
    const kit=KITS.find(k=>k.id===r.kit);
    const skillRows=Object.entries(r.skills).map(([id,n])=>
      '<div class="list-row"><div class="grow"><div class="name">'+SKILL_BY_ID[id].name+' ×'+n+'</div>'+
      '<div class="desc">'+SKILL_BY_ID[id].desc+'</div></div></div>').join('');
    const equipRows=Object.keys(SLOT_NAMES).map(slot=>{
      const id=r.equip[slot];
      return '<div class="list-row"><div class="grow"><div class="name">'+SLOT_NAMES[slot]+': '+(id?EQUIP_BY_ID[id].name:'なし')+'</div>'+
        '<div class="desc">'+(id?EQUIP_BY_ID[id].desc:'')+'</div></div></div>';
    }).join('');
    html='<h2>ビルド</h2><p class="sub">'+kit.name+' / レベル'+r.level+'</p>'+
      '<div class="stat-grid">'+
      '<div class="row"><span class="k">移動速度</span><span class="v">'+st.speed.toFixed(1)+' m/s</span></div>'+
      '<div class="row"><span class="k">ジャンプ</span><span class="v">'+(st.doubleJump?'二段':'通常')+(st.glide?' + 滑空':'')+'</span></div>'+
      '<div class="row"><span class="k">最大体力 / 酸素</span><span class="v">'+st.maxHp+' / '+st.maxOxy+'</span></div>'+
      '<div class="row"><span class="k">採集量 / 上限</span><span class="v">+'+st.gather+' / '+st.carry+'</span></div>'+
      '<div class="row"><span class="k">酸素消費</span><span class="v">×'+st.oxyRate.toFixed(2)+'</span></div>'+
      '<div class="row"><span class="k">満腹 / 水分消費</span><span class="v">×'+st.hungerRate.toFixed(2)+' / ×'+st.thirstRate.toFixed(2)+'</span></div>'+
      '</div><div class="list-rows">'+equipRows+skillRows+'</div>'+
      '<div class="modal-actions"><button class="btn primary" id="mClose">閉じる</button></div>';
  }else if(name==='pause'){
    html='<h2>一時停止</h2><p class="sub">'+esc(r.planet.name)+' / '+Math.round(clamp(r.player.x,0,r.planet.goal))+'m / '+fmtTime(r.elapsed)+'</p>'+
      '<div class="modal-actions">'+
      '<button class="btn primary" id="mClose">再開する</button>'+
      '<button class="btn" id="mTitle">タイトルへ（進行は保存される）</button>'+
      '<button class="btn warn" id="mAbandon">ランを破棄して新規開始</button></div>';
  }else if(name==='clear'||name==='over'){
    const sc=scoreOf(r);
    const clear=name==='clear';
    html='<h2>'+(clear?'信号塔に到達':'ゲームオーバー')+'</h2>'+
      '<p class="sub">'+esc(r.ended?r.ended.cause:'')+' / '+esc(r.planet.name)+' / '+sc.dist+'m / '+fmtTime(r.elapsed)+'</p>'+
      '<div class="score-rows">'+sc.parts.map(p=>'<div class="row"><span>'+p[0]+'</span><span>'+p[1].toLocaleString()+'</span></div>').join('')+
      '<div class="row"><span>危険度倍率</span><span>×'+sc.multiplier+'</span></div></div>'+
      '<div class="score-total">'+sc.total.toLocaleString()+'</div>'+
      '<p class="sub">自己ベスト '+save.best.toLocaleString()+'</p>'+
      '<div class="modal-actions">'+
      (clear?'<button class="btn primary" id="mNext">次の惑星へ進む</button>'+
             '<button class="btn" id="mReturn">帰還して記録を確定</button>'
            :'<button class="btn primary" id="mRetry">もう一度挑戦</button>'+
             '<button class="btn" id="mTitle">タイトルへ</button>')+
      '</div>';
  }
  root.innerHTML='<div class="modal-back"><div class="modal frame">'+html+'</div></div>';
  const pc=document.getElementById('planetCanvas');
  if(pc)drawPlanetCanvas(pc,r.planet);
  const closeBtn=document.getElementById('mClose');
  if(closeBtn)closeBtn.onclick=()=>{
    if(name==='popup'){r.popupSeen=true;persist()}
    openModal(null);updateHUD(true);
  };
  root.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{
    chooseSkill(r,b.dataset.skill);persist();updateHUD(true);
    openModal(r.pendingChoice?'level':null);
  });
  root.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{
    chooseEquip(r,b.dataset.equip);persist();updateHUD(true);openModal(null);
  });
  root.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{
    const camp=nearestCamp(r);
    if(camp&&doCraft(r,camp,b.dataset.craft)){persist();updateHUD(true);openModal('craft')}
  });
  root.querySelectorAll('[data-craftequip]').forEach(b=>b.onclick=()=>{
    const camp=nearestCamp(r);
    if(camp&&craftEquip(r,camp,b.dataset.craftequip)){persist();updateHUD(true);openModal('craft')}
  });
  const mTitle=document.getElementById('mTitle');
  if(mTitle)mTitle.onclick=()=>{persist();renderTitle()};
  const mAbandon=document.getElementById('mAbandon');
  if(mAbandon)mAbandon.onclick=()=>{save.run=null;persist();renderKit()};
  const mRetry=document.getElementById('mRetry');
  if(mRetry)mRetry.onclick=()=>{save.run=null;persist();renderKit()};
  const mReturn=document.getElementById('mReturn');
  if(mReturn)mReturn.onclick=()=>{save.run=null;persist();renderTitle()};
  const mNext=document.getElementById('mNext');
  if(mNext)mNext.onclick=()=>{
    r.stats.planetsCleared++;r.stage++;
    setupPlanet(r,false);
    camX=0;camY=0;persist();
    renderGame();openModal('popup');
  };
}

/* ---------- main loop ---------- */
function startLoop(){
  stopLoop();lastTs=performance.now();
  const frame=ts=>{
    rafId=requestAnimationFrame(frame);
    const dt=clamp((ts-lastTs)/1000,0,.05);lastTs=ts;
    const r=run();if(!r||screen!=='game')return;
    if(!modal&&!r.ended&&!r.pendingChoice&&r.popupSeen){
      update(r,dt,input);
      input.jumpPressed=false;
      if(r.pendingChoice)openModal(r.pendingChoice.type==='level'?'level':'equip');
      if(r.ended){
        const sc=scoreOf(r);
        if(sc.total>save.best)save.best=sc.total;
        persist();
        openModal(r.ended.type==='clear'?'clear':'over');
      }
      saveTimer+=dt;
      if(saveTimer>2){saveTimer=0;persist()}
    }else{
      input.jumpPressed=false;
    }
    drawScene();
    updateHUD();
  };
  rafId=requestAnimationFrame(frame);
}
function stopLoop(){if(rafId)cancelAnimationFrame(rafId);rafId=null}
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});
window.addEventListener('beforeunload',persist);

loadSave();
renderTitle();
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js?v=5').catch(()=>{});
}
window.__RW_TEST__={newRun,simulate,genPlanet,genMap,derivedStats,scoreOf,update,gather,eat,drink,
  chooseSkill,chooseEquip,doCraft,craftEquip,groundAt,surfaceAt,nearestNode,nearestCamp,nearestRuin,
  getRun:()=>save.run,setRun:r=>{save.run=r},openModal,renderGame,startLoop,
  setInput:i=>{Object.assign(input,i)}};
}
if(typeof module!=='undefined'&&module.exports){
  module.exports={newRun,simulate,genPlanet,genMap,derivedStats,scoreOf,update,gather,eat,drink,useMed,
    chooseSkill,chooseEquip,doCraft,craftEquip,openRuin,groundAt,surfaceAt,nearestNode,nearestCamp,nearestRuin,
    planetWarnings,SKILLS,EQUIPMENT,KITS,PLANET_TYPES};
}
