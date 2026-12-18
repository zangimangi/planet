'use strict';
/* PLANET v12 — 生物の種と惑星図鑑を集め、船の部屋と図鑑で眺める収集ゲーム */
const SAVE_KEY='planet-v10';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hashStr(s){let h=2166136261;for(let i=0;i<String(s).length;i++){h^=String(s).charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rngFrom(seed){const r=mulberry(typeof seed==='string'?hashStr(seed):seed);return{r,ri:(a,b)=>a+Math.floor(r()*(b-a+1)),rf:(a,b)=>a+r()*(b-a),pick:a=>a[Math.floor(r()*a.length)],chance:p=>r()<p,
 shuffle:a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}}}
const FOODS=[['fruit','木の実'],['bug','虫'],['fish','小魚'],['nectar','花蜜']];
const FOOD_NAME=Object.fromEntries(FOODS);
const ROOMS=[
 {id:'forest',name:'森の部屋',level:1,sky:'#123d2a',far:'#1d5c3a',ground:'#2e7d46',accent:'#a8e063'},
 {id:'aquarium',name:'水槽',level:1,sky:'#07304d',far:'#0b4a6e',ground:'#0e6b8f',accent:'#3fd8ff'},
 {id:'desert',name:'砂漠の部屋',level:1,sky:'#4a2c14',far:'#7a4a1e',ground:'#c98f3d',accent:'#ffe28a'},
 {id:'snow',name:'雪原の部屋',level:2,sky:'#274b73',far:'#7fb2d9',ground:'#e8f4ff',accent:'#ffffff'},
 {id:'floating',name:'浮遊空間',level:3,sky:'#241243',far:'#3b1d6e',ground:'#5b3a9e',accent:'#ff9de2'},
 {id:'volcano',name:'火山の部屋',level:4,sky:'#2b0d0d',far:'#571d14',ground:'#3a2a2a',accent:'#ff7a3d'},
 {id:'crystal',name:'結晶の部屋',level:5,sky:'#10233f',far:'#274b73',ground:'#3d6e9e',accent:'#8ef6ff'},
 {id:'mushroom',name:'菌類の部屋',level:6,sky:'#1d2b12',far:'#35551d',ground:'#4a6e2e',accent:'#d8ff7a'}
];
const roomById=id=>ROOMS.find(r=>r.id===id)||ROOMS[0];
/* id,name,reqLevel,room,sky,far,ground,accent,habitat,areas,desc */
const TYPE_ROWS=[
 ['jungle','密林惑星',1,'forest','#06281c','#0b3d2a','#14532d','#2fe8c8','forest',['林の入口','川辺','巨木の根元','霧の奥地'],'湿った空気と巨木の影。葉の擦れる音が絶えない。'],
 ['desert','砂漠惑星',1,'desert','#3d2410','#7a4a1e','#c98f3d','#ffe28a','desert',['砂丘','オアシス','岩陰','古い遺跡'],'乾いた風と熱い砂。影に生き物の気配がある。'],
 ['wetland','湿地惑星',1,'aquarium','#0a2e2a','#14524a','#1d6e5c','#7dffc8','water',['浅瀬','葦原','泥の島','霧の池'],'水と泥と葦。水面に波紋が広がる。'],
 ['rock','岩石惑星',1,'desert','#1a1f2e','#333d52','#596579','#c9d6e8','rock',['岩原','峡谷','石の塔','洞窟の口'],'風化した岩と静かな谷。石の隙間に巣がある。'],
 ['moss','苔惑星',1,'forest','#102b16','#1d4a24','#2e6e35','#b8ff8a','forest',['苔の丘','朽ち木の森','泉','緑の洞窟'],'一面の苔が光を吸い、柔らかい緑に包まれる。'],
 ['salt','塩原惑星',1,'desert','#2e2a3d','#6e6a8f','#e8e4f4','#ffffff','desert',['塩の平原','結晶の柱','干上がった湖','風の丘'],'白い塩原が星明かりを跳ね返す。'],
 ['ice','氷結惑星',2,'snow','#10233f','#7fb2d9','#e8f4ff','#8ef6ff','snow',['雪原','氷の湖','氷柱の森','吹雪の尾根'],'白い静寂と氷のきらめき。毛皮の生物が多い。'],
 ['fungal','菌類惑星',2,'mushroom','#1d2b12','#35551d','#4a6e2e','#d8ff7a','forest',['胞子の森','巨大キノコ','光る菌床','地下洞窟'],'胞子が漂い、菌糸が淡く光る。'],
 ['ocean','海洋惑星',3,'aquarium','#06283d','#0b4a6e','#0e6b8f','#3fd8ff','water',['珊瑚の浅瀬','小島','深い海溝','潮の洞窟'],'見渡す限りの海。島は小さく、波は穏やか。'],
 ['gas','ガス惑星',3,'floating','#241243','#3b1d6e','#5b3a9e','#ff9de2','float',['雲の海','浮遊岩','嵐の渦の縁','虹色の雲層'],'厚い雲の海を、浮遊する生物が漂う。'],
 ['crystal','結晶惑星',3,'crystal','#10233f','#274b73','#3d6e9e','#8ef6ff','rock',['結晶原','光の峡谷','鏡の池','水晶の塔'],'結晶が光を砕き、虹色に散らす。'],
 ['volcano','火山惑星',4,'volcano','#2b0d0d','#571d14','#3a2a2a','#ff7a3d','rock',['溶岩原','火口の縁','灰の森','温泉の谷'],'熱い大地と灰の雪。耐熱の生物が暮らす。'],
 ['radiation','放射線惑星',4,'crystal','#142b12','#2e571d','#4a7d2e','#b8ff3d','rock',['緑の荒野','廃墟','光る泉','遮蔽岩の谷'],'淡く光る荒野。探索者スーツの強化が要る。'],
 ['storm','嵐惑星',4,'floating','#1a2438','#333d52','#4a5a73','#ffe28a','float',['風の平原','雷の丘','雲の切れ間','竜巻の跡'],'強い風と遠雷。空を泳ぐ生物が多い。'],
 ['coral','珊瑚惑星',5,'aquarium','#07304d','#0e6b8f','#ff8ab0','#ffd8e8','water',['珊瑚礁','ラグーン','海の洞窟','潮溜まり'],'色とりどりの珊瑚と小魚の群れ。'],
 ['aurora','オーロラ惑星',5,'snow','#0a1430','#1d3a6e','#d8ecff','#7dffc8','snow',['凍った湖','針葉樹の森','オーロラの丘','氷の洞窟'],'夜空を光の帯が流れ、雪が色づく。'],
 ['deepsea','深海惑星',5,'aquarium','#020a1a','#06283d','#0a3d5c','#3fd8ff','water',['深海平原','熱水噴出孔','発光生物の森','海底峡谷'],'光の届かない海。生物自身が光る。'],
 ['gravity','重力異常惑星',6,'floating','#1a0d2e','#3b1d6e','#6e4ab8','#c792ff','float',['浮く岩原','逆さまの滝','重力の渦','空の島'],'石も水も空に浮かぶ、不思議な重力の星。'],
 ['skyisland','浮島惑星',6,'floating','#0d2e4a','#1d5c8f','#7fb2d9','#ffffff','float',['浮島の草原','雲の橋','滝の島','風の神殿'],'雲海の上に島々が浮かぶ。'],
 ['twinmoon','双子月惑星',6,'forest','#101a33','#274b73','#2e5c46','#ffe8b8','forest',['月の丘','静かな湖','影の森','石の祭壇'],'二つの月が空に並び、夜が明るい。'],
 ['crystalcave','結晶洞窟惑星',7,'crystal','#0a1226','#1d3a6e','#3d6e9e','#c792ff','rock',['洞窟入口','水晶の大広間','地下湖','光る回廊'],'地表は静かで、地下に結晶の世界が広がる。'],
 ['magnetic','磁気嵐惑星',7,'crystal','#1a0d2e','#571d6e','#8f3db8','#ff9de2','float',['磁石の原','砂鉄の丘','嵐の目','浮遊する岩'],'磁気が砂鉄を踊らせ、空が紫に光る。'],
 ['ember','残り火惑星',7,'volcano','#1a0d08','#3d1d0d','#571d14','#ffb347','rock',['灰の平原','残り火の谷','黒曜石の森','煙の泉'],'燃え尽きた大地に、小さな火が残る。'],
 ['prism','プリズム惑星',8,'crystal','#12233f','#3d6e9e','#8ef6ff','#ff9de2','float',['虹の平原','光の塔','色の湖','万華鏡の谷'],'光が七色に分かれ、風景が刻々と変わる。']
];
const PLANET_TYPES=TYPE_ROWS.map(r=>({id:r[0],name:r[1],reqLevel:r[2],room:r[3],pal:{sky:r[4],far:r[5],ground:r[6],accent:r[7]},habitat:r[8],areas:r[9],desc:r[10]}));
const typeById=id=>PLANET_TYPES.find(t=>t.id===id)||PLANET_TYPES[0];
function shade(hex,f){const n=parseInt(hex.slice(1),16);const c=v=>clamp(Math.round(v*f),0,255);
 return '#'+[c((n>>16)&255),c((n>>8)&255),c(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function mixColor(a,b,t){const na=parseInt(a.slice(1),16),nb=parseInt(b.slice(1),16);
 const c=(x,y)=>clamp(Math.round(x+(y-x)*t),0,255);
 return '#'+[c((na>>16)&255,(nb>>16)&255),c((na>>8)&255,(nb>>8)&255),c(na&255,nb&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}
/* 惑星ごとの個別パラメータ。seedから決まるので旧セーブの惑星にも後付けできる */
function planetParams(planet){
 const g=rngFrom('params:'+planet.seed+':'+planet.typeId);
 const type=typeById(planet.typeId);
 const humidity=type.habitat==='water'?g.ri(70,98):type.habitat==='desert'?g.ri(2,25):g.ri(20,85);
 return {
  humidity,
  atmosphere:g.pick(['澄んでいる','薄い霧','厚い雲','色づいた空','星が昼も見える','静電気を帯びる']),
  dayLength:Math.round(g.rf(9,38)*10)/10,
  moons:g.pick([0,1,1,1,2,2,3]),
  ring:g.chance(type.habitat==='float'?.45:.18),
  tendency:{water:'水生の生物が多い',float:'浮遊する生物が多い',snow:'毛皮の生物が多い',forest:'森に棲む生物が多い',desert:'乾きに強い生物が多い',rock:'岩場に棲む生物が多い'}[type.habitat]||'',
  skyDay:mixColor(type.pal.sky,'#7fb2d9',g.rf(.05,.4)),
  skyNight:mixColor(type.pal.sky,'#02040c',g.rf(.35,.7)),
  visual:{variant:g.rf(.78,1.28),pattern:g.pick(['continents','bands','craters','clouds','crystals','spots']),
   cloud:g.rf(.05,.5),polar:g.chance(.4),tilt:g.rf(-.35,.35),glow:g.chance(.3)}
 };
}
function planetWithParams(planet){return planet&&planet.visual?planet:Object.assign({},planet,planetParams(planet))}
const PERSONALITIES=['人懐こい','好奇心旺盛','のんびり','臆病','警戒心が強い','食いしん坊','甘えん坊','マイペース'];
const RARITIES=[['common','よくいる'],['uncommon','少し珍しい'],['rare','珍しい'],['legendary','幻の']];
const NAME_A=['ルン','ポル','ミル','タリ','コロ','フィ','セラ','ノル','アミ','ユリ','ハル','モコ','ピコ','ララ','ソル','テト','クム','ニア','オル','ベル'];
const NAME_B=['バナ','リス','モア','ティ','ポン','ラビ','セロ','ミミ','トル','ナギ','ホシ','ルカ','ペコ','サリ','ドリ','クジ','マロ','フィア','ノコ','レム'];
const PLANET_A=['タリ','セロ','ミル','ノア','ルカ','フィア','オル','ベル','クム','ニア','ソル','テト','アミ','ユリ','ハル','モコ'];
const PLANET_B=['ア','オス','イラ','ウン','エラ','イス','オラ','ウム','イア','エス'];
function planetName(g){return g.pick(PLANET_A)+g.pick(PLANET_B)+'-'+g.ri(2,99)}
function speciesName(g){return g.pick(NAME_A)+g.pick(NAME_B)}
function genPlanet(seed,typeId){
 const g=rngFrom('planet:'+seed);
 const type=typeId?typeById(typeId):g.pick(PLANET_TYPES);
 const p={id:'p'+hashStr(seed+':'+type.id).toString(36),seed:String(seed),typeId:type.id,name:planetName(g),
  temp:g.ri(-30,45),oxygen:g.ri(5,38),gravity:Math.round(g.rf(.4,1.8)*10)/10,
  climate:g.pick(['穏やか','湿り気が多い','乾いている','風が強い','寒暖差が大きい','霧が多い']),
  feature:g.pick(['星空がよく見える','独特の香りがする','地面が淡く光る','遠くで鳴き声がする','色鮮やかな植物が多い','静かで落ち着く']),
  areas:type.areas.map((name,i)=>({id:'a'+i,name,index:i}))};
 Object.assign(p,planetParams(p));
 return p;
}
const STAR_PALETTES=[
 {core:'#fff3c4',mid:'#ffe28a',edge:'#ff9a3d',glow:'rgba(255,180,80,.35)',label:'黄色い恒星',short:'黄色恒星'},
 {core:'#ffffff',mid:'#cfe8ff',edge:'#6fb7ff',glow:'rgba(120,190,255,.35)',label:'青白い恒星',short:'青白恒星'},
 {core:'#ffe8d8',mid:'#ffb347',edge:'#e05a2b',glow:'rgba(255,120,60,.35)',label:'橙色の恒星',short:'橙色恒星'},
 {core:'#ffd8e8',mid:'#ff8ab0',edge:'#c73d6e',glow:'rgba(255,110,170,.32)',label:'赤い恒星',short:'赤色恒星'},
 {core:'#eaffea',mid:'#a8e063',edge:'#3d9e6e',glow:'rgba(140,255,170,.3)',label:'緑がかった恒星',short:'緑色恒星'}
];
const ORBIT_RADII=[.20,.24,.28,.32,.36,.40];
function genStar(seed){
 const g=rngFrom('star:'+seed);
 const pal=g.pick(STAR_PALETTES);
 return {name:g.pick(PLANET_A)+g.pick(PLANET_B)+'星',label:pal.label,short:pal.short,
  core:pal.core,mid:pal.mid,edge:pal.edge,glow:pal.glow,
  radius:Math.round(g.rf(82,94)),flare:g.ri(5,9),spots:g.ri(3,8)};
}
function assignOrbits(planets,seed){
 const g=rngFrom('orbits:'+seed);
 const base=g.rf(0,Math.PI*2);
 planets.forEach((p,i)=>{
  p.orbitIndex=i;p.distance=i+1;
  p.orbitRadius=ORBIT_RADII[i%ORBIT_RADII.length];
  /* 黄金角で散らして、隣り合う軌道の惑星同士が重ならないようにする */
  p.orbitAngle=base+i*2.399963+g.rf(-.22,.22);
 });
 return planets;
}
function genSolarSystem(level,seed){
 const g=rngFrom('system:'+seed+':'+level);
 const list=[];let guard=0;
 while(list.length<6&&guard++<400){
  const type=g.pick(PLANET_TYPES);
  if(list.some(x=>x.typeId===type.id)&&guard<200)continue;
  const p=genPlanet(seed+'-'+list.length+'-'+g.ri(0,999999),type.id);
  if(list.some(x=>x.name===p.name))continue;
  list.push(p);
 }
 let accessible=list.filter(p=>typeById(p.typeId).reqLevel<=level).length;
 for(let i=0;accessible<2&&i<list.length;i++){
  if(typeById(list[i].typeId).reqLevel>level){
   const easy=PLANET_TYPES.filter(t=>t.reqLevel<=level);
   const np=genPlanet(seed+'-easy'+i,g.pick(easy).id);
   list[i]=np;accessible++;
  }
 }
 assignOrbits(list,seed);
 return {seed:String(seed),id:hashStr('system:'+seed).toString(36).toUpperCase().padStart(4,'0').slice(-4),star:genStar(seed),planets:list};
}
function genNearby(level,seed){return genSolarSystem(level,seed).planets}
function solarLayout(system){
 return (system?system.planets:[]).map((p,i)=>{
  const r=p.orbitRadius!=null?p.orbitRadius:ORBIT_RADII[i%ORBIT_RADII.length];
  const a=p.orbitAngle!=null?p.orbitAngle:i*2.399963;
  return {planet:p,index:i,x:50+Math.cos(a)*r*100,y:50+Math.sin(a)*r*100,radius:r,angle:a};
 });
}
function canTravelTo(state,planet){
 if(!planet)return{ok:false,reason:'惑星が見つからない。'};
 if(state.currentPlanet&&state.currentPlanet.id===planet.id)return{ok:false,current:true,reason:'現在地'};
 if(state.visited&&state.visited[planet.id])return{ok:false,visited:true,reason:'訪問済み。一度離れた惑星には戻れない。'};
 const req=typeById(planet.typeId).reqLevel;
 if(req>state.level)return{ok:false,locked:true,reqLevel:req,reason:'必要レベル '+req+'（宇宙船と探索者の強化）'};
 return{ok:true};
}
const BODY_BY_HABITAT={water:['swim','swim','round','long'],float:['float','float','wing','round'],snow:['fur','round','long','fur'],forest:['round','long','wing','fur'],desert:['long','round','shell','wing'],rock:['shell','round','long','fur']};
const COLORS=['#7dff8a','#3fd8ff','#ffb347','#ff8ab0','#c792ff','#ffe28a','#2fe8c8','#ff7a3d','#a8e063','#8ef6ff','#f4f1de','#e07a5f'];
function genSpecies(planet,areaIndex,daypart,slot){
 const type=typeById(planet.typeId);
 const key=[planet.seed,planet.typeId,areaIndex,daypart,slot].join(':');
 const g=rngFrom('species:'+key);
 const rarityRoll=g.r();
 const rarity=rarityRoll>.97?'legendary':rarityRoll>.88?'rare':rarityRoll>.62?'uncommon':'common';
 const body=g.pick(BODY_BY_HABITAT[type.habitat]||BODY_BY_HABITAT.forest);
 const color=g.pick(COLORS);let accent=g.pick(COLORS);if(accent===color)accent=g.pick(COLORS);
 const parts={body,head:g.pick(['round','pointy','flat','long']),eyes:g.pick(['dot','big','sleepy','star']),
  ears:g.pick(['none','round','pointy','horn','antenna','fin','crest','gills']),limbs:body==='swim'?'fin':body==='float'?'none':g.pick(['legs','legs','wing','fin']),
  tail:g.pick(['none','curl','long','fluffy','fin','leaf']),pattern:g.pick(['none','spots','stripes','belly','stars','crescent','diamond','speckle'])};
 const personality=g.pick(PERSONALITIES);
 const favorite=g.pick(FOODS)[0];
 const size=g.pick(['小さい','中くらい','大きい']);
 const areaName=(planet.areas&&planet.areas[areaIndex]&&planet.areas[areaIndex].name)||'';
 const motion=body==='swim'?'swim':body==='float'||parts.limbs==='wing'?'float':
  g.pick(['hop','walk','walk','dart','sleepy']);
 const voice={wave:g.pick(['sine','triangle','square']),base:Math.round(g.rf(520,1500)),
  notes:g.pick([[1,1.25],[1,1.5,1.25],[1.25,1],[1,1,1.5],[1.5,1.25,1]]),label:g.pick(['ピィ','クルル','ポロン','ミャー','チリチリ','ホゥ','パタパタ','リン'])};
 const trait=g.pick(['尾先が淡く光る','頬の模様が感情で色づく','眠ると小さく鼻を鳴らす','驚くと一瞬だけ跳ねる',
  '好きな音に合わせて体を揺らす','雨の日は機嫌がいい','影を追いかける癖がある','集めた木の実を隠す場所を覚えている',
  '仲間の鳴き声を真似るのが上手い','日向でうたた寝するのが日課','新しい匂いを必ず確かめる','歩くたびに小さな足跡が光る']);
 const habitatLine={water:'水の流れに身を任せ、浅瀬と深みを行き来する',float:'風の層を読み、雲の切れ間を漂う',
  snow:'雪に潜って体温を保ち、吹雪の日は巣で丸くなる',forest:'木陰と茂みを渡り歩き、葉の音で身を隠す',
  desert:'昼の熱を避け、岩陰と砂の中に潜む',rock:'岩の隙間を住処にし、高い場所から周囲を見回す'}[type.habitat]||'';
 const timeLine=daypart==='night'?'夜に目覚め、星明かりの下で活発になる':daypart==='both'?'昼も夜も姿を見せる':
  '朝の光とともに動き出し、夕方には巣へ戻る';
 const persLine={'人懐こい':'人影を見ると近づいてくる','好奇心旺盛':'見慣れないものを必ず調べに来る',
  'のんびり':'急ぐことがなく、よく昼寝をする','臆病':'物音に敏感で、すぐに身を隠す',
  '警戒心が強い':'距離を保ちながらじっと観察する','食いしん坊':'食べ物の匂いにすぐ反応する',
  '甘えん坊':'仲間のそばを離れたがらない','マイペース':'周囲に流されず自分のリズムで動く'}[personality]||'';
 const ecology=areaName+'に棲み、'+habitatLine+'。'+timeLine+'。'+persLine+'。好物は'+FOOD_NAME[favorite]+'。';
 return {id:'sp'+hashStr(key).toString(36),name:speciesName(g),planetId:planet.id,planetName:planet.name,
  typeId:planet.typeId,areaIndex,daypart,parts,color,accent,personality,favorite,size,rarity,
  rarityName:(RARITIES.find(r=>r[0]===rarity)||RARITIES[0])[1],ecology,habitat:type.habitat,room:type.room,
  motion,voice,trait};
}
function speciesForArea(planet,areaIndex,daypart){
 const out=[];
 for(let slot=0;slot<3;slot++)out.push(genSpecies(planet,areaIndex,daypart,slot));
 /* 昼夜どちらにも出る種を1つ混ぜる */
 out.push(genSpecies(planet,areaIndex,'both',areaIndex));
 return out;
}
function makeIndividual(sp,opts){
 opts=opts||{};
 const g=rngFrom('ind:'+(opts.seed||Math.random()));
 const shiny=!!opts.shiny;
 return {id:'c'+Date.now().toString(36)+Math.floor(Math.random()*99999).toString(36),
  speciesId:sp.id,speciesName:sp.name,name:opts.name||sp.name,shiny,
  color:shiny?shiftColor(sp.color):sp.color,accent:shiny?shiftColor(sp.accent):sp.accent,
  parts:sp.parts,personality:sp.personality,favorite:sp.favorite,size:sp.size,rarity:sp.rarity,rarityName:sp.rarityName,
  ecology:sp.ecology,habitat:sp.habitat,room:sp.room,motion:sp.motion||'walk',voice:sp.voice||null,trait:sp.trait||'',
  scale:Math.round(g.rf(.78,1.3)*100)/100,
  planetName:opts.planetName||sp.planetName,areaName:opts.areaName||'',caughtAt:opts.caughtAt||new Date().toISOString().slice(0,10),
  perch:g.ri(0,2),ornament:g.pick(['plant','rock','lamp','none'])};
}
function shiftColor(hex){
 const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 const m=Math.max(r,g,b),mn=Math.min(r,g,b);
 return '#'+[b,m,r].map(v=>clamp(Math.round(v*.75+80),0,255).toString(16).padStart(2,'0')).join('');
}
function xpForLevel(level){return 40+(level-1)*30}
function levelFromXp(xp){let lv=1,rest=xp;while(rest>=xpForLevel(lv)){rest-=xpForLevel(lv);lv++}return{level:lv,into:rest,next:xpForLevel(lv)}}
const UNLOCKS={
 2:['罠','雪原の部屋','氷結・菌類惑星'],
 3:['スキャナー（好物が分かる）','浮遊空間','海洋・ガス・結晶惑星'],
 4:['捕獲ネット','火山の部屋','火山・放射線・嵐惑星'],
 5:['ソナー（色違いの気配）','結晶の部屋','珊瑚・オーロラ・深海惑星'],
 6:['探索者スーツ強化','菌類の部屋','重力異常・浮島・双子月惑星'],
 7:['エンジン強化','結晶洞窟・磁気嵐・残り火惑星'],
 8:['プリズム惑星']
};
function stockCapacity(level){return{fruit:4+level,bug:4+level,fish:4+level,nectar:4+level,trap:level>=2?2+level:0,net:level>=4?1+level:0}}
function defaultState(){
 return {v:12,shipFilter:'all',shipPlanet:'',xp:0,level:1,muted:false,started:false,currentPlanet:null,nearby:[],nearbySeed:1,solarSystem:null,
  areaIndex:0,daypart:'day',stock:{fruit:5,bug:5,fish:5,nectar:5,trap:0,net:0},
  creatures:[],speciesDex:{},planetDex:{},visited:{},room:'forest',dexTab:'planets',migrated:false};
}
function normalizeState(s){
 const d=defaultState();if(!s||typeof s!=='object')return d;
 const out=Object.assign(d,s);
 out.creatures=Array.isArray(s.creatures)?s.creatures:[];
 out.speciesDex=s.speciesDex&&typeof s.speciesDex==='object'?s.speciesDex:{};
 out.planetDex=s.planetDex&&typeof s.planetDex==='object'?s.planetDex:{};
 out.visited=s.visited&&typeof s.visited==='object'?s.visited:{};
 out.nearby=Array.isArray(s.nearby)?s.nearby:[];
 if(s.solarSystem&&Array.isArray(s.solarSystem.planets)&&s.solarSystem.planets.length){
  out.solarSystem=s.solarSystem;
  if(!out.solarSystem.star)out.solarSystem.star=genStar(out.solarSystem.seed||out.nearbySeed||1);
  if(!out.solarSystem.id)out.solarSystem.id=hashStr('system:'+(out.solarSystem.seed||1)).toString(36).toUpperCase().padStart(4,'0').slice(-4);
  if(!out.solarSystem.star.short)out.solarSystem.star.short=out.solarSystem.star.label||'';
  out.solarSystem.planets.forEach((pl,i)=>{if(pl.orbitRadius==null||pl.orbitAngle==null)assignOrbits(out.solarSystem.planets,out.solarSystem.seed||1)});
  out.nearby=out.solarSystem.planets;
 }else if(out.nearby.length){
  /* 旧バージョン: 近辺惑星群をそのまま太陽系として引き継ぐ */
  const seed=s.nearbySeed||1;
  out.solarSystem={seed:String(seed),id:hashStr('system:'+seed).toString(36).toUpperCase().padStart(4,'0').slice(-4),star:genStar(seed),planets:assignOrbits(out.nearby.slice(),seed)};
  out.nearby=out.solarSystem.planets;
 }else out.solarSystem=null;
 out.stock=Object.assign({},d.stock,s.stock||{});
 out.xp=Math.max(0,+s.xp||0);out.level=levelFromXp(out.xp).level;
 return out;
}
function gainXp(state,amount){
 const before=state.level;state.xp+=amount;state.level=levelFromXp(state.xp).level;
 const unlocked=[];
 for(let lv=before+1;lv<=state.level;lv++)(UNLOCKS[lv]||[]).forEach(u=>unlocked.push(u));
 return{levelUp:state.level>before,unlocked};
}
function captureCheck(state,sp,method){
 /* method: hand / food:fruit 等 / trap / net。準備が合えば確実 */
 if(method==='trap')return state.level>=2?(state.stock.trap>0?{ok:true,consume:'trap'}:{ok:false,reason:'罠のストックがない。船で補充しよう。'}):{ok:false,reason:'罠はレベル2で解放される。'};
 if(method==='net')return state.level>=4?(state.stock.net>0?{ok:true,consume:'net'}:{ok:false,reason:'ネットのストックがない。船で補充しよう。'}):{ok:false,reason:'捕獲ネットはレベル4で解放される。'};
 if(method&&method.indexOf('food:')===0){
  const food=method.slice(5);
  if(!(state.stock[food]>0))return{ok:false,reason:FOOD_NAME[food]+'のストックがない。船で補充しよう。'};
  if(food===sp.favorite)return{ok:true,consume:food,favorite:true};
  if(sp.personality==='食いしん坊'||sp.personality==='人懐こい'||sp.personality==='のんびり')return{ok:true,consume:food};
  return{ok:false,reason:sp.name+'は'+FOOD_NAME[food]+'に興味を示さなかった。好物の餌か罠・ネットなら確実だ。',consume:food};
 }
 if(sp.personality==='人懐こい'||sp.personality==='甘えん坊')return{ok:true};
 return{ok:false,reason:sp.name+'は警戒して離れた。餌や罠の準備をしよう。'};
}
function applyCapture(state,sp,individual,method){
 const check=captureCheck(state,sp,method);
 if(!check.ok){if(check.consume)state.stock[check.consume]=Math.max(0,state.stock[check.consume]-1);return{ok:false,reason:check.reason}}
 if(check.consume)state.stock[check.consume]=Math.max(0,state.stock[check.consume]-1);
 const isNew=!state.speciesDex[sp.id]||!state.speciesDex[sp.id].caughtAt;
 const hasNormal=state.creatures.some(c=>c.speciesId===sp.id&&!c.shiny);
 const hasShiny=state.creatures.some(c=>c.speciesId===sp.id&&c.shiny);
 let kept=false,note='';
 if(individual.shiny&&!hasShiny){state.creatures.push(individual);kept=true;note='色違いを船に迎えた。'}
 else if(!individual.shiny&&!hasNormal){state.creatures.push(individual);kept=true;note='船に迎えた。'}
 else note='同じ種がすでに船にいるため、図鑑記録を更新して惑星へ帰した。';
 state.speciesDex[sp.id]={species:sp,seenAt:state.speciesDex[sp.id]&&state.speciesDex[sp.id].seenAt||individual.caughtAt,
  caughtAt:individual.caughtAt,planetName:individual.planetName,areaName:individual.areaName,
  shinySeen:!!(state.speciesDex[sp.id]&&state.speciesDex[sp.id].shinySeen)||individual.shiny};
 const xp=isNew?30:(individual.shiny?50:5);
 const up=gainXp(state,xp);
 return{ok:true,kept,note,isNew,xp,levelUp:up.levelUp,unlocked:up.unlocked};
}
function registerPlanet(state,planet){
 state.visited[planet.id]=true;
 if(!state.planetDex[planet.id])state.planetDex[planet.id]={planet,encountered:{},firstVisit:new Date().toISOString().slice(0,10)};
 else state.planetDex[planet.id].planet=planet;
 return state.planetDex[planet.id];
}
function registerEncounter(state,planet,sp){
 const e=registerPlanet(state,planet);
 e.encountered[sp.id]={name:sp.name,areaIndex:sp.areaIndex,daypart:sp.daypart};
 if(!state.speciesDex[sp.id])state.speciesDex[sp.id]={species:sp,seenAt:new Date().toISOString().slice(0,10),caughtAt:null,planetName:planet.name,areaName:'',shinySeen:false};
}
function refillStock(state){
 const cap=stockCapacity(state.level);
 Object.keys(cap).forEach(k=>{state.stock[k]=cap[k]});
 return cap;
}
function migrateV9(collection){
 const state=defaultState();state.migrated=true;
 if(!collection||typeof collection!=='object')return state;
 (collection.dex||[]).forEach((e,i)=>{
  const type=PLANET_TYPES.find(t=>t.name===e.type)||PLANET_TYPES[0];
  const p=genPlanet('v9-'+(e.id||e.name||i),type.id);p.name=e.name||p.name;
  registerPlanet(state,p);
  (e.encountered||[]).forEach(n=>{const sp=genSpecies(p,0,'day',hashStr(String(n))%3);sp.name=String(n);registerEncounter(state,p,sp)});
 });
 (collection.creatures||[]).forEach((c,i)=>{
  const p=genPlanet('v9c-'+(c.planetName||i), (PLANET_TYPES.find(t=>t.name===c.planetType)||PLANET_TYPES[0]).id);
  if(c.planetName)p.name=c.planetName;
  const sp=genSpecies(p,0,c.active==='night'?'night':'day',i%3);
  if(c.speciesName)sp.name=c.speciesName;
  if(c.color)sp.color=c.color;if(c.personality)sp.personality=c.personality;
  const ind=makeIndividual(sp,{name:c.name||sp.name,planetName:c.planetName||p.name,areaName:'',seed:'v9'+i});
  if(!state.creatures.some(x=>x.speciesId===sp.id))state.creatures.push(ind);
  state.speciesDex[sp.id]={species:sp,seenAt:ind.caughtAt,caughtAt:ind.caughtAt,planetName:ind.planetName,areaName:'',shinySeen:false};
  state.xp+=30;
 });
 state.level=levelFromXp(state.xp).level;
 refillStock(state);
 return state;
}
function exportState(state){return JSON.stringify({app:'PLANET',v:12,state},null,2)}
function importState(text){
 const data=JSON.parse(text);
 const s=data&&data.state?data.state:data;
 if(!s||typeof s!=='object'||!Array.isArray(s.creatures))throw new Error('形式が違う');
 return normalizeState(s);
}

/* ---------- ピクセル描画 ---------- */
function px(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function drawStars(ctx,w,h,seed,n){
 const g=rngFrom('stars:'+seed);
 for(let i=0;i<(n||70);i++){const s=g.r()<.12?3:2;px(ctx,g.r()*w,g.r()*h,s,s,g.pick(['#ffffff','#c9d6e8','#ffe8b8','#8ef6ff']))}
}
function drawPlanetArt(ctx,planet,w,h,opts){
 const pl=planetWithParams(planet),type=typeById(pl.typeId),v=pl.visual;
 const pal={sky:shade(type.pal.sky,v.variant),far:shade(type.pal.far,v.variant),
  ground:shade(type.pal.ground,v.variant),accent:shade(type.pal.accent,Math.min(1.25,v.variant+.08))};
 const g=rngFrom('art:'+pl.seed+pl.typeId);
 if(!(opts&&opts.transparent)){px(ctx,0,0,w,h,'#04070d');drawStars(ctx,w,h,pl.seed,60)}
 const cx=w/2,cy=h/2,r=Math.min(w,h)*((opts&&opts.radiusFactor)||.33),cell=Math.max(3,Math.round(r/15));
 /* 大陸・模様の種 */
 const blobs=Array.from({length:7},()=>({x:g.rf(-.8,.8),y:g.rf(-.8,.8),r:g.rf(.18,.45)}));
 const craters=Array.from({length:8},()=>({x:g.rf(-.75,.75),y:g.rf(-.75,.75),r:g.rf(.07,.16)}));
 const drawRing=(front)=>{
  if(!pl.ring)return;
  for(let i=-26;i<=26;i++){
   const x=cx+i*(r/16),y=cy+r*.3+Math.sin(i/7+v.tilt*3)*r*.06+i*v.tilt*r*.07;
   const inside=Math.hypot(x-cx,y-cy)<r;
   if(front===inside&&Math.abs(i)>7)continue;
   if(!front&&inside)continue;
   px(ctx,x,y,cell,Math.max(2,cell*.55),i%3?pal.accent:shade(pal.accent,.65));
  }
 };
 drawRing(false);
 for(let y=-r;y<r;y+=cell)for(let x=-r;x<r;x+=cell){
  const d=Math.hypot(x,y);if(d>r)continue;
  const nx=x/r,ny=y/r;let col;
  if(v.pattern==='bands'){const band=Math.sin(ny*5.2+v.tilt*3);col=band>.35?pal.far:band<-.4?pal.ground:pal.sky}
  else if(v.pattern==='continents'){col=pal.sky;
   for(const b of blobs)if(Math.hypot(nx-b.x,ny-b.y)<b.r)col=pal.ground;
   if(col===pal.ground&&g.r()<.12)col=pal.far}
  else if(v.pattern==='craters'){col=pal.ground;
   for(const c of craters)if(Math.hypot(nx-c.x,ny-c.y)<c.r)col=shade(pal.ground,.62);
   if(g.r()<.06)col=pal.far}
  else if(v.pattern==='crystals'){col=g.r()<.16?pal.accent:(Math.sin((nx+ny)*7)>.2?pal.far:pal.sky)}
  else if(v.pattern==='spots'){col=pal.far;for(const b of blobs)if(Math.hypot(nx-b.x,ny-b.y)<b.r*.7)col=pal.accent}
  else{col=Math.sin(ny*3.4)>.1?pal.far:pal.sky}
  if(v.polar&&ny<-.78)col='#eef7ff';
  if(v.polar&&ny>.84)col='#eef7ff';
  if(g.r()<v.cloud*.28)col=mixColor(col,'#ffffff',.55);
  /* 明暗: 左上から光 */
  const light=clamp(1.12-(nx*.35+ny*.3),.55,1.18);
  col=shade(col,light);
  if(d>r*.95)col=mixColor(col,pal.accent,.55);
  px(ctx,cx+x,cy+y,cell,cell,col);
 }
 drawRing(true);
 if(v.glow){ctx.strokeStyle='rgba(143,246,255,.35)';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(cx,cy,r+cell*.8,0,Math.PI*2);ctx.stroke()}
 /* 衛星 */
 for(let i=0;i<pl.moons;i++){
  const mx=cx+r*(1.05+i*.34)*(i%2?1:-1),my=cy-r*(.72-i*.28),mr=cell*(1.5-i*.3);
  px(ctx,mx-mr/2,my-mr/2,mr,mr,i?'#c9d6e8':'#e8f4ff');
  px(ctx,mx-mr/2,my+mr*.18,mr,mr*.3,'rgba(0,0,0,.25)');
 }
}
function drawScene(ctx,planet,areaIndex,daypart,w,h,roomId){
 const type=roomId?null:typeById(planet.typeId);
 const pal=roomId?roomById(roomId):type.pal;
 const seed=roomId?('room:'+roomId):(planet.seed+':'+areaIndex);
 const g=rngFrom('scene:'+seed);
 const night=daypart==='night';
 const pl=planet?planetWithParams(planet):null;
 px(ctx,0,0,w,h,roomId?pal.sky:(night?pl.skyNight:pl.skyDay));
 if(!roomId&&night)drawStars(ctx,w,h*.62,seed,80);
 if(roomId){
  /* 船内の壁: パネル・配管・窓・ランプ */
  px(ctx,0,0,w,h*.16,'#0d1a2c');
  for(let x=0;x<w;x+=96){px(ctx,x,0,3,h,'rgba(160,200,240,.13)');px(ctx,x+8,8,6,6,'#33517a');px(ctx,x+8,h-18,6,6,'#33517a')}
  px(ctx,0,h*.16,w,4,'#2b4a73');
  /* 窓（星が見える） */
  const wx=w*.78,wy=h*.03,ww=w*.17,wh=h*.1;
  px(ctx,wx-6,wy-6,ww+12,wh+12,'#33517a');px(ctx,wx,wy,ww,wh,'#02040c');
  ctx.save();ctx.beginPath();ctx.rect(wx,wy,ww,wh);ctx.clip();
  ctx.translate(wx,wy);drawStars(ctx,ww,wh,'win2'+roomId,22);ctx.restore();
  /* 配管とランプ */
  px(ctx,0,h*.2,w,7,'#1d3a5f');px(ctx,0,h*.2,w,2,'#3d6e9e');
  for(let x=40;x<w;x+=150){px(ctx,x,h*.2-5,10,17,'#2b4a73');
   px(ctx,x+2,h*.2+16,6,6,(x/150)%2?'#7dff8a':'#ffe28a')}
 }
 else if(night){px(ctx,w*.82,34,34,34,'#e8f4ff');px(ctx,w*.82+22,28,26,26,pl.skyNight);
  for(let i=1;i<pl.moons;i++)px(ctx,w*(.82-i*.14),44+i*16,16,16,'#c9d6e8')}
 else{px(ctx,w*.84,30,38,38,'#ffe28a');px(ctx,w*.84+6,24,26,50,'rgba(255,226,138,.35)')}
 /* 遠景 */
 for(let i=0;i<9;i++){
  const bw=w/7,bx=i*bw-bw*.4,bh=h*(.22+g.r()*.3),by=h*.72-bh;
  ctx.fillStyle=pal.far;
  ctx.beginPath();ctx.moveTo(bx,h*.74);ctx.lineTo(bx+bw*.5,by);ctx.lineTo(bx+bw,h*.74);ctx.closePath();ctx.fill();
 }
 px(ctx,0,h*.7,w,h*.3,pal.ground);
 for(let i=0;i<130;i++)px(ctx,g.r()*w,h*.7+g.r()*h*.28,4,4,g.r()<.25?pal.accent:'rgba(0,0,0,.22)');
 /* 小物 */
 for(let i=0;i<14;i++){
  const x=g.r()*w,y=h*(.68+g.r()*.2),s=10+g.r()*22;
  if(roomId==='aquarium'||(!roomId&&type.habitat==='water')){px(ctx,x,y-s*.7,5,s*.7,pal.accent);px(ctx,x-6,y-s*.7,16,6,pal.accent)}
  else if(g.r()<.55){px(ctx,x,y-s,6,s,'#3a2a1a');px(ctx,x-s*.45,y-s*1.55,s*.95,s*.75,pal.far);px(ctx,x-s*.25,y-s*1.8,s*.55,s*.45,pal.accent)}
  else{px(ctx,x,y-s*.45,s*.8,s*.45,pal.far);px(ctx,x+s*.15,y-s*.65,s*.45,s*.25,pal.accent)}
 }
 if(night&&!roomId)for(let i=0;i<26;i++)px(ctx,g.r()*w,h*.35+g.r()*h*.5,3,3,'#d8ff7a');
 if(roomId){px(ctx,0,h-12,w,12,'#0b1626');for(let x=18;x<w;x+=72)px(ctx,x,h-34,34,8,pal.accent)}
}
function drawCreature(ctx,sp,frame,w,h,opts){
 opts=opts||{};const parts=sp.parts||{},color=sp.color||'#7dff8a',accent=sp.accent||'#ffe28a';
 const fr=frame||0,motion=sp.motion||'walk';
 let bob=Math.sin(fr/9)*h*.025,sway=0;
 if(motion==='hop')bob=-Math.abs(Math.sin(fr/7))*h*.09;
 else if(motion==='swim'){bob=Math.sin(fr/11)*h*.035;sway=Math.sin(fr/13)*w*.045}
 else if(motion==='float')bob=Math.sin(fr/16)*h*.05;
 else if(motion==='dart'){sway=Math.sin(fr/6)*w*.03;bob=Math.sin(fr/5)*h*.02}
 else if(motion==='sleepy')bob=Math.sin(fr/22)*h*.012;
 const cx=w/2+sway,cy=h*.6+bob,s=Math.min(w,h)*.82*(opts.scale||sp.scale||1);
 if(sp.shiny){
  /* 色違い: 発光と星のきらめき */
  const glow=ctx.createRadialGradient(cx,cy,s*.1,cx,cy,s*.85);
  glow.addColorStop(0,'rgba(255,226,138,.4)');glow.addColorStop(1,'rgba(255,226,138,0)');
  ctx.fillStyle=glow;ctx.fillRect(cx-s,cy-s,s*2,s*2);
  const gg=rngFrom('shiny'+(sp.id||sp.name));
  for(let i=0;i<9;i++){const a=gg.r()*6.28+fr/40,d=s*(.42+gg.r()*.3);
   const sx=cx+Math.cos(a)*d,sy=cy+Math.sin(a)*d*.8;
   px(ctx,sx-7,sy-2,14,4,'#ffe28a');px(ctx,sx-2,sy-7,4,14,'#fff3c4')}
 }
 const dark='rgba(0,0,0,.28)';
 ctx.clearRect(0,0,w,h);
 px(ctx,cx-s*.3,h*.88,s*.6,6,'rgba(0,0,0,.3)');
 /* 尾 */
 if(parts.tail==='curl'){px(ctx,cx+s*.28,cy-s*.05,s*.2,8,accent);px(ctx,cx+s*.42,cy-s*.22,8,s*.2,accent)}
 else if(parts.tail==='long'){px(ctx,cx+s*.3,cy,s*.34,7,color)}
 else if(parts.tail==='fluffy'){px(ctx,cx+s*.3,cy-s*.18,s*.24,s*.3,accent)}
 else if(parts.tail==='fin'){ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(cx+s*.3,cy);ctx.lineTo(cx+s*.55,cy-s*.22);ctx.lineTo(cx+s*.55,cy+s*.22);ctx.closePath();ctx.fill()}
 else if(parts.tail==='leaf'){px(ctx,cx+s*.3,cy-s*.16,s*.26,10,'#2e7d46')}
 /* 脚・ヒレ・翼 */
 const step=Math.sin((frame||0)/6)*s*.04;
 if(parts.limbs==='legs'){px(ctx,cx-s*.22,cy+s*.22,s*.12,s*.2,dark);px(ctx,cx+s*.1,cy+s*.22+step,s*.12,s*.2,dark)}
 else if(parts.limbs==='fin'){ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(cx-s*.1,cy+s*.18);ctx.lineTo(cx+s*.18,cy+s*.38);ctx.lineTo(cx-s*.28,cy+s*.38);ctx.closePath();ctx.fill()}
 else if(parts.limbs==='wing'){const flap=Math.sin((frame||0)/5)*s*.12;ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(cx,cy-s*.05);ctx.lineTo(cx-s*.55,cy-s*.32-flap);ctx.lineTo(cx-s*.34,cy+s*.12);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(cx,cy-s*.05);ctx.lineTo(cx+s*.55,cy-s*.32-flap);ctx.lineTo(cx+s*.34,cy+s*.12);ctx.closePath();ctx.fill()}
 /* 体 */
 const bw=parts.body==='long'?s*.78:parts.body==='shell'?s*.68:s*.62;
 const bh=parts.body==='long'?s*.42:parts.body==='float'?s*.58:s*.52;
 px(ctx,cx-bw/2,cy-bh/2,bw,bh,color);
 px(ctx,cx-bw/2+6,cy-bh/2+6,bw-12,8,'rgba(255,255,255,.28)');
 if(parts.body==='shell'){px(ctx,cx-bw*.32,cy-bh*.62,bw*.64,bh*.5,accent);px(ctx,cx-4,cy-bh*.62,8,bh*.5,dark)}
 if(parts.body==='fur'){for(let i=0;i<9;i++)px(ctx,cx-bw/2+i*bw/8,cy+bh/2-4,7,12,color)}
 if(parts.pattern==='spots'){const g=rngFrom(sp.id||sp.name);for(let i=0;i<7;i++)px(ctx,cx-bw/2+g.r()*bw*.85,cy-bh/2+g.r()*bh*.8,9,9,accent)}
 else if(parts.pattern==='stripes'){for(let i=0;i<3;i++)px(ctx,cx-bw*.3+i*bw*.28,cy-bh/2,9,bh,accent)}
 else if(parts.pattern==='belly'){px(ctx,cx-bw*.26,cy+bh*.08,bw*.52,bh*.36,'#fff8e8')}
 else if(parts.pattern==='crescent'){px(ctx,cx-bw*.2,cy-bh*.3,bw*.4,bh*.6,accent);px(ctx,cx-bw*.08,cy-bh*.3,bw*.4,bh*.6,color)}
 else if(parts.pattern==='diamond'){ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(cx,cy-bh*.34);ctx.lineTo(cx+bw*.2,cy);ctx.lineTo(cx,cy+bh*.34);ctx.lineTo(cx-bw*.2,cy);ctx.closePath();ctx.fill()}
 else if(parts.pattern==='speckle'){const g=rngFrom(sp.id||sp.name);for(let i=0;i<26;i++)px(ctx,cx-bw/2+g.r()*bw*.92,cy-bh/2+g.r()*bh*.9,5,5,accent)}
 else if(parts.pattern==='stars'){px(ctx,cx-bw*.28,cy-8,16,6,accent);px(ctx,cx-bw*.28+5,cy-13,6,16,accent);px(ctx,cx+bw*.18,cy+bh*.12,12,5,accent);px(ctx,cx+bw*.18+4,cy+bh*.12-4,5,13,accent)}
 /* 頭 */
 const hy=cy-bh*.62;
 if(parts.ears==='round'){px(ctx,cx-s*.3,hy-s*.2,s*.18,s*.18,color);px(ctx,cx+s*.12,hy-s*.2,s*.18,s*.18,color)}
 else if(parts.ears==='pointy'){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(cx-s*.28,hy);ctx.lineTo(cx-s*.2,hy-s*.34);ctx.lineTo(cx-s*.05,hy);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(cx+s*.05,hy);ctx.lineTo(cx+s*.2,hy-s*.34);ctx.lineTo(cx+s*.28,hy);ctx.closePath();ctx.fill()}
 else if(parts.ears==='horn'){px(ctx,cx-s*.3,hy-s*.3,9,s*.3,accent);px(ctx,cx+s*.21,hy-s*.3,9,s*.3,accent)}
 else if(parts.ears==='antenna'){px(ctx,cx-3,hy-s*.34,6,s*.3,accent);px(ctx,cx-9,hy-s*.44,18,14,accent)}
 else if(parts.ears==='fin'){ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(cx-s*.24,hy);ctx.lineTo(cx-s*.48,hy-s*.16);ctx.lineTo(cx-s*.42,hy+s*.18);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(cx+s*.24,hy);ctx.lineTo(cx+s*.48,hy-s*.16);ctx.lineTo(cx+s*.42,hy+s*.18);ctx.closePath();ctx.fill()}
 else if(parts.ears==='crest'){for(let i=0;i<5;i++)px(ctx,cx-s*.2+i*s*.1,hy-s*.3-Math.sin(i/4*Math.PI)*s*.14,s*.07,s*.3,accent)}
 else if(parts.ears==='gills'){for(let i=0;i<3;i++){px(ctx,cx-s*.34-i*5,hy-s*.02+i*8,s*.16,6,accent);px(ctx,cx+s*.18+i*5,hy-s*.02+i*8,s*.16,6,accent)}}
 px(ctx,cx-s*.22,hy-s*.08,s*.44,s*.42,color);
 px(ctx,cx-s*.22,hy-s*.08,s*.44,7,'rgba(255,255,255,.3)');
 /* 目 */
 const blink=((frame||0)%90)>84;
 if(blink||parts.eyes==='sleepy'){px(ctx,cx-s*.16,hy+s*.1,s*.1,4,'#101820');px(ctx,cx+s*.07,hy+s*.1,s*.1,4,'#101820')}
 else if(parts.eyes==='big'){px(ctx,cx-s*.17,hy+s*.02,s*.13,s*.17,'#101820');px(ctx,cx+s*.05,hy+s*.02,s*.13,s*.17,'#101820');px(ctx,cx-s*.13,hy+s*.04,5,5,'#fff');px(ctx,cx+s*.09,hy+s*.04,5,5,'#fff')}
 else if(parts.eyes==='star'){px(ctx,cx-s*.15,hy+s*.06,14,5,'#101820');px(ctx,cx-s*.15+4,hy+s*.02,5,14,'#101820');px(ctx,cx+s*.06,hy+s*.06,14,5,'#101820');px(ctx,cx+s*.06+4,hy+s*.02,5,14,'#101820')}
 else{px(ctx,cx-s*.15,hy+s*.07,9,12,'#101820');px(ctx,cx+s*.07,hy+s*.07,9,12,'#101820')}
 px(ctx,cx-5,hy+s*.24,11,5,'#101820');
 px(ctx,cx-s*.24,hy+s*.2,12,7,'rgba(255,138,176,.75)');px(ctx,cx+s*.13,hy+s*.2,12,7,'rgba(255,138,176,.75)');
 if(sp.shiny){px(ctx,cx+s*.34,cy-s*.48,18,6,'#ffe28a');px(ctx,cx+s*.34+6,cy-s*.48-6,6,18,'#ffe28a')}
}
const LETTERS={P:['1110','1001','1001','1110','1000','1000','1000'],L:['1000','1000','1000','1000','1000','1000','1111'],
 A:['0110','1001','1001','1111','1001','1001','1001'],N:['1001','1101','1011','1001','1001','1001','1001'],
 E:['1111','1000','1000','1110','1000','1000','1111'],T:['1111','0110','0110','0110','0110','0110','0110']};
function drawLogo(ctx,w,h){
 px(ctx,0,0,w,h,'#04070d');drawStars(ctx,w,h,'logo',90);
 const word='PLANET',cell=Math.floor(w/34),lw=cell*4,gap=cell*1.4;
 const total=word.length*lw+(word.length-1)*gap,x0=(w-total)/2,y0=h*.24;
 word.split('').forEach((ch,i)=>{
  const x=x0+i*(lw+gap);
  if(ch==='P'){
   /* 虫取りあみ: 輪と網目と柄 */
   const cx=x+lw*.55,cy=y0+cell*1.8,r=cell*1.9;
   ctx.strokeStyle='#ffe28a';ctx.lineWidth=Math.max(4,cell*.55);
   ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='rgba(143,246,255,.8)';ctx.lineWidth=2;
   for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(cx-r,cy+k*cell*.75);ctx.lineTo(cx+r,cy+k*cell*.75);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+k*cell*.75,cy-r);ctx.lineTo(cx+k*cell*.75,cy+r);ctx.stroke()}
   px(ctx,x+cell*.2,y0+cell*3.2,cell*.75,cell*3.8,'#c98f3d');
   const sp=genSpecies(genPlanet('logo','jungle'),0,'day',0);
   const tmp=document.createElement('canvas');tmp.width=90;tmp.height=90;
   drawCreature(tmp.getContext('2d'),sp,20,90,90,{});
   ctx.drawImage(tmp,cx-cell*1.25,cy-cell*1.25,cell*2.5,cell*2.5);
  }else{
   LETTERS[ch].forEach((row,y)=>row.split('').forEach((bit,x2)=>{
    if(bit==='1')px(ctx,x+x2*cell,y0+y*cell,cell-2,cell-2,i%2?'#3fd8ff':'#7dff8a');
   }));
  }
 });
 px(ctx,x0,y0+cell*7.7,total,5,'#2b4a73');
}
function makeDexCardImage(creature){
 const cv=document.createElement('canvas');cv.width=800;cv.height=1000;const ctx=cv.getContext('2d');
 px(ctx,0,0,800,1000,'#07101f');drawStars(ctx,800,1000,creature.id,90);
 px(ctx,28,28,744,944,'#0b1626');ctx.strokeStyle='#3fd8ff';ctx.lineWidth=6;ctx.strokeRect(28,28,744,944);
 const room=roomById(creature.room);
 const scene=document.createElement('canvas');scene.width=680;scene.height=420;
 drawScene(scene.getContext('2d'),null,0,'day',680,420,creature.room);
 ctx.drawImage(scene,60,60);
 const tmp=document.createElement('canvas');tmp.width=420;tmp.height=420;
 drawCreature(tmp.getContext('2d'),creature,24,420,420,{});
 ctx.drawImage(tmp,190,90);
 ctx.fillStyle='#ffe28a';ctx.font='54px DotGothic16, monospace';ctx.textAlign='center';
 ctx.fillText(creature.name,400,560);
 ctx.fillStyle='#e6eef8';ctx.font='34px DotGothic16, monospace';
 ctx.fillText(creature.speciesName+(creature.shiny?'（色違い）':''),400,620);
 ctx.font='28px DotGothic16, monospace';ctx.fillStyle='#9fc6e8';
 ctx.fillText(creature.personality+' ／ 好物 '+FOOD_NAME[creature.favorite],400,685);
 ctx.fillText(creature.planetName+(creature.areaName?'・'+creature.areaName:''),400,735);
 ctx.fillText(roomById(creature.room).name+' ／ 捕獲日 '+creature.caughtAt,400,790);
 if(creature.trait){ctx.fillStyle='#d8ff7a';ctx.font='25px DotGothic16, monospace';
  ctx.fillText(creature.trait,400,845)}
 ctx.fillStyle='#7dff8a';ctx.font='40px DotGothic16, monospace';ctx.fillText('PLANET',400,920);
 return cv;
}

/* ---------- 音 ---------- */
const AudioSys={ctx:null,timer:null,step:0,planet:null,
 ensure(){if(typeof window==='undefined')return false;
  if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}}
  if(this.ctx.state==='suspended')this.ctx.resume();return true},
 tone(freq,dur,type,vol,when){if(!this.ctx||state.muted)return;const t=this.ctx.currentTime+(when||0);
  const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type||'square';o.frequency.value=freq;
  g.gain.setValueAtTime(vol||.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+dur+.02)},
 voice(sp){if(state.muted||!sp||!sp.voice||!this.ensure())return;
  const v=sp.voice;v.notes.forEach((n,i)=>this.tone(v.base*n,.14,v.wave,.032,i*.13))},
 sfx(kind){if(state.muted||!this.ensure())return;
  if(kind==='capture'){[523,659,784,1046].forEach((f,i)=>this.tone(f,.16,'square',.04,i*.09))}
  else if(kind==='level'){[392,523,659,784].forEach((f,i)=>this.tone(f,.2,'triangle',.05,i*.11))}
  else if(kind==='fail')this.tone(196,.22,'sawtooth',.03);
  else this.tone(660,.07,'square',.025)},
 startBgm(planet){this.planet=planet;if(state.muted||!this.ensure())return;
  if(this.timer)clearInterval(this.timer);
  const type=typeById(planet?planet.typeId:'jungle');
  const base=110+ (hashStr(type.id)%5)*22;
  const scale=[1,1.125,1.25,1.5,1.667,2,2.25,2.5];
  const g=rngFrom('bgm:'+type.id);const melody=Array.from({length:16},()=>g.pick(scale));
  const wave=['square','triangle','sawtooth'][hashStr(type.id)%3];
  this.step=0;
  this.timer=setInterval(()=>{if(state.muted)return;
   const i=this.step++%16;
   if(i%4===0)this.tone(base,.5,'triangle',.028);
   if(i%2===0)this.tone(base*2*melody[i],.24,wave,.018);
   if(i%8===6)this.tone(base*3,.18,'sine',.014);
  },planet&&planet.typeId==='storm'?210:280);
 },
 stop(){if(this.timer)clearInterval(this.timer);this.timer=null}
};
/* ---------- 状態と画面 ---------- */
let state=defaultState(),screen='title',modal=null,selected=null,toastMsg='',animFrame=0,animId=null,sceneCreatures=[],shipPos={};
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch(e){}}
function load(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(raw){state=normalizeState(JSON.parse(raw));return}
 }catch(e){}
 try{
  const old=localStorage.getItem('return-window-collection-v9');
  if(old){state=migrateV9(JSON.parse(old));save();return}
 }catch(e){}
 state=defaultState();
}
function toast(msg){toastMsg=msg;render();setTimeout(()=>{if(toastMsg===msg){toastMsg='';render()}},3200)}
function currentPlanet(){return state.currentPlanet}
function ensureSystem(){
 if(!state.solarSystem||!state.solarSystem.planets||!state.solarSystem.planets.length){
  state.solarSystem=genSolarSystem(state.level,state.nearbySeed||1);
 }
 state.nearby=state.solarSystem.planets;
 return state.solarSystem;
}
function ensureNearby(){return ensureSystem().planets}
function startGame(){
 state.started=true;ensureSystem();
 screen=state.currentPlanet?'planet':'universe';
 save();render();
}
function landOn(planet,first){
 const check=canTravelTo(state,planet);
 if(!check.ok&&!first)return false;
 ensureSystem();
 state.currentPlanet=planet;state.areaIndex=0;state.daypart='day';selected=null;sceneCreatures=[];
 const isNew=!state.visited[planet.id];
 registerPlanet(state,planet);
 screen='planet';modal=null;save();
 AudioSys.startBgm(planet);
 if(isNew)modal={kind:'landing',planet};
 render();
 return true;
}
function goAnotherSystem(){
 state.nearbySeed=(+state.nearbySeed||1)+1;
 state.solarSystem=genSolarSystem(state.level,state.nearbySeed);
 state.nearby=state.solarSystem.planets;
 state.currentPlanet=null;state.areaIndex=0;selected=null;sceneCreatures=[];modal=null;
 screen='universe';save();render();
}
function visibleSpecies(){
 const p=currentPlanet();if(!p)return[];
 return speciesForArea(p,state.areaIndex,state.daypart);
}
function spawnScene(){
 const p=currentPlanet();if(!p){sceneCreatures=[];return}
 const g=rngFrom('spawn:'+p.seed+':'+state.areaIndex+':'+state.daypart+':'+Math.floor(Date.now()/60000));
 sceneCreatures=visibleSpecies().map((sp,i)=>{
  const shiny=g.chance(sp.rarity==='legendary'?.08:.025);
  return{sp,shiny,x:14+i*22+g.rf(-4,4),y:76+g.rf(-5,5),phase:g.rf(0,6.28),id:sp.id+'-'+i};
 });
 sceneCreatures.forEach(sc=>registerEncounter(state,p,sc.sp));
 save();
}
function headerHtml(){
 const lv=levelFromXp(state.xp),p=currentPlanet();
 return '<header class="console"><canvas id="headerWindow" width="260" height="72" aria-hidden="true"></canvas>'+
 '<div class="logoSmall">PLANET<span class="shipPlate">EXPLORER SHIP</span></div>'+
 '<div class="levelBox"><div class="levelTop"><span>Lv '+state.level+'</span><span>XP '+lv.into+' / '+lv.next+'</span></div>'+
 '<div class="bar"><i style="width:'+Math.round(lv.into/lv.next*100)+'%"></i></div>'+
 '<div class="consoleReadout">'+(p?esc(p.name)+' ／ '+esc(typeById(p.typeId).name):'航行中')+'</div></div>'+
 '<button data-act="mute">'+(state.muted?'音 OFF':'音 ON')+'</button></header>'+
 '<nav class="nav">'+[['universe','宇宙'],['planet','惑星'],['ship','宇宙船'],['dex','図鑑'],['settings','設定']].map(x=>
  '<button data-act="nav" data-screen="'+x[0]+'" class="'+(screen===x[0]?'on':'')+'"><i class="lamp"></i>'+x[1]+'</button>').join('')+'</nav>';
}
function stockHtml(){
 const cap=stockCapacity(state.level);
 const items=FOODS.map(f=>'<span class="chip">'+f[1]+' '+state.stock[f[0]]+'</span>').join('')+
  (state.level>=2?'<span class="chip">罠 '+state.stock.trap+'</span>':'')+
  (state.level>=4?'<span class="chip">ネット '+state.stock.net+'</span>':'');
 return '<div class="chips">'+items+'</div>';
}
function render(){
 const app=document.getElementById('app');if(!app)return;
 if(animId)cancelAnimationFrame(animId);
 let h='';
 if(screen==='title')h='<div class="hull">'+titleHtml()+'</div>';
 else{h='<div class="hull">';
  h=headerHtml();
  if(screen==='universe')h+=universeHtml();
  else if(screen==='planet')h+=planetHtml();
  else if(screen==='ship')h+=shipHtml();
  else if(screen==='dex')h+=dexHtml();
  else if(screen==='settings')h+=settingsHtml();
  h+='</div>';
 }
 if(modal)h+=modalHtml();
 if(toastMsg)h+='<div class="toast">'+esc(toastMsg)+'</div>';
 app.innerHTML=h;
 bind();paintCanvases();startAnimation();
}
function titleHtml(){
 return '<div class="title"><canvas id="titleScene" class="titleScene" width="960" height="420"></canvas>'+
 '<canvas id="logoCv" width="900" height="300"></canvas>'+
 (state.migrated?'<p class="muted">旧バージョンの生物と惑星図鑑を引き継いだ。</p>':'')+
 '<div class="actions"><button class="primary" data-act="start">'+(state.started?'つづきから':'探索をはじめる')+'</button>'+
 '<button data-act="nav" data-screen="dex">図鑑を見る</button></div></div>';
}
function universeHtml(){
 const system=ensureSystem(),star=system.star;
 const planets=solarLayout(system).map(({planet:p,index:i,x,y})=>{
  const t=typeById(p.typeId),locked=t.reqLevel>state.level;
  const isCurrent=state.currentPlanet&&state.currentPlanet.id===p.id;
  const visited=!isCurrent&&state.visited[p.id];
  const size=58+Math.min(30,i*5);
  return '<button class="orbitPlanet'+(locked?' locked':'')+(isCurrent?' current':'')+(visited?' visited':'')+'"'+
  ' data-act="planetPreview" data-id="'+p.id+'" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--ps:'+size+'px"'+
  ' aria-label="'+esc(p.name)+'（'+esc(t.name)+'）">'+
  '<canvas class="orbitPlanetCv" width="180" height="180" data-planet="'+i+'"></canvas>'+
  (locked?'<span class="lockBadge">Lv'+t.reqLevel+'</span>':'')+
  (isCurrent?'<span class="hereBadge">現在地</span>':'')+
  '<span class="tag'+((y<50&&!isCurrent)?' tagUp':'')+(x<26?' tagLeft':x>74?' tagRight':'')+'">'+esc(p.name)+(visited?'・訪問済み':'')+'</span></button>';
 }).join('');
 return '<section class="panel"><h2>宇宙マップ <span class="systemName">'+esc(star.name)+'系</span></h2>'+
 '<div class="solarWrap"><canvas id="universeCv" width="920" height="920"></canvas>'+planets+
 '<div class="sunInfo" aria-label="太陽系ID '+esc(system.id)+'、惑星'+system.planets.length+'、'+esc(star.label)+'">'+
 '<span class="sunId">ID '+esc(system.id)+'</span>'+
 '<span>惑星 '+system.planets.length+'</span>'+
 '<span>'+esc(star.short||star.label)+'</span></div></div>'+
 '<p class="muted small">惑星をタップすると情報が見られる。一度離れた惑星には戻れない。</p>'+
 '<div class="actions"><button data-act="anotherSystem">別の太陽系へ</button></div></section>';
}
function planetHtml(){
 const p=currentPlanet();
 if(!p)return '<section class="panel"><h2>惑星</h2><p class="muted">宇宙マップから惑星を選ぼう。</p></section>';
 const t=typeById(p.typeId);
 if(!sceneCreatures.length)spawnScene();
 const areas=p.areas.map((a,i)=>'<button data-act="area" data-i="'+i+'" class="'+(i===state.areaIndex?'on':'')+'">'+esc(a.name)+'</button>').join('');
 const creatures=sceneCreatures.map((sc,i)=>{
  const known=state.level>=3||state.speciesDex[sc.sp.id]&&state.speciesDex[sc.sp.id].caughtAt;
  return '<button class="creatureBtn '+(selected===i?'selected':'')+'" data-act="selectCreature" data-i="'+i+'" style="left:'+sc.x+'%;top:'+sc.y+'%" aria-label="'+esc(sc.sp.name)+'">'+
  '<canvas class="sceneCreature" width="160" height="160" data-i="'+i+'"></canvas><span class="tag">'+esc(sc.sp.name)+(sc.shiny?' 色違い':'')+'</span></button>';
 }).join('');
 let side='<section class="panel"><h3>'+esc(p.name)+' ／ '+esc(p.areas[state.areaIndex].name)+'</h3>'+
 '<div class="chips"><span class="chip">'+esc(t.name)+'</span><span class="chip">'+(state.daypart==='day'?'昼':'夜')+'</span></div>'+stockHtml()+
 '<div class="actions"><button data-act="daypart">'+(state.daypart==='day'?'夜にする':'朝にする')+'</button>'+
 '<button data-act="planetInfo">惑星情報</button><button data-act="goShip">船で補充</button></div>';
 if(selected!=null&&sceneCreatures[selected]){
  const sc=sceneCreatures[selected],sp=sc.sp;
  const favKnown=state.level>=3;
  side+='<h3>'+esc(sp.name)+(sc.shiny?' <span class="shiny">色違い</span>':'')+'</h3>'+
  '<canvas class="bigCreature" id="selectedCv" width="300" height="300"></canvas>'+
  '<div class="rows"><div><span>珍しさ</span><b>'+esc(sp.rarityName)+'</b></div>'+
  '<div><span>性格</span><b>'+esc(sp.personality)+'</b></div>'+
  '<div><span>大きさ</span><b>'+esc(sp.size)+'</b></div>'+
  '<div><span>好物</span><b>'+(favKnown?FOOD_NAME[sp.favorite]:'スキャナー解放で分かる')+'</b></div></div>'+
  '<p class="small muted">'+esc(sp.ecology)+'</p><div class="actions">'+
  FOODS.map(f=>'<button data-act="capture" data-method="food:'+f[0]+'">'+f[1]+'で捕る（'+state.stock[f[0]]+'）</button>').join('')+
  (state.level>=2?'<button data-act="capture" data-method="trap">罠で捕る（'+state.stock.trap+'）</button>':'<button disabled>罠 Lv2</button>')+
  (state.level>=4?'<button data-act="capture" data-method="net">ネットで捕る（'+state.stock.net+'）</button>':'')+
  '<button data-act="capture" data-method="hand">素手で捕る</button></div>';
 }else side+='<p class="muted">風景の中の生物をタップしよう。</p>';
 side+='</section>';
 return '<div class="areaTabs">'+areas+'</div><div class="twoCol"><div class="sceneWrap"><canvas id="areaScene" width="960" height="600"></canvas>'+creatures+'</div>'+side+'</div>';
}
function shipHtml(){
 const room=roomById(state.room);
 const tabs=ROOMS.map(r=>{
  const locked=r.level>state.level;
  return '<button data-act="room" data-room="'+r.id+'" class="'+(state.room===r.id?'on':'')+'" '+(locked?'disabled':'')+'>'+esc(r.name)+(locked?' Lv'+r.level:'')+'</button>';
 }).join('');
 const inRoom=state.creatures.filter(c=>c.room===state.room);
 const btns=inRoom.map((c,i)=>{
  const x=16+(i%6)*14+(c.perch||0)*2,y=78-Math.floor(i/6)*22;
  return '<button class="creatureBtn" data-act="creatureCard" data-id="'+c.id+'" data-x="'+clamp(x,14,88)+'" data-y="'+clamp(y,34,84)+'" style="left:'+clamp(x,14,88)+'%;top:'+clamp(y,34,84)+'%" aria-label="'+esc(c.name)+'">'+
  '<canvas class="shipCreature" width="160" height="160" data-id="'+c.id+'"></canvas><span class="tag">'+esc(c.name)+'</span></button>';
 }).join('');
 const planets=[...new Set(state.creatures.map(c=>c.planetName))];
 const filtered=state.creatures.filter(c=>
  (state.shipFilter==='all'||(state.shipFilter==='room'&&c.room===state.room)||
   (state.shipFilter==='shiny'&&c.shiny)||(state.shipFilter==='planet'&&c.planetName===state.shipPlanet)));
 const filterHtml='<div class="chips filterChips">'+[['all','すべて'],['room','この部屋'],['shiny','色違いのみ']].map(x=>
  '<button data-act="shipFilter" data-f="'+x[0]+'" class="'+(state.shipFilter===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+
  '<select id="shipPlanetSelect" aria-label="惑星で絞り込み"><option value="">惑星で絞る</option>'+
  planets.map(n=>'<option value="'+esc(n)+'" '+(state.shipFilter==='planet'&&state.shipPlanet===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>';
 const list=state.creatures.length?filterHtml+(filtered.length?'<div class="list">'+filtered.map(c=>
  '<div class="listRow"><canvas class="thumbCreature" width="140" height="140" data-id="'+c.id+'"></canvas><div class="grow"><b>'+esc(c.name)+'</b> <span class="muted">'+esc(c.speciesName)+(c.shiny?'・色違い':'')+'</span><br>'+
  '<span class="small muted">'+esc(c.planetName)+' ／ '+esc(roomById(c.room).name)+'</span></div>'+
  '<button data-act="creatureCard" data-id="'+c.id+'">見る</button></div>').join('')+'</div>'
  :'<p class="muted">この条件の生物はいない。</p>')
  :'<p class="muted">まだ生物がいない。惑星で捕まえよう。</p>';
 return '<section class="panel shipPanel"><h2>宇宙船</h2>'+stockHtml()+
 '<div class="actions"><button class="primary" data-act="refill">餌と道具を補充</button></div>'+
 '<div class="roomTabs corridor">'+tabs+'</div>'+
 '<div class="sceneWrap habitat"><div class="habitatPlate">'+esc(room.name)+' ／ HABITAT</div>'+
 '<canvas id="roomScene" width="960" height="520"></canvas>'+btns+'</div>'+
 (inRoom.length?'':'<p class="muted">この部屋にはまだ生物がいない。生物カードから配置できる。</p>')+
 '</section><section class="panel"><h3>船の生物</h3>'+list+'</section>';
}
function dexHtml(){
 const tabs='<div class="dexTabs"><button data-act="dexTab" data-tab="planets" class="'+(state.dexTab==='planets'?'on':'')+'">惑星図鑑</button>'+
 '<button data-act="dexTab" data-tab="creatures" class="'+(state.dexTab==='creatures'?'on':'')+'">生物図鑑</button></div>';
 if(state.dexTab==='creatures'){
  const entries=Object.values(state.speciesDex);
  if(!entries.length)return tabs+'<section class="panel"><p class="muted">まだ出会った生物がいない。</p></section>';
  return tabs+'<div class="grid">'+entries.map(e=>{
   const sp=e.species,owned=state.creatures.find(c=>c.speciesId===sp.id);
   return '<div class="cardItem"><canvas class="dexCreature" width="280" height="240" data-sp="'+sp.id+'"></canvas>'+
   '<h3>'+esc(sp.name)+(e.shinySeen?' <span class="shiny">色違い確認</span>':'')+'</h3>'+
   '<div class="small muted">'+esc(sp.rarityName)+' ／ '+esc(sp.personality)+' ／ 好物 '+FOOD_NAME[sp.favorite]+'</div>'+
   '<div class="small">'+esc(e.planetName||'')+(e.caughtAt?' ／ 捕獲 '+esc(e.caughtAt):' ／ 未捕獲')+'</div>'+
   (owned?'<div class="actions"><button data-act="creatureCard" data-id="'+owned.id+'">「'+esc(owned.name)+'」を見る</button></div>':'')+'</div>';
  }).join('')+'</div>';
 }
 const entries=Object.values(state.planetDex);
 if(!entries.length)return tabs+'<section class="panel"><p class="muted">まだ訪れた惑星がない。</p></section>';
 return tabs+'<div class="grid">'+entries.map(e=>{
  const p=e.planet,t=typeById(p.typeId),enc=Object.values(e.encountered||{});
  return '<div class="cardItem"><canvas class="dexPlanet" width="360" height="260" data-pid="'+p.id+'"></canvas>'+
  '<h3>'+esc(p.name)+'</h3><div class="small muted">'+esc(t.name)+' ／ '+esc(p.climate)+' ／ '+p.temp+'℃</div>'+
  '<div class="chips"><span class="chip">'+p.temp+'℃</span><span class="chip">湿度 '+planetWithParams(p).humidity+'%</span>'+
  '<span class="chip">重力 '+p.gravity+'G</span><span class="chip">衛星 '+planetWithParams(p).moons+'</span></div>'+
  '<div class="small">'+esc(t.desc)+'</div>'+
  '<div class="small muted">出会った生物: '+(enc.length?enc.map(x=>esc(x.name)).join('、'):'まだいない')+'</div>'+
  '</div>';
 }).join('')+'</div>';
}
function settingsHtml(){
 return '<section class="panel"><h2>設定</h2><div class="actions">'+
 '<button data-act="mute">音 '+(state.muted?'OFF':'ON')+'</button>'+
 '<button data-act="export">セーブを書き出す</button>'+
 '<button data-act="shareDex">図鑑画像を共有</button></div>'+
 '<h3>セーブの読み込み</h3><textarea id="importText" placeholder="書き出したJSONを貼る"></textarea>'+
 '<div class="actions"><button data-act="import">読み込む</button>'+
 '<label style="flex:1 1 130px"><input type="file" id="importFile" accept=".json,application/json" style="display:none"><button data-act="importFileBtn" type="button">ファイルから読み込む</button></label></div>'+
 '<div id="exportBox"></div></section>';
}
function planetModalActions(m,p,t){
 if(m.kind!=='planetPreview')
  return '<div class="actions"><button class="primary" data-act="closeModal">探索する</button></div>';
 const check=canTravelTo(state,p);
 let main;
 if(check.ok)main='<button class="primary" data-act="travelSystem" data-id="'+p.id+'">この惑星へ行く</button>';
 else if(check.current)main='<button class="primary" data-act="closeModal">現在地（探索に戻る）</button>';
 else main='<button disabled>'+esc(check.reason)+'</button>';
 return '<div class="rows"><div><span>必要レベル</span><b>'+t.reqLevel+(check.locked?'（未到達）':'')+'</b></div>'+
 '<div><span>軌道</span><b>内側から '+(p.distance||((p.orbitIndex||0)+1))+' 番目</b></div></div>'+
 '<div class="actions">'+main+'<button data-act="closeModal">閉じる</button></div>';
}
function modalHtml(){
 const m=modal;if(!m)return'';
 if(m.kind==='landing'||m.kind==='planetInfo'||m.kind==='planetPreview'){
  const p=m.planet,t=typeById(p.typeId);
  return '<div class="modal"><div class="modalCard'+(m.kind==='planetPreview'?' planetPreviewCard':'')+'"><canvas id="landingCv" width="560" height="380"></canvas>'+
  '<h2>'+esc(p.name)+'</h2><div class="muted">'+esc(t.name)+'</div>'+
  '<div class="rows"><div><span>気候</span><b>'+esc(p.climate)+'</b></div>'+
  '<div><span>気温</span><b>'+p.temp+'℃</b></div><div><span>酸素</span><b>'+p.oxygen+'%</b></div>'+
  '<div><span>重力</span><b>'+p.gravity+'G</b></div><div><span>湿度</span><b>'+planetWithParams(p).humidity+'%</b></div>'+
  '<div><span>大気</span><b>'+esc(planetWithParams(p).atmosphere)+'</b></div>'+
  '<div><span>1日の長さ</span><b>'+planetWithParams(p).dayLength+'時間</b></div>'+
  '<div><span>衛星</span><b>'+planetWithParams(p).moons+(planetWithParams(p).ring?' ／ 環あり':'')+'</b></div>'+
  '<div><span>生物の傾向</span><b>'+esc(planetWithParams(p).tendency)+'</b></div>'+
  '<div><span>エリア</span><b>'+p.areas.map(a=>esc(a.name)).join('・')+'</b></div>'+
  '<div><span>特徴</span><b>'+esc(p.feature)+'</b></div></div>'+
  '<p class="small">'+esc(t.desc)+'</p>'+planetModalActions(m,p,t)+'</div></div>';
 }
 if(m.kind==='name'){
  return '<div class="modal"><div class="modalCard"><canvas id="nameCv" width="320" height="320"></canvas>'+
  '<h2>'+esc(m.sp.name)+'を捕まえた</h2>'+(m.individual.shiny?'<p class="shiny">色違い</p>':'')+
  '<input class="nameInput" id="nameInput" maxlength="16" value="'+esc(m.sp.name)+'">'+
  '<div class="actions"><button class="primary" data-act="confirmName">名前を決める</button></div></div></div>';
 }
 if(m.kind==='level'){
  return '<div class="modal"><div class="modalCard"><h2>レベル '+state.level+'</h2>'+
  '<p>解放: '+m.unlocked.map(esc).join('、')+'</p>'+
  '<div class="actions"><button class="primary" data-act="closeModal">つづける</button></div></div></div>';
 }
 if(m.kind==='creature'){
  const c=state.creatures.find(x=>x.id===m.id);if(!c)return'';
  const roomOptions=ROOMS.map(r=>'<option value="'+r.id+'" '+(c.room===r.id?'selected':'')+(r.level>state.level?' disabled':'')+'>'+esc(r.name)+(r.level>state.level?' Lv'+r.level:'')+'</option>').join('');
  return '<div class="modal"><div class="modalCard creatureCard"><canvas id="cardCv" width="640" height="440"></canvas>'+
  '<h2>'+esc(c.name)+(c.shiny?' <span class="shiny">色違い</span>':'')+'</h2><div class="muted">'+esc(c.speciesName)+' ／ '+esc(c.rarityName)+'</div>'+
  '<div class="rows"><div><span>性格</span><b>'+esc(c.personality)+'</b></div>'+
  '<div><span>好物</span><b>'+FOOD_NAME[c.favorite]+'</b></div>'+
  '<div><span>大きさ</span><b>'+esc(c.size)+'（個体差 '+Math.round((c.scale||1)*100)+'%）</b></div>'+
  (c.trait?'<div><span>特徴</span><b>'+esc(c.trait)+'</b></div>':'')+
  (c.voice?'<div><span>鳴き声</span><b>「'+esc(c.voice.label)+'」</b></div>':'')+
  '<div><span>部屋</span><b>'+esc(roomById(c.room).name)+'</b></div>'+
  '<div><span>捕まえた場所</span><b>'+esc(c.planetName)+(c.areaName?'・'+esc(c.areaName):'')+'</b></div>'+
  '<div><span>捕獲日</span><b>'+esc(c.caughtAt)+'</b></div></div>'+
  '<p class="small muted">'+esc(c.ecology)+'</p>'+
  '<label class="small muted">名前<input id="renameInput" maxlength="16" value="'+esc(c.name)+'"></label>'+
  '<label class="small muted">部屋<select id="roomSelect">'+roomOptions+'</select></label>'+
  '<label class="small muted">配置<select id="perchSelect">'+[0,1,2].map(i=>'<option value="'+i+'" '+(c.perch===i?'selected':'')+'>'+['左','中央','右'][i]+'</option>').join('')+'</select></label>'+
  '<div class="actions"><button class="primary" data-act="saveCreature" data-id="'+c.id+'">保存</button>'+
  '<button data-act="shareCreature" data-id="'+c.id+'">画像を共有</button>'+
  '<button data-act="release" data-id="'+c.id+'">惑星へ帰す</button>'+
  '<button data-act="closeModal">閉じる</button></div></div></div>';
 }
 return'';
}

function drawCardScene(ctx,c,frame,w,h){
 drawScene(ctx,null,0,'day',w,h,c.room);
 const tmp=document.createElement('canvas');tmp.width=380;tmp.height=380;
 drawCreature(tmp.getContext('2d'),c,frame,380,380,{});
 ctx.drawImage(tmp,w/2-190,h-392);
}
function drawSolarSystem(ctx,system,w,h){
 const cx=w/2,cy=h/2,star=system.star;
 px(ctx,0,0,w,h,'#02040c');drawStars(ctx,w,h,'system'+system.seed,170);
 /* 軌道の輪 */
 solarLayout(system).forEach(({radius})=>{
  ctx.strokeStyle='rgba(95,150,200,.42)';ctx.lineWidth=2;ctx.setLineDash([7,7]);
  ctx.beginPath();ctx.arc(cx,cy,radius*w,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 });
 /* 太陽: 中心にピクセルで描画。ID等の文字はHTML側で太陽の中心に重ねる */
 const g=rngFrom('sun:'+system.seed),r=star.radius||88,cell=6;
 const glow=ctx.createRadialGradient(cx,cy,r*.2,cx,cy,r*2.1);
 glow.addColorStop(0,star.glow);glow.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=glow;ctx.fillRect(cx-r*2.1,cy-r*2.1,r*4.2,r*4.2);
 for(let i=0;i<(star.flare||7);i++){
  const a=i/(star.flare||7)*Math.PI*2+g.rf(-.2,.2),len=r*g.rf(1.25,1.55);
  ctx.strokeStyle=star.edge;ctx.lineWidth=7;ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a)*r*.92,cy+Math.sin(a)*r*.92);
  ctx.lineTo(cx+Math.cos(a)*len,cy+Math.sin(a)*len);ctx.stroke();
 }
 for(let y=-r;y<r;y+=cell)for(let x=-r;x<r;x+=cell){
  const d=Math.hypot(x,y);if(d>r)continue;
  const t=d/r;let col=t<.45?star.core:t<.78?star.mid:star.edge;
  if(g.r()<.08)col=shade(col,.82);
  px(ctx,cx+x,cy+y,cell,cell,col);
 }
 for(let i=0;i<(star.spots||5);i++){
  const a=g.r()*6.28,d=g.r()*r*.62;
  px(ctx,cx+Math.cos(a)*d-8,cy+Math.sin(a)*d-5,16,10,shade(star.edge,.8));
 }
}
function paintCanvases(){
 const title=document.getElementById('titleScene');
 if(title){const p=genPlanet('title','jungle');drawScene(title.getContext('2d'),p,0,'night',960,420);
  const sp=genSpecies(p,0,'night',1);const tmp=document.createElement('canvas');tmp.width=220;tmp.height=220;
  drawCreature(tmp.getContext('2d'),sp,30,220,220,{});title.getContext('2d').drawImage(tmp,610,190);}
 const logo=document.getElementById('logoCv');if(logo)drawLogo(logo.getContext('2d'),900,300);
 const uni=document.getElementById('universeCv');
 if(uni)drawSolarSystem(uni.getContext('2d'),ensureSystem(),920,920);
 document.querySelectorAll('.orbitPlanetCv').forEach(cv=>{
  const pl=ensureSystem().planets[+cv.dataset.planet];
  if(pl)drawPlanetArt(cv.getContext('2d'),pl,180,180,{transparent:true,radiusFactor:.4});
 });
 const area=document.getElementById('areaScene');
 if(area&&currentPlanet())drawScene(area.getContext('2d'),currentPlanet(),state.areaIndex,state.daypart,960,600);
 const room=document.getElementById('roomScene');
 if(room)drawScene(room.getContext('2d'),null,0,'day',960,520,state.room);
 document.querySelectorAll('.dexPlanet').forEach(cv=>{const e=state.planetDex[cv.dataset.pid];if(e)drawPlanetArt(cv.getContext('2d'),e.planet,360,260)});
 document.querySelectorAll('.dexCreature').forEach(cv=>{const e=state.speciesDex[cv.dataset.sp];if(e)drawCreature(cv.getContext('2d'),e.species,24,280,240,{})});
 document.querySelectorAll('.thumbCreature').forEach(cv=>{const c=state.creatures.find(x=>x.id===cv.dataset.id);if(c)drawCreature(cv.getContext('2d'),c,24,140,140,{})});
 const sel=document.getElementById('selectedCv');
 if(sel&&selected!=null&&sceneCreatures[selected]){const sc=sceneCreatures[selected];
  drawCreature(sel.getContext('2d'),Object.assign({},sc.sp,{shiny:sc.shiny,color:sc.shiny?shiftColor(sc.sp.color):sc.sp.color}),24,300,300,{})}
 const landing=document.getElementById('landingCv');
 if(landing&&modal&&modal.planet)drawPlanetArt(landing.getContext('2d'),modal.planet,560,380);
 const nameCv=document.getElementById('nameCv');
 if(nameCv&&modal&&modal.individual)drawCreature(nameCv.getContext('2d'),modal.individual,24,320,320,{});
 const card=document.getElementById('cardCv');
 if(card&&modal&&modal.id){const c=state.creatures.find(x=>x.id===modal.id);if(c)drawCardScene(card.getContext('2d'),c,24,640,440)}
 const hw=document.getElementById('headerWindow');
 if(hw){const ctx=hw.getContext('2d');px(ctx,0,0,260,72,'#02040c');drawStars(ctx,260,72,'header',46);
  const p=currentPlanet();
  if(p){const tmp=document.createElement('canvas');tmp.width=110;tmp.height=72;
   drawPlanetArt(tmp.getContext('2d'),p,110,72);ctx.drawImage(tmp,150,0)}
  px(ctx,0,0,260,4,'#33517a');px(ctx,0,68,260,4,'#33517a');px(ctx,128,0,4,72,'#33517a')}
}
function startAnimation(){
 const tick=()=>{
  animFrame++;
  document.querySelectorAll('.sceneCreature').forEach(cv=>{
   const sc=sceneCreatures[+cv.dataset.i];if(!sc)return;
   const btn=cv.parentElement;
   btn.style.left=(sc.x+Math.sin(animFrame/55+sc.phase)*2.2)+'%';
   btn.style.top=(sc.y+Math.cos(animFrame/70+sc.phase)*1.4)+'%';
   drawCreature(cv.getContext('2d'),Object.assign({},sc.sp,{shiny:sc.shiny,color:sc.shiny?shiftColor(sc.sp.color):sc.sp.color}),animFrame+sc.phase*10,160,160,{});
  });
  document.querySelectorAll('.shipCreature').forEach((cv,i)=>{
   const c=state.creatures.find(x=>x.id===cv.dataset.id);if(!c)return;
   const btn=cv.parentElement;
   if(!shipPos[c.id])shipPos[c.id]={x:+btn.dataset.x||50,y:+btn.dataset.y||78,tx:+btn.dataset.x||50,ty:+btn.dataset.y||78,wait:i*90};
   const pos=shipPos[c.id];
   if(--pos.wait<=0){pos.tx=14+Math.random()*72;pos.ty=c.habitat==='water'||c.room==='aquarium'?44+Math.random()*38:
     c.habitat==='float'||c.room==='floating'?38+Math.random()*36:62+Math.random()*22;pos.wait=260+Math.random()*420}
   const speed=c.motion==='dart'?.05:c.motion==='sleepy'?.008:.022;
   const dx=pos.tx-pos.x,dy=pos.ty-pos.y;
   pos.x+=dx*speed;pos.y+=dy*speed;
   btn.style.left=pos.x+'%';btn.style.top=pos.y+'%';
   cv.style.transform=dx<-0.4?'scaleX(-1)':'';
   drawCreature(cv.getContext('2d'),c,animFrame+i*13,160,160,{});
  });
  if(animFrame%480===0&&AudioSys.ctx&&!state.muted&&screen==='ship'){
   const inRoom=state.creatures.filter(c=>c.room===state.room);
   if(inRoom.length)AudioSys.voice(inRoom[Math.floor(Math.random()*inRoom.length)]);
  }
  const card=document.getElementById('cardCv');
  if(card&&modal&&modal.id){const c=state.creatures.find(x=>x.id===modal.id);if(c)drawCardScene(card.getContext('2d'),c,animFrame,640,440)}
  const sel=document.getElementById('selectedCv');
  if(sel&&selected!=null&&sceneCreatures[selected]){const sc=sceneCreatures[selected];
   drawCreature(sel.getContext('2d'),Object.assign({},sc.sp,{shiny:sc.shiny,color:sc.shiny?shiftColor(sc.sp.color):sc.sp.color}),animFrame,300,300,{})}
  animId=requestAnimationFrame(tick);
 };
 animId=requestAnimationFrame(tick);
}
function downloadBlob(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
async function shareCreatureImage(c){
 const cv=makeDexCardImage(c);
 cv.toBlob(async blob=>{
  if(!blob)return;
  const file=new File([blob],'planet-'+c.name+'.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:'PLANET'});return}catch(e){}
  }
  downloadBlob(blob,file.name);toast('図鑑画像を保存した。');
 },'image/png');
}
function doCapture(method){
 if(selected==null||!sceneCreatures[selected])return;
 const sc=sceneCreatures[selected],p=currentPlanet();
 const check=captureCheck(state,sc.sp,method);
 if(!check.ok){
  if(check.consume)state.stock[check.consume]=Math.max(0,state.stock[check.consume]-1);
  AudioSys.sfx('fail');save();toast(check.reason);return;
 }
 const individual=makeIndividual(sc.sp,{shiny:sc.shiny,planetName:p.name,areaName:p.areas[state.areaIndex].name});
 modal={kind:'name',sp:sc.sp,individual,method,sceneIndex:selected};
 AudioSys.sfx('capture');AudioSys.voice(sc.sp);render();
 const input=document.getElementById('nameInput');if(input){input.focus();input.select()}
}
function confirmName(){
 if(!modal||modal.kind!=='name')return;
 const input=document.getElementById('nameInput');
 modal.individual.name=(input&&input.value.trim().slice(0,16))||modal.sp.name;
 const result=applyCapture(state,modal.sp,modal.individual,modal.method);
 const idx=modal.sceneIndex;modal=null;selected=null;
 if(result.ok)sceneCreatures.splice(idx,1);
 save();render();
 if(result.levelUp){modal={kind:'level',unlocked:result.unlocked};AudioSys.sfx('level');render()}
 else toast(result.ok?(result.note+' XP +'+result.xp):result.reason);
}
function bind(){
 document.querySelectorAll('[data-act]').forEach(el=>{
  el.addEventListener('click',ev=>{
   const act=el.dataset.act;AudioSys.ensure();
   if(act==='start'){AudioSys.sfx('click');startGame()}
   else if(act==='nav'){screen=el.dataset.screen;if(screen==='planet'&&!currentPlanet())screen='universe';if(screen==='planet')sceneCreatures=[];save();render()}
   else if(act==='mute'){state.muted=!state.muted;if(state.muted)AudioSys.stop();else if(currentPlanet())AudioSys.startBgm(currentPlanet());save();render()}
   else if(act==='planetPreview'){const p=ensureSystem().planets.find(x=>x.id===el.dataset.id);
    if(p){modal={kind:'planetPreview',planet:p};AudioSys.sfx('click');render()}}
   else if(act==='travelSystem'){const p=ensureSystem().planets.find(x=>x.id===el.dataset.id);
    if(p)landOn(p)}
   else if(act==='anotherSystem'){AudioSys.sfx('click');goAnotherSystem()}
   else if(act==='area'){state.areaIndex=+el.dataset.i;selected=null;sceneCreatures=[];save();render()}
   else if(act==='daypart'){state.daypart=state.daypart==='day'?'night':'day';selected=null;sceneCreatures=[];save();render()}
   else if(act==='planetInfo'){modal={kind:'planetInfo',planet:currentPlanet()};render()}
   else if(act==='goShip'){screen='ship';render()}
   else if(act==='selectCreature'){selected=+el.dataset.i;if(sceneCreatures[selected])AudioSys.voice(sceneCreatures[selected].sp);render()}
   else if(act==='capture')doCapture(el.dataset.method);
   else if(act==='confirmName')confirmName();
   else if(act==='closeModal'){modal=null;render()}
   else if(act==='room'){state.room=el.dataset.room;AudioSys.sfx('click');save();render()}
   else if(act==='shipFilter'){state.shipFilter=el.dataset.f;save();render()}
   else if(act==='refill'){refillStock(state);save();toast('餌と道具を補充した。')}
   else if(act==='creatureCard'){modal={kind:'creature',id:el.dataset.id};const c=state.creatures.find(x=>x.id===el.dataset.id);if(c)AudioSys.voice(c);render()}
   else if(act==='saveCreature'){const c=state.creatures.find(x=>x.id===el.dataset.id);
    if(c){const n=document.getElementById('renameInput');if(n&&n.value.trim())c.name=n.value.trim().slice(0,16);
     c.room=document.getElementById('roomSelect').value;c.perch=+document.getElementById('perchSelect').value;state.room=c.room;}
    modal=null;screen='ship';save();render();toast('保存した。')}
   else if(act==='release'){state.creatures=state.creatures.filter(x=>x.id!==el.dataset.id);modal=null;save();render();toast('惑星へ帰した。')}
   else if(act==='shareCreature'){const c=state.creatures.find(x=>x.id===el.dataset.id);if(c)shareCreatureImage(c)}
   else if(act==='shareDex'){const c=state.creatures[0];if(c)shareCreatureImage(c);else toast('共有できる生物がまだいない。')}
   else if(act==='dexTab'){state.dexTab=el.dataset.tab;save();render()}
   else if(act==='export'){const text=exportState(state);
    downloadBlob(new Blob([text],{type:'application/json'}),'planet-save.json');
    const box=document.getElementById('exportBox');if(box)box.innerHTML='<textarea readonly>'+esc(text)+'</textarea>';
    toast('セーブを書き出した。')}
   else if(act==='import'){try{state=importState(document.getElementById('importText').value);screen='ship';sceneCreatures=[];save();render();toast('セーブを読み込んだ。')}catch(e){toast('読み込めなかった。JSONを確認してほしい。')}}
   else if(act==='importFileBtn'){ev.preventDefault();document.getElementById('importFile').click()}
  });
 });
 const planetSel=document.getElementById('shipPlanetSelect');
 if(planetSel)planetSel.addEventListener('change',()=>{
  if(planetSel.value){state.shipFilter='planet';state.shipPlanet=planetSel.value}
  else state.shipFilter='all';
  save();render();
 });
 const file=document.getElementById('importFile');
 if(file)file.addEventListener('change',()=>{
  const f=file.files[0];if(!f)return;
  f.text().then(text=>{try{state=importState(text);screen='ship';sceneCreatures=[];save();render();toast('セーブを読み込んだ。')}catch(e){toast('読み込めなかった。')}});
 });
 const nameInput=document.getElementById('nameInput');
 if(nameInput)nameInput.addEventListener('keydown',e=>{if(e.key==='Enter')confirmName()});
}
if(typeof document!=='undefined'){
 load();ensureSystem();
 if('serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js?v=12')}catch(e){}}
 render();
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={PLANET_TYPES,ROOMS,genPlanet,genNearby,genSolarSystem,genStar,solarLayout,canTravelTo,ORBIT_RADII,genSpecies,speciesForArea,makeIndividual,captureCheck,applyCapture,
 registerPlanet,registerEncounter,refillStock,stockCapacity,gainXp,levelFromXp,migrateV9,exportState,importState,normalizeState,defaultState,makeDexCardImage,shiftColor,planetParams,planetWithParams,typeById};
}
