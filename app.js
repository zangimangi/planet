'use strict';
/* RETURN WINDOW v8 — ローグライクシミュレーション */
const SAVE_KEY='return-window-v8';
const BEST_KEY='return-window-best';
const OLD_KEYS=['return-window-v7','return-window-v6','return-window-v5','return-window-v4','return-window-v2','return-window-v1'];
const W=30,H=22,TURN_MIN=20;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rnd(run){const r=mulberry(run.rngState)();run.rngState=(run.rngState+0x6D2B79F5)>>>0;return r;}
function ri(run,a,b){return a+Math.floor(rnd(run)*(b-a+1));}
function rf(run,a,b){return a+rnd(run)*(b-a);}
function pick(run,arr){return arr[Math.floor(rnd(run)*arr.length)];}
function shuffle(run,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(run)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

const RES=[['food','食料','#ffb347'],['water','水','#3fd8ff'],['metal','金属','#c9d6e8'],['fiber','繊維','#7dff8a'],['elec','電子部品','#ffe28a'],['energy','エネルギー','#c792ff'],['med','医薬品','#ff8ab0']];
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
 base:{name:'拠点（不時着船）',yield:{},charges:0},
};
const FACILITIES=[
 {id:'campfire',name:'焚き火',cost:{fiber:6,metal:2},desc:'拠点で体温を保ち、食事の回復量UP'},
 {id:'purifier',name:'浄水装置',cost:{metal:8,elec:3},desc:'水を自動生産'},
 {id:'greenhouse',name:'温室',cost:{metal:6,fiber:8,elec:2},desc:'食料を自動生産'},
 {id:'generator',name:'発電機',cost:{metal:10,elec:5},desc:'エネルギーを自動生産'},
 {id:'filter',name:'空気フィルター',cost:{metal:6,elec:4,fiber:4},desc:'拠点で酸素を急速回復、消費DOWN'},
 {id:'aircon',name:'空調ユニット',cost:{metal:8,elec:4,energy:4},desc:'拠点周辺で体温を適正に保つ'},
 {id:'shield',name:'遮蔽板',cost:{metal:12,elec:3},desc:'嵐・放射線・危険地帯の被害を軽減'},
 {id:'storage',name:'保存庫',cost:{metal:6,fiber:6},desc:'毎朝、食料と水を少量補給'},
 {id:'workbench',name:'作業台',cost:{metal:8,fiber:4},desc:'製作と施設のコスト-20%'},
 {id:'antenna',name:'補助アンテナ',cost:{metal:6,elec:8},desc:'信号修理コスト-15%、経験値UP'},
];
const TOOLS=[
 {id:'tool',name:'工具',cost:{metal:6,fiber:3},desc:'採集量+1'},
 {id:'suit',name:'防護スーツ',cost:{fiber:8,elec:3},desc:'危険地帯・毒性・放射線の被害を半減'},
 {id:'raft',name:'筏',cost:{fiber:10,metal:2},desc:'海を渡れる'},
 {id:'bridge',name:'橋キット',cost:{metal:6,fiber:6},desc:'ガス帯を渡れる'},
 {id:'tank',name:'酸素タンク',cost:{metal:6,elec:2},desc:'酸素上限+60'},
 {id:'pack',name:'大容量パック',cost:{fiber:8,metal:2},desc:'採集の副産物が増える'},
 {id:'lamp',name:'照明キット',cost:{elec:4,energy:2},desc:'夜の視界が広がる'},
 {id:'boots',name:'踏破ブーツ',cost:{fiber:6,metal:4},desc:'移動時の消費DOWN'},
];
const SKILLS=[
 ['gather1','採集の達人','採集量+1'],['gather2','資源探知','資源タイルが霧の中でも見える'],
 ['move1','健脚','移動時の満腹・水分消費-30%'],['move2','夜目','夜の視界+2'],
 ['surv1','少食適応','満腹・水分の消費-25%'],['surv2','酸素節約','酸素消費-40%'],
 ['surv3','環境耐性','体温の異常と環境被害を軽減'],['surv4','自己治癒','体力の自然回復UP'],
 ['craft1','省材料','製作・施設・信号のコスト-15%'],['craft2','即席修理','信号修理の経験値UP'],
 ['base1','拠点整備','拠点での回復量UP'],['base2','自動化','施設の自動生産+50%'],
 ['explore1','地図作成','視界+1、探索経験値UP'],['explore2','危険察知','危険地帯の被害-50%'],
 ['food1','異星食の調理','食事の回復量+50%'],['food2','保存技術','毎朝食料+1・水+1'],
 ['signal1','信号解析','信号コスト-15%'],['signal2','帰還の道標','クリア時のスコアUP'],
].map(s=>({id:s[0],name:s[1],desc:s[2]}));
const SIGNAL=[
 {name:'アンテナを立てる',cost:{metal:11,fiber:6}},
 {name:'送信機を組み立てる',cost:{metal:12,elec:9}},
 {name:'座標を計算する',cost:{elec:11,energy:8}},
 {name:'救助船を誘導する',cost:{metal:14,elec:11,energy:9}},
 {name:'帰還ウィンドウを開く',cost:{elec:12,energy:14,fiber:6}},
];

function skillCount(run,id){return run.skills[id]||0;}
function hasFac(run,id){return !!run.facilities[id];}
function hasTool(run,id){return !!run.tools[id];}
function costMult(run,kind){
 let m=1;
 if(kind!=='signal'&&hasFac(run,'workbench'))m*=0.8;
 if(kind==='signal'&&hasFac(run,'antenna'))m*=0.85;
 if(skillCount(run,'craft1'))m*=Math.pow(0.85,skillCount(run,'craft1'));
 if(kind==='signal'&&skillCount(run,'signal1'))m*=Math.pow(0.85,skillCount(run,'signal1'));
 return m;
}
function scaledCost(run,cost,kind){
 const stageM=(1+0.35*(run.stage-1))*(kind==='signal'?0.78:1),m=costMult(run,kind)*stageM,out={};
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
function hurt(run,n,cause){
 n*=1-0.15*skillCount(run,'surv3');
 run.hp-=n;
 if(run.hp<=0&&!run.ended){run.hp=0;run.ended={type:'dead',cause:cause||'力尽きた'};log(run,'力尽きた…（'+(cause||'')+'）','err');}
}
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
function genPlanet(run){
 const type=pick(run,PLANETS),R=r=>Math.round(rf(run,r[0],r[1]));
 const p={type:type.id,typeName:type.name,pal:type.pal,note:type.note,
  name:pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99),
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
function newRun(seed,stage,carry){
 const run={v:8,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:stage||1,
  day:1,min:8*60,turn:0,phase:'play',popupSeen:false,
  hp:100,oxy:100,oxyMax:100,sat:82,hyd:82,temp:50,
  res:{food:3,water:3,metal:0,fiber:0,elec:0,energy:0,med:1},
  facilities:{},tools:{},skills:{},level:1,xp:0,xpNext:34,pendingLevel:null,
  signal:0,log:[],weather:null,forecast:null,event:null,nextEvent:20,
  stats:{gathered:0,built:0,crafted:0,explored:0,events:0,deaths:0},
  ended:null,returnChoice:false,flags:{}};
 run.rngState=run.seed>>>0;
 if(carry){run.skills=Object.assign({},carry.skills);run.tools=Object.assign({},carry.tools);run.level=carry.level;run.xpNext=carry.xpNext;
  run.res.food+=2;run.res.water+=2;if(run.tools.tank)run.oxyMax=160;run.oxy=run.oxyMax;}
 run.planet=genPlanet(run);
 run.flags.noXp=true;genMap(run);delete run.flags.noXp;
 log(run,'不時着した。船は拠点として使える。信号装置を完成させて帰還する。','warn');
 log(run,run.planet.name+'（'+run.planet.typeName+'）。'+run.planet.note,'info');
 return run;
}
function nextPlanet(run){
 const carry={skills:run.skills,tools:run.tools,level:run.level,xpNext:run.xpNext};
 const nr=newRun((Math.random()*1e9)|0,run.stage+1,carry);
 nr.stats=run.stats;nr.flags=run.flags;
 log(nr,'宇宙の歪みに再び捕まり、新たな惑星へ不時着した。','warn');
 return nr;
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
  if(run.ended)return;
  run.turn++;run.min+=TURN_MIN;
  if(run.min>=24*60){run.min-=24*60;dawn(run);}
  const p=run.planet,base=atBase(run),night=isNight(run);
  const consume=Math.pow(0.75,skillCount(run,'surv1'));
  run.sat=clamp(run.sat-0.7*consume,0,100);
  run.hyd=clamp(run.hyd-0.85*consume*(p.temp>34?1.3:1),0,100);
  if(base){run.oxy=clamp(run.oxy+(hasFac(run,'filter')?14:6),0,run.oxyMax);}
  else{
   let drain=clamp((18-p.oxygen)/5,0,2.8);
   if(hasFac(run,'filter'))drain*=0.7;
   drain*=Math.pow(0.6,skillCount(run,'surv2'));
   run.oxy=clamp(run.oxy-drain,0,run.oxyMax);
   if(p.oxygen>=18)run.oxy=clamp(run.oxy+1,0,run.oxyMax);
  }
  let target=clamp(50+(p.temp-18)*0.55,8,92);
  if(base&&(hasFac(run,'campfire')||hasFac(run,'aircon')))target=50;
  if(run.weather&&run.weather.type==='寒波')target-=22;
  if(run.weather&&run.weather.type==='熱波')target+=22;
  run.temp+=clamp(target-run.temp,-0.65,0.65)*(1-0.2*skillCount(run,'surv3'));
  run.temp=clamp(run.temp,0,100);
  const prod=1+0.5*skillCount(run,'base2');
  if(hasFac(run,'purifier'))run.res.water+=0.045*prod;
  if(hasFac(run,'greenhouse'))run.res.food+=0.04*prod;
  if(hasFac(run,'generator'))run.res.energy+=0.05*prod;
  if(run.sat<=0)hurt(run,1.4,'飢餓');
  if(run.hyd<=0)hurt(run,1.8,'脱水');
  if(run.oxy<=0)hurt(run,3,'酸素不足');
  if(run.temp<12)hurt(run,(12-run.temp)*0.08,'凍傷');
  if(run.temp>88)hurt(run,(run.temp-88)*0.08,'熱中症');
  const t=tileAt(run,run.player.x,run.player.y);
  if(t&&t.t==='hazard'&&!opts.safe){
   let d=2.4;if(hasTool(run,'suit'))d*=0.5;if(hasFac(run,'shield'))d*=0.7;d*=Math.pow(0.5,skillCount(run,'explore2'));
   hurt(run,d,'危険地帯');
  }
  if(p.radiation>55&&!base&&!hasFac(run,'shield')&&!hasTool(run,'suit')&&rnd(run)<0.06)hurt(run,2,'放射線');
  if(p.toxicity>60&&!base&&!hasTool(run,'suit')&&rnd(run)<0.05)hurt(run,2,'毒性大気');
  if(night&&!base)hurt(run,0.5,'夜の寒さと不安');
  if(run.weather){
   const w=run.weather;
   if(w.startIn>0)w.startIn--;
   else{
    if(!base){let d=w.type==='嵐'?0.7:w.type==='毒性霧'?(hasTool(run,'suit')?0.2:0.8):0.35;
     if(hasFac(run,'shield'))d*=0.5;hurt(run,d,w.type);}
    if(--w.left<=0){log(run,w.type+'が去った。','info');run.weather=null;}
   }
  }
  if(run.sat>30&&run.hyd>30&&run.temp>20&&run.temp<80&&run.oxy>10)
   run.hp=clamp(run.hp+0.15+0.3*skillCount(run,'surv4')+(base&&hasFac(run,'campfire')?0.3:0)+(base?0.25*skillCount(run,'base1'):0),0,100);
  reveal(run);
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
  else if(k==='hp'){if(v<0)hurt(run,-v,'イベント');else run.hp=clamp(run.hp+v,0,100);}
  else if(k==='sat')run.sat=clamp(run.sat+v,0,100);
  else if(k==='hyd')run.hyd=clamp(run.hyd+v,0,100);
  else if(k==='oxy')run.oxy=clamp(run.oxy+v,0,run.oxyMax);
  else if(k==='xp')gainXp(run,v);
  else if(k==='flag')run.flags[v]=true;
 }
}
const EVENTS=[
 {id:'creature',title:'生物の接近',text:'夜の闇から、大きな生物の気配が近づいてくる。',cond:r=>isNight(r)&&!atBase(r),
  choices:[['静かに隠れる',{hp:-3},'息を殺してやり過ごした。'],['食料を置いて離れる',{food:-1,xp:6},'生物は食料に夢中になった。','food'],['音を立てて追い払う',{hp:-8,xp:8},'追い払えたが、転んで傷を負った。']]},
 {id:'drift',title:'漂着物',text:'風に乗って、船の破片らしいものが転がってきた。',
  choices:[['漁る',{elec:3,metal:2,xp:5},'使える部品が残っていた。'],['放置する',{},'何も起きなかった。']]},
 {id:'signal_echo',title:'信号の反響',text:'壊れた通信機から、かすかな信号の反響が聞こえる。',
  choices:[['解析する',{xp:16},'救助船の周波数が分かった。'],['休む',{hp:8},'少し眠れた。']]},
 {id:'sick',title:'体調不良',text:'頭が重い。異星の環境に体が慣れていない。',
  choices:[['医薬品を使う',{med:-1,hp:18},'回復した。','med'],['我慢して進む',{hp:-10},'ふらつきながら歩いた。'],['休養する',{hp:6,sat:-8},'少し良くなった。']]},
 {id:'breakdown',title:'施設の故障',text:'拠点の設備から異音がする。',cond:r=>Object.keys(r.facilities).length>0,
  choices:[['修理する',{metal:-3,xp:8},'直った。','metal'],['放置する',{energy:-4},'出力が落ちた。']]},
 {id:'fruit',title:'見知らぬ果実',text:'鮮やかな色の果実が実っている。食べられるだろうか。',
  choices:[['食べる',{food:2,sat:20},'甘くて腹にたまった。'],['持ち帰る',{food:3},'食料として確保した。'],['避ける',{},'安全策を取った。']]},
 {id:'spring',title:'澄んだ泉',text:'岩の間から、澄んだ水が湧き出ている。',
  choices:[['飲んで汲む',{hyd:40,water:3},'生き返る心地だ。'],['顔を洗う',{hp:6,hyd:15},'気分が晴れた。']]},
 {id:'ruin_echo',title:'遺跡の記録',text:'古代の記録装置が、かすかに光っている。',
  choices:[['読み取る',{xp:20,elec:2},'未知の技術の断片を得た。'],['部品を外す',{elec:5},'電子部品を回収した。']]},
 {id:'storm_warn',title:'嵐の前兆',text:'空の色が変わってきた。大きな嵐が近づいている。',
  choices:[['拠点へ急ぐ',{xp:4},'備えを固めた。'],['採集を続ける',{food:2,water:2,hp:-6},'物資は得たが、風に煽られた。']]},
 {id:'lonely',title:'孤独な夜',text:'星空を見上げると、帰りたい気持ちが強くなる。',
  choices:[['日誌を書く',{xp:10,hp:5},'気持ちが整理できた。'],['早く寝る',{hp:10},'よく眠れた。']]},
 {id:'cache',title:'先人の備蓄',text:'岩陰に、誰かが残した備蓄箱があった。',
  choices:[['開ける',{food:3,water:2,med:1,xp:6},'ありがたい備蓄だった。'],['罠を警戒して開ける',{food:2,water:2},'慎重に開けた。中身は無事だった。']]},
 {id:'gas_pocket',title:'ガスの噴出',text:'地面の割れ目からガスが噴き出した。',cond:r=>r.planet.toxicity>35,
  choices:[['息を止めて離れる',{oxy:-12},'なんとか逃れた。'],['ガスを集める',{energy:5,oxy:-20,hp:-5},'エネルギー資源を回収した。']]},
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
 if(run.ended||run.event||run.pendingLevel||run.returnChoice)return false;
 const nx=run.player.x+dx,ny=run.player.y+dy;
 if(!passable(run,nx,ny))return false;
 run.player.x=nx;run.player.y=ny;
 let cost=1;
 if(run.weather&&run.weather.type==='嵐'&&run.weather.startIn<=0&&rnd(run)<0.4)cost=2;
 const moveConsume=(hasTool(run,'boots')?0.7:1)*Math.pow(0.7,skillCount(run,'move1'));
 run.sat=clamp(run.sat-0.25*moveConsume,0,100);
 run.hyd=clamp(run.hyd-0.3*moveConsume,0,100);
 advance(run,cost);
 maybeEvent(run);
 return true;
}
function gather(run){
 if(run.ended||run.event||run.pendingLevel||run.returnChoice)return false;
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
function eat(run){
 if(run.res.food<1)return false;
 run.res.food-=1;
 const m=(hasFac(run,'campfire')&&atBase(run)?1.3:1)*(1+0.5*skillCount(run,'food1'));
 run.sat=clamp(run.sat+38*m,0,100);run.hp=clamp(run.hp+3*m,0,100);
 log(run,'食事をした。','info');advance(run,1);return true;
}
function drink(run){
 if(run.res.water<1)return false;
 run.res.water-=1;run.hyd=clamp(run.hyd+42,0,100);
 log(run,'水を飲んだ。','info');advance(run,1);return true;
}
function useMed(run){
 if(run.res.med<1)return false;
 run.res.med-=1;run.hp=clamp(run.hp+30,0,100);
 log(run,'医薬品を使った。','good');advance(run,1);return true;
}
function rest(run){
 advance(run,6);
 run.hp=clamp(run.hp+10,0,100);
 log(run,'休息した。','info');maybeEvent(run);return true;
}
function sleep(run){
 if(!atBase(run))return false;
 let turns=0;
 while(!(run.min>=7*60&&run.min<12*60)&&turns<80){advance(run,1,{safe:true});turns++;if(run.ended)break;}
 run.hp=clamp(run.hp+12+6*skillCount(run,'base1'),0,100);
 run.oxy=run.oxyMax;
 log(run,'拠点で眠った。体力が回復した。','good');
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
 if(id==='tank'){run.oxyMax+=60;run.oxy+=60;}
 gainXp(run,8);log(run,t.name+'を製作した。'+t.desc,'good');
 advance(run,2);return true;
}
function repairSignal(run){
 if(run.signal>=SIGNAL.length||!atBase(run))return false;
 const st=SIGNAL[run.signal],cost=scaledCost(run,st.cost,'signal');
 if(!canPay(run,cost))return false;
 pay(run,cost);run.signal++;
 gainXp(run,22+8*skillCount(run,'craft2'));
 log(run,'信号装置: '+st.name+' 完了（'+run.signal+'/'+SIGNAL.length+'）','good');
 advance(run,3);
 if(run.signal>=SIGNAL.length){run.returnChoice=true;log(run,'帰還ウィンドウが開いた。救助船が接近している。','good');}
 return true;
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
function scoreOf(run){
 const total=W*H,exploredPct=Math.round(run.stats.explored/total*100);
 const resValue=Object.keys(run.res).reduce((s,k)=>s+Math.floor(run.res[k])*(k==='elec'||k==='energy'?30:18),0);
 const parts=[['探索率',exploredPct*22],['生存日数',run.day*700],['信号段階',run.signal*1600],
  ['到達惑星',(run.stage-1)*5000],['残り資源',resValue],['建設・製作',(run.stats.built+run.stats.crafted)*350]];
 let base=parts.reduce((s,p)=>s+p[1],0);
 if(run.returnChoice)base+=4000+2000*skillCount(run,'signal2');
 return {parts,base,multiplier:run.planet.multiplier,total:Math.round(base*run.planet.multiplier),exploredPct};
}
function objective(run){
 if(run.returnChoice)return '帰還ウィンドウ開放中';
 const st=SIGNAL[run.signal];
 return '信号 '+run.signal+'/'+SIGNAL.length+'「'+st.name+'」'+costText(scaledCost(run,st.cost,'signal'));
}
function timeText(run){
 const h=Math.floor(run.min/60),m=run.min%60;
 return 'DAY '+run.day+' '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(isNight(run)?' 夜':'');
}
function autoPlay(seed,policy){
 const run=newRun(seed||1,1,null);run.popupSeen=true;
 let guard=0;
 const needRes=()=>{
  const st=SIGNAL[Math.min(run.signal,SIGNAL.length-1)];
  const cost=scaledCost(run,st.cost,'signal');
  const lack={};
  for(const k in cost)lack[k]=Math.max(0,cost[k]-run.res[k]);
  if(run.res.food<3)lack.food=(lack.food||0)+4;
  if(run.res.water<3)lack.water=(lack.water||0)+4;
  return lack;
 };
 const tileScore=(t,lack)=>{
  const y=TILE[t.t].yield;let s=0;
  for(const k in y)if(lack[k]>0)s+=y[k]*3;
  if(t.t==='ruin')s+=4;
  return s;
 };
 let lastTurn=-1,stuck=0;
 while(!run.ended&&!run.returnChoice&&guard++<6000){
  if(run.turn===lastTurn){if(++stuck>60)break;}else{stuck=0;lastTurn=run.turn;}
  if(run.pendingLevel){chooseSkill(run,run.pendingLevel[0]);continue;}
  if(run.event){const i=run.event.choices.findIndex(c=>!c.need||(run.res[c.need]||0)>=1);resolveEvent(run,Math.max(0,i));continue;}
  if(policy==='idle'){advance(run,6);continue;}
  if(run.sat<38&&run.res.food>=1){eat(run);continue;}
  if(run.hyd<38&&run.res.water>=1){drink(run);continue;}
  if(run.hp<35&&run.res.med>=1){useMed(run);continue;}
  const night=isNight(run),hour=run.min/60;
  const duskSoon=hour>=16.5&&hour<19;
  if(atBase(run)){
   if(repairSignal(run))continue;
   const order=run.signal>=3?['campfire','aircon','purifier','greenhouse','filter','shield','generator','workbench','storage','antenna']:['campfire','aircon','purifier','greenhouse','filter'];
   let acted=false;
   for(const id of order){if(!run.facilities[id]&&buildFacility(run,id)){acted=true;break;}}
   if(acted)continue;
   for(const id of ['tool','raft','bridge','suit','tank']){
    if(!run.tools[id]&&(id!=='raft'||run.planet.type==='ocean')&&(id!=='bridge'||run.planet.type==='gas')&&craftTool(run,id)){acted=true;break;}
   }
   if(acted)continue;
   if(night||run.hp<55||run.oxy<40){sleep(run);continue;}
  }else if(policy!=='reckless'&&(duskSoon||night||run.oxy<28||run.hp<38||run.temp<24||run.temp>76)){
   const path=findPath(run,run.player.x,run.player.y,run.base.x,run.base.y);
   if(path&&path.length){const [nx,ny]=path[0];moveStep(run,nx-run.player.x,ny-run.player.y);continue;}
  }
  const lack=needRes(),cur=tileAt(run,run.player.x,run.player.y);
  if(cur.amt>0&&tileScore(cur,lack)>0){gather(run);continue;}
  let best=null,bestScore=-1e9;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const t=tileAt(run,x,y);
   if(t.amt<=0||!t.seen||!passable(run,x,y))continue;
   const s=tileScore(t,lack);
   if(s<=0)continue;
   const dist=Math.abs(x-run.player.x)+Math.abs(y-run.player.y);
   const score=s*10-dist-(t.seen?0:6);
   if(score>bestScore){bestScore=score;best=[x,y];}
  }
  if(best){
   const path=findPath(run,run.player.x,run.player.y,best[0],best[1]);
   if(path&&path.length){const [nx,ny]=path[0];moveStep(run,nx-run.player.x,ny-run.player.y);continue;}
   if(path&&!path.length){gather(run);continue;}
  }
  let target=null,td=1e9;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const t=tileAt(run,x,y);
   if(t.seen||!passable(run,x,y))continue;
   const d=Math.abs(x-run.player.x)+Math.abs(y-run.player.y);
   if(d<td){td=d;target=[x,y];}
  }
  if(target){
   const path=findPath(run,run.player.x,run.player.y,target[0],target[1]);
   if(path&&path.length){const [nx,ny]=path[0];moveStep(run,nx-run.player.x,ny-run.player.y);continue;}
  }
  if(atBase(run)){sleep(run);}else{
   const path=findPath(run,run.player.x,run.player.y,run.base.x,run.base.y);
   if(path&&path.length){const [nx,ny]=path[0];moveStep(run,nx-run.player.x,ny-run.player.y);}
   else advance(run,1);
  }
 }
 return {cleared:!!run.returnChoice,dead:!!run.ended,turns:run.turn,days:run.day,signal:run.signal,
  planet:run.planet.type,hp:Math.round(run.hp),score:scoreOf(run).total,stuck:stuck>60,res:Object.assign({},run.res),pos:[run.player.x,run.player.y],min:run.min};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={newRun,nextPlanet,moveStep,gather,eat,drink,useMed,rest,sleep,buildFacility,craftTool,
  repairSignal,chooseSkill,resolveEvent,findPath,passable,reachableCount,scoreOf,autoPlay,advance,
  PLANETS,TILE,FACILITIES,TOOLS,SKILLS,SIGNAL,W,H,atBase,isNight,tileAt,scaledCost};
}

/* ---------- UI ---------- */
if(typeof document!=='undefined'){
const app=document.getElementById('app');
let run=null,best=0,oldDiscarded=false,tab='act',moving=false,showPlanet=false;
try{best=parseInt(localStorage.getItem(BEST_KEY)||'0',10)||0;}catch(e){}
function save(){
 if(!run)return;
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(run));}catch(e){}
 const s=scoreOf(run).total;
 if(s>best){best=s;try{localStorage.setItem(BEST_KEY,String(best));}catch(e){}}
}
function loadSave(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(raw){const r=JSON.parse(raw);if(r&&r.v===8&&r.map&&r.planet)return r;}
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
 else if(t.t==='base'){
  ctx.fillStyle='#e2e8f0';ctx.fillRect(x*s+1*u,y*s+3*u,6*u,4*u);
  ctx.fillStyle='#ff5a3a';ctx.fillRect(x*s+5*u,y*s+1*u,2*u,2*u);
  ctx.fillStyle='#3fd8ff';ctx.fillRect(x*s+2*u,y*s+4*u,2*u,2*u);
  const facN=Object.keys(run.facilities).length;
  ctx.fillStyle='#7dff8a';
  for(let i=0;i<Math.min(facN,6);i++)ctx.fillRect(x*s+(0.5+i)*u,y*s+7*u,0.7*u,0.7*u);
  if(run.signal>0){ctx.fillStyle='#ffe28a';ctx.fillRect(x*s+3.7*u,y*s-(run.signal)*0.4*u,0.6*u,(1+run.signal*0.4)*u);}
 }
 if(t.amt>0&&TILE[t.t].charges>0){
  ctx.fillStyle='rgba(255,255,255,.9)';
  for(let i=0;i<t.amt;i++)ctx.fillRect(x*s+0.6*u+i*1.1*u,y*s+0.6*u,0.8*u,0.8*u);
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
function drawPlanet(cvId){
 const cv=document.getElementById(cvId);if(!cv)return;
 const ctx=cv.getContext('2d'),pal=run.planet.pal;
 ctx.fillStyle='#05070f';ctx.fillRect(0,0,cv.width,cv.height);
 let seed=run.seed;const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
 ctx.fillStyle='#fff';
 for(let i=0;i<70;i++)ctx.fillRect(sr()*cv.width,sr()*cv.height,2,2);
 const cx=cv.width/2,cy=cv.height/2,r=Math.min(cv.width,cv.height)*0.36;
 ctx.fillStyle=pal.far;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
 ctx.fillStyle=pal.ground;
 for(let i=0;i<26;i++){const a=sr()*6.28,d=sr()*r*0.85;ctx.fillRect(cx+Math.cos(a)*d-8,cy+Math.sin(a)*d-5,16,10);}
 ctx.fillStyle=pal.accent;
 for(let i=0;i<12;i++){const a=sr()*6.28,d=sr()*r*0.8;ctx.fillRect(cx+Math.cos(a)*d-3,cy+Math.sin(a)*d-3,6,6);}
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(cx+r*0.45,cy,r*0.95,0,7);ctx.fill();
 // ship
 ctx.fillStyle='#e2e8f0';ctx.fillRect(cx+r*0.9,cy-r*1.15,10,26);
 ctx.fillStyle='#ff5a3a';ctx.fillRect(cx+r*0.9+2,cy-r*1.15-8,6,8);
 ctx.fillStyle='#ffb347';ctx.fillRect(cx+r*0.9+3,cy-r*1.15+26,4,10);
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
  '<div><span>危険度</span><b>'+p.hazard+'（スコア×'+p.multiplier+'）</b></div></div>'+
  '<p class="note">'+esc(p.note)+'</p>';
}
function warnings(){
 const w=[];
 if(run.hp<30)w.push('体力が危険');
 if(run.oxy<25)w.push('酸素が少ない');
 if(run.sat<25)w.push('空腹');
 if(run.hyd<25)w.push('喉が渇いている');
 if(run.temp<22)w.push('体温が低い');
 if(run.temp>78)w.push('体温が高い');
 if(isNight(run)&&!atBase(run))w.push('夜。拠点へ戻ろう');
 else if(run.min/60>=16.5&&run.min/60<19&&!atBase(run))w.push('夕方。夜が近い');
 if(run.weather&&run.weather.startIn<=0)w.push(run.weather.type+'の中にいる');
 else if(run.weather)w.push(run.weather.type+'が近づいている');
 return w;
}
function render(){
 if(!run){renderTitle();return;}
 const t=tileAt(run,run.player.x,run.player.y),info=TILE[t.t];
 const canGather=info&&Object.keys(info.yield).length&&t.amt>0;
 const warn=warnings();
 let html='<header><div class="ttl">RETURN WINDOW</div><div class="clock">'+timeText(run)+'　'+esc(run.planet.name)+'</div></header>';
 html+='<div class="objective">目的: '+esc(objective(run))+(warn.length?'　<span class="warn">'+esc(warn.join(' ／ '))+'</span>':'')+'</div>';
 html+='<div class="stats">'+
  bar('体力',run.hp,100,'#ff5a7a')+bar('酸素',run.oxy,run.oxyMax,'#3fd8ff')+
  bar('満腹',run.sat,100,'#ffb347')+bar('水分',run.hyd,100,'#4da3ff')+
  bar('体温',run.temp,100,'#ff9d5c')+
  '<div class="stat"><span>Lv</span><div class="bar"><i style="width:'+clamp(run.xp/run.xpNext*100,0,100)+'%;background:#c792ff"></i></div><b>'+run.level+'</b></div></div>';
 html+='<div class="res">'+resChips()+'</div>';
 html+='<main><section class="mapwrap"><canvas id="map" width="900" height="660"></canvas>'+
  '<div class="here">現在地: '+info.name+(t.amt>0&&info.charges?'（残り'+t.amt+'回）':'')+
  (atBase(run)?'　施設'+Object.keys(run.facilities).length+'基':'')+'</div></section>';
 html+='<aside><nav class="tabs">'+
  [['act','行動'],['build','施設'],['craft','製作'],['skill','ビルド'],['log','ログ']].map(x=>
   '<button data-tab="'+x[0]+'" class="'+(tab===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</nav>';
 html+='<div class="panel">'+panelHtml(canGather,info)+'</div></aside></main>';
 html+='<div class="logbox"><div class="loghead">LOG</div><div class="log" id="log">'+
  run.log.slice(-30).map(l=>'<div class="l-'+l.kind+'">[DAY '+l.day+'] '+esc(l.text)+'</div>').join('')+'</div></div>';
 app.innerHTML=html+modalHtml();
 drawMap();
 const lg=document.getElementById('log');if(lg)lg.scrollTop=lg.scrollHeight;
 if(!run.popupSeen||showPlanet)drawPlanet('planetCv');
 bind();
}
function panelHtml(canGather,info){
 if(tab==='act'){
  let h='<div class="actions">';
  h+='<button data-act="gather" '+(canGather?'':'disabled')+'>採集する'+(canGather?'（'+Object.keys(info.yield).map(k=>RES_NAME[k]).join('・')+'）':'')+'</button>';
  h+='<button data-act="eat" '+(run.res.food>=1?'':'disabled')+'>食べる（食料'+Math.floor(run.res.food)+'）</button>';
  h+='<button data-act="drink" '+(run.res.water>=1?'':'disabled')+'>飲む（水'+Math.floor(run.res.water)+'）</button>';
  h+='<button data-act="med" '+(run.res.med>=1?'':'disabled')+'>医薬品（'+Math.floor(run.res.med)+'）</button>';
  h+='<button data-act="rest">休息する（2時間）</button>';
  h+='<button data-act="sleep" '+(atBase(run)?'':'disabled')+'>拠点で眠る（朝まで）</button>';
  h+='<button data-act="signal" '+(atBase(run)&&run.signal<SIGNAL.length?'':'disabled')+'>信号修理: '+esc(objective(run))+'</button>';
  h+='<button data-act="planet">惑星情報</button>';
  h+='<button data-act="title">タイトルへ</button>';
  h+='</div><p class="hint">マップをタップで移動。矢印キー／WASDでも移動。夜は視界が狭く危険。</p>';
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
  return '<div class="list">'+TOOLS.map(t=>{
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
 if(run.ended){
  const s=scoreOf(run);
  return '<div class="modal"><div class="card"><h2>ゲームオーバー</h2><p>'+esc(run.ended.cause)+'。DAY '+run.day+'、探索率'+s.exploredPct+'%。</p>'+
   scoreHtml(s)+'<button data-act="new">新しい惑星へ</button> <button data-act="title">タイトルへ</button></div></div>';
 }
 if(run.returnChoice){
  const s=scoreOf(run);
  return '<div class="modal"><div class="card"><h2>帰還ウィンドウ開放</h2><p>信号装置が完成し、救助船が接近している。</p>'+
   scoreHtml(s)+'<button data-act="return">帰還して記録を確定</button> <button data-act="next">次の惑星へ進む</button></div></div>';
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
   '<p class="note">目的: 信号装置を完成させて帰還する。昼に探索し、夜は拠点へ戻ろう。</p>'+
   '<button data-act="closePlanet">探索開始</button></div></div>';
 }
 return '';
}
function scoreHtml(s){
 return '<div class="prows">'+s.parts.map(p=>'<div><span>'+p[0]+'</span><b>'+p[1]+'</b></div>').join('')+
  '<div><span>危険度倍率</span><b>×'+s.multiplier+'</b></div>'+
  '<div><span>スコア</span><b>'+s.total+'</b></div>'+
  '<div><span>自己ベスト</span><b>'+Math.max(best,s.total)+'</b></div></div>';
}
function renderTitle(){
 const saved=loadSave();
 app.innerHTML='<div class="title"><canvas id="titleCv" width="720" height="360"></canvas>'+
  '<h1>RETURN WINDOW</h1><p>異星で生き延び、信号を完成させて帰還せよ</p>'+
  (oldDiscarded?'<p class="warn">旧バージョンの進行中データは仕様変更のため破棄されました。自己ベストは保持されています。</p>':'')+
  '<p>BEST '+best+'</p><div class="choices">'+
  (saved?'<button data-act="continue">続きから（DAY '+saved.day+'・'+esc(saved.planet.name)+'）</button>':'')+
  '<button data-act="new">新規開始</button></div>'+
  '<p class="hint">タップ／クリックで移動、採集して資源を集め、拠点に施設を作り、信号装置を完成させる。夜は危険。敵はいない。</p></div>';
 const cv=document.getElementById('titleCv');
 if(cv){const ctx=cv.getContext('2d');ctx.fillStyle='#05070f';ctx.fillRect(0,0,720,360);
  let seed=12345;const sr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  ctx.fillStyle='#fff';for(let i=0;i<140;i++)ctx.fillRect(sr()*720,sr()*300,2,2);
  ctx.fillStyle='#0d3d66';ctx.beginPath();ctx.arc(560,110,72,0,7);ctx.fill();
  ctx.fillStyle='#14532d';for(let i=0;i<16;i++)ctx.fillRect(500+sr()*110,55+sr()*100,18,10);
  ctx.fillStyle='#1b2b45';ctx.fillRect(0,300,720,60);
  ctx.fillStyle='#2fe8c8';for(let i=0;i<24;i++)ctx.fillRect(sr()*720,292+sr()*14,4,10);
  ctx.fillStyle='#e2e8f0';ctx.fillRect(120,262,54,38);ctx.fillStyle='#ff5a3a';ctx.fillRect(158,238,14,24);
  ctx.fillStyle='#fff';ctx.fillRect(210,272,14,14);ctx.fillStyle='#ffb347';ctx.fillRect(208,286,18,16);}
 bind();
}
function after(){save();render();}
function startMove(path){
 if(moving||!path||!path.length)return;
 moving=true;
 const step=()=>{
  if(!path.length||run.ended||run.event||run.pendingLevel||run.returnChoice){moving=false;after();return;}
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
 app.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>{resolveEvent(run,parseInt(b.dataset.event,10));after();});
 app.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{
  const a=b.dataset.act;
  if(a==='new'){run=newRun();tab='act';showPlanet=false;after();}
  else if(a==='continue'){run=loadSave();tab='act';render();}
  else if(a==='title'){save();run=null;renderTitle();}
  else if(a==='closePlanet'){run.popupSeen=true;showPlanet=false;after();}
  else if(a==='planet'){showPlanet=true;render();}
  else if(a==='gather'){gather(run);after();}
  else if(a==='eat'){eat(run);after();}
  else if(a==='drink'){drink(run);after();}
  else if(a==='med'){useMed(run);after();}
  else if(a==='rest'){rest(run);after();}
  else if(a==='sleep'){sleep(run);after();}
  else if(a==='signal'){repairSignal(run);after();}
  else if(a==='next'){run=nextPlanet(run);tab='act';showPlanet=false;after();}
  else if(a==='return'){save();try{localStorage.removeItem(SAVE_KEY);}catch(e){}run=null;renderTitle();}
 });
 const cv=document.getElementById('map');
 if(cv)cv.onclick=e=>{
  if(moving||run.ended||run.event||run.pendingLevel||run.returnChoice||!run.popupSeen)return;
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
 if(!run||moving||run.ended||run.event||run.pendingLevel||run.returnChoice||!run.popupSeen)return;
 const k=e.key.toLowerCase();
 const dirs={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
 if(dirs[k]){e.preventDefault();moveStep(run,dirs[k][0],dirs[k][1]);after();}
 else if(k===' '||k==='e'){e.preventDefault();gather(run);after();}
 else if(k==='1'){eat(run);after();}
 else if(k==='2'){drink(run);after();}
 else if(k==='3'){useMed(run);after();}
});
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js?v=8').catch(()=>{});}
renderTitle();
}
