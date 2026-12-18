'use strict';
/* RETURN WINDOW v7 — 異星探索サバイバル（作業ゲー寄り） */
const SAVE_KEY='return-window-v7';
const BEST_KEY='return-window-best';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const fmt=n=>{n=Math.floor(n);if(n>=1e6)return (n/1e6).toFixed(2)+'M';if(n>=1e4)return (n/1e3).toFixed(1)+'k';return String(n)};
const fmt1=n=>n>=100?fmt(n):(Math.round(n*10)/10).toString();
const RES=[
 {id:'food',name:'食料',color:'#ffb347'},{id:'water',name:'水',color:'#3fd8ff'},
 {id:'metal',name:'金属',color:'#c9d6e8'},{id:'fiber',name:'繊維',color:'#7dff8a'},
 {id:'elec',name:'電子部品',color:'#ffe28a'},{id:'energy',name:'エネルギー',color:'#c792ff'}];
const RES_NAME=Object.fromEntries(RES.map(r=>[r.id,r.name]));
const WORK=[
 {id:'forage',res:'food',name:'植物を採る',base:1},
 {id:'water',res:'water',name:'水を汲む',base:1},
 {id:'mine',res:'metal',name:'岩を掘る',base:1},
 {id:'fiber',res:'fiber',name:'繊維を集める',base:1},
 {id:'salvage',res:'elec',name:'残骸を漁る',base:.6},
 {id:'crystal',res:'energy',name:'結晶を砕く',base:.8}];
const PLANET_TYPES=[
 {id:'jungle',name:'密林惑星',pal:['#071a12','#123d26','#2fe8c8'],mult:{food:1.7,water:1.3,metal:.85,fiber:1.8,elec:.8,energy:.9},oxy:.6,env:.5,temp:26,tox:35,rad:10,storm:30,grav:1.0,note:'食料と繊維が豊富。毒性植物と病気に注意。'},
 {id:'desert',name:'砂漠惑星',pal:['#1a1206','#4a3416','#ffb347'],mult:{food:.5,water:.4,metal:1.2,fiber:.5,elec:.8,energy:1.4},oxy:1.0,env:.8,temp:42,tox:15,rad:30,storm:45,grav:.9,note:'水と食料が乏しい。浄水と温室を早めに。'},
 {id:'ice',name:'氷結惑星',pal:['#06121f','#274b66','#bfeaff'],mult:{food:.6,water:1.6,metal:1.0,fiber:.5,elec:.7,energy:.9},oxy:.9,env:1.2,temp:-24,tox:5,rad:15,storm:50,grav:1.1,note:'水は多いが極寒。暖房と食料確保が課題。'},
 {id:'volcano',name:'火山惑星',pal:['#1a0705','#4d1a10','#ff7a59'],mult:{food:.5,water:.5,metal:1.8,fiber:.4,elec:1.0,energy:1.8},oxy:1.2,env:1.3,temp:55,tox:55,rad:35,storm:25,grav:1.15,note:'金属とエネルギーが豊富。高温と毒性ガスに注意。'},
 {id:'crystal',name:'結晶惑星',pal:['#12071f','#33204d','#c792ff'],mult:{food:.7,water:.8,metal:1.1,fiber:.6,elec:1.3,energy:2.0},oxy:1.1,env:.6,temp:12,tox:25,rad:45,storm:20,grav:.8,note:'エネルギー結晶が豊富。食料は自給したい。'},
 {id:'swamp',name:'湿地惑星',pal:['#0a1a0d','#24401f','#a8e063'],mult:{food:1.4,water:1.5,metal:.6,fiber:1.4,elec:.6,energy:.6},oxy:.7,env:.9,temp:24,tox:60,rad:10,storm:40,grav:1.0,note:'食料と水は豊富だが毒性が高い。'},
 {id:'radiation',name:'放射線惑星',pal:['#141a06','#3d4a16','#d8ff5e'],mult:{food:.8,water:.8,metal:1.4,fiber:.7,elec:1.5,energy:1.2},oxy:1.0,env:1.4,temp:18,tox:40,rad:85,storm:30,grav:1.05,note:'電子部品が多いが放射線が強い。遮蔽板を。'},
 {id:'ocean',name:'海洋惑星',pal:['#04121f','#0d3a5c','#3fd8ff'],mult:{food:1.5,water:2.0,metal:.45,fiber:1.1,elec:.6,energy:.8},oxy:.8,env:.7,temp:21,tox:10,rad:5,storm:65,grav:.95,note:'海のみの惑星。船と筏が拠点。水と魚は豊富、金属が少ない。',workNames:{forage:'魚を獲る',water:'真水化する',mine:'海底を掘る',fiber:'海藻を集める',salvage:'漂流物を漁る',crystal:'発光結晶を拾う'}},
 {id:'gas',name:'ガス惑星',pal:['#160d1f','#3d2a52','#ff9de2'],mult:{food:.7,water:.9,metal:.8,fiber:.8,elec:1.1,energy:1.9},oxy:1.7,env:1.0,temp:8,tox:70,rad:25,storm:70,grav:.6,note:'ガスに包まれた惑星。浮遊拠点で暮らす。酸素が薄く毒性が高い。',workNames:{forage:'浮遊植物を採る',water:'霧を集める',mine:'浮遊岩を掘る',fiber:'ガス繊維を集める',salvage:'漂流残骸を漁る',crystal:'ガスを圧縮する'}},
 {id:'rock',name:'岩石惑星',pal:['#12100c','#3a352b','#d8c9a3'],mult:{food:.6,water:.6,metal:1.9,fiber:.5,elec:1.0,energy:1.0},oxy:1.3,env:.7,temp:5,tox:20,rad:30,storm:35,grav:1.3,note:'金属が非常に豊富。食料と水の自給が鍵。'},
 {id:'fungus',name:'菌類惑星',pal:['#0d1a14','#1f4034','#5effc3'],mult:{food:1.9,water:1.1,metal:.6,fiber:1.6,elec:.7,energy:.9},oxy:.5,env:.8,temp:20,tox:50,rad:15,storm:25,grav:.9,note:'菌類が食料と酸素を供給する。胞子の毒性に注意。'},
 {id:'storm',name:'嵐惑星',pal:['#0a0f1f','#26355c','#8ab8ff'],mult:{food:.9,water:1.2,metal:1.1,fiber:.8,elec:1.2,energy:1.6},oxy:.9,env:1.1,temp:14,tox:25,rad:20,storm:90,grav:1.0,note:'嵐が頻繁に来る。電力と遮蔽が重要。'}];
const NAME_A=['ロギ','ケプラ','ヴェガ','ノクス','アストラ','ミラ','セレス','オルフェ','タリ','ゼノ','ルーメ','カイロ'];
const NAME_B=['ティ','オン','ア','イス','エラ','ウム','オス','イナ','エク','アラ'];
const FACILITIES=[
 {id:'purifier',name:'浄水装置',desc:'水 +0.12/秒',cost:{metal:6,fiber:4},prod:{water:.12},power:1},
 {id:'greenhouse',name:'温室',desc:'食料 +0.11/秒',cost:{metal:5,fiber:8},prod:{food:.11},power:1},
 {id:'generator',name:'発電機',desc:'電力供給 +7',cost:{metal:12,energy:4},prod:{},power:-7},
 {id:'solar',name:'太陽光パネル',desc:'電力供給 +5',cost:{metal:8,elec:4},prod:{},power:-5},
 {id:'mining',name:'採掘ドローン',desc:'金属 +0.10/秒',cost:{metal:12,elec:3},prod:{metal:.10},power:2},
 {id:'gather',name:'採集ドローン',desc:'繊維 +0.09/秒、食料 +0.04/秒',cost:{metal:10,fiber:6},prod:{fiber:.09,food:.04},power:1},
 {id:'workshop',name:'工作台',desc:'電子部品 +0.05/秒',cost:{metal:16,fiber:6},prod:{elec:.05},power:2},
 {id:'extractor',name:'結晶抽出機',desc:'エネルギー +0.06/秒',cost:{metal:14,elec:5},prod:{energy:.06},power:2},
 {id:'filter',name:'空気フィルター',desc:'酸素を回復する',cost:{metal:9,fiber:6},prod:{},power:1,oxygen:.30},
 {id:'heater',name:'暖房・冷却装置',desc:'環境ダメージを軽減',cost:{metal:8,energy:3},prod:{},power:1,envCut:.18},
 {id:'shield',name:'遮蔽板',desc:'嵐・放射線の被害を軽減',cost:{metal:12,elec:4},prod:{},power:1,envCut:.15},
 {id:'storage',name:'保存庫',desc:'資源の上限 +90',cost:{metal:9,fiber:9},prod:{},power:0,cap:90},
 {id:'antenna',name:'補助アンテナ',desc:'信号装置のコスト -6%',cost:{metal:14,elec:8},prod:{},power:2,signalCut:.06}];
const UPGRADES=[
 {id:'tools',name:'工具',desc:'作業量 +50%',cost:{metal:10,fiber:5},growth:2.2},
 {id:'suit',name:'防護スーツ',desc:'酸素・空腹・水分の消費 -18%',cost:{fiber:12,elec:4},growth:2.2},
 {id:'pack',name:'大容量パック',desc:'資源の上限 +50',cost:{fiber:10,metal:6},growth:2.0}];
const SIGNAL_STAGES=[
 {name:'アンテナを立てる',cost:{metal:25,fiber:15}},
 {name:'送信機を作る',cost:{metal:40,elec:20,energy:10}},
 {name:'座標を計算する',cost:{metal:30,elec:35,energy:25}},
 {name:'救助船を誘導する',cost:{metal:60,fiber:30,elec:45,energy:40}},
 {name:'帰還ウィンドウを開く',cost:{metal:80,elec:60,energy:70}}];
const SKILL_BRANCHES=[
 {id:'manual',name:'手作業',nodes:[['熟練の手つき','作業量 +50%',1],['一撃入魂','作業で10%の確率で5倍',1],['省エネ作業','作業の消費 -35%',1],['ついで採集','作業のたび繊維も少し得る',2],['超人的な腕力','作業量 さらに2倍',3]]},
 {id:'auto',name:'自動化',nodes:[['効率運転','自動生産 +30%',1],['省電力','施設の電力消費 -30%',1],['量産体制','施設コスト -18%',2],['常時稼働','放置中の生産が100%反映される',2],['完全自動化','自動生産 さらに +60%',3]]},
 {id:'survive',name:'生存',nodes:[['節制','空腹・水分の消費 -30%',1],['自動飲食','空腹・水分が減ると自動で飲食する',1],['自己回復','体力が少しずつ回復する',2],['低酸素適応','酸素消費 -45%',2],['不屈','体力上限 +60、環境ダメージ半減',3]]}];
const SKILLS=[];
SKILL_BRANCHES.forEach(b=>b.nodes.forEach((n,i)=>SKILLS.push({id:b.id+(i+1),branch:b.id,branchName:b.name,tier:i,name:n[0],desc:n[1],cost:n[2],pre:i?b.id+i:null})));
const EVENTS=[
 {title:'嵐が近づいている',text:'空が暗くなり、風が強まってきた。',choices:[['拠点を補強する',{metal:-6},'補強が間に合った。'],['そのまま作業を続ける',{hp:-8},'嵐に叩かれたが作業は進んだ。'],['シェルターで待つ',{satiety:-6},'嵐が過ぎるのを待った。']]},
 {title:'漂着物が流れ着いた',text:'見覚えのないコンテナが拠点の近くにある。',choices:[['開けてみる',{elec:8,metal:6},'使える部品が入っていた。'],['慎重に調べる',{energy:6},'エネルギーセルを見つけた。'],['無視する',{},'何も起きなかった。']]},
 {title:'小さな生物が寄ってきた',text:'人懐っこい生物が、こちらを見ている。',choices:[['食料を分ける',{food:-2,fiber:10},'お礼に繊維の束を持ってきた。'],['追い払う',{},'生物は去っていった。'],['観察する',{hp:4},'穏やかな時間に癒された。']]},
 {title:'施設の調子が悪い',text:'異音がしている。放置すると悪化しそうだ。',choices:[['部品を使って直す',{elec:-4},'完全に直った。'],['叩いて直す',{hp:-4},'直ったが手を痛めた。'],['放置する',{energy:-6},'電力が漏れ続けている。']]},
 {title:'珍しい鉱脈を見つけた',text:'作業場の近くに、輝く鉱脈がある。',choices:[['掘り尽くす',{metal:14,hydration:-8},'大量の金属を得た。'],['少しだけ掘る',{metal:6},'無理なく金属を得た。']]},
 {title:'体調が優れない',text:'頭が重い。無理は禁物だ。',choices:[['しっかり休む',{hp:14,satiety:-6},'だいぶ回復した。'],['薬草を探す',{food:4,hp:6},'効く植物を見つけた。'],['気合で乗り切る',{hp:-6},'悪化した。']]},
 {title:'信号の残響',text:'通信機が一瞬、誰かの声のような音を拾った。',choices:[['解析する',{elec:6},'座標の手がかりを得た。'],['記録だけする',{},'記録した。いつか役立つかもしれない。']]},
 {title:'水源の様子がおかしい',text:'水の色が変わっている。',choices:[['濾過して使う',{fiber:-5,water:10},'安全な水を確保した。'],['そのまま飲む',{hp:-8,hydration:15},'腹を壊した。'],['別の水源を探す',{water:5},'少し離れた場所で見つけた。']]},
 {title:'夜空に光の筋',text:'流星のような光が、遠くに落ちた。',choices:[['落下地点へ行く',{energy:12,hp:-5},'エネルギー結晶の破片を得た。'],['眺めるだけにする',{hp:5},'美しい光景だった。']]},
 {title:'食料が傷みかけている',text:'保存状態が良くない。',choices:[['今すぐ食べる',{satiety:20},'腹いっぱいになった。'],['乾燥保存する',{fiber:-4},'保存が効くようになった。'],['捨てる',{food:-4},'もったいないが安全第一だ。']]}];
function rngOf(run){if(!run._rng)run._rng=mulberry(run.rngState||run.seed);return run._rng}
function rnd(run){const r=rngOf(run)();run.rngState=(run.rngState+0x6D2B79F5)>>>0;return r}
function ri(run,a,b){return a+Math.floor(rnd(run)*(b-a+1))}
function rf(run,a,b){return a+rnd(run)*(b-a)}
function pick(run,arr){return arr[Math.floor(rnd(run)*arr.length)]}
function hasSkill(run,id){return run.skills.includes(id)}
function log(run,text,kind){run.log.push({t:Math.floor(run.elapsed),text,kind:kind||'info'});if(run.log.length>80)run.log.splice(0,run.log.length-80)}
function genPlanet(run,stage,typeId){
 const type=typeId?PLANET_TYPES.find(t=>t.id===typeId):pick(run,PLANET_TYPES);
 const p={type:type.id,typeName:type.name,pal:type.pal,note:type.note,mult:type.mult,workNames:type.workNames||{},
  name:pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99),
  oxygen:Math.round(clamp(24/type.oxy+rf(run,-5,5),3,32)),
  food:Math.round(clamp(type.mult.food*45+rf(run,-10,10),3,98)),
  water:Math.round(clamp(type.mult.water*45+rf(run,-10,10),3,98)),
  gravity:Math.round((type.grav+rf(run,-.08,.08))*100)/100,
  temp:Math.round(type.temp+rf(run,-6,6)),toxicity:Math.round(clamp(type.tox+rf(run,-10,10),0,98)),
  radiation:Math.round(clamp(type.rad+rf(run,-10,10),0,98)),storm:Math.round(clamp(type.storm+rf(run,-12,12),0,98)),
  oxyDecay:type.oxy,env:type.env,seed:ri(run,1,999999)};
 p.hazard=Math.round(clamp((p.toxicity+p.radiation+p.storm)/3+Math.abs(p.temp-18)*.5+Math.max(0,16-p.oxygen)*1.2+(stage-1)*5,5,100));
 p.multiplier=Math.round((1+p.hazard/100)*100)/100;
 return p;
}
function planetWarnings(p){
 const w=[p.note];
 if(p.oxygen<12)w.push('酸素が薄い。空気フィルターを早めに作りたい');
 if(p.food<30)w.push('食物が乏しい。温室で自給しよう');
 if(p.water<30)w.push('水が少ない。浄水装置が重要になる');
 if(p.radiation>55)w.push('放射線が強い。遮蔽板があると安全');
 if(p.storm>60)w.push('嵐が多い。電力と備蓄に余裕を持とう');
 return w;
}
function newRun(seed){
 const run={v:7,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:1,elapsed:0,totalElapsed:0,
  res:{food:4,water:4,metal:0,fiber:0,elec:0,energy:0},
  stats:{hp:100,maxHp:100,oxygen:100,satiety:85,hydration:85},
  facilities:{},upgrades:{tools:0,suit:0,pack:0},skills:[],sp:0,signal:0,popupSeen:false,
  gathered:0,clicks:0,built:0,milestones:{},log:[],event:null,nextEventAt:110,resting:false,
  ended:null,clearChoice:false,lastSavedAt:Date.now(),warned:{}};
 run.rngState=run.seed>>>0;run.planet=genPlanet(run,1);
 log(run,'不時着した。資源を集め、拠点を作り、信号装置を完成させよう。','warn');
 return run;
}
function setupNextPlanet(run){
 run.stage++;run.elapsed=0;run.signal=0;run.facilities={};run.built=0;run.gathered=0;run.milestones={};
 run.res={food:4,water:4,metal:0,fiber:0,elec:0,energy:0};
 run.stats={hp:run.stats.maxHp,maxHp:run.stats.maxHp,oxygen:100,satiety:85,hydration:85};
 run.popupSeen=false;run.clearChoice=false;run.event=null;run.nextEventAt=110;run.resting=false;run.warned={};
 run.planet=genPlanet(run,run.stage);
 log(run,'新たな惑星「'+run.planet.name+'」に着陸した。','warn');
}
function capOf(run){return 80+(run.facilities.storage||0)*90+run.upgrades.pack*50}
function addRes(run,id,amt){const before=run.res[id];run.res[id]=clamp(run.res[id]+amt,0,capOf(run));return run.res[id]-before}
function costScale(run){return Math.pow(1.6,run.stage-1)}
function facilityCost(run,f){
 const n=run.facilities[f.id]||0;const growth=Math.pow(1.38,n)*(hasSkill(run,'auto3')?.82:1);
 const out={};Object.entries(f.cost).forEach(([k,v])=>out[k]=Math.ceil(v*growth));return out;
}
function upgradeCost(run,u){
 const n=run.upgrades[u.id]||0;const out={};
 Object.entries(u.cost).forEach(([k,v])=>out[k]=Math.ceil(v*Math.pow(u.growth,n)));return out;
}
function signalCost(run){
 if(run.signal>=SIGNAL_STAGES.length)return null;
 const cut=Math.max(.55,1-(run.facilities.antenna||0)*.06);
 const out={};Object.entries(SIGNAL_STAGES[run.signal].cost).forEach(([k,v])=>out[k]=Math.ceil(v*costScale(run)*cut));return out;
}
function canAfford(run,cost){return Object.entries(cost).every(([k,v])=>run.res[k]>=v)}
function pay(run,cost){Object.entries(cost).forEach(([k,v])=>run.res[k]-=v)}
function powerBalance(run){
 let supply=4,use=0;
 FACILITIES.forEach(f=>{const n=run.facilities[f.id]||0;if(f.power<0)supply+=-f.power*n;else use+=f.power*n});
 if(hasSkill(run,'auto2'))use*=.7;
 return {supply,use:Math.round(use*10)/10,ratio:use<=0?1:clamp(supply/use,0,1)};
}
function productionRates(run){
 const pw=powerBalance(run);
 const mult=(hasSkill(run,'auto1')?1.3:1)*(hasSkill(run,'auto5')?1.6:1)*pw.ratio;
 const rates={};RES.forEach(r=>rates[r.id]=0);
 FACILITIES.forEach(f=>{const n=run.facilities[f.id]||0;Object.entries(f.prod).forEach(([k,v])=>rates[k]+=v*n*mult)});
 return rates;
}
function clickYield(run,work){
 let y=work.base*run.planet.mult[work.res]*Math.pow(1.5,run.upgrades.tools);
 if(hasSkill(run,'manual1'))y*=1.5;
 if(hasSkill(run,'manual5'))y*=2;
 const s=run.stats;
 if(s.satiety<=0||s.hydration<=0)y*=.45;else if(s.satiety<25||s.hydration<25)y*=.75;
 if(s.oxygen<=0)y*=.5;
 return y;
}
function workName(run,work){return run.planet.workNames[work.id]||work.name}
function gainSP(run,n,why){run.sp+=n;log(run,'スキルポイント +'+n+'（'+why+'）','good')}
function milestone(run,key,why){if(run.milestones[key])return;run.milestones[key]=1;gainSP(run,1,why)}
function checkMilestones(run){
 [50,150,300,600,1000,1600,2600].forEach(t=>{if(run.gathered>=t)milestone(run,'g'+t,'資源累計 '+t)});
 [1,3,6,10,15,22].forEach(t=>{if(run.built>=t)milestone(run,'b'+t,'施設 '+t+' 基')});
}
function doWork(run,workId){
 if(run.ended||run.clearChoice||run.event)return null;
 const work=WORK.find(w=>w.id===workId);if(!work)return null;
 run.resting=false;
 let y=clickYield(run,work),crit=false;
 if(hasSkill(run,'manual2')&&rnd(run)<.10){y*=5;crit=true}
 const got=addRes(run,work.res,y);
 run.gathered+=got;run.clicks++;
 if(hasSkill(run,'manual4'))run.gathered+=addRes(run,'fiber',y*.25);
 const consume=(hasSkill(run,'manual3')?.65:1)*Math.pow(.82,run.upgrades.suit);
 run.stats.satiety=clamp(run.stats.satiety-.16*consume,0,100);
 run.stats.hydration=clamp(run.stats.hydration-.19*consume,0,100);
 run.stats.oxygen=clamp(run.stats.oxygen-.10*run.planet.oxyDecay*(hasSkill(run,'survive4')?.55:1),0,100);
 checkMilestones(run);
 return {res:work.res,amount:got,crit};
}
function eat(run){if(run.res.food>=1&&run.stats.satiety<98){run.res.food-=1;run.stats.satiety=clamp(run.stats.satiety+38,0,100);return true}return false}
function drink(run){if(run.res.water>=1&&run.stats.hydration<98){run.res.water-=1;run.stats.hydration=clamp(run.stats.hydration+40,0,100);return true}return false}
function buyFacility(run,id){
 const f=FACILITIES.find(x=>x.id===id);if(!f)return false;
 const cost=facilityCost(run,f);if(!canAfford(run,cost))return false;
 pay(run,cost);run.facilities[id]=(run.facilities[id]||0)+1;run.built++;
 log(run,f.name+'を建てた（'+run.facilities[id]+'基目）。','good');checkMilestones(run);return true;
}
function buyUpgrade(run,id){
 const u=UPGRADES.find(x=>x.id===id);if(!u)return false;
 const cost=upgradeCost(run,u);if(!canAfford(run,cost))return false;
 pay(run,cost);run.upgrades[id]++;log(run,u.name+'を強化した（Lv'+run.upgrades[id]+'）。','good');return true;
}
function buySignal(run){
 const cost=signalCost(run);if(!cost||!canAfford(run,cost))return false;
 pay(run,cost);const stage=SIGNAL_STAGES[run.signal];run.signal++;
 log(run,'信号装置: 「'+stage.name+'」完了（'+run.signal+'/'+SIGNAL_STAGES.length+'）。','good');
 gainSP(run,1,'信号段階 '+run.signal);
 if(run.signal>=SIGNAL_STAGES.length){run.clearChoice=true;log(run,'信号装置が完成した。救助船が接近している。','good')}
 return true;
}
function buySkill(run,id){
 const s=SKILLS.find(x=>x.id===id);if(!s||run.skills.includes(id)||run.sp<s.cost)return false;
 if(s.pre&&!run.skills.includes(s.pre))return false;
 run.sp-=s.cost;run.skills.push(id);
 if(id==='survive5'){run.stats.maxHp+=60;run.stats.hp+=60}
 log(run,'スキル取得: '+s.name,'good');return true;
}
function applyEffects(run,eff){
 Object.entries(eff||{}).forEach(([k,v])=>{
  if(RES_NAME[k]){if(v>=0)addRes(run,k,v);else run.res[k]=Math.max(0,run.res[k]+v)}
  else if(k==='hp')run.stats.hp=clamp(run.stats.hp+v,0,run.stats.maxHp);
  else if(k==='satiety')run.stats.satiety=clamp(run.stats.satiety+v,0,100);
  else if(k==='hydration')run.stats.hydration=clamp(run.stats.hydration+v,0,100);
  else if(k==='oxygen')run.stats.oxygen=clamp(run.stats.oxygen+v,0,100);
 });
}
function drawEvent(run){
 const e=pick(run,EVENTS);
 run.event={title:e.title,text:e.text,choices:e.choices};
 run.nextEventAt=run.elapsed+rf(run,110,180);
}
function resolveEvent(run,idx){
 if(!run.event)return null;
 const choice=run.event.choices[idx];if(!choice)return null;
 applyEffects(run,choice[1]);log(run,run.event.title+': '+choice[2],'info');
 const result=choice[2];run.event=null;
 if(run.stats.hp<=0)endRun(run,'力尽きた');
 return result;
}
function endRun(run,cause){if(run.ended)return;run.ended={cause};log(run,'ゲームオーバー: '+cause,'err')}
function tick(run,dt,offline){
 if(run.ended||run.clearChoice)return;
 if(run.event&&!offline)return;
 run.elapsed+=dt;run.totalElapsed+=dt;
 const rates=productionRates(run);
 RES.forEach(r=>{if(rates[r.id]>0)run.gathered+=addRes(run,r.id,rates[r.id]*dt)});
 if(offline){checkMilestones(run);return}
 const s=run.stats,p=run.planet,suit=Math.pow(.82,run.upgrades.suit);
 const consume=(hasSkill(run,'survive1')?.7:1)*suit*(run.resting?.55:1);
 s.satiety=clamp(s.satiety-.20*consume*dt,0,100);
 s.hydration=clamp(s.hydration-.25*consume*dt,0,100);
 const oxyRate=.085*p.oxyDecay*(hasSkill(run,'survive4')?.55:1)*suit;
 const filterN=run.facilities.filter||0,pw=powerBalance(run);
 if(filterN>0)s.oxygen=clamp(s.oxygen+(.30*filterN*pw.ratio-oxyRate)*dt,0,100);
 else s.oxygen=clamp(s.oxygen-oxyRate*dt,0,100);
 if(run.resting){s.hp=clamp(s.hp+1.1*dt,0,s.maxHp);s.oxygen=clamp(s.oxygen+.12*dt,0,100)}
 if(hasSkill(run,'survive3'))s.hp=clamp(s.hp+.25*dt,0,s.maxHp);
 const autoAt=hasSkill(run,'survive2')?35:12;
 if(s.satiety<autoAt&&run.res.food>=1)eat(run);
 if(s.hydration<autoAt&&run.res.water>=1)drink(run);
 let envCut=1;
 FACILITIES.forEach(f=>{if(f.envCut)envCut-=f.envCut*(run.facilities[f.id]||0)});
 envCut=clamp(envCut,.25,1)*(hasSkill(run,'survive5')?.5:1);
 let dmg=0;
 if(s.satiety<=0)dmg+=.55;
 if(s.hydration<=0)dmg+=.75;
 if(s.oxygen<=0)dmg+=.9;
 dmg+=Math.max(0,p.env-.55)*.10*envCut;
 if(dmg>0)s.hp=clamp(s.hp-dmg*dt,0,s.maxHp);
 [['satiety','空腹'],['hydration','水分不足'],['oxygen','酸素不足']].forEach(([k,label])=>{
  if(s[k]<20&&!run.warned[k]){run.warned[k]=1;log(run,label+'が危険な水準だ。','err')}
  if(s[k]>=35)run.warned[k]=0;
 });
 if(s.hp<=0){endRun(run,'生存に失敗した');return}
 if(run.elapsed>=run.nextEventAt&&run.elapsed>60)drawEvent(run);
 checkMilestones(run);
}
function applyOffline(run,seconds){
 const capped=Math.min(seconds,7200);
 if(capped<60)return 0;
 tick(run,capped*(hasSkill(run,'auto4')?1:.5),true);
 log(run,'不在中の自動生産を反映した（約'+Math.round(capped/60)+'分）。','info');
 return capped;
}
function scoreOf(run){
 const resValue=RES.reduce((sum,r)=>sum+run.res[r.id]*10,0);
 const parts=[['到達惑星',(run.stage-1)*8000+run.signal*1200],['資源累計',Math.round(run.gathered*2)],
  ['施設',run.built*250],['残り資源',Math.round(resValue)],['スキル',run.skills.length*400]];
 const base=parts.reduce((s,p)=>s+p[1],0);
 return {parts,base,multiplier:run.planet.multiplier,total:Math.round(base*run.planet.multiplier)};
}
function chooseReturn(run,next){
 if(next){setupNextPlanet(run);return true}
 run.ended={cause:'帰還成功',returned:true};run.clearChoice=false;
 log(run,'救助船に回収された。帰還成功。','good');return true;
}
/* ---------- UI ---------- */
let run=null,savedRun=null,best=0,tab='work',showPlanet=false,oldDiscarded=false,lastTs=0,saveTimer=0,uiTimer=0;
const $=id=>document.getElementById(id);
function loadBest(){try{best=parseInt(localStorage.getItem(BEST_KEY)||'0',10)||0}catch(e){best=0}}
function saveBest(){const sc=scoreOf(run).total;if(sc>best){best=sc;try{localStorage.setItem(BEST_KEY,String(best))}catch(e){}}}
function save(){if(!run)return;run.lastSavedAt=Date.now();const copy=Object.assign({},run);delete copy._rng;
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(copy))}catch(e){}}
function loadRun(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(!raw){
   if(['return-window-v6','return-window-v5','return-window-v4','return-window-v3','return-window-v2','return-window-v1'].some(k=>localStorage.getItem(k)))oldDiscarded=true;
   return null;
  }
  const data=JSON.parse(raw);
  if(!data||data.v!==7||!data.planet||!data.res||!data.stats)return null;
  const elapsed=(Date.now()-(data.lastSavedAt||Date.now()))/1000;
  run=data;
  if(!run.ended&&!run.clearChoice)applyOffline(run,elapsed);
  return run;
 }catch(e){return null}
}
function costText(cost){
 return Object.entries(cost).map(([k,v])=>{
  const ok=run.res[k]>=v;
  return '<span class="'+(ok?'ok':'ng')+'">'+RES_NAME[k]+' '+fmt(v)+'</span>';
 }).join(' ');
}
function statBar(label,val,max,color){
 const pct=clamp(val/max*100,0,100);
 return '<div class="stat"><span>'+label+'</span><div class="bar"><i style="width:'+pct+'%;background:'+color+'"></i></div><b>'+Math.ceil(val)+'</b></div>';
}
function headerHTML(){
 const rates=productionRates(run),pw=powerBalance(run),cap=capOf(run);
 return '<div class="resbar">'+RES.map(r=>
  '<div class="res"><span style="color:'+r.color+'">'+r.name+'</span><b id="res-'+r.id+'">'+fmt(run.res[r.id])+'</b><small id="rate-'+r.id+'">+'+fmt1(rates[r.id])+'/秒</small></div>').join('')+
  '<div class="res"><span>電力</span><b id="power">'+pw.use+'/'+pw.supply+'</b><small>'+(pw.ratio<1?'不足':'正常')+'</small></div>'+
  '<div class="res"><span>上限</span><b>'+cap+'</b><small>SP '+run.sp+'</small></div></div>';
}
function signalHTML(){
 const cost=signalCost(run);
 if(!cost)return '<div class="signal"><b>信号装置 完成</b></div>';
 const stage=SIGNAL_STAGES[run.signal];
 return '<div class="signal"><div class="signal-head"><b>信号装置 '+run.signal+'/'+SIGNAL_STAGES.length+'</b><span>'+stage.name+'</span></div>'+
  '<div class="bar big"><i style="width:'+(run.signal/SIGNAL_STAGES.length*100)+'%"></i></div>'+
  '<div class="signal-cost">'+costText(cost)+'</div>'+
  '<button class="primary" id="signal-btn" '+(canAfford(run,cost)?'':'disabled')+'>'+stage.name+'</button></div>';
}
function workHTML(){
 const s=run.stats;
 return '<canvas id="scene" width="720" height="220"></canvas>'+
 '<div class="stats">'+
  statBar('体力',s.hp,s.maxHp,'#ff7a59')+statBar('酸素',s.oxygen,100,'#3fd8ff')+
  statBar('満腹',s.satiety,100,'#ffb347')+statBar('水分',s.hydration,100,'#7dff8a')+'</div>'+
 '<div class="survive-btns">'+
  '<button id="eat-btn">食べる（食料 '+fmt(run.res.food)+'）</button>'+
  '<button id="drink-btn">飲む（水 '+fmt(run.res.water)+'）</button>'+
  '<button id="rest-btn" class="'+(run.resting?'on':'')+'">'+(run.resting?'休息中…':'休息する')+'</button></div>'+
 signalHTML()+
 '<div class="work-grid">'+WORK.map(w=>{
  const y=clickYield(run,w);
  return '<button class="work-btn" data-work="'+w.id+'"><span>'+workName(run,w)+'</span><small>'+RES_NAME[w.res]+' +'+fmt1(y)+'</small></button>';
 }).join('')+'</div>'+logHTML(4);
}
function facilitiesHTML(){
 const pw=powerBalance(run);
 return '<p class="note">電力 '+pw.use+' / '+pw.supply+(pw.ratio<1?'（不足のため生産が低下中）':'')+'</p>'+
 '<h3>道具の製作</h3><div class="cards">'+UPGRADES.map(u=>{
  const cost=upgradeCost(run,u);
  return '<div class="card"><b>'+u.name+' Lv'+run.upgrades[u.id]+'</b><p>'+u.desc+'</p><div class="cost">'+costText(cost)+'</div>'+
   '<button data-upgrade="'+u.id+'" '+(canAfford(run,cost)?'':'disabled')+'>製作する</button></div>';
 }).join('')+'</div><h3>施設</h3><div class="cards">'+FACILITIES.map(f=>{
  const n=run.facilities[f.id]||0,cost=facilityCost(run,f);
  return '<div class="card"><b>'+f.name+(n?' ×'+n:'')+'</b><p>'+f.desc+(f.power>0?'／電力 '+f.power:f.power<0?'':'／電力不要')+'</p><div class="cost">'+costText(cost)+'</div>'+
   '<button data-facility="'+f.id+'" '+(canAfford(run,cost)?'':'disabled')+'>建てる</button></div>';
 }).join('')+'</div>';
}
function skillsHTML(){
 return '<p class="note">スキルポイント: <b>'+run.sp+'</b>（資源累計・施設数・信号段階で獲得）</p>'+
 SKILL_BRANCHES.map(b=>'<h3>'+b.name+'</h3><div class="cards">'+
  SKILLS.filter(s=>s.branch===b.id).map(s=>{
   const owned=run.skills.includes(s.id);
   const locked=s.pre&&!run.skills.includes(s.pre);
   return '<div class="card '+(owned?'owned':'')+'"><b>'+s.name+'</b><p>'+s.desc+'</p>'+
    (owned?'<span class="tag">取得済み</span>':'<button data-skill="'+s.id+'" '+((locked||run.sp<s.cost)?'disabled':'')+'>SP '+s.cost+' で取得</button>')+'</div>';
  }).join('')+'</div>').join('');
}
function logHTML(n){
 const items=run.log.slice(-(n||14));
 return '<div class="log"><div class="log-head">LOG</div>'+items.map(l=>
  '<div class="log-line '+l.kind+'">['+Math.floor(l.t/60)+'分'+String(l.t%60).padStart(2,'0')+'秒] '+esc(l.text)+'</div>').join('')+'</div>';
}
function recordHTML(){
 const p=run.planet,sc=scoreOf(run);
 return '<div class="panel"><h3>'+esc(p.name)+'（'+p.typeName+'）</h3>'+
 '<p>酸素 '+p.oxygen+'%／食物 '+p.food+'／水 '+p.water+'／重力 '+p.gravity+'G／気温 '+p.temp+'℃／毒性 '+p.toxicity+'／放射線 '+p.radiation+'／嵐 '+p.storm+'</p>'+
 '<p>'+esc(p.note)+'</p><p>経過 '+Math.floor(run.elapsed/60)+'分'+Math.floor(run.elapsed%60)+'秒／作業 '+run.clicks+'回／資源累計 '+fmt(run.gathered)+'</p>'+
 '<p>スコア '+fmt(sc.total)+'（危険度倍率 ×'+sc.multiplier+'）／自己ベスト '+fmt(best)+'</p>'+
 '<button id="planet-btn">惑星情報</button> <button id="quit-btn">タイトルへ戻る</button></div>'+logHTML(16);
}
function planetModalHTML(){
 const p=run.planet;
 return '<div class="modal"><div class="modal-box"><canvas id="planet-canvas" width="320" height="200"></canvas>'+
 '<h2>'+esc(p.name)+'</h2><p class="sub">'+p.typeName+'／危険度 '+p.hazard+'</p>'+
 '<div class="planet-stats">'+
 [['酸素',p.oxygen+'%'],['食物',p.food],['水',p.water],['重力',p.gravity+'G'],['気温',p.temp+'℃'],['毒性',p.toxicity],['放射線',p.radiation],['嵐',p.storm]]
 .map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'+
 '<p>'+planetWarnings(p).map(esc).join('<br>')+'</p>'+
 '<p>資源を集めて拠点を作り、信号装置を完成させて帰還しよう。</p>'+
 '<button class="primary" id="planet-close">作業開始</button></div></div>';
}
function eventHTML(){
 const e=run.event;
 return '<div class="modal"><div class="modal-box"><h2>'+esc(e.title)+'</h2><p>'+esc(e.text)+'</p>'+
 e.choices.map((c,i)=>'<button class="choice" data-event="'+i+'">'+esc(c[0])+'</button>').join('')+'</div></div>';
}
function endHTML(){
 const sc=scoreOf(run);
 const title=run.clearChoice?'信号装置が完成した':(run.ended&&run.ended.returned?'帰還成功':'ゲームオーバー');
 const body=run.clearChoice?'救助船が接近している。帰還するか、次の惑星へ進むか選ぼう。':esc(run.ended?run.ended.cause:'');
 return '<div class="modal"><div class="modal-box"><h2>'+title+'</h2><p>'+body+'</p>'+
 '<div class="score">'+sc.parts.map(([k,v])=>'<div><span>'+k+'</span><b>'+fmt(v)+'</b></div>').join('')+
 '<div><span>危険度倍率</span><b>×'+sc.multiplier+'</b></div><div class="total"><span>スコア</span><b>'+fmt(sc.total)+'</b></div></div>'+
 (run.clearChoice
  ?'<button class="primary" id="return-btn">帰還して記録を確定</button><button class="choice" id="next-btn">次の惑星へ進む</button>'
  :'<button class="primary" id="restart-btn">タイトルへ</button>')+'</div></div>';
}
function render(){
 const app=$('app');
 if(!run){
  app.innerHTML='<div class="title"><canvas id="title-canvas" width="720" height="260"></canvas>'+
  '<h1>RETURN WINDOW</h1><p>異星で資源を集め、拠点を作り、信号を完成させて帰還せよ</p>'+
  (oldDiscarded?'<p class="note">旧バージョンの進行中データは仕様変更のため破棄されました。自己ベストは保持されています。</p>':'')+
  (best?'<p class="note">自己ベスト '+fmt(best)+'</p>':'')+
  '<button class="primary big-btn" id="new-btn">新規開始</button>'+
  (savedRun?'<button class="big-btn" id="continue-btn">続きから</button>':'')+'</div>';
  drawTitle();
  $('new-btn').onclick=()=>{run=newRun();tab='work';save();render()};
  const cb=$('continue-btn');if(cb)cb.onclick=()=>{run=savedRun;tab='work';render()};
  return;
 }
 let main='';
 if(tab==='work')main=workHTML();
 else if(tab==='facilities')main=facilitiesHTML();
 else if(tab==='skills')main=skillsHTML();
 else main=recordHTML();
 app.innerHTML='<header><div class="head-row"><b>RETURN WINDOW</b><span>'+esc(run.planet.name)+'（'+run.planet.typeName+'）／'+run.stage+'惑星目／'+Math.floor(run.elapsed/60)+'分'+String(Math.floor(run.elapsed%60)).padStart(2,'0')+'秒</span></div>'+
 headerHTML()+'</header><main>'+main+'</main>'+
 '<nav>'+[['work','作業'],['facilities','製作・施設'],['skills','スキル'+(run.sp?' ('+run.sp+')':'')],['record','記録']]
  .map(([id,label])=>'<button data-tab="'+id+'" class="'+(tab===id?'on':'')+'">'+label+'</button>').join('')+'</nav>'+
 (!run.popupSeen||showPlanet?planetModalHTML():'')+
 (run.event?eventHTML():'')+
 ((run.clearChoice||run.ended)?endHTML():'');
 bindUI();drawScene();drawPlanet();
}
function bindUI(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
 document.querySelectorAll('[data-work]').forEach(b=>b.onclick=e=>{
  const r=doWork(run,b.dataset.work);
  if(r){floatText(e,'+'+fmt1(r.amount)+' '+RES_NAME[r.res],r.crit);updateHeader()}
 });
 document.querySelectorAll('[data-facility]').forEach(b=>b.onclick=()=>{if(buyFacility(run,b.dataset.facility)){save();render()}});
 document.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{if(buyUpgrade(run,b.dataset.upgrade)){save();render()}});
 document.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{if(buySkill(run,b.dataset.skill)){save();render()}});
 document.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>{resolveEvent(run,parseInt(b.dataset.event,10));save();render()});
 const sb=$('signal-btn');if(sb)sb.onclick=()=>{if(buySignal(run)){saveBest();save();render()}};
 const eb=$('eat-btn');if(eb)eb.onclick=()=>{eat(run);render()};
 const db=$('drink-btn');if(db)db.onclick=()=>{drink(run);render()};
 const rb=$('rest-btn');if(rb)rb.onclick=()=>{run.resting=!run.resting;render()};
 const pc=$('planet-close');if(pc)pc.onclick=()=>{run.popupSeen=true;showPlanet=false;save();render()};
 const pb=$('planet-btn');if(pb)pb.onclick=()=>{showPlanet=true;render()};
 const qb=$('quit-btn');if(qb)qb.onclick=()=>{save();savedRun=run;run=null;render()};
 const ret=$('return-btn');if(ret)ret.onclick=()=>{chooseReturn(run,false);saveBest();save();render()};
 const nxt=$('next-btn');if(nxt)nxt.onclick=()=>{chooseReturn(run,true);tab='work';save();render()};
 const rst=$('restart-btn');if(rst)rst.onclick=()=>{saveBest();run=null;try{localStorage.removeItem(SAVE_KEY)}catch(e){}render()};
}
function floatText(e,text,crit){
 const el=document.createElement('div');el.className='float'+(crit?' crit':'');el.textContent=text;
 el.style.left=(e.clientX-20)+'px';el.style.top=(e.clientY-24)+'px';
 document.body.appendChild(el);setTimeout(()=>el.remove(),900);
}
function updateHeader(){
 if(!run)return;
 const rates=productionRates(run),pw=powerBalance(run);
 RES.forEach(r=>{const a=$('res-'+r.id),b=$('rate-'+r.id);
  if(a)a.textContent=fmt(run.res[r.id]);if(b)b.textContent='+'+fmt1(rates[r.id])+'/秒'});
 const p=$('power');if(p)p.textContent=pw.use+'/'+pw.supply;
}
function drawStars(ctx,w,h,seed,n){
 const rng=mulberry(seed);
 ctx.fillStyle='#e2e8f0';
 for(let i=0;i<n;i++){ctx.globalAlpha=.3+rng()*.7;ctx.fillRect(Math.floor(rng()*w),Math.floor(rng()*h*.7),2,2)}
 ctx.globalAlpha=1;
}
function drawTitle(){
 const c=$('title-canvas');if(!c)return;const ctx=c.getContext('2d');
 ctx.fillStyle='#05070f';ctx.fillRect(0,0,720,260);drawStars(ctx,720,260,42,140);
 ctx.fillStyle='#2b4a73';ctx.beginPath();ctx.arc(560,80,46,0,7);ctx.fill();
 ctx.fillStyle='#3fd8ff';ctx.beginPath();ctx.arc(545,66,12,0,7);ctx.fill();
 ctx.fillStyle='#123d26';ctx.fillRect(0,210,720,50);
 ctx.fillStyle='#2fe8c8';for(let x=0;x<720;x+=24)ctx.fillRect(x,206,10,6);
 drawAstronaut(ctx,330,168,0);
 ctx.fillStyle='#c9d6e8';ctx.fillRect(392,150,4,60);ctx.fillRect(378,142,32,6);
 ctx.strokeStyle='#ffe28a';ctx.beginPath();ctx.arc(394,140,14,0,7);ctx.stroke();
}
function drawAstronaut(ctx,x,y,phase){
 const bob=Math.sin(phase)*2;
 ctx.fillStyle='#e2e8f0';ctx.fillRect(x,y+bob,16,20);
 ctx.fillStyle='#3fd8ff';ctx.fillRect(x+3,y+3+bob,10,8);
 ctx.fillStyle='#ffb347';ctx.fillRect(x-6,y+4+bob,6,14);
 ctx.fillStyle='#c9d6e8';
 ctx.fillRect(x+2,y+20+bob,5,12);ctx.fillRect(x+9,y+20-bob,5,12);
}
function drawScene(){
 const c=$('scene');if(!c||!run)return;const ctx=c.getContext('2d');
 const p=run.planet,W=720,H=220;
 ctx.fillStyle=p.pal[0];ctx.fillRect(0,0,W,H);drawStars(ctx,W,H,p.seed,90);
 ctx.fillStyle=p.pal[2];ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(640,44,26,0,7);ctx.fill();ctx.globalAlpha=1;
 ctx.fillStyle=p.pal[1];
 for(let x=0;x<W;x+=36){const h=28+((x*7+p.seed)%40);ctx.fillRect(x,178-h,36,h+42)}
 ctx.fillRect(0,178,W,42);
 ctx.fillStyle=p.pal[2];for(let x=0;x<W;x+=18)ctx.fillRect(x,174,8,5);
 /* 船 */
 ctx.fillStyle='#8fa8c8';ctx.fillRect(60,128,74,42);ctx.fillStyle='#5b7aa6';ctx.fillRect(78,108,38,24);
 ctx.fillStyle='#ffe28a';ctx.fillRect(88,116,16,10);
 /* 信号塔（段階で高くなる） */
 const towerH=26+run.signal*22;
 ctx.fillStyle='#c9d6e8';ctx.fillRect(648,178-towerH,5,towerH);ctx.fillRect(632,172-towerH,36,5);
 if(run.signal>0){ctx.strokeStyle='#ffe28a';ctx.beginPath();ctx.arc(650,168-towerH,10+run.signal*3,0,7);ctx.stroke()}
 /* 施設 */
 const built=Object.entries(run.facilities);
 let fx=170;
 built.forEach(([id,n])=>{
  for(let i=0;i<Math.min(n,3);i++){
   if(fx>610)break;
   const f=FACILITIES.find(x=>x.id===id);
   ctx.fillStyle=f&&f.power<0?'#ffe28a':p.pal[2];
   ctx.fillRect(fx,150,26,28);ctx.fillStyle='#0f1c30';ctx.fillRect(fx+4,156,18,8);
   fx+=34;
  }
 });
 drawAstronaut(ctx,150,142,run.elapsed*4);
 if(run.resting){ctx.fillStyle='#e2e8f0';ctx.font='16px monospace';ctx.fillText('Z z',176,140)}
}
function drawPlanet(){
 const c=$('planet-canvas');if(!c||!run)return;const ctx=c.getContext('2d');
 const p=run.planet;
 ctx.fillStyle='#05070f';ctx.fillRect(0,0,320,200);drawStars(ctx,320,200,p.seed,70);
 ctx.fillStyle=p.pal[1];ctx.beginPath();ctx.arc(160,100,72,0,7);ctx.fill();
 const rng=mulberry(p.seed+7);ctx.fillStyle=p.pal[2];
 for(let i=0;i<16;i++){const a=rng()*6.28,r=rng()*58;
  ctx.globalAlpha=.5+rng()*.5;ctx.fillRect(160+Math.cos(a)*r,100+Math.sin(a)*r,10+rng()*16,6+rng()*8)}
 ctx.globalAlpha=1;ctx.strokeStyle=p.pal[2];ctx.beginPath();ctx.arc(160,100,72,0,7);ctx.stroke();
}
function loop(ts){
 requestAnimationFrame(loop);
 if(!run)return;
 const dt=Math.min(.25,(ts-lastTs)/1000||0);lastTs=ts;
 if(run.popupSeen&&!showPlanet){
  const hadEvent=!!run.event,wasEnded=!!run.ended,wasClear=run.clearChoice;
  tick(run,dt,false);
  if((!hadEvent&&run.event)||(!wasEnded&&run.ended)||(!wasClear&&run.clearChoice)){saveBest();save();render();return}
 }
 uiTimer+=dt;saveTimer+=dt;
 if(uiTimer>.5){uiTimer=0;updateHeader();
  if(tab==='work'){const s=run.stats;
   const bars=document.querySelectorAll('.stats .bar i');
   const vals=[s.hp/s.maxHp*100,s.oxygen,s.satiety,s.hydration];
   bars.forEach((b,i)=>{if(vals[i]!=null)b.style.width=clamp(vals[i],0,100)+'%'});
   const nums=document.querySelectorAll('.stats b');
   const nv=[s.hp,s.oxygen,s.satiety,s.hydration];
   nums.forEach((b,i)=>{if(nv[i]!=null)b.textContent=Math.ceil(nv[i])});
   drawScene();
  }
 }
 if(saveTimer>3){saveTimer=0;save()}
}
if(typeof document!=='undefined'){
 loadBest();savedRun=loadRun();run=null;
 render();
 requestAnimationFrame(loop);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js?v=7').catch(()=>{});
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={PLANET_TYPES,WORK,FACILITIES,UPGRADES,SIGNAL_STAGES,SKILLS,EVENTS,RES,
  newRun,genPlanet,tick,doWork,eat,drink,buyFacility,buyUpgrade,buySignal,buySkill,signalCost,
  facilityCost,upgradeCost,canAfford,productionRates,powerBalance,clickYield,applyOffline,
  resolveEvent,scoreOf,chooseReturn,capOf,hasSkill,workName};
}
