'use strict';
/* PLANET 3.3.0（資産v41） — 生物の種と惑星図鑑を集め、船の部屋と図鑑で眺める収集ゲーム */
const SAVE_KEY='planet-v10';
const APP_VERSION=41;
const DISPLAY_VERSION='3.3.0';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hashStr(s){let h=2166136261;for(let i=0;i<String(s).length;i++){h^=String(s).charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rngFrom(seed){const r=mulberry(typeof seed==='string'?hashStr(seed):seed);return{r,ri:(a,b)=>a+Math.floor(r()*(b-a+1)),rf:(a,b)=>a+r()*(b-a),pick:a=>a[Math.floor(r()*a.length)],chance:p=>r()<p,
 shuffle:a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}}}
const FOODS=[['fruit','木の実'],['bug','虫'],['fish','小魚'],['nectar','花蜜']];
const FOOD_NAME=Object.fromEntries(FOODS);
const ROOMS=[
 {id:'forest',name:'森',level:1,sky:'#123d2a',far:'#1d5c3a',ground:'#2e7d46',accent:'#a8e063'},
 {id:'aquarium',name:'水槽',level:1,sky:'#07304d',far:'#0b4a6e',ground:'#0e6b8f',accent:'#3fd8ff'},
 {id:'desert',name:'砂漠',level:1,sky:'#4a2c14',far:'#7a4a1e',ground:'#c98f3d',accent:'#ffe28a'},
 {id:'snow',name:'雪原',level:2,sky:'#274b73',far:'#7fb2d9',ground:'#e8f4ff',accent:'#ffffff'},
 {id:'floating',name:'浮遊空間',level:3,sky:'#241243',far:'#3b1d6e',ground:'#5b3a9e',accent:'#ff9de2'},
 {id:'volcano',name:'火山',level:4,sky:'#2b0d0d',far:'#571d14',ground:'#3a2a2a',accent:'#ff7a3d'},
 {id:'crystal',name:'結晶',level:5,sky:'#10233f',far:'#274b73',ground:'#3d6e9e',accent:'#8ef6ff'},
 {id:'mushroom',name:'菌類',level:6,sky:'#1d2b12',far:'#35551d',ground:'#4a6e2e',accent:'#d8ff7a'},
 {id:'starlight',name:'星空',level:7,sky:'#0a1430',far:'#1d3a6e',ground:'#274b73',accent:'#ffe8b8'},
 {id:'prism',name:'プリズム',level:8,sky:'#12233f',far:'#3d6e9e',ground:'#5b3a9e',accent:'#ff9de2'},
 {id:'abyss',name:'深海',level:9,sky:'#020a1a',far:'#06283d',ground:'#0a3d5c',accent:'#3fd8ff'},
 {id:'cloudsea',name:'雲海',level:10,sky:'#0d2e4a',far:'#1d5c8f',ground:'#7fb2d9',accent:'#ffffff'},
 {id:'garden',name:'花園',level:11,sky:'#1d2b12',far:'#2e5c46',ground:'#4a7d2e',accent:'#ff9de2'},
 {id:'cave',name:'洞窟',level:12,sky:'#0a1226',far:'#1d2b3d',ground:'#333d52',accent:'#8ef6ff'},
 {id:'moonlight',name:'月明かり',level:13,sky:'#101a33',far:'#274b73',ground:'#2e5c46',accent:'#ffe8b8'},
 {id:'magnetic',name:'磁気',level:14,sky:'#1a0d2e',far:'#571d6e',ground:'#3b1d6e',accent:'#ff9de2'},
 {id:'rainbow',name:'虹',level:15,sky:'#12233f',far:'#3d6e9e',ground:'#5b3a9e',accent:'#ffe28a'}
];
const roomById=id=>ROOMS.find(r=>r.id===id)||ROOMS[0];
function roomUnlocked(roomId,level){return roomById(roomId).level<=(level||1)}
function unlockedRooms(level){return ROOMS.filter(r=>r.level<=(level||1))}
function fallbackRoomFor(creature,level){
 const habitat=creature&&creature.habitat;
 const preferred=habitat==='water'?'aquarium':habitat==='desert'||habitat==='rock'?'desert':'forest';
 return roomUnlocked(preferred,level)?preferred:unlockedRooms(level)[0].id;
}
function assignUnlockedRoom(creature,level){
 if(!creature)return creature;
 if(!roomUnlocked(creature.room,level))creature.room=fallbackRoomFor(creature,level);
 return creature;
}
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
 ['prism','プリズム惑星',8,'crystal','#12233f','#3d6e9e','#8ef6ff','#ff9de2','float',['虹の平原','光の塔','色の湖','万華鏡の谷'],'光が七色に分かれ、風景が刻々と変わる。'],
 ['abyssgarden','深淵庭園惑星',9,'abyss','#020a1a','#06283d','#0a3d5c','#7dffc8','water',['深淵の庭','発光珊瑚の森','海底の泉','静かな海溝'],'深い海の底に、光る庭園のような生態系が広がる。'],
 ['cloudsea','雲海惑星',9,'cloudsea','#0d2e4a','#1d5c8f','#a8d8f0','#ffffff','float',['雲海の波','白い浮島','霧の滝','風の回廊'],'雲が海のように広がり、浮島がゆっくり漂う。'],
 ['flower','花園惑星',10,'garden','#1d2b12','#2e5c46','#4a7d2e','#ff9de2','forest',['花の丘','蜜の泉','蝶の回廊','色づく林'],'一面の花畑と甘い香り。花に集まる生物が多い。'],
 ['caveworld','洞窟惑星',10,'cave','#0a1226','#1d2b3d','#333d52','#8ef6ff','rock',['洞窟の入口','地下の大河','光る石筍','深い裂け目'],'地表は静かで、地下に広大な洞窟網が広がる。'],
 ['moonlight','月明かり惑星',11,'moonlight','#101a33','#274b73','#2e5c46','#ffe8b8','forest',['月の丘','銀色の湖','夜光の森','石の祭壇'],'大きな月が夜を明るく照らし、夜の生物が活発になる。'],
 ['magneticsea','磁気海惑星',11,'magnetic','#0a1a2e','#1d3a6e','#274b73','#ff9de2','water',['磁気の入り江','砂鉄の浜','紫の潮','浮く岩礁'],'磁気を帯びた海が紫に光り、砂鉄が模様を描く。'],
 ['rainbow','虹惑星',12,'rainbow','#12233f','#3d6e9e','#7fb2d9','#ffe28a','float',['虹の橋','色の雲海','光の滝','七色の平原'],'空に常時虹がかかり、風景が七色に染まる。'],
 ['crystalforest','結晶森惑星',12,'crystal','#10233f','#1d4a3d','#2e6e5c','#8ef6ff','forest',['結晶の木立','光る葉の森','水晶の泉','鏡の小道'],'木々が結晶化し、森全体がきらめく。'],
 ['tide','潮汐惑星',13,'aquarium','#06283d','#0b4a6e','#1d6e8f','#7dffc8','water',['潮の満ちる浜','干潟','潮溜まり','貝殻の島'],'大きな潮の満ち引きで、浜の姿が刻々と変わる。'],
 ['ashforest','灰森惑星',13,'volcano','#1a1208','#3d2b1d','#571d14','#ffb347','rock',['灰の森','残り火の木立','黒曜石の丘','煙の谷'],'灰に覆われた森に、新芽と残り火が同居する。'],
 ['starfall','星降る惑星',14,'starlight','#0a1430','#1d3a6e','#274b73','#ffe8b8','float',['星屑の平原','流星の丘','光粒の谷','夜空の湖'],'星屑が常に降り注ぎ、地表が淡く光る。'],
 ['prismsea','プリズム海惑星',14,'prism','#0a1a33','#274b73','#3d6e9e','#ff9de2','water',['虹色の海','光の浅瀬','万華鏡の入り江','色づく波'],'海面がプリズムのように光を分け、波が七色に光る。'],
 ['genesis','始原惑星',15,'rainbow','#06281c','#14532d','#2e7d46','#ffe28a','forest',['始まりの森','命の泉','巨木の広場','星明かりの丘'],'生命の源のような豊かな森。あらゆる生物が集まる。'],
 ['eternity','永遠惑星',15,'rainbow','#0a0d2e','#241243','#3b1d6e','#c792ff','float',['永遠の雲海','時の回廊','星の庭','静寂の浮島'],'時がゆっくり流れるような静かな空。星が近くに見える。']
];
const BASE_PLANET_TYPES=TYPE_ROWS.map(r=>({id:r[0],baseId:r[0],variant:0,name:r[1],reqLevel:r[2],room:r[3],pal:{sky:r[4],far:r[5],ground:r[6],accent:r[7]},habitat:r[8],areas:r[9],desc:r[10]}));
/* 惑星タイプは基本38種×亜種5種=228種。亜種は名前・気候・エリア・風景・生物傾向が変わる。解放はLv15まで続く */
const HABITAT_VARIANTS={
 forest:[
  {prefix:'霧深い',climate:'霧が多い',desc:'霧が木々の間を流れ、音が柔らかく響く。',shift:.8,accentMix:'#7dffc8',pattern:'clouds',tendency:'霧に棲む生物が多い',humidity:18},
  {prefix:'花咲く',climate:'穏やか',desc:'色とりどりの花が咲き、甘い香りが漂う。',shift:1.16,accentMix:'#ff9de2',pattern:'spots',tendency:'花に集まる生物が多い',humidity:4},
  {prefix:'夜光の',climate:'寒暖差が大きい',desc:'夜になると植物や菌が淡く光る。',shift:.66,accentMix:'#d8ff7a',pattern:'spots',tendency:'夜に活発な生物が多い',humidity:10},
  {prefix:'巨木の',climate:'湿り気が多い',desc:'天を突く巨木が並び、幹の洞に生物が棲む。',shift:.92,accentMix:'#ffe28a',pattern:'veins',tendency:'巨木の周りに棲む生物が多い',humidity:12},
  {prefix:'雨上がりの',climate:'雨上がりで澄んでいる',desc:'雨上がりの葉が光り、虹が林の上に残る。',shift:1.24,accentMix:'#8ef6ff',pattern:'patchwork',tendency:'湿った場所を好む生物が多い',humidity:16}],
 desert:[
  {prefix:'夕焼けの',climate:'乾いている',desc:'夕焼け色の砂が広がり、影が長く伸びる。',shift:1.13,accentMix:'#ff9a3d',pattern:'bands',tendency:'夕方に活発な生物が多い',humidity:-6},
  {prefix:'風紋の',climate:'風が強い',desc:'風が砂に波模様を描き、足跡がすぐ消える。',shift:.94,accentMix:'#ffe28a',pattern:'bands',tendency:'風に強い生物が多い',humidity:-10},
  {prefix:'星砂の',climate:'寒暖差が大きい',desc:'砂粒が星のように光り、夜は冷え込む。',shift:.76,accentMix:'#c9d6e8',pattern:'spots',tendency:'夜に活発な生物が多い',humidity:-4},
  {prefix:'岩塔の',climate:'乾いて風が強い',desc:'風化した岩塔が林立し、その影が涼しい隠れ家になる。',shift:1.02,accentMix:'#e07a5f',pattern:'facets',tendency:'岩塔の影に棲む生物が多い',humidity:-12},
  {prefix:'オアシスの',climate:'水辺だけ穏やか',desc:'砂の海に泉と緑が点在し、生物が水を求めて集まる。',shift:1.2,accentMix:'#2fe8c8',pattern:'patchwork',tendency:'水辺に集まる生物が多い',humidity:14}],
 water:[
  {prefix:'澄んだ',climate:'穏やか',desc:'水が澄み、水底まで光が届く。',shift:1.18,accentMix:'#8ef6ff',pattern:'clouds',tendency:'澄んだ水を好む生物が多い',humidity:6},
  {prefix:'泡立つ',climate:'湿り気が多い',desc:'泡が湧き、水面がきらめいて見える。',shift:1.04,accentMix:'#ffffff',pattern:'spots',tendency:'泡に集まる生物が多い',humidity:10},
  {prefix:'深い青の',climate:'霧が多い',desc:'深い青の水が静かに広がり、光る生物が目立つ。',shift:.68,accentMix:'#3fd8ff',pattern:'bands',tendency:'暗い水に棲む生物が多い',humidity:8},
  {prefix:'潮騒の',climate:'潮風が強い',desc:'潮の満ち引きで浅瀬の姿が変わり、貝や藻が打ち上がる。',shift:1.08,accentMix:'#ffe8b8',pattern:'swirls',tendency:'潮の満ち引きに合わせる生物が多い',humidity:8},
  {prefix:'珊瑚色の',climate:'暖かく穏やか',desc:'珊瑚色の浅瀬が広がり、小さな生物の群れが色を添える。',shift:1.22,accentMix:'#ff8ab0',pattern:'patchwork',tendency:'珊瑚の周りに棲む生物が多い',humidity:4}],
 rock:[
  {prefix:'柱状の',climate:'風が強い',desc:'柱のような岩が並び立ち、風が唸る。',shift:.94,accentMix:'#c9d6e8',pattern:'craters',tendency:'岩の隙間に棲む生物が多い',humidity:-6},
  {prefix:'色づく岩の',climate:'乾いている',desc:'岩肌が赤や紫に色づき、層がはっきり見える。',shift:1.11,accentMix:'#ff8ab0',pattern:'bands',tendency:'色鮮やかな生物が多い',humidity:-8},
  {prefix:'洞窟の多い',climate:'霧が多い',desc:'洞窟や裂け目が多く、地下に生物が棲む。',shift:.73,accentMix:'#8ef6ff',pattern:'craters',tendency:'洞窟に棲む生物が多い',humidity:12},
  {prefix:'黒曜石の',climate:'乾いて澄んでいる',desc:'黒く光る岩肌が鋭くそびえ、光を鏡のように跳ね返す。',shift:.6,accentMix:'#c792ff',pattern:'facets',tendency:'黒い岩場に溶け込む生物が多い',humidity:-10},
  {prefix:'峡谷の',climate:'風が谷を抜ける',desc:'深い峡谷の底に川と緑が隠れ、壁に巣が並ぶ。',shift:1.05,accentMix:'#2fe8c8',pattern:'veins',tendency:'峡谷の壁に棲む生物が多い',humidity:8}],
 snow:[
  {prefix:'粉雪の',climate:'寒暖差が大きい',desc:'粉雪が舞い、足跡がすぐ消えてしまう。',shift:1.13,accentMix:'#ffffff',pattern:'clouds',tendency:'雪に潜る生物が多い',humidity:4},
  {prefix:'氷柱の',climate:'穏やか',desc:'氷柱が光を受けて、風鈴のように輝く。',shift:1.0,accentMix:'#8ef6ff',pattern:'crystals',tendency:'氷の近くに棲む生物が多い',humidity:0},
  {prefix:'極夜の',climate:'霧が多い',desc:'長い夜が続き、星と雪明かりが頼りになる。',shift:.64,accentMix:'#7dffc8',pattern:'spots',tendency:'夜に活発な生物が多い',humidity:6},
  {prefix:'白銀の',climate:'晴れて冷たい',desc:'白銀の雪原がまぶしく光り、足跡だけが線を描く。',shift:1.28,accentMix:'#ffffff',pattern:'patchwork',tendency:'白い体色の生物が多い',humidity:-4},
  {prefix:'吹雪の',climate:'吹雪が多い',desc:'吹雪が視界を白く閉ざし、風の止む合間に生物が姿を見せる。',shift:.86,accentMix:'#8ef6ff',pattern:'swirls',tendency:'吹雪に強い生物が多い',humidity:10}],
 float:[
  {prefix:'虹雲の',climate:'穏やか',desc:'虹色の雲が層になって、ゆっくり流れる。',shift:1.16,accentMix:'#ff9de2',pattern:'bands',tendency:'雲の上を漂う生物が多い',humidity:8},
  {prefix:'渦巻く',climate:'風が強い',desc:'雲の渦が回り、浮遊岩が円を描く。',shift:.9,accentMix:'#ffe28a',pattern:'clouds',tendency:'風に乗る生物が多い',humidity:2},
  {prefix:'星屑の',climate:'寒暖差が大きい',desc:'星屑のような粒が空に漂い、淡く光る。',shift:.7,accentMix:'#c792ff',pattern:'spots',tendency:'光に集まる生物が多い',humidity:-2},
  {prefix:'雲海の',climate:'雲が厚く湿っている',desc:'雲海が波のようにうねり、浮島が島影を落とす。',shift:1.1,accentMix:'#ffffff',pattern:'swirls',tendency:'雲海を泳ぐ生物が多い',humidity:16},
  {prefix:'雷雲の',climate:'雷が多い',desc:'雷雲の中で稲光が走り、電気を帯びた生物が光る。',shift:.72,accentMix:'#ffe28a',pattern:'veins',tendency:'電気に強い生物が多い',humidity:6}],
};
const HABITAT_AREA_POOLS={
 forest:['霧の小道','花畑','巨木の広場','苔むす岩場','小川のほとり','木漏れ日の丘','蔦の回廊','静かな林間','落ち葉の窪地','泉のほとり','古木の洞','緑の崖'],
 desert:['砂の波','岩の門','干いた川床','夕影の丘','塩の窪地','風の回廊','骨の原','熱い泉','砂岩の塔','影の谷','星砂の平原','古い水路'],
 water:['浅い入り江','泡の湧く場所','珊瑚の庭','潮の道','水草の森','静かな湾','岩礁','深い淵','滝つぼ','砂の島','霧の水面','光る波打ち際'],
 rock:['柱岩の林','色岩の壁','洞窟の入口','碎石の斜面','石の門','深い裂け目','風化した塔','地下の広間','岩棚','黒い砂原','結晶の窪地','崖の上'],
 snow:['粉雪の原','氷の橋','針葉樹の林','凍った滝','雪庇の尾根','氷柱の洞窟','白い湖','吹きだまり','オーロラの丘','氷の裂け目','静かな雪原','星明かりの谷'],
 float:['虹雲の層','渦の縁','浮遊岩の群れ','雲の橋','風の回廊','星屑の漂う場所','小さな浮島','雲の滝','嵐の切れ間','光る霧','空の庭','逆さまの岩']
};
function planetVariantTypes(base){
 const pool=HABITAT_AREA_POOLS[base.habitat]||HABITAT_AREA_POOLS.forest;
 return (HABITAT_VARIANTS[base.habitat]||[]).map((v,i)=>({
  id:base.id+'-v'+(i+1),baseId:base.id,variant:i+1,
  name:v.prefix+base.name,
  reqLevel:Math.min(15,base.reqLevel+(i>=4?2:i>=2?1:0)),
  room:base.room,habitat:base.habitat,
  pal:{sky:shade(base.pal.sky,v.shift),far:shade(base.pal.far,v.shift),
   ground:shade(base.pal.ground,v.shift),accent:mixColor(base.pal.accent,v.accentMix,.38)},
  areas:[0,1,2,3].map(k=>pool[(i*4+k)%pool.length]),
  desc:base.desc+v.desc,climate:v.climate,tendency:v.tendency,
  pattern:v.pattern,humidityDelta:v.humidity,feature:v.desc
 }));
}
const PLANET_TYPES=BASE_PLANET_TYPES.flatMap(b=>[b,...planetVariantTypes(b)]);

/* 惑星の種類は228種を土台に、シードから無限に生成する。
   生成した種類は、その惑星オブジェクトにだけ compact に持たせる。
   未訪問の全種類を保存することはない。旧セーブの惑星は従来表示のまま。 */
const KIND_MODIFIERS={
 universal:['星明かりの','静寂の','潮騒の','虹色の','月影の','風渡る','光粒の','夢幻の','遠雷の','朝霧の','夕凪の','星屑の'],
 forest:['霧深い','花咲く','夜光の','巨木の','苔むす','木漏れ日の','蔦絡む','泉湧く'],
 desert:['夕焼けの','風紋の','星砂の','熱砂の','塩風の','岩陰の','乾いた','陽炎の'],
 water:['澄んだ','泡立つ','深い青の','潮満ちる','波紋の','珊瑚色の','霧立つ','光る波の'],
 rock:['柱状の','色づく岩の','洞窟の多い','風化した','黒曜石の','峡谷の','石塔の','地鳴りの'],
 snow:['粉雪の','氷柱の','極夜の','白銀の','吹雪の','凍てつく','雪明かりの','氷晶の'],
 float:['虹雲の','渦巻く','星屑の','雲海の','浮遊岩の','風層の','雷雲の','薄明の']
};
const KIND_FORMS=['環型','帯型','層型','相型','紋型','群型','域型','渦型','晶型','霧型','脈型','斑型','面型','螺旋型','格子型','波型'];
const KIND_CLIMATES={
 forest:['湿り気が多く穏やか','霧が濃く涼しい','木漏れ日が暖かい','雨上がりの香りが強い'],
 desert:['乾いて風が強い','昼夜の寒暖差が大きい','熱い風が吹く','夜は急に冷え込む'],
 water:['穏やかで湿り気が多い','潮風が強い','霧が水面を覆う','水温の変化が大きい'],
 rock:['風が強く乾いている','昼は熱く夜は冷える','洞窟内は湿っている','静かで澄んでいる'],
 snow:['寒く澄んでいる','粉雪が舞う','長い夜が続く','日差しで雪が輝く'],
 float:['風の層が安定している','雲が厚く湿っている','上昇気流が強い','寒暖差が大きい']
};
const KIND_FOCUS={
 forest:[['insect','butterfly','plant'],['beast','bird','spider'],['fungus','mollusk','amphibian'],['bat','fungus','serpent']],
 desert:[['reptile','serpent','insect'],['beast','bird','spider'],['crustacean','crab','spider'],['plant','mollusk','serpent']],
 water:[['fish','seahorse','turtle'],['octopus','jelly','mollusk'],['crab','crustacean','amphibian'],['bird','insect','plant']],
 rock:[['reptile','spider','bat'],['crystal','spider','tentacle'],['crustacean','mollusk','insect'],['beast','bird','serpent']],
 snow:[['beast','bird','turtle'],['fish','amphibian','mollusk'],['crystal','spider','insect'],['bat','spider','plant']],
 float:[['jelly','bird','butterfly'],['crystal','manta','tentacle'],['insect','bat','plant'],['beast','mollusk','spider']]
};
const KIND_ACCENTS=['#3fd8ff','#2fe8c8','#7dff8a','#ffe28a','#ffb347','#ff8ab0','#c792ff','#ffffff','#ff7a3d','#8ef6ff'];
function planetKindFor(seed,type){
 const g=rngFrom('planet-kind:'+seed+':'+type.id);
 const modifier=g.pick((KIND_MODIFIERS[type.habitat]||[]).concat(KIND_MODIFIERS.universal));
 const form=g.pick(KIND_FORMS);
 const code=hashStr('kind-code:'+seed+':'+type.id).toString(36).toUpperCase().padStart(5,'0').slice(-5);
 const shift=g.rf(.62,1.36),accentMix=g.pick(KIND_ACCENTS);
 const pal={sky:shade(type.pal.sky,shift),
  far:mixColor(shade(type.pal.far,shift),accentMix,g.rf(.04,.22)),
  ground:mixColor(shade(type.pal.ground,shift),accentMix,g.rf(.02,.16)),
  accent:mixColor(type.pal.accent,accentMix,g.rf(.25,.72))};
 const focus=g.pick(KIND_FOCUS[type.habitat]||KIND_FOCUS.forest);
 const focusNames=focus.map(id=>bodyPlanById(id).name.replace(/型$/,'')).join('・');
 const areaPool=HABITAT_AREA_POOLS[type.habitat]||HABITAT_AREA_POOLS.forest;
 const areaPrefixes=['静かな','光る','霧の','風の','星明かりの','深い','高い','古い','新しい','色づく',''];
 const areas=g.shuffle(areaPool).slice(0,4).map((name,i)=>{
  const prefix=i===0?'':g.pick(areaPrefixes);
  return prefix&&!name.startsWith(prefix)?prefix+name:name;
 });
 return {
  code,label:modifier+type.name+'・'+form+' '+code,
  modifier,form,baseTypeId:type.id,
  reqLevel:Math.min(15,type.reqLevel+(g.chance(.28)?1:0)),
  climate:g.pick(KIND_CLIMATES[type.habitat]||KIND_CLIMATES.forest),
  tendency:(type.tendency||'多様な生物が棲む')+'。特に'+focusNames+'型の生物が多く、'+
   g.pick(['朝に活発になる','夜に姿を見せる','餌の香りに敏感','静かな場所を好む','群れで移動する','単独で暮らす','光に集まる','水辺や影に隠れる'])+'傾向がある',
  focus:focus.slice(),
  feature:g.pick(['地表の模様が場所ごとに変わる','空の色が時間で移ろう','遠くで未知の鳴き声がする','地面や水面が淡く光る','独特の香りが風に乗る','星空と地表の境界が曖昧に見える','小さな光が漂っている','静寂の中に微かな振動がある']),
  pal,areas,
  tempOffset:g.ri(-12,12),oxygenOffset:g.ri(-6,8),gravityOffset:Math.round(g.rf(-.25,.3)*10)/10,
  humidityDelta:g.ri(-18,18),
  visual:{variant:shift,pattern:g.pick(['continents','bands','craters','clouds','crystals','spots','veins','rings','patchwork','swirls','facets']),
   cloud:g.rf(.02,.65),polar:g.chance(type.habitat==='snow'?.72:.32),
   tilt:g.rf(-.45,.45),glow:g.chance(.38)}
 };
}
function planetKind(planet){
 if(!planet)return null;
 if(planet.kind&&planet.kind.label)return planet.kind;
 const type=typeById(planet.typeId);
 return {code:'',label:type.name,modifier:'',form:'',baseTypeId:type.baseId||type.id,
  reqLevel:type.reqLevel,climate:planet.climate||type.climate||'穏やか',
  tendency:type.tendency||'',focus:[],feature:planet.feature||type.feature||'',
  pal:type.pal,areas:(planet.areas||[]).map(a=>a.name),legacy:true};
}
function planetKindName(planet){const k=planetKind(planet);return k?k.label:typeById(planet.typeId).name}
function planetReqLevel(planet){const k=planetKind(planet);return k?k.reqLevel:typeById(planet.typeId).reqLevel}
function planetPalette(planet){const k=planetKind(planet);return (k&&k.pal)||typeById(planet.typeId).pal}

const TYPE_BY_ID=new Map(PLANET_TYPES.map(t=>[t.id,t]));
const typeById=id=>TYPE_BY_ID.get(id)||PLANET_TYPES[0];
function shade(hex,f){const n=parseInt(hex.slice(1),16);const c=v=>clamp(Math.round(v*f),0,255);
 return '#'+[c((n>>16)&255),c((n>>8)&255),c(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function mixColor(a,b,t){const na=parseInt(a.slice(1),16),nb=parseInt(b.slice(1),16);
 const c=(x,y)=>clamp(Math.round(x+(y-x)*t),0,255);
 return '#'+[c((na>>16)&255,(nb>>16)&255),c((na>>8)&255,(nb>>8)&255),c(na&255,nb&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}
/* 惑星ごとの個別パラメータ。seedから決まるので旧セーブの惑星にも後付けできる */
function planetParams(planet){
 const g=rngFrom('params:'+planet.seed+':'+planet.typeId);
 const type=typeById(planet.typeId);
 const kind=planetKind(planet);
 const humidity=clamp((type.habitat==='water'?g.ri(70,98):type.habitat==='desert'?g.ri(2,25):g.ri(20,85))+(type.humidityDelta||0)+(kind.humidityDelta||0),0,99);
 return {
  humidity,
  atmosphere:g.pick(['澄んでいる','薄い霧','厚い雲','色づいた空','星が昼も見える','静電気を帯びる']),
  dayLength:Math.round(g.rf(9,38)*10)/10,
  moons:g.pick([0,1,1,1,2,2,3]),
  ring:g.chance(type.habitat==='float'?.45:.18),
  tendency:kind.tendency||type.tendency||{water:'水生の生物が多い',float:'浮遊する生物が多い',snow:'毛皮の生物が多い',forest:'森に棲む生物が多い',desert:'乾きに強い生物が多い',rock:'岩場に棲む生物が多い'}[type.habitat]||'',
  skyDay:mixColor(planetPalette(planet).sky,'#7fb2d9',g.rf(.05,.4)),
  skyNight:mixColor(planetPalette(planet).sky,'#02040c',g.rf(.35,.7)),
  visual:kind.visual&&!kind.legacy?Object.assign({},kind.visual):
   {variant:g.rf(.78,1.28),pattern:(type.pattern&&g.chance(.65))?type.pattern:g.pick(['continents','bands','craters','clouds','crystals','spots','veins','rings','patchwork','swirls','facets']),
   cloud:g.rf(.05,.5),polar:g.chance(.4),tilt:g.rf(-.35,.35),glow:g.chance(.3)}
 };
}
function planetWithParams(planet){return planet&&planet.visual?planet:Object.assign({},planet,planetParams(planet))}
const PERSONALITIES=['人懐こい','好奇心旺盛','のんびり','臆病','警戒心が強い','食いしん坊','甘えん坊','マイペース'];
const RARITIES=[['common','よくいる'],['uncommon','少し珍しい'],['rare','珍しい'],['legendary','幻の']];
const NAME_A=['ルン','ポル','ミル','タリ','コロ','フィ','セラ','ノル','アミ','ユリ','ハル','モコ','ピコ','ララ','ソル','テト','クム','ニア','オル','ベル'];
const NAME_B=['バナ','リス','モア','ティ','ポン','ラビ','セロ','ミミ','トル','ナギ','ホシ','ルカ','ペコ','サリ','ドリ','クジ','マロ','フィア','ノコ','レム'];
const PLANET_A=['タリ','セロ','ミル','ノア','ルカ','フィア','オル','ベル','クム','ニア','ソル','テト','アミ','ユリ','ハル','モコ',
 'ルミ','セラ','ノル','アスト','ヴェラ','キア','リオ','エミ','サリ','トワ','ユナ','レム','イル','オーラ','ゼノ','ミオ',
 'カイ','ルナ','シル','エル','アリ','ノエ','ティア','ルイ','セイ','ハナ','コト','リク','アオ','ユキ','メイ','ソラ'];
const PLANET_MID=['ナ','リ','ミ','ラ','フィ','セ','ル','ノ','ア','ユ','キ','モ','ティ','レ','サ','オ',''];
const PLANET_B=['ア','オス','イラ','ウン','エラ','イス','オラ','ウム','イア','エス','イナ','オル','アム','イリス','エオ','ウラ','アリス','オニア'];
/* 惑星名もシードからランダム生成する。生成済み・訪問済みの惑星名は保存値をそのまま使う。 */
function planetName(g){
 const base=g.pick(PLANET_A)+g.pick(PLANET_MID)+g.pick(PLANET_B);
 const pattern=g.r();
 if(pattern<.46)return base+'-'+g.ri(2,999);
 if(pattern<.66)return base+' '+g.pick(['A','B','C','D','E','F','G','K','M','R','X'])+'-'+g.ri(2,99);
 if(pattern<.82)return base;
 if(pattern<.94)return base+'-'+g.ri(1000,9999);
 return base+' '+g.pick(['I','II','III','IV','V','VI','VII','VIII','IX','X']);
}
function genPlanet(seed,typeId){
 const g=rngFrom('planet:'+seed);
 const type=typeId?typeById(typeId):g.pick(PLANET_TYPES);
 const kind=planetKindFor(seed,type);
 const p={id:'p'+hashStr(seed+':'+type.id).toString(36),seed:String(seed),typeId:type.id,kind,name:planetName(g),
  temp:clamp(g.ri(-30,45)+kind.tempOffset,-45,60),
  oxygen:clamp(g.ri(5,38)+kind.oxygenOffset,1,48),
  gravity:Math.round(clamp(g.rf(.4,1.8)+kind.gravityOffset,.2,2.2)*10)/10,
  climate:kind.climate,
  feature:kind.feature,
  areas:kind.areas.map((name,i)=>({id:'a'+i,name,index:i}))};
 Object.assign(p,planetParams(p));
 return p;
}
const STAR_PALETTES=[
 {core:'#fff3c4',mid:'#ffe28a',edge:'#ff9a3d',glow:'rgba(255,180,80,.35)',label:'黄色い恒星',short:'黄色恒星'},
 {core:'#ffffff',mid:'#cfe8ff',edge:'#6fb7ff',glow:'rgba(120,190,255,.35)',label:'青白い恒星',short:'青白恒星'},
 {core:'#ffe8d8',mid:'#ffb347',edge:'#e05a2b',glow:'rgba(255,120,60,.35)',label:'橙色の恒星',short:'橙色恒星'},
 {core:'#ffd8e8',mid:'#ff8ab0',edge:'#c73d6e',glow:'rgba(255,110,170,.32)',label:'赤い恒星',short:'赤色恒星'},
 {core:'#eaffea',mid:'#a8e063',edge:'#3d9e6e',glow:'rgba(140,255,170,.3)',label:'緑がかった恒星',short:'緑色恒星'},
 {core:'#f7eaff',mid:'#c99cff',edge:'#7b4fd0',glow:'rgba(170,120,255,.34)',label:'紫色の恒星',short:'紫色恒星'},
 {core:'#e6fffb',mid:'#63e6cf',edge:'#128c83',glow:'rgba(80,230,210,.32)',label:'青緑色の恒星',short:'青緑恒星'},
 {core:'#ffffff',mid:'#e8edf5',edge:'#9aa9bd',glow:'rgba(220,230,245,.3)',label:'白金色の恒星',short:'白金恒星'},
 {core:'#ffe3dc',mid:'#ff6b5e',edge:'#a81f2d',glow:'rgba(255,90,80,.34)',label:'紅色の恒星',short:'紅色恒星'},
 {core:'#eef0ff',mid:'#8f9cff',edge:'#4656c9',glow:'rgba(130,145,255,.34)',label:'青紫色の恒星',short:'青紫恒星'}
];
/* 恒星名は惑星名とは別の音節表から組み立て、星系名のバリエーションを広げる。 */
const STAR_NAME_A=['アカ','アキ','アサ','アズ','アマ','アヤ','イカ','イサ','イチ','イナ','イユ','イリ','ウカ','ウサ','ウタ','ウミ','エカ','エサ','エナ','エミ','オカ','オサ','オト','オミ',
 'カイ','カエ','カオ','カス','カナ','カミ','カヤ','キア','キオ','キサ','キナ','キミ','キヨ','クア','クオ','クサ','クナ','クミ','ケイ','ケオ','ケサ','ケナ','ケミ','コイ',
 'コオ','コサ','コナ','コミ','サイ','サエ','サオ','サク','サナ','サミ','サヤ','シア','シオ','シサ','シナ','シミ','シヨ','スイ','スオ','スサ','スナ','スミ','セイ','セオ',
 'セサ','セナ','セミ','ソイ','ソオ','ソサ','ソナ','ソミ','タイ','タエ','タオ','タク','タナ','タミ','タヤ','チア','チオ','チサ','チナ','チミ','ツイ','ツオ','ツサ','ツナ',
 'ツミ','テイ','テオ','テサ','テナ','テミ','トイ','トオ','トサ','トナ','トミ','ナイ','ナエ','ナオ','ナク','ナミ','ナヤ','ニア','ニオ','ニサ','ニミ','ヌイ','ヌオ','ヌサ',
 'ヌナ','ヌミ','ネイ','ネオ','ネサ','ネナ','ネミ','ノイ','ノオ','ノサ','ノミ','ハイ','ハエ','ハオ','ハク','ハナ','ハミ','ハヤ','ヒア','ヒオ','ヒサ','ヒナ','ヒミ','ヒヨ'];
const STAR_NAME_MID=['','ラ','リ','ル','レ','ロ','ナ','ニ','ヌ','ネ','ノ','マ','ミ','ム','メ','モ','ヤ','ユ','ヨ','ワ','フィ','ティ','シア','リア'];
const STAR_NAME_B=['ア','オ','エ','イ','ウス','オス','イス','エス','アス','ウム','オム','イム','エム','アム','ウン','オン','イン','エン','アン','イラ','エラ','オラ','アラ','ウラ',
 'イリス','エリス','オリス','アリス','イオン','エオン','オオン','イード','エード','オード','イーナ','エーナ','オーナ','アーナ'];
function starBaseName(g){
 const a=g.pick(STAR_NAME_A),b=g.pick(STAR_NAME_B);let mid=g.pick(STAR_NAME_MID);
 if(Array.from(a+mid+b).length>6)mid='';
 return a+mid+b;
}
const ORBIT_RADII=[.215,.252,.289,.326,.363,.40];
function systemCode(seed){
 return hashStr('system:'+seed).toString(36).toUpperCase().padStart(4,'0').slice(-4);
}
function genStar(seed){
 const g=rngFrom('star:'+seed);
 const pal=g.pick(STAR_PALETTES);
 const baseName=starBaseName(g);
 return {name:baseName+'恒星',baseName,systemName:baseName+'星系',label:pal.label,short:pal.short,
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
  /* 揺らぎを小さくし、惑星同士の中心距離を保ってタップ判定を重ねない */
  p.orbitAngle=base+i*2.399963+g.rf(-.035,.035);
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
 let accessible=list.filter(p=>planetReqLevel(p)<=level).length;
 for(let i=0;accessible<2&&i<list.length;i++){
  if(planetReqLevel(list[i])>level){
   const easy=PLANET_TYPES.filter(t=>t.reqLevel<=level);
   let np=null;
   for(let k=0;k<80&&!np;k++){
    const cand=genPlanet(seed+'-easy'+i+'-'+k,g.pick(easy).id);
    if(planetReqLevel(cand)<=level&&!list.some((x,j)=>j!==i&&x.name===cand.name))np=cand;
   }
   if(np){list[i]=np;accessible++}
  }
 }
 assignOrbits(list,seed);
 const star=genStar(seed);
 list.forEach(pl=>{pl.systemName=star.systemName;pl.starName=star.name});
 return {seed:String(seed),id:systemCode(seed),name:star.systemName,star,planets:list};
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
 const req=planetReqLevel(planet);
 if(req>state.level)return{ok:false,locked:true,reqLevel:req,reason:'Lv '+req+'で解放される惑星'};
 return{ok:true};
}
/* 体型（ボディプラン）: 環境に適応した形。惑星タイプとエリアで出現傾向が変わる */
const BODY_PLANS={
 fish:{name:'魚型',motions:['swim'],foods:['fish','bug','fish'],personalities:['のんびり','好奇心旺盛','マイペース','臆病'],
  sizes:['小さい','中くらい','中くらい','大きい'],eyes:['dot','big','star'],patterns:['stripes','spots','belly','speckle','none'],
  colors:['#3fd8ff','#2fe8c8','#ffb347','#ff8ab0','#7dff8a','#c792ff'],
  voice:{waves:['sine','triangle'],base:[620,1180],labels:['ポコ','プクプク','コポン','ピチャ']},
  adaptations:['流線型の体と尾ビレで潮の流れに乗り、エラで水中の酸素を取り込む','ヒレを小刻みに動かして岩陰の流れに逆らい、獲物を待つ','体の側線で水圧の変化を感じ、群れと距離を保って泳ぐ'],
  traits:['泳ぐたびに鱗が虹色に光る','泡を輪にして遊ぶ','水面近くで跳ねて虫を狙う','尾ビレの模様が個体ごとに違う']},
 insect:{name:'虫型',motions:['crawl','fly','crawl'],foods:['nectar','bug','fruit'],personalities:['好奇心旺盛','警戒心が強い','マイペース','食いしん坊'],
  sizes:['小さい','小さい','中くらい'],eyes:['big','dot','star'],patterns:['stripes','spots','diamond','speckle','none'],
  colors:['#7dff8a','#ffb347','#c792ff','#ff7a3d','#2fe8c8','#ffe28a'],
  voice:{waves:['square','sawtooth'],base:[980,1900],labels:['チリチリ','リンリン','ジー','カリカリ']},
  adaptations:['頭・胸・腹の3部に分かれた体と6本脚で、葉や岩の隙間を素早く渡る','触角で匂いと振動を読み、翅で短い距離を飛んで移動する','硬い外骨格が乾燥と外敵から身を守り、脚の爪で斜面を登る'],
  traits:['触角をこすり合わせて音を出す','翅を震わせて体温を上げる','甘い樹液の場所を正確に覚えている','驚くと翅の模様を広げて見せる']},
 bird:{name:'鳥型',motions:['fly'],foods:['bug','fruit','nectar','fish'],personalities:['好奇心旺盛','人懐こい','警戒心が強い','甘えん坊'],
  sizes:['小さい','中くらい','中くらい','大きい'],eyes:['dot','big','star'],patterns:['belly','stripes','spots','crescent','none'],
  colors:['#3fd8ff','#f4f1de','#ff8ab0','#ffe28a','#7dff8a','#c792ff'],
  voice:{waves:['sine','triangle','square'],base:[850,1750],labels:['ピィ','クルル','ホゥ','チチチ','ピロロ']},
  adaptations:['翼と尾羽で風を受け、くちばしで木の実や小動物をついばむ','軽い骨と大きな翼で上昇気流に乗り、長距離を滑空する','鋭い目で上空から餌を見つけ、急降下して捕らえる'],
  traits:['風向きに合わせて羽づくろいをする','仲間の鳴き声を真似るのが上手い','光る小石を巣に集める','飛ぶ前に必ず一度跳ねる']},
 beast:{name:'獣型',motions:['walk','hop','walk','sleepy'],foods:['fruit','fruit','bug','fish'],personalities:['人懐こい','甘えん坊','のんびり','食いしん坊','好奇心旺盛'],
  sizes:['中くらい','大きい','中くらい','小さい'],eyes:['dot','big','sleepy'],patterns:['belly','spots','stripes','speckle','none'],
  colors:['#ffb347','#e07a5f','#f4f1de','#a8e063','#c792ff','#ff8ab0'],
  voice:{waves:['triangle','sine'],base:[420,920],labels:['ミャー','クゥン','ポロン','ワフ','クルル']},
  adaptations:['4本脚と発達した耳で大地を駆け、匂いで餌と仲間を探す','厚い毛皮と尾で体温を保ち、寒い夜も丸くなって眠る','鋭い嗅覚で地中の根や木の実の場所を掘り当てる'],
  traits:['眠ると小さく鼻を鳴らす','日向でうたた寝するのが日課','好きな音に合わせて体を揺らす','集めた木の実を隠す場所を覚えている']},
 reptile:{name:'爬虫型',motions:['slither','walk','slither'],foods:['bug','fish','bug','fruit'],personalities:['マイペース','警戒心が強い','のんびり','臆病'],
  sizes:['中くらい','大きい','小さい'],eyes:['dot','star','sleepy'],patterns:['spots','stripes','diamond','speckle','belly'],
  colors:['#a8e063','#2fe8c8','#ffb347','#e07a5f','#7dff8a','#ffe28a'],
  voice:{waves:['sawtooth','square'],base:[300,720],labels:['シュー','カサカサ','ククク','ハァ']},
  adaptations:['低い体とうろこで岩場を這い、長い尾でバランスを取る','日向で体を温めてから活動し、岩陰では体色を周囲に溶け込ませる','舌で空気中の匂いを集め、獲物や水場の方向を読み取る'],
  traits:['脱皮した皮を岩に残していく','舌をちらつかせて挨拶する','温かい石の上がお気に入り','驚くと尾先を震わせる']},
 jelly:{name:'クラゲ型',motions:['drift'],foods:['nectar','fish','nectar'],personalities:['のんびり','マイペース','臆病','甘えん坊'],
  sizes:['中くらい','大きい','小さい'],eyes:['sleepy','dot','big'],patterns:['spots','stars','crescent','speckle','none'],
  colors:['#ff9de2','#8ef6ff','#c792ff','#3fd8ff','#ffd8e8','#7dffc8'],
  voice:{waves:['sine'],base:[520,1050],labels:['ポワン','フワリ','ポヨン','リン']},
  adaptations:['傘状の体を収縮させて漂い、触手で小さな生物や栄養を集める','半透明の体で光を屈折させ、捕食者の目をくらます','体内に共生する発光菌が、暗い場所で淡く光る'],
  traits:['気分で体の色がゆっくり変わる','触手を絡ませて仲間と挨拶する','光に集まる小さな虫を捕る','眠ると傘が小さく縮む']},
 crustacean:{name:'甲殻型',motions:['scuttle'],foods:['fish','fruit','bug'],personalities:['警戒心が強い','食いしん坊','マイペース','好奇心旺盛'],
  sizes:['小さい','中くらい','中くらい','大きい'],eyes:['dot','big'],patterns:['stripes','spots','speckle','diamond','none'],
  colors:['#ff7a3d','#e07a5f','#3fd8ff','#c792ff','#ffb347','#2fe8c8'],
  voice:{waves:['square'],base:[700,1400],labels:['カチカチ','コツコツ','カリッ','パチン']},
  adaptations:['硬い殻とはさみで身を守り、多数の脚で岩場や塩原を横歩きする','眼柄を伸ばして周囲を見回し、危険を感じると殻に身を引く','はさみで貝や木の実を割り、強い顎で細かく砕いて食べる'],
  traits:['はさみを鳴らして自己主張する','脱皮の殻を巣の飾りにする','横歩きの速さに自信がある','光る砂粒を集めて並べる']},
 plant:{name:'植物型',motions:['sway'],foods:['nectar','fruit','nectar'],personalities:['のんびり','甘えん坊','人懐こい','マイペース'],
  sizes:['小さい','中くらい','大きい'],eyes:['sleepy','dot','big'],patterns:['spots','stars','speckle','none'],
  colors:['#7dff8a','#a8e063','#ff8ab0','#ffe28a','#2fe8c8','#d8ff7a'],
  voice:{waves:['sine','triangle'],base:[600,1250],labels:['サワサワ','ポロン','リン','フワ']},
  adaptations:['葉で光を受けて栄養を作り、つるを伸ばして水と光の場所を探す','花の香りで虫を呼び、種子を遠くへ運んでもらう','根を浅く張って少しずつ移動し、湿った土の上を選んで休む'],
  traits:['朝に花を開き、夕方に閉じる','雨上がりは特に機嫌がいい','葉を震わせて仲間と合図する','甘い蜜を少しだけ分けてくれる']},
 amphibian:{name:'両生型',motions:['hop','swim','hop'],foods:['bug','bug','fish'],personalities:['のんびり','臆病','好奇心旺盛','甘えん坊'],
  sizes:['小さい','中くらい','小さい'],eyes:['big','dot','sleepy'],patterns:['spots','belly','speckle','stripes','none'],
  colors:['#7dff8a','#2fe8c8','#ffe28a','#ff8ab0','#3fd8ff','#a8e063'],
  voice:{waves:['sine','triangle'],base:[380,850],labels:['ケロ','ポロン','クワッ','ピョン']},
  adaptations:['湿った皮膚で呼吸し、水辺と陸地を行き来して暮らす','発達した後脚で跳ね、長い舌で虫を捕らえる','幼い頃は水の中で育ち、大人になると陸へ上がる'],
  traits:['喉を膨らませて鳴く','雨の日は水たまりで遊ぶ','指先の吸盤で葉に張り付く','眠ると皮膚の色が薄くなる']},
 mollusk:{name:'軟体型',motions:['glide'],foods:['fruit','nectar','bug'],personalities:['のんびり','マイペース','臆病','甘えん坊'],
  sizes:['小さい','中くらい','大きい'],eyes:['dot','big','sleepy'],patterns:['stripes','spots','crescent','speckle','none'],
  colors:['#c792ff','#ff8ab0','#f4f1de','#3fd8ff','#ffe28a','#2fe8c8'],
  voice:{waves:['sine'],base:[480,980],labels:['ヌルリ','ポヨン','ミュー','コポン']},
  adaptations:['柔らかい体と殻で身を守り、粘液の上を滑るように進む','触角の先の目で周囲を見回し、危険では殻に引っ込む','水中の岩に張り付き、藻や小さな生物を削って食べる'],
  traits:['通った跡が銀色に光る','殻の模様が年ごとに増える','湿った場所が大好き','驚くと泡を吹く']},
 crystal:{name:'結晶型',motions:['hover'],foods:['nectar','nectar','fruit'],personalities:['マイペース','警戒心が強い','好奇心旺盛','のんびり'],
  sizes:['小さい','中くらい','大きい'],eyes:['star','dot','big'],patterns:['stars','diamond','speckle','none'],
  colors:['#8ef6ff','#c792ff','#ff9de2','#f4f1de','#7dffc8','#ffe28a'],
  voice:{waves:['triangle','sine'],base:[900,1800],labels:['リン','キララ','チーン','ポロン']},
  adaptations:['結晶の体で光と磁気を受け、浮遊しながらエネルギーを蓄える','体表の結晶が成長とともに増え、古い欠片を落として新しい芽を出す','振動を結晶に共鳴させ、遠くの仲間と合図を交わす'],
  traits:['光の角度で七色に輝く','落とした結晶の欠片が小さく光る','磁気の強い場所で回転する','眠ると発光が弱くなる']},
 serpent:{name:'蛇型',motions:['slither'],foods:['bug','fish','bug'],personalities:['マイペース','警戒心が強い','のんびり','臆病'],
  sizes:['中くらい','大きい','小さい'],eyes:['dot','star','sleepy'],patterns:['stripes','spots','diamond','speckle','belly'],
  colors:['#a8e063','#2fe8c8','#ffb347','#c792ff','#ff8ab0','#ffe28a'],
  voice:{waves:['sawtooth','sine'],base:[280,680],labels:['シュル','ススス','ハァ','クネクネ']},
  adaptations:['脚のない長い体をくねらせ、岩や草の間を音もなく進む','とぐろを巻いて体温を保ち、獲物が近づくのを待つ','うろこの艶で光を反射し、敵の目をくらます'],
  traits:['脱皮した皮を岩に残す','舌で匂いの方向を確かめる','日向でとぐろを巻くのが好き','尾先で小さくリズムを取る']},
 turtle:{name:'亀型',motions:['walk','swim'],foods:['fruit','nectar','fish'],personalities:['のんびり','マイペース','甘えん坊','人懐こい'],
  sizes:['中くらい','大きい','小さい'],eyes:['dot','big','sleepy'],patterns:['spots','diamond','speckle','belly','stripes'],
  colors:['#2e7d46','#a8e063','#3fd8ff','#ffb347','#7dff8a','#c98f3d'],
  voice:{waves:['sine','triangle'],base:[340,760],labels:['ポロン','クゥ','モグモグ','フー']},
  adaptations:['硬い甲羅で身を守り、危険では頭と脚を引っ込める','ひれ状の脚で水をかき、陸でもゆっくり歩く','甲羅の模様が年齢とともに増え、個体ごとに違う'],
  traits:['甲羅に苔や花がつくことがある','日向ぼっこを欠かさない','好物を見ると少しだけ速くなる','眠ると首が少し出る']},
 bat:{name:'コウモリ型',motions:['fly'],foods:['fruit','nectar','bug'],personalities:['臆病','好奇心旺盛','警戒心が強い','甘えん坊'],
  sizes:['小さい','中くらい','小さい'],eyes:['big','dot','star'],patterns:['belly','spots','speckle','crescent','none'],
  colors:['#5b3a9e','#333d52','#c792ff','#ff8ab0','#8a5a3d','#3fd8ff'],
  voice:{waves:['square','sine'],base:[1200,2200],labels:['キュッ','ピピピ','チチッ','キュルル']},
  adaptations:['薄い膜の翼で洞窟や夜空を飛び、反響で障害物を避ける','大きな耳で小さな虫の音を聞き分ける','逆さまにぶら下がって眠り、落下しながら飛び立つ'],
  traits:['眠ると翼で体を包む','果物の匂いにすぐ集まる','仲間と身を寄せ合う','驚くと耳がぴんと立つ']},
 octopus:{name:'タコ型',motions:['swim','glide'],foods:['fish','bug','fish'],personalities:['好奇心旺盛','マイペース','臆病','食いしん坊'],
  sizes:['中くらい','大きい','小さい'],eyes:['big','dot','star'],patterns:['spots','speckle','stripes','crescent','none'],
  colors:['#ff8ab0','#c792ff','#ff7a3d','#3fd8ff','#e07a5f','#7dffc8'],
  voice:{waves:['sine'],base:[420,940],labels:['ポコポコ','ニュル','クポン','プク']},
  adaptations:['8本の腕の吸盤で岩に張り付き、体色を周囲に合わせて変える','腕を器用に使い、貝や石の隙間から餌を取り出す','墨のような泡を吐いて、敵の目をくらまして逃げる'],
  traits:['腕の先で物に触れて確かめる','壺や岩穴がお気に入りの家','気分で体の色が変わる','泡を輪にして遊ぶ']},
 seahorse:{name:'海馬型',motions:['swim','drift'],foods:['bug','fish','nectar'],personalities:['のんびり','臆病','甘えん坊','マイペース'],
  sizes:['小さい','中くらい','小さい'],eyes:['dot','big','star'],patterns:['stripes','spots','speckle','belly','none'],
  colors:['#ffe28a','#ffb347','#ff8ab0','#3fd8ff','#a8e063','#c792ff'],
  voice:{waves:['sine','triangle'],base:[700,1300],labels:['プク','コポン','ピコ','ポロン']},
  adaptations:['背ビレを高速で震わせて直立したまま泳ぎ、尾で海草につかまる','管状の口で小さな生物を吸い込む','体の節が鎧のように硬く、敵から身を守る'],
  traits:['尾を巻いて海草にぶら下がる','仲間と尾を絡ませる','泳ぐ姿勢がいつも直立','冠のような突起が個性になる']},
 spider:{name:'クモ型',motions:['crawl'],foods:['bug','bug','nectar'],personalities:['警戒心が強い','マイペース','好奇心旺盛','臆病'],
  sizes:['小さい','中くらい','大きい'],eyes:['big','dot','star'],patterns:['spots','stripes','diamond','speckle','crescent'],
  colors:['#333d52','#5b3a9e','#e07a5f','#a8e063','#ff8ab0','#3fd8ff'],
  voice:{waves:['square'],base:[800,1600],labels:['カサカサ','チリチリ','コツコツ','ススス']},
  adaptations:['8本脚で壁や天井を歩き、糸で巣を作って獲物を待つ','複数の目で周囲を見回し、振動で獲物の位置を知る','糸を風に乗せて、遠くの場所へ移動することもある'],
  traits:['巣の模様が個体ごとに違う','糸を震わせて合図する','獲物を糸で丁寧に包む','脱皮の殻を巣の端に残す']},
 butterfly:{name:'蝶型',motions:['fly'],foods:['nectar','fruit','nectar'],personalities:['人懐こい','好奇心旺盛','のんびり','甘えん坊'],
  sizes:['小さい','中くらい','小さい'],eyes:['big','dot','star'],patterns:['spots','crescent','diamond','stripes','stars'],
  colors:['#ff9de2','#3fd8ff','#ffe28a','#c792ff','#7dff8a','#ffb347'],
  voice:{waves:['sine'],base:[900,1700],labels:['ヒラヒラ','リン','ピロロ','フワリ']},
  adaptations:['大きな翅の鱗粉が光を反射し、敵を驚かせる','長い口吻で花の蜜を吸い、花粉を運ぶ','幼い頃は葉を食べて育ち、蛹の中で姿を変える'],
  traits:['花の上で翅を開いて休む','翅の模様が左右で少し違う','甘い香りに集まる','風に乗って遠くまで飛ぶ']},
 fungus:{name:'キノコ型',motions:['sway','hop'],foods:['nectar','fruit','nectar'],personalities:['のんびり','マイペース','甘えん坊','臆病'],
  sizes:['小さい','中くらい','大きい'],eyes:['sleepy','dot','big'],patterns:['spots','speckle','stars','belly','none'],
  colors:['#ff8ab0','#e07a5f','#d8ff7a','#c792ff','#f4f1de','#7dff8a'],
  voice:{waves:['sine','triangle'],base:[500,1100],labels:['ポフッ','モワモワ','ポロン','フワ']},
  adaptations:['傘から胞子を放ち、湿った場所に新しい仲間を増やす','菌糸を地中に広げ、森の木々と栄養を分け合う','暗い場所では傘の裏が淡く光る'],
  traits:['雨上がりに急に大きくなる','傘を叩くと胞子が舞う','湿った倒木がお気に入り','眠ると傘が少し閉じる']},
 tentacle:{name:'触手型',motions:['drift','swim'],foods:['fish','bug','nectar'],personalities:['好奇心旺盛','マイペース','臆病','人懐こい'],
  sizes:['中くらい','大きい','小さい'],eyes:['big','dot','star'],patterns:['spots','speckle','stripes','crescent','none'],
  colors:['#c792ff','#ff8ab0','#2fe8c8','#3fd8ff','#e07a5f','#7dffc8'],
  voice:{waves:['sine','triangle'],base:[380,900],labels:['ニュル','ポコポコ','クネクネ','プク']},
  adaptations:['体から伸びる触手で岩や木に絡みつき、獲物や木の実を器用につかむ','触手の先の感覚器官で匂いと振動を読み、暗い場所でも餌を探し当てる','発光器官を触手の先に持ち、仲間への合図や獲物のおびき寄せに使う'],
  traits:['触手をくるりと巻いて挨拶する','気分で触手の色がゆっくり変わる','物に触れて確かめる癖がある','眠ると触手が小さく丸まる']},
 manta:{name:'膜翼型',motions:['fly','glide'],foods:['nectar','bug','fruit'],personalities:['のんびり','好奇心旺盛','臆病','マイペース'],
  sizes:['中くらい','大きい','小さい'],eyes:['dot','big','sleepy'],patterns:['spots','crescent','speckle','stripes','none'],
  colors:['#8ef6ff','#c792ff','#3fd8ff','#ff9de2','#7dffc8','#f4f1de'],
  voice:{waves:['sine'],base:[560,1150],labels:['フワァ','ヒュ〜','ポワン','リン']},
  adaptations:['薄い膜の翼を波打たせて風や水流に乗り、音もなく滑空する','膜の裏側の発光器官で暗闇を照らし、仲間と合図を交わす','眼柄を伸ばして周囲を見回し、危険では膜を閉じて身を隠す'],
  traits:['滑空しながらくるりと回転する','膜の模様が光で透けて見える','風の強い日は高い場所で休む','眠ると膜で体を包む']},
 crab:{name:'カニ型',motions:['scuttle'],foods:['fish','fruit','bug'],personalities:['警戒心が強い','食いしん坊','好奇心旺盛','マイペース'],
  sizes:['中くらい','大きい','小さい'],eyes:['dot','big'],patterns:['spots','stripes','speckle','diamond','none'],
  colors:['#ff7a3d','#e07a5f','#3fd8ff','#ffe28a','#c792ff','#2fe8c8'],
  voice:{waves:['square'],base:[650,1350],labels:['カチカチ','パチン','コツコツ','カリッ']},
  adaptations:['幅広い甲羅と大きなはさみで身を守り、横歩きで素早く逃げる','眼柄を伸ばして水面の上を見回す','はさみで貝を割り、泡を吹いて呼吸する'],
  traits:['はさみを上げて威嚇する','泡を吹くのが得意','横歩き競争に自信がある','脱皮した甲羅を飾る']}
};

/* 体型は基本22種×4=88種。各基本体型に有機的な亜型を3種ずつ加える。
   亜型は名前・色・模様・目・声・生態・出現しやすい環境と、
   描画時の特徴パーツ（発光・膜・眼柄・触手・冠など）が変わる。
   機械型・幽霊型のような生物らしくない形は入れない。 */
/* [id, 名前, 出やすい環境, 特徴パーツ, 生態の一文] */
const BODY_SUBTYPES={
 fish:[['deepfish','深海魚型','water','glow','暗い深みで体の発光器官を光らせ、獲物と仲間を引き寄せる'],
  ['flyingfish','飛魚型','water','fin','大きな胸ビレを広げて水面すれすれを滑空し、敵から逃げる'],
  ['riverfish','川魚型','water','stripe','流れの速い川で岩陰に身を寄せ、流れてくる餌を待つ']],
 insect:[['beetle','甲虫型','forest','shell','硬い鞘翅で体を守り、角で木の実や倒木を押しのける'],
  ['dragonfly','蜻蛉型','water','membrane','透き通る翅を高速で震わせ、水辺を自在に飛び回る'],
  ['cicada','蝉型','forest','crest','腹を震わせて大きな声で鳴き、木の幹に張り付いて樹液を吸う']],
 bird:[['owl','フクロウ型','forest','eyestalk','大きな目と静かな羽音で、夜の森を音もなく飛ぶ'],
  ['penguin','ペンギン型','snow','stripe','翼をヒレのように使い、冷たい水を泳いで魚を追う'],
  ['hummingbird','ハチドリ型','forest','fin','翅を高速で震わせて花の前で静止し、蜜を吸う']],
 beast:[['unicornbeast','一角獣型','forest','horn','額の一本角で木の実を落とし、群れの先頭を歩く'],
  ['longear','長耳型','desert','eyestalk','大きな耳で遠くの音を聞き分け、跳ねて素早く逃げる'],
  ['roundbeast','丸獣型','snow','spots','丸い体と厚い毛皮で寒さをしのぎ、転がるように移動する']],
 reptile:[['lizard','トカゲ型','desert','stripe','細い体と長い尾で岩場を素早く駆け、壁も登る'],
  ['crocodile','ワニ型','water','spikes','水辺で目と鼻だけを出して待ち、大きな顎で獲物を捕らえる'],
  ['chameleon','カメレオン型','forest','eyestalk','左右別々に動く目と長い舌で、枝の上から虫を捕る']],
 jelly:[['moonjelly','月クラゲ型','water','glow','月のように丸い傘を光らせ、潮の流れに身を任せる'],
  ['sailjelly','帆クラゲ型','float','membrane','帆のような膜を風に受け、空や水面を漂って移動する'],
  ['starjelly','星クラゲ型','float','star','傘の星模様が光り、暗い場所で仲間への合図になる']],
 crustacean:[['shrimp','エビ型','water','tentacle','長い触角と曲がった体で、後ろ向きに素早く跳ねて逃げる'],
  ['hermit','ヤドカリ型','water','shell','空の殻を背負って暮らし、成長すると大きな殻へ引っ越す'],
  ['barnacle','フジツボ型','rock','spikes','岩に張り付いて殻の蓋を開け、羽毛のような脚で餌を集める']],
 plant:[['flowercrown','花冠型','forest','crest','頭の花冠から甘い香りを放ち、虫や小鳥を呼び寄せる'],
  ['vine','蔦巻型','forest','tentacle','長い蔦を木や岩に巻き付け、光と水の場所へ伸びていく'],
  ['pitcher','捕虫型','forest','glow','壺のような葉に甘い蜜をため、小さな虫を捕らえる']],
 amphibian:[['frog','カエル型','water','spots','発達した後脚で跳ね、長い舌で虫を捕らえる'],
  ['salamander','サンショウウオ型','water','stripe','冷たい渓流の岩陰に棲み、湿った皮膚で呼吸する'],
  ['newt','イモリ型','water','crest','鮮やかな腹の色で敵を驚かせ、池と陸地を行き来する']],
 mollusk:[['slug','ナメクジ型','forest','eyestalk','殻のない柔らかい体で、湿った落ち葉の下を滑って進む'],
  ['snail','カタツムリ型','forest','shell','渦巻きの殻を背負い、眼柄を伸ばして周囲を見回す'],
  ['squid','イカ型','water','fin','筒状の体から水を噴き出して泳ぎ、10本の腕で獲物を捕らえる']],
 crystal:[['quartz','水晶型','rock','spikes','透明な水晶の体で光を集め、洞窟の暗闇を照らす'],
  ['gem','宝石型','rock','star','宝石のような多面体が七色に輝き、光の角度で色が変わる'],
  ['icecrystal','氷晶型','snow','glow','氷の結晶でできた体が冷気を放ち、雪原で淡く光る']],
 serpent:[['seaserpent','ウミヘビ型','water','fin','尾を平たくして泳ぎ、珊瑚や岩礁の間をくねって進む'],
  ['tsuchinoko','ツチノコ型','forest','spots','太く短い体で跳ねるように進み、木の実を丸呑みする'],
  ['hornserpent','角蛇型','desert','horn','頭の角で砂を掘り、昼の熱を避けて地中に潜む']],
 turtle:[['seaturtle','海亀型','water','fin','大きな前ヒレで海を泳ぎ、砂浜に上がって休む'],
  ['landturtle','陸亀型','desert','shell','高い甲羅と太い脚で乾いた大地をゆっくり歩く'],
  ['rockturtle','岩亀型','rock','spikes','岩のような甲羅で身を隠し、苔や小石を背負って暮らす']],
 bat:[['nightwing','夜翼型','forest','membrane','大きな膜の翼で夜空を滑空し、反響で獲物を見つける'],
  ['cavebat','洞窟コウモリ型','rock','eyestalk','洞窟の天井に群れてぶら下がり、夕方に一斉に飛び立つ'],
  ['fruitbat','果実コウモリ型','forest','spots','大きな目と鋭い嗅覚で熟れた果物を見つけ、蜜も舐める']],
 octopus:[['earedopus','耳タコ型','water','fin','耳のようなヒレを羽ばたかせ、深い海を漂って泳ぐ'],
  ['stripedopus','縞タコ型','water','stripe','体の縞模様を変えて岩や砂に溶け込み、獲物を待つ'],
  ['glowopus','発光タコ型','water','glow','腕の吸盤が光り、暗い海で仲間と合図を交わす']],
 seahorse:[['crownseahorse','冠海馬型','water','crest','頭の冠のような突起が個性で、海草につかまって休む'],
  ['leafseahorse','葉海馬型','water','leaf','葉のような付属肢で海草に溶け込み、敵の目を逃れる'],
  ['stripeseahorse','縞海馬型','water','stripe','体の縞模様で珊瑚の影に溶け込み、小さな生物を吸い込む']],
 spider:[['webspider','網張り型','forest','ring','大きな円網を張り、糸の振動で獲物の位置を知る'],
  ['jumpingspider','跳蛛型','forest','eyestalk','大きな目で距離を測り、跳んで獲物に飛びかかる'],
  ['crabspider','蟹蛛型','forest','spots','カニのように横歩きし、花の上で待ち伏せする']],
 butterfly:[['moth','蛾型','forest','spots','羽毛のような触角と地味な翅で、夜に花の蜜を吸う'],
  ['swallowtail','揚羽型','forest','stripe','尾状の突起のある大きな翅で、花畑を優雅に飛ぶ'],
  ['whitebutterfly','紋白型','forest','spots','白い翅に黒い紋があり、昼の草原をひらひらと舞う']],
 fungus:[['capfungus','傘茸型','forest','crest','大きな傘を開いて胞子を放ち、湿った倒木のそばで暮らす'],
  ['sporefungus','胞子茸型','forest','spots','体から胞子を雲のように放ち、風に乗せて仲間を増やす'],
  ['glowfungus','発光茸型','rock','glow','傘の裏が淡く光り、暗い洞窟や森を照らす']],
 tentacle:[['eyestalk','眼柄型','water','eyestalk','長い眼柄を伸ばして周囲を見回し、触手で餌をつかむ'],
  ['sucker','吸盤型','rock','tentacle','吸盤のある触手で岩や木に張り付き、器用に移動する'],
  ['glowtentacle','発光触手型','water','glow','触手の先が光り、暗い場所で獲物をおびき寄せる']],
 manta:[['ray','エイ型','water','membrane','平たい体と大きな胸ビレを波打たせ、海底近くを泳ぐ'],
  ['sailwing','帆翼型','float','crest','背中の帆のような膜で風を受け、雲の上を滑空する'],
  ['starmembrane','星膜型','float','star','膜の星模様が光り、夜空に溶け込むように漂う']],
 crab:[['bigclaw','大鋏型','water','spikes','片方だけ大きなはさみを振って、仲間へ合図を送る'],
  ['smallcrab','小蟹型','water','spots','小さな体で岩陰や潮溜まりを素早く横歩きする'],
  ['rockcrab','岩蟹型','rock','shell','岩のような甲羅で身を隠し、海岸の岩場で暮らす']]
};
const BASE_BODY_PLAN_IDS=Object.keys(BODY_PLANS);
Object.entries(BODY_SUBTYPES).forEach(([baseId,subs])=>{
 const base=BODY_PLANS[baseId];
 base.basePlan=baseId;base.variant=0;base.trait=null;base.habitatAffinity=null;
 subs.forEach((sub,i)=>{
  const id=sub[0];
  BODY_PLANS[id]=Object.assign({},base,{
   name:sub[1],basePlan:baseId,variant:i+1,trait:sub[3],habitatAffinity:sub[2],
   colors:base.colors.map(c=>shiftHue(c,(i+1)*42,1,0)),
   patterns:base.patterns.slice(i+1).concat(base.patterns.slice(0,i+1)),
   eyes:base.eyes.slice(i+1).concat(base.eyes.slice(0,i+1)),
   sizes:base.sizes.slice(i+1).concat(base.sizes.slice(0,i+1)),
   personalities:base.personalities.slice(i+1).concat(base.personalities.slice(0,i+1)),
   voice:Object.assign({},base.voice,{base:base.voice.base.map(v=>Math.round(v*(1+(i-1)*.14)))}),
   adaptations:[sub[4]].concat(base.adaptations),
   traits:[sub[4]+'姿が特徴的'].concat(base.traits)
  });
 });
});
function bodyBase(id){const d=BODY_PLANS[id];return d&&d.basePlan?d.basePlan:(id||'beast')}

/* 色・模様・目・大きさの幅を広げ、同じ体型でも姿が大きく変わるようにする */
Object.values(BODY_PLANS).forEach(def=>{
 def.colors=[...new Set(def.colors.concat(['#ff6b6b','#4ecdc4','#ffe66d','#a78bfa']))];
 def.patterns=[...new Set(def.patterns.concat(['rings','checker','zigzag','heart']))];
 def.eyes=[...new Set(def.eyes.concat(['wink','triple']))];
 def.sizes=def.sizes.concat(['とても小さい','とても大きい']);
});
const BODY_PLAN_IDS=Object.keys(BODY_PLANS);
const bodyPlanById=id=>BODY_PLANS[id]||BODY_PLANS.beast;
/* 旧セーブの機械型・幽霊型は有機的な体型へ読み替える */
const LEGACY_BODY_PLANS={mech:'tentacle',ghost:'manta'};
function bodyPlanWeights(env){
 env=env||{};
 const type=env.typeId?PLANET_TYPES.find(t=>t.id===env.typeId):null;
 const roomHabitat={aquarium:'water',floating:'float',snow:'snow',forest:'forest',mushroom:'forest',desert:'desert',volcano:'rock',crystal:'rock'};
 const habitat=env.habitat||(type&&type.habitat)||roomHabitat[env.room]||'forest';
 const area=String(env.areaName||'');
 const w={fish:2,insect:5,bird:5,beast:6,reptile:4,jelly:2,crustacean:4,plant:4,amphibian:3,mollusk:3,crystal:2,serpent:3,turtle:3,bat:3,octopus:2,seahorse:2,spider:4,butterfly:4,fungus:3,tentacle:2,manta:2,crab:3};
 const add=(id,n)=>{w[id]=Math.max(.4,(w[id]||0)+n)};
 const base={
  water:{fish:36,jelly:10,crustacean:10,amphibian:10,mollusk:8,bird:4,insect:3,plant:3,octopus:16,seahorse:12,crab:14,turtle:12,serpent:4},
  float:{jelly:28,bird:24,crystal:10,insect:8,beast:4,plant:4,mollusk:3,bat:12,butterfly:12,manta:14,tentacle:8},
  snow:{beast:32,bird:20,fish:8,insect:6,amphibian:5,crystal:6,reptile:4,plant:4,turtle:6,manta:6,spider:4,bat:5},
  forest:{insect:22,beast:18,bird:14,plant:12,amphibian:6,reptile:4,mollusk:4,spider:14,butterfly:14,fungus:12,serpent:8,bat:6},
  desert:{reptile:26,beast:18,insect:12,crustacean:10,bird:8,plant:4,mollusk:2,serpent:16,spider:10,crab:6,spider:5},
  rock:{reptile:22,crustacean:14,beast:14,crystal:12,insect:8,mollusk:5,plant:4,bird:2,serpent:10,spider:12,bat:12,tentacle:8,fungus:8,turtle:5}
 }[habitat]||{};
 Object.entries(base).forEach(([id,n])=>add(id,n));
 const typeMods={
  jungle:{insect:10,plant:8,bird:6,amphibian:5,spider:12,butterfly:12,serpent:8},desert:{reptile:12,beast:6,insect:6},
  wetland:{amphibian:18,fish:12,insect:8,bird:6},rock:{crustacean:8,reptile:8,beast:5},
  moss:{plant:18,insect:14,mollusk:8,amphibian:6},salt:{crustacean:36,reptile:8,insect:6,bird:4},
  ice:{beast:16,bird:8,fish:6},fungal:{plant:26,fungus:44,insect:12,mollusk:14,amphibian:6},
  ocean:{fish:28,jelly:10,crustacean:8,mollusk:8,bird:4,octopus:18,seahorse:14,crab:12,turtle:12},gas:{jelly:34,bird:18,insect:6,crystal:6},
  crystal:{crystal:38,crustacean:10,insect:6},volcano:{reptile:30,beast:12,crystal:8,insect:4},
  radiation:{insect:16,reptile:12,crystal:12,plant:8,mollusk:6},storm:{bird:34,jelly:14,insect:10},
  coral:{fish:26,crustacean:14,jelly:10,mollusk:10,crab:18,octopus:12,seahorse:12},aurora:{beast:22,bird:16,fish:8,crystal:8},
  deepsea:{fish:28,jelly:24,mollusk:14,crustacean:10,octopus:20,tentacle:14},gravity:{jelly:26,bird:20,crystal:18,insect:8},
  skyisland:{bird:36,insect:16,beast:10,plant:8,jelly:8},twinmoon:{beast:16,insect:12,bird:10,plant:10,amphibian:6,bat:16,manta:16,butterfly:8},
  crystalcave:{crystal:28,mollusk:12,crustacean:10,insect:8,fish:8,bat:18,spider:12,tentacle:12},magnetic:{crystal:26,bird:14,jelly:12,insect:10,tentacle:12,manta:10},
  ember:{reptile:28,beast:10,insect:8,crystal:8},prism:{crystal:30,bird:18,jelly:16,insect:12,plant:8}
 }[(type&&type.baseId)||env.typeId]||{};
 Object.entries(typeMods).forEach(([id,n])=>add(id,n));
 if(/干上がった/.test(area)){add('fish',-28);add('amphibian',-14);add('crustacean',14);add('reptile',10)}
 else if(/深海|海溝|熱水|噴出孔/.test(area)){add('jelly',20);add('fish',12);add('mollusk',10);add('crustacean',6)}
 else if(/珊瑚|ラグーン|浅瀬|潮溜まり|潮の洞窟|海岸/.test(area)){add('crustacean',18);add('fish',14);add('mollusk',10);add('jelly',6)}
 else if(/川辺|湖|池|泉|滝|オアシス|温泉|地下湖|鏡の池|水辺/.test(area)){add('fish',18);add('amphibian',18);add('mollusk',8);add('bird',6);add('insect',5)}
 if(/葦|泥|湿|苔|菌|胞子|朽ち木|菌床/.test(area)){add('amphibian',10);add('insect',10);add('plant',10);add('mollusk',8)}
 if(/森|林|巨木|木|祭壇|草原/.test(area)){add('insect',12);add('bird',10);add('plant',8);add('beast',8)}
 if(/洞窟|地下|回廊|大広間|峡谷|岩陰|遮蔽岩|洞/.test(area)){add('mollusk',12);add('insect',10);add('crystal',10);add('crustacean',8);add('reptile',6)}
 if(/雲|空|浮|風|嵐|竜巻|橋|神殿/.test(area)){add('bird',16);add('jelly',12);add('insect',8)}
 if(/砂|塩|岩|石|火|灰|溶岩|黒曜石|廃墟|荒野/.test(area)){add('reptile',12);add('crustacean',8);add('beast',6)}
 if(/結晶|水晶|鏡|磁|砂鉄|光る|万華鏡|虹/.test(area)){add('crystal',16);add('insect',6);add('bird',6)}
 if(/雪|氷|吹雪|オーロラ|針葉樹/.test(area)){add('beast',12);add('bird',8);add('fish',5)}
 if(/小島|島|丘|平原|尾根|塔/.test(area)){add('bird',9);add('beast',7);add('insect',6)}
 if(/花|花畑|蜜/.test(area)){add('butterfly',18);add('insect',8);add('plant',6)}
 if(/洞窟|地下|洞|裂け目|回廊/.test(area)){add('bat',16);add('spider',12);add('tentacle',10);add('fungus',8)}
 if(/海|珊瑚|潮|入り江|湾|岩礁|淵/.test(area)){add('octopus',14);add('seahorse',12);add('crab',12);add('turtle',10)}
 if(/菌|胞子|倒木|朽ち木/.test(area)){add('fungus',20);add('mollusk',8)}
 if(/廃墟|磁|鉄|塔/.test(area)){add('spider',10);add('crystal',8);add('tentacle',6)}
 if(/月|夜|星|影|霧/.test(area)){add('bat',10);add('manta',12);add('spider',6)}
 if(/砂|岩|石|谷/.test(area)){add('serpent',10);add('spider',6)}
 if(Array.isArray(env.focus))env.focus.forEach((id,i)=>add(LEGACY_BODY_PLANS[id]||id,34-i*7));
 /* 基本22種の重みを亜型へ配分する。環境に合う亜型は出やすく、
    合わない亜型も最低限の重みで出現しうる */
 const expanded={};
 BASE_BODY_PLAN_IDS.forEach(baseId=>{
  const bw=Math.max(.4,w[baseId]||.4);
  expanded[baseId]=bw*.34;
  (BODY_SUBTYPES[baseId]||[]).forEach(sub=>{
   const affinity=sub[2]===habitat?1.7:.55;
   expanded[sub[0]]=Math.max(.4,bw*.22*affinity);
  });
 });
 return expanded;
}
function addPlanWeight(weights,id,n){
 const base=bodyBase(LEGACY_BODY_PLANS[id]||id);
 weights[base]=(weights[base]||0)+n*.34;
 (BODY_SUBTYPES[base]||[]).forEach(sub=>{weights[sub[0]]=(weights[sub[0]]||0)+n*.22});
}
function pickBodyPlan(weights,g,slot){
 /* 先頭スロットは環境の主役が出やすく、それ以外は加重抽選で混ざる */
 const power=slot===0?1.6:slot===1?1.1:slot>=7?.75:.85;
 let total=0;
 const scores=BODY_PLAN_IDS.map(id=>{
  const score=Math.pow(Math.max(.4,weights[id]||.4),power);
  total+=score;return score;
 });
 let roll=g.r()*total;
 for(let i=0;i<BODY_PLAN_IDS.length;i++){
  roll-=scores[i];
  if(roll<=0)return BODY_PLAN_IDS[i];
 }
 return BODY_PLAN_IDS[BODY_PLAN_IDS.length-1];
}
function planParts(plan,pg){
 plan=bodyBase(plan);
 const options={
  fish:{head:['stream','round','flat'],ears:['gills','fin','crest'],limbs:['fin'],tail:['fin','fin','long','curl']},
  insect:{head:['round','pointy'],ears:['antenna','antenna','horn','none'],limbs:['sixlegs','wings','shellwings'],tail:['none','sting','leaf']},
  bird:{head:['round','crested','longbeak'],ears:['crest','none','crest'],limbs:['wings'],tail:['feathers','long','fan']},
  beast:{head:['round','long','flat'],ears:['round','pointy','horn','none'],limbs:['legs'],tail:['fluffy','long','curl','none']},
  reptile:{head:['wedge','round','frill'],ears:['horn','crest','none'],limbs:['shortlegs'],tail:['long','long','curl']},
  jelly:{head:['dome','bell'],ears:['none','crest'],limbs:['tentacles'],tail:['oral']},
  crustacean:{head:['shell','round'],ears:['antenna','eyestalk'],limbs:['claws'],tail:['fan','segment']},
  plant:{head:['flower','bulb','mushroom'],ears:['leaf','petal','none'],limbs:['vines','roots'],tail:['leaf','root']},
  amphibian:{head:['round','flat'],ears:['none','gills'],limbs:['hindlegs'],tail:['none','long','fin']},
  mollusk:{head:['soft','round'],ears:['eyestalk','antenna'],limbs:['foot'],tail:['shell','spiral']},
  crystal:{head:['shard','core'],ears:['crystal','none'],limbs:['shards','none'],tail:['shard','none']},
  serpent:{head:['wedge','round','hood'],ears:['none','crest'],limbs:['none'],tail:['rattle','point','curl']},
  turtle:{head:['round','long'],ears:['none','fin'],limbs:['flippers','legs'],tail:['short','none']},
  bat:{head:['round','pointy'],ears:['big','round','tuft'],limbs:['membranes'],tail:['short','none']},
  octopus:{head:['mantle','round'],ears:['none','fin'],limbs:['arms'],tail:['none']},
  seahorse:{head:['snout','coronet'],ears:['crest','fin'],limbs:['dorsal'],tail:['curl']},
  spider:{head:['round','flat'],ears:['none','tuft'],limbs:['eightlegs'],tail:['abdomen']},
  butterfly:{head:['round','small'],ears:['antenna','club'],limbs:['bigwings'],tail:['swallow','none']},
  fungus:{head:['cap','bell','flatcap'],ears:['none','leaf'],limbs:['arms','none'],tail:['root','none']},
  tentacle:{head:['dome','round','bell'],ears:['eyestalk','antenna','none'],limbs:['tentacles','arms'],tail:['none','curl']},
  manta:{head:['flat','round'],ears:['eyestalk','none'],limbs:['membrane'],tail:['long','none']},
  crab:{head:['wide','round'],ears:['eyestalk','antenna'],limbs:['bigclaws'],tail:['none']}
 }[plan]||{};
 const decorOptions={
  fish:['none','fin','crest','star'],insect:['none','horn','antenna','spikes'],bird:['none','crest','tuft','leaf'],
  beast:['none','horn','tuft','leaf','star'],reptile:['none','spikes','crest','horn'],jelly:['none','star','ring','crest'],
  crustacean:['none','spikes','antenna','star'],plant:['none','leaf','star','ring'],amphibian:['none','leaf','tuft','star'],
  mollusk:['none','leaf','star','ring'],crystal:['none','star','ring','spikes'],serpent:['none','crest','horn','spikes'],
  turtle:['none','leaf','star','spikes'],bat:['none','tuft','horn','star'],octopus:['none','star','ring','leaf'],
  seahorse:['none','crest','star','fin'],spider:['none','spikes','tuft','star'],butterfly:['none','antenna','star','leaf'],
  fungus:['none','leaf','star','spikes'],tentacle:['none','star','ring','crest'],manta:['none','star','ring','leaf'],
  crab:['none','spikes','star','antenna']}[plan]||['none','star','leaf'];
 return {body:plan,head:pg.pick(options.head||['round']),ears:pg.pick(options.ears||['none']),
  limbs:pg.pick(options.limbs||['legs']),tail:pg.pick(options.tail||['none']),decor:pg.pick(decorOptions)};
}
function planVoice(plan,pg){
 const v=bodyPlanById(plan).voice;
 return {wave:pg.pick(v.waves),base:Math.round(pg.rf(v.base[0],v.base[1])),
  notes:pg.pick([[1,1.25],[1,1.5,1.25],[1.25,1],[1,1,1.5],[1.5,1.25,1]]),label:pg.pick(v.labels)};
}
/* 旧セーブの生物にも体型を後付けする。種IDから決まるので同じ種は同じ体型になる */
function ensureBodyPlan(entity){
 if(!entity||typeof entity!=='object')return entity;
 let current=entity.bodyPlan||(entity.parts&&entity.parts.body);
 if(LEGACY_BODY_PLANS[current]){
  /* 機械型・幽霊型の旧データは触手型・膜翼型へ移し、姿と説明を作り直す */
  current=LEGACY_BODY_PLANS[current];
  const def=bodyPlanById(current),pg=rngFrom('legacy-plan:'+(entity.speciesId||entity.id||entity.name||'creature')+':'+current);
  entity.bodyPlan=current;entity.bodyPlanName=def.name;
  entity.adaptation=pg.pick(def.adaptations);entity.motion=pg.pick(def.motions);
  entity.parts=Object.assign({},entity.parts,planParts(current,pg));
  entity.voice=planVoice(current,pg);
  if(entity.ecology)entity.ecology=entity.ecology.replace(/機械型|幽霊型/g,def.name);
 }
 if(BODY_PLANS[current]){
  entity.bodyPlan=current;entity.bodyPlanName=bodyPlanById(current).name;
  if(!entity.adaptation)entity.adaptation=bodyPlanById(current).adaptations[0];
  if(!entity.motion)entity.motion=bodyPlanById(current).motions[0];
  entity.parts=Object.assign({decor:'none'},entity.parts,{body:current});
  ensureCompatibility(entity);
  return entity;
 }
 const seedKey=entity.speciesId||entity.id||entity.speciesName||entity.name||'creature';
 const g=rngFrom('bodyplan:'+seedKey);
 const weights=bodyPlanWeights({typeId:entity.typeId,habitat:entity.habitat,room:entity.room,areaName:entity.areaName||''});
 const old=entity.parts||{},add=(id,n)=>{weights[id]=Math.max(.4,(weights[id]||0)+n)};
 if(old.body==='swim'){add('fish',600);add('jelly',40);add('amphibian',30)}
 if(old.body==='float'){add('jelly',600);add('bird',60);add('crystal',30)}
 if(old.body==='shell'){add('crustacean',500);add('reptile',120);add('crystal',40)}
 if(old.body==='fur')add('beast',600);
 if(old.body==='long'){add('reptile',500);add('beast',80);add('fish',40)}
 if(old.limbs==='wing'){add('bird',450);add('insect',260)}
 if(old.limbs==='fin'){add('fish',500);add('amphibian',120)}
 if(old.ears==='antenna'){add('insect',500);add('crustacean',120);add('mollusk',120)}
 if(old.ears==='gills'){add('fish',500);add('amphibian',120)}
 if(old.ears==='crest'){add('bird',20);add('plant',12);add('reptile',10)}
 const plan=pickBodyPlan(weights,g,2);
 const pg=rngFrom('bodyplan-parts:'+seedKey+':'+plan);
 const def=bodyPlanById(plan);
 entity.bodyPlan=plan;entity.bodyPlanName=def.name;
 entity.adaptation=pg.pick(def.adaptations);
 entity.motion=pg.pick(def.motions);
 entity.parts=Object.assign({},old,planParts(plan,pg),{
  pattern:old.pattern||pg.pick(def.patterns),eyes:old.eyes||pg.pick(def.eyes)});
 if(!entity.voice)entity.voice=planVoice(plan,pg);
 if(!entity.baitPreference){
  const main={fruit:'甘い',bug:'香ばしい',fish:'塩気',nectar:'甘い'}[entity.favorite]||'甘い';
  entity.baitPreference={main,sub:pg.pick(BAIT_TRAITS.filter(t=>t!==main))};
 }
 ensureCompatibility(entity);
 if(entity.ecology&&entity.ecology.indexOf(def.name)<0)
  entity.ecology=entity.ecology+' 体型は'+def.name+'で、'+entity.adaptation+'。';
 return entity;
}
/* ---------- 現地素材・餌・罠捕獲 ---------- */
const BAIT_TRAITS=['甘い','香ばしい','みずみずしい','塩気','光る'];
const TRAP_DEFS=[
 {id:'cage',name:'かご罠',level:1,desc:'基本の罠'},
 {id:'pitfall',name:'落とし罠',level:2,desc:'地面に仕掛ける罠'},
 {id:'net',name:'ネット罠',level:4,desc:'広く捕る罠'},
 {id:'float',name:'浮遊罠',level:6,desc:'空・水の生物にも届く罠'}
];
function trapById(id){return TRAP_DEFS.find(t=>t.id===id)||TRAP_DEFS[0]}
/* 相性: 通常の惑星では「相性の悪い罠」が1種、必要レベルの高い惑星
   （必要レベル5以上）では2種。ただし解放済みの罠が1種類だけの段階では、
   苦手な罠を持つ生物は出現させず、捕獲不可能な生物が出ないようにする。
   罠が2種類以上解放された後は通常どおり苦手な罠を持つ生物も出現する。
   餌は素材を最大3つ組み合わせ、味への好みの合計が50を超えると食いつく。
   50ちょうどでは食いつかない。50を超えて食いついても、苦手な罠では
   餌だけ食べられて捕まえられない。好みのヒントは表示しない。 */
const PREFERENCE_STAGES=[
 {name:'とてもこのみ',score:70},{name:'このみ',score:40},{name:'ふつう',score:20},
 {name:'きらい',score:10},{name:'とてもきらい',score:-30}];
const PREFERENCE_SCORES={};PREFERENCE_STAGES.forEach(s=>{PREFERENCE_SCORES[s.name]=s.score});
const BAIT_BITE_THRESHOLD=50;
const HIGH_LEVEL_REQ=5;
/* 味ごとの好みを段階で決める。既存データにも後付け生成する。
   旧仕様の main=とてもこのみ、sub=このみ、嫌いな味=とてもきらい を引き継ぎ、
   残りの味はパターンで割り振る。どのパターンでも組み合わせ次第で50を超えられる。 */
function ensureTastePreference(entity,pref,dislikedTrait){
 if(!entity||typeof entity!=='object')return null;
 const valid=entity.tastePreference&&BAIT_TRAITS.every(t=>
  PREFERENCE_STAGES.some(s=>s.score===entity.tastePreference[t]));
 if(valid)return entity.tastePreference;
 const seedKey=entity.speciesId||entity.id||entity.speciesName||entity.name||'creature';
 const g=rngFrom('taste:'+seedKey);
 const patterns=[[70,40,20,10,-30],[70,40,20,20,-30],[70,40,10,10,-30],
  [70,40,20,10,10],[70,40,20,20,10],[40,40,20,10,-30]];
 const scores=g.shuffle(g.pick(patterns).slice());
 const taste={};
 const take=score=>{const i=scores.indexOf(score);if(i>=0)scores.splice(i,1);return score};
 const main=pref&&BAIT_TRAITS.includes(pref.main)?pref.main:null;
 const sub=pref&&BAIT_TRAITS.includes(pref.sub)&&pref.sub!==main?pref.sub:null;
 const disliked=BAIT_TRAITS.includes(dislikedTrait)&&dislikedTrait!==main&&dislikedTrait!==sub?
  dislikedTrait:null;
 if(main)taste[main]=take(Math.max(...scores));
 if(sub)taste[sub]=take(scores.includes(40)?40:Math.max(...scores));
 if(disliked)taste[disliked]=take(-30);
 const rest=g.shuffle(BAIT_TRAITS.filter(t=>!(t in taste)));
 const restScores=g.shuffle(scores);
 rest.forEach(t=>{taste[t]=restScores.shift()});
 entity.tastePreference=taste;
 return taste;
}
function baitScore(sp,bait){
 const taste=ensureTastePreference(sp,sp&&sp.baitPreference,
  sp&&sp.captureCompatibility&&sp.captureCompatibility.dislikedTrait)||{};
 const traits=bait?(bait.materialTraits||bait.traits||[]):[];
 return traits.reduce((sum,t)=>{const key=t==='ねばる'?'甘い':t;return sum+(taste[key]!=null?taste[key]:20)},0);
}
function badTrapCountForReqLevel(reqLevel){return (reqLevel||1)>=HIGH_LEVEL_REQ?2:1}
function unlockedTrapCount(level){return TRAP_DEFS.filter(t=>t.level<=(level||1)).length}
function ensureCompatibility(entity,reqLevel,playerLevel){
 if(!entity||typeof entity!=='object')return entity;
 const cur=entity.captureCompatibility||{};
 const req=reqLevel!=null?reqLevel:(cur.reqLevel!=null?cur.reqLevel:
  (entity.typeId?typeById(entity.typeId).reqLevel:1));
 /* 罠が1種類だけの段階では苦手な罠なし。playerLevel未指定時は、
    既存データの「苦手な罠なし」を後付け生成で上書きしない。 */
 const noBadTraps=playerLevel!=null?unlockedTrapCount(playerLevel)<2:!!cur.noBadTraps;
 const badCount=noBadTraps?0:badTrapCountForReqLevel(req);
 const seedKey=entity.speciesId||entity.id||entity.speciesName||entity.name||'creature';
 const g=rngFrom('compat:'+seedKey);
 if(!entity.baitPreference||!BAIT_TRAITS.includes(entity.baitPreference.main)||
  !BAIT_TRAITS.includes(entity.baitPreference.sub)||
  entity.baitPreference.main===entity.baitPreference.sub){
  const main=entity.baitPreference&&BAIT_TRAITS.includes(entity.baitPreference.main)?
   entity.baitPreference.main:g.pick(BAIT_TRAITS);
  entity.baitPreference={main,sub:g.pick(BAIT_TRAITS.filter(t=>t!==main))};
 }
 const pref=entity.baitPreference;
 const kept=[...(Array.isArray(cur.badTraps)?cur.badTraps:[]),cur.badTrap]
  .filter((id,i,a)=>TRAP_DEFS.some(t=>t.id===id)&&a.indexOf(id)===i);
 const shuffled=g.shuffle(TRAP_DEFS.map(t=>t.id));
 const badTraps=noBadTraps?[]:
  kept.concat(shuffled.filter(id=>!kept.includes(id))).slice(0,badCount);
 const badTrap=badTraps[0]||null;
 const dislikedChoices=BAIT_TRAITS.filter(t=>t!==pref.main&&t!==pref.sub);
 const dislikedTrait=dislikedChoices.includes(cur.dislikedTrait)?cur.dislikedTrait:g.pick(dislikedChoices);
 entity.captureCompatibility={badTrap,badTraps,dislikedTrait,reqLevel:req,noBadTraps};
 ensureTastePreference(entity,pref,dislikedTrait);
 return entity.captureCompatibility;
}
const MATERIAL_POOLS={
 water:[['小さな甲殻','塩気','#ff7a3d'],['海藻団子','みずみずしい','#2fe8c8'],['光るプランクトン','光る','#8ef6ff'],['貝の身','香ばしい','#f4f1de'],['潮の塩','塩気','#ffffff']],
 forest:[['星型の木の実','甘い','#ff8ab0'],['樹液','甘い','#ffb347'],['香草','香ばしい','#7dff8a'],['花の蜜','甘い','#ffe28a'],['光る苔','光る','#b8ff8a']],
 desert:[['塩の結晶','塩気','#ffffff'],['干し木の実','甘い','#e07a5f'],['香ばしい種','香ばしい','#c98f3d'],['サボテンの実','みずみずしい','#ff8ab0'],['砂糖石','甘い','#ffe28a']],
 snow:[['氷の粒','みずみずしい','#8ef6ff'],['甘い樹液','甘い','#ffb347'],['干し小魚','塩気','#c9d6e8'],['光る雪','光る','#ffffff'],['香ばしい木の実','香ばしい','#a8e063']],
 float:[['雲の綿菓子','甘い','#ffd8e8'],['光る胞子','光る','#ff9de2'],['風の実','香ばしい','#c792ff'],['虹色の雫','みずみずしい','#8ef6ff'],['雲蜜','甘い','#ffe28a']],
 rock:[['鉱物の粉','塩気','#c9d6e8'],['岩苔','みずみずしい','#7dff8a'],['光る結晶片','光る','#8ef6ff'],['香ばしい根','香ばしい','#e07a5f'],['樹脂の塊','甘い','#ffb347']]
};
const MATERIAL_TYPE_SPECIAL={
 fungal:[['胞子団子','香ばしい','#d8ff7a'],['光る菌糸','光る','#b8ff8a']],
 crystal:[['結晶の欠片','光る','#8ef6ff'],['甘い鉱石','甘い','#ff9de2']],
 crystalcave:[['水晶の粉','光る','#c792ff'],['地下湖の藻','みずみずしい','#2fe8c8']],
 volcano:[['温泉藻','みずみずしい','#7dffc8'],['硫黄の塩','塩気','#ffe28a']],
 ember:[['残り火の実','香ばしい','#ffb347'],['灰の塩','塩気','#c9d6e8']],
 coral:[['珊瑚の欠片','塩気','#ff8ab0'],['甘い海藻','甘い','#7dffc8']],
 deepsea:[['発光する小魚','光る','#3fd8ff'],['深海の雪','みずみずしい','#e8f4ff']],
 gas:[['雲蜜','甘い','#ff9de2'],['浮遊する種','香ばしい','#c792ff']],
 magnetic:[['磁石砂','光る','#ff9de2'],['鉄の実','塩気','#c9d6e8']],
 prism:[['虹の欠片','光る','#ff9de2'],['色づく雫','甘い','#8ef6ff']],
 aurora:[['オーロラの氷','光る','#7dffc8'],['甘い雪','甘い','#ffffff']],
 salt:[['塩の花','塩気','#ffffff'],['干上がった藻','香ばしい','#d8ff7a']],
 radiation:[['光る泉の藻','光る','#b8ff3d'],['樹脂','甘い','#7dff8a']],
 gravity:[['浮く木の実','甘い','#c792ff'],['逆さまの雫','みずみずしい','#8ef6ff']],
 skyisland:[['雲の実','甘い','#ffffff'],['風の香草','香ばしい','#7dff8a']],
 twinmoon:[['月明かりの花','光る','#ffe8b8'],['夜の蜜','甘い','#c792ff']],
 storm:[['雷の実','光る','#ffe28a'],['雨の雫','みずみずしい','#8ef6ff']],
 wetland:[['泥の団子','みずみずしい','#a8e063'],['葦の穂','香ばしい','#ffe28a']],
 moss:[['苔の団子','みずみずしい','#7dff8a'],['泉の蜜','甘い','#b8ff8a']],
 abyssgarden:[['発光珊瑚','光る','#7dffc8'],['深海の蜜','甘い','#3fd8ff']],
 cloudsea:[['雲の綿菓子','甘い','#ffffff'],['虹色の雫','みずみずしい','#8ef6ff']],
 flower:[['花の蜜','甘い','#ff9de2'],['花粉団子','香ばしい','#ffe28a']],
 caveworld:[['光る石筍片','光る','#8ef6ff'],['地下の泉水','みずみずしい','#3fd8ff']],
 moonlight:[['月明かりの花','光る','#ffe8b8'],['夜の蜜','甘い','#c792ff']],
 magneticsea:[['磁石砂','光る','#ff9de2'],['鉄の実','塩気','#c9d6e8']],
 rainbow:[['虹の欠片','光る','#ffe28a'],['色づく雫','甘い','#ff9de2']],
 crystalforest:[['結晶の葉','光る','#8ef6ff'],['甘い樹液','甘い','#ffb347']],
 tide:[['貝の身','塩気','#f4f1de'],['潮の塩','塩気','#ffffff']],
 ashforest:[['残り火の実','香ばしい','#ffb347'],['灰の塩','塩気','#c9d6e8']],
 starfall:[['星屑','光る','#ffe8b8'],['光粒の実','甘い','#ffe28a']],
 prismsea:[['虹色の貝','光る','#ff9de2'],['色づく藻','みずみずしい','#7dffc8']],
 genesis:[['命の木の実','甘い','#ffe28a'],['泉の蜜','甘い','#b8ff8a']],
 eternity:[['星の雫','光る','#c792ff'],['雲蜜','甘い','#ffe28a']]
};
function materialsForArea(planet,areaIndex){
 const type=typeById(planet.typeId);
 const areaName=(planet.areas&&planet.areas[areaIndex]&&planet.areas[areaIndex].name)||'';
 let pool=(MATERIAL_POOLS[type.habitat]||MATERIAL_POOLS.forest).slice();
 (MATERIAL_TYPE_SPECIAL[type.baseId||planet.typeId]||[]).forEach(m=>pool.unshift(m));
 if(/洞窟|地下|洞/.test(areaName))pool.unshift(['光る苔','光る','#b8ff8a'],['地下の泉水','みずみずしい','#3fd8ff']);
 if(/川|湖|池|泉|滝|オアシス|温泉|浅瀬|潮|海|珊瑚/.test(areaName))pool.unshift(['小さな甲殻','塩気','#ff7a3d'],['水辺の藻','みずみずしい','#2fe8c8']);
 if(/森|林|巨木|苔|菌|胞子/.test(areaName))pool.unshift(['花の蜜','甘い','#ffe28a'],['樹液','甘い','#ffb347']);
 const g=rngFrom('materials:'+planet.seed+':'+planet.typeId+':'+areaIndex);
 const shuffled=g.shuffle(pool);
 const out=[],usedTraits=new Set(),usedNames=new Set();
 for(const m of shuffled){
  if(usedNames.has(m[0]))continue;
  if(out.length<3&&usedTraits.has(m[1])&&shuffled.some(x=>!usedTraits.has(x[1])&&!usedNames.has(x[0])))continue;
  out.push({id:'mat'+hashStr(m[0]+':'+m[1]).toString(36),name:m[0],trait:m[1],color:m[2]});
  usedTraits.add(m[1]);usedNames.add(m[0]);
  if(out.length>=3)break;
 }
 return out;
}
/* ---------- 惑星イベント ---------- */
const PLANET_EVENTS=[
 {id:'meteor',name:'流星群',types:['crystal','rock','twinmoon','magnetic','prism','aurora','starfall','eternity','rainbow'],night:true,
  plans:['crystal','tentacle','jelly','bird'],trait:'光る',desc:'流れ星の欠片が光る素材を増やす'},
 {id:'tide',name:'大潮',types:['ocean','coral','wetland','deepsea','abyssgarden','magneticsea','tide','prismsea'],plans:['fish','crab','octopus','turtle'],
  trait:'塩気',desc:'潮が満ち、水辺の生物と素材が集まる'},
 {id:'spore',name:'胞子の舞う日',types:['fungal','moss','jungle','wetland','flower','genesis','crystalforest'],plans:['plant','fungus','butterfly','insect'],
  trait:'香ばしい',desc:'胞子が舞い、森の生物が活発になる'},
 {id:'aurora',name:'オーロラ',types:['ice','aurora','twinmoon','moonlight','starfall'],night:true,plans:['beast','bird','crystal'],
  trait:'光る',desc:'光の帯の下で生物が集まる'},
 {id:'bloom',name:'花の開く日',types:['jungle','moss','twinmoon','skyisland','flower','genesis','moonlight'],plans:['butterfly','insect','plant','bird'],
  trait:'甘い',desc:'花が開き、甘い香りに生物が寄る'},
 {id:'rain',name:'虹色の雨',types:['wetland','prism','skyisland','ocean'],plans:['amphibian','plant','fish'],
  trait:'みずみずしい',desc:'雨上がりの水辺に生物が出てくる'},
 {id:'wind',name:'追い風',types:['gas','storm','skyisland','gravity','cloudsea','rainbow','eternity'],plans:['bird','jelly','insect'],
  trait:'甘い',desc:'風に乗って空の生物が集まる'},
 {id:'ember',name:'残り火の舞い',types:['volcano','ember','ashforest'],plans:['reptile','crystal','insect'],
  trait:'香ばしい',desc:'火の粉に誘われて生物が顔を出す'},
 {id:'magnetic',name:'磁気のうねり',types:['magnetic','prism','crystal','crystalcave','magneticsea','prismsea','crystalforest','caveworld'],plans:['crystal','tentacle','jelly','bird'],
  trait:'光る',desc:'磁気が光る素材と生物を引き寄せる'},
 {id:'snow',name:'雪明かり',types:['ice','aurora'],plans:['beast','bird','fish'],
  trait:'みずみずしい',desc:'雪の反射で足跡と生物が見つけやすい'}
];
function planetEvent(planet,areaIndex,daypart,cycle){
 if(!planet)return null;
 const g=rngFrom('event:'+planet.seed+':'+planet.typeId+':'+areaIndex+':'+daypart+':'+(cycle||0));
 const baseId=typeById(planet.typeId).baseId||planet.typeId;
 const candidates=PLANET_EVENTS.filter(e=>e.types.includes(baseId)&&(!e.night||daypart==='night'));
 if(!candidates.length||!g.chance(.5))return null;
 const e=g.pick(candidates);
 return Object.assign({},e,{yieldBonus:1,shinyBonus:.035});
}
function defaultBaitState(){return {planetId:null,materials:{},materialDefs:{},baits:[]}}
function ensureBaitState(state,planet){
 if(!state.bait||typeof state.bait!=='object')state.bait=defaultBaitState();
 const b=state.bait;
 b.materials=b.materials&&typeof b.materials==='object'?b.materials:{};
 b.materialDefs=b.materialDefs&&typeof b.materialDefs==='object'?b.materialDefs:{};
 b.baits=Array.isArray(b.baits)?b.baits:[];
 delete b.observed;delete b.learned;
 if(planet&&b.planetId&&b.planetId!==planet.id){
  /* 餌と素材は持ち帰れない。その惑星・その滞在中だけ有効 */
  state.bait=defaultBaitState();state.bait.planetId=planet.id;
 }else if(planet&&!b.planetId)b.planetId=planet.id;
 return state.bait;
}
function clearBait(state){state.bait=defaultBaitState()}
function gatherMaterial(state,planet,areaIndex,materialId,event){
 const bait=ensureBaitState(state,planet);
 const mat=materialsForArea(planet,areaIndex).find(m=>m.id===materialId);
 if(!mat)return{ok:false,reason:'素材が見つからない。'};
 let amount=1;
 if(event&&event.trait===mat.trait)amount+=event.yieldBonus||1;
 if(state.level>=5&&Math.random()<.3)amount+=1;
 bait.materials[mat.id]=(bait.materials[mat.id]||0)+amount;
 bait.materialDefs[mat.id]=mat;
 return{ok:true,material:mat,amount,total:bait.materials[mat.id]};
}
function planetMaterials(planet){
 const seen=new Map();
 (planet.areas||[{}]).forEach((a,i)=>{
  materialsForArea(planet,i).forEach(m=>{
   if(!seen.has(m.id))seen.set(m.id,Object.assign({},m,{areaIndex:i,areaName:a.name||''}));
  });
 });
 return [...seen.values()];
}
function makeBait(state,planet,materialIds){
 const bait=ensureBaitState(state,planet);
 const ids=[...new Set(materialIds||[])];
 if(ids.length<1)return{ok:false,reason:'素材を選ぼう。'};
 if(ids.length>3)return{ok:false,reason:'素材は3つまで組み合わせられる。'};
 /* 現地素材は制限なく使える。集める作業はなく、惑星内の素材を自由に組み合わせられる */
 const available=new Map(planetMaterials(planet).map(m=>[m.id,m]));
 Object.values(bait.materialDefs).forEach(m=>{if(m&&m.id&&!available.has(m.id))available.set(m.id,m)});
 const mats=ids.map(id=>available.get(id));
 if(mats.some(m=>!m))return{ok:false,reason:'この惑星にない素材が選ばれている。'};
 mats.forEach(m=>{bait.materialDefs[m.id]=m});
 const traits=[...new Set(mats.map(m=>m.trait))];
 const item={id:'bait'+Date.now().toString(36)+Math.floor(Math.random()*9999).toString(36),
  materialIds:ids,materialNames:mats.map(m=>m.name),materialTraits:mats.map(m=>m.trait),traits,
  name:mats.map(m=>m.name).join('＋')+'の餌',planetId:planet.id,createdAt:Date.now()};
 bait.baits.push(item);
 return{ok:true,bait:item};
}
function baitsNewestFirst(baits){
 return (baits||[]).map((b,i)=>({b,i})).sort((a,b)=>((b.b.createdAt||0)-(a.b.createdAt||0))||(b.i-a.i)).map(x=>x.b);
}
function trapTypes(level){
 return TRAP_DEFS.filter(t=>t.level<=level).map(t=>Object.assign({},t));
}
function baitMatch(sp,bait,playerLevel){
 const compat=ensureCompatibility(sp,null,playerLevel);
 const score=baitScore(sp,bait);
 return {score,bites:score>BAIT_BITE_THRESHOLD,
  badTrap:compat.badTrap,badTraps:compat.badTraps||(compat.badTrap?[compat.badTrap]:[])};
}
/* 捕獲できなかった時の文章で、餌がどれくらい好みの味だったか分かるようにする。
   合計50ちょうどは食いつかないので「興味はありそうだ」に含める。 */
function baitFailureMessage(score){
 if(score<=0)return '寄り付きもしなかった';
 if(score<=30)return '臭いを嗅いで逃げた';
 if(score<=40)return '少し興味を持って逃げた';
 return '興味はありそうだ';
}
const BAD_TRAP_MESSAGE='罠が合わないみたいだ';
function attemptTrap(state,planet,sp,baitId,trapId){
 const baitState=ensureBaitState(state,planet);
 const bait=baitState.baits.find(b=>b.id===baitId);
 if(!bait)return{ok:false,reason:'餌を選ぼう。現地素材で作れる。'};
 const trap=trapTypes(state.level||1).find(t=>t.id===trapId)||trapTypes(state.level||1)[0];
 const match=baitMatch(sp,bait,state.level||1);
 /* 好みの合計が50を超えると食いつく。50ちょうどでは寄ってこない。
    食いついても苦手な罠（通常1種・高レベル惑星2種）では、
    餌だけ食べられて捕まえられない。罠が1種類だけの段階では
    苦手な罠を持つ生物自体が出現しない */
 let outcome='capture';
 if(!match.bites)outcome='noBite';
 else if(match.badTraps.includes(trap.id))outcome='badTrap';
 if(outcome==='badTrap'){
  /* 食いついたが、苦手な罠では餌だけ食べられて逃げた */
  baitState.baits=baitState.baits.filter(b=>b.id!==bait.id);
 }
 const message=outcome==='noBite'?baitFailureMessage(match.score):
  outcome==='badTrap'?BAD_TRAP_MESSAGE:null;
 return {ok:true,outcome,match,bait,trap,message,
  reason:outcome==='capture'?'その生物が寄ってきて、'+trap.name+'にかかった。':
   outcome==='noBite'?'餌は回収した。':
   '餌だけ食べられて逃げた。'};
}
const COLORS=['#7dff8a','#3fd8ff','#ffb347','#ff8ab0','#c792ff','#ffe28a','#2fe8c8','#ff7a3d','#a8e063','#8ef6ff','#f4f1de','#e07a5f'];

/* 生物の姿は88体型を土台に、シード由来のゲノムで無限に変える。
   ゲノムは捕まえた生物と、その種の図鑑記録にだけ保存する。 */
function hexToHsl(hex){
 const n=parseInt(hex.slice(1),16),r=((n>>16)&255)/255,g=((n>>8)&255)/255,b=(n&255)/255;
 const max=Math.max(r,g,b),min=Math.min(r,g,b);let h=0;const l=(max+min)/2;
 if(max!==min){const d=max-min;
  h=max===r?((g-b)/d+(g<b?6:0)):max===g?(b-r)/d+2:(r-g)/d+4;h*=60}
 const s=max===min?0:(l>.5?(max-min)/(2-max-min):(max-min)/(max+min));
 return {h,s,l};
}
function hslToHex(h,s,l){
 h=((h%360)+360)%360;s=clamp(s,0,1);l=clamp(l,0,1);
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
 let rgb=[0,0,0];
 if(h<60)rgb=[c,x,0];else if(h<120)rgb=[x,c,0];else if(h<180)rgb=[0,c,x];
 else if(h<240)rgb=[0,x,c];else if(h<300)rgb=[x,0,c];else rgb=[c,0,x];
 return '#'+rgb.map(v=>clamp(Math.round((v+m)*255),0,255).toString(16).padStart(2,'0')).join('');
}
function shiftHue(hex,degrees,satScale,lightDelta){
 const c=hexToHsl(hex);
 return hslToHex(c.h+degrees,c.s*(satScale||1),c.l+(lightDelta||0));
}
function creatureGenome(g,def){
 const decorPool=['none','horn','antenna','crest','fin','leaf','star','spikes','tuft','ring'];
 return {
  body:Math.round(g.rf(.82,1.2)*1000)/1000,
  height:Math.round(g.rf(.82,1.2)*1000)/1000,
  eye:Math.round(g.rf(.72,1.42)*1000)/1000,
  pattern:Math.round(g.rf(.55,1.8)*1000)/1000,
  pattern2:g.chance(.42)?g.pick(def.patterns.concat(['rings','checker','zigzag','heart','stars','speckle'])):null,
  decor2:g.chance(.38)?g.pick(decorPool):null,
  hue:Math.round(g.rf(-58,58)*10)/10,
  accentHue:Math.round(g.rf(-90,90)*10)/10,
  saturation:Math.round(g.rf(.72,1.3)*1000)/1000,
  lightness:Math.round(g.rf(-.09,.09)*1000)/1000,
  scale:Math.round(g.rf(.72,1.3)*1000)/1000
 };
}
function genSpecies(planet,areaIndex,daypart,slot,event,playerLevel){
 const type=typeById(planet.typeId);
 const key=[planet.seed,planet.typeId,areaIndex,daypart,slot,event&&(slot===2||slot>=7)?event.id:''].join(':');
 const g=rngFrom('species:'+key);
 const rarityRoll=g.r();
 const rarity=rarityRoll>.97?'legendary':rarityRoll>.88?'rare':rarityRoll>.62?'uncommon':'common';
 const areaName=(planet.areas&&planet.areas[areaIndex]&&planet.areas[areaIndex].name)||'';
 const kind=planetKind(planet);
 const weights=bodyPlanWeights({typeId:planet.typeId,habitat:type.habitat,room:type.room,areaName,focus:kind.focus});
 if(event&&(slot===2||slot>=7))event.plans.forEach(id=>addPlanWeight(weights,id,55));
 const plan=pickBodyPlan(weights,g,slot);
 const def=bodyPlanById(plan);
 /* 旧生成と同じ順序で乱数を消費し、種名などの安定性を保つ */
 g.pick(COLORS);g.pick(COLORS);
 g.pick(['round','pointy','flat','long']);g.pick(['dot','big','sleepy','star']);
 g.pick(['none','round','pointy','horn','antenna','fin','crest','gills']);
 g.pick(['legs','legs','wing','fin']);g.pick(['none','curl','long','fluffy','fin','leaf']);
 g.pick(['none','spots','stripes','belly','stars','crescent','diamond','speckle']);
 g.pick(PERSONALITIES);g.pick(FOODS);g.pick(['小さい','中くらい','大きい']);
 const pg=rngFrom('plan:'+key+':'+plan);
 const genome=creatureGenome(pg,def);
 const baseColor=pg.pick(def.colors);
 const color=shiftHue(baseColor,genome.hue,genome.saturation,genome.lightness);
 let accentBase=pg.pick(COLORS.concat(def.colors));if(accentBase===baseColor)accentBase=pg.pick(COLORS);
 const accent=shiftHue(accentBase,genome.accentHue,pg.rf(.8,1.25),pg.rf(-.06,.06));
 const parts=Object.assign(planParts(plan,pg),{eyes:pg.pick(def.eyes),pattern:pg.pick(def.patterns)});
 const personality=pg.chance(.78)?pg.pick(def.personalities):pg.pick(PERSONALITIES);
 const temperament=pg.pick(PERSONALITIES.filter(x=>x!==personality));
 const favorite=pg.pick(def.foods);
 const size=pg.pick(def.sizes);
 const motion=pg.pick(def.motions);
 const voice=planVoice(plan,pg);
 const adaptation=pg.pick(def.adaptations);
 /* 餌の好みは、そのエリアで集まる素材の性質から選ぶ（必ず作れる組み合わせにする） */
 const areaTraits=[...new Set(materialsForArea(planet,areaIndex).map(m=>m.trait))];
 const favTrait={fruit:'甘い',bug:'香ばしい',fish:'塩気',nectar:pg.chance(.5)?'甘い':'光る'}[favorite];
 const mainTrait=areaTraits.includes(favTrait)&&pg.chance(.75)?favTrait:pg.pick(areaTraits);
 const subTrait=pg.pick(areaTraits.filter(t=>t!==mainTrait).concat(['甘い','香ばしい']).filter(t=>t!==mainTrait));
 const baitPreference={main:mainTrait,sub:subTrait};
 const traitBase=pg.chance(.72)?pg.pick(def.traits):pg.pick(['尾先が淡く光る','頬の模様が感情で色づく','驚くと一瞬だけ跳ねる',
  '影を追いかける癖がある','新しい匂いを必ず確かめる','歩くたびに小さな足跡が光る']);
 const traitExtra=pg.pick(['模様の濃さが個体ごとに違う','体の比率が少し変わっている','鳴き声の高さに個性がある','好みの場所をよく覚えている','周囲の色に合わせて少し色づく','眠る姿勢が決まっている']);
 const trait=pg.chance(.55)?traitBase+'。'+traitExtra:traitBase;
 const habitatLine={water:'水の流れに身を任せ、浅瀬と深みを行き来する',float:'風の層を読み、雲の切れ間を漂う',
  snow:'雪に潜って体温を保ち、吹雪の日は巣で丸くなる',forest:'木陰と茂みを渡り歩き、葉の音で身を隠す',
  desert:'昼の熱を避け、岩陰と砂の中に潜む',rock:'岩の隙間を住処にし、高い場所から周囲を見回す'}[type.habitat]||'';
 const timeLine=daypart==='night'?'夜に目覚め、星明かりの下で活発になる':daypart==='both'?'昼も夜も姿を見せる':
  '朝の光とともに動き出し、夕方には巣へ戻る';
 const persLine={'人懐こい':'人影を見ると近づいてくる','好奇心旺盛':'見慣れないものを必ず調べに来る',
  'のんびり':'急ぐことがなく、よく昼寝をする','臆病':'物音に敏感で、すぐに身を隠す',
  '警戒心が強い':'距離を保ちながらじっと観察する','食いしん坊':'食べ物の匂いにすぐ反応する',
  '甘えん坊':'仲間のそばを離れたがらない','マイペース':'周囲に流されず自分のリズムで動く'}[personality]||'';
 const ecology=areaName+'に棲む'+def.name+'。'+adaptation+'。'+habitatLine+'。'+timeLine+'。'+persLine+'。'+temperament+'な一面もある。好物は'+FOOD_NAME[favorite]+'。';
 const sp={id:'sp'+hashStr(key).toString(36),name:'未知の生物',unnamed:true,planetId:planet.id,planetName:planet.name,
  typeId:planet.typeId,areaIndex,daypart,bodyPlan:plan,bodyPlanName:def.name,adaptation,parts,color,accent,personality,favorite,size,rarity,
  rarityName:(RARITIES.find(r=>r[0]===rarity)||RARITIES[0])[1],ecology,habitat:type.habitat,room:type.room,
  motion,voice,trait,baitPreference,genome,temperament,scale:genome.scale};
 ensureCompatibility(sp,planetReqLevel(planet),
  playerLevel!=null?playerLevel:planetReqLevel(planet));
 return sp;
}
function speciesForArea(planet,areaIndex,daypart,event,playerLevel){
 /* 一場面の生物は最大3匹まで。昼夜どちらにも出る種を1つ混ぜる */
 return [genSpecies(planet,areaIndex,daypart,0,event,playerLevel),
  genSpecies(planet,areaIndex,daypart,1,event,playerLevel),
  genSpecies(planet,areaIndex,'both',7+areaIndex,event,playerLevel)];
}
function makeIndividual(sp,opts){
 ensureBodyPlan(sp);
 opts=opts||{};
 const g=rngFrom('ind:'+(opts.seed||Math.random()));
 const shiny=!!opts.shiny;
 return {id:'c'+Date.now().toString(36)+Math.floor(Math.random()*99999).toString(36),
  speciesId:sp.id,speciesName:opts.name||'未命名',name:opts.name||'未命名',shiny,
  color:shiny?shiftColor(sp.color):sp.color,accent:shiny?shiftColor(sp.accent):sp.accent,
  bodyPlan:sp.bodyPlan,bodyPlanName:sp.bodyPlanName,adaptation:sp.adaptation,parts:Object.assign({},sp.parts),personality:sp.personality,favorite:sp.favorite,size:sp.size,rarity:sp.rarity,rarityName:sp.rarityName,
  ecology:sp.ecology,habitat:sp.habitat,room:sp.room,motion:sp.motion||'walk',voice:sp.voice||null,trait:sp.trait||'',temperament:sp.temperament||'',genome:sp.genome?Object.assign({},sp.genome):null,baitPreference:sp.baitPreference||null,tastePreference:sp.tastePreference?Object.assign({},sp.tastePreference):null,captureCompatibility:sp.captureCompatibility?Object.assign({},sp.captureCompatibility):null,
  scale:Math.round(g.rf(.86,1.16)*(sp.scale||1)*({'とても小さい':.82,'小さい':.92,'中くらい':1,'大きい':1.08,'とても大きい':1.16}[sp.size]||1)*1000)/1000,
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
/* レベルの意義は惑星と部屋。解放内容はデータから組み立てる */
function unlocksForLevel(level){
 return {level,
  planets:PLANET_TYPES.filter(t=>t.reqLevel===level),
  rooms:ROOMS.filter(r=>r.level===level),
  traps:TRAP_DEFS.filter(t=>t.level===level)};
}
function unlockPlanetSummary(u){
 if(!u.planets.length)return'';
 const bases=[...new Map(u.planets.map(t=>{const b=typeById(t.baseId||t.id);return[b.id,b]})).values()]
  .sort((a,b)=>b.reqLevel-a.reqLevel).map(b=>b.name.replace(/惑星$/,''));
 return u.planets.length+'種の惑星（'+bases.slice(0,3).join('・')+(bases.length>3?'など':'')+'）';
}
function unlockLabels(u){
 const labels=[];
 if(u.planets.length)labels.push(unlockPlanetSummary(u));
 u.rooms.forEach(r=>labels.push(r.name));
 u.traps.forEach(t=>labels.push(t.name));
 return labels;
}
const MAX_UNLOCK_LEVEL=Math.max(...PLANET_TYPES.map(t=>t.reqLevel),...ROOMS.map(r=>r.level));
const UNLOCKS={};
for(let lv=2;lv<=MAX_UNLOCK_LEVEL;lv++)UNLOCKS[lv]=unlockLabels(unlocksForLevel(lv));
function nextUnlock(level){
 for(let lv=level+1;lv<=MAX_UNLOCK_LEVEL;lv++){
  const u=unlocksForLevel(lv);
  if(u.planets.length||u.rooms.length||u.traps.length)return u;
 }
 return null;
}
function xpToNextLevel(state){
 const lv=levelFromXp(state.xp);
 return nextUnlock(state.level)?lv.next-lv.into:null;
}
function cumulativeXpForLevel(level){
 let total=0;for(let lv=1;lv<level;lv++)total+=xpForLevel(lv);return total;
}

/* ---------- バッジ ---------- */
/* 体型バッジは、その体型の生物を15種（命名して図鑑登録された異なる種）
   集めると体型ごとに1つ獲得できる。加えてレベル到達と訪れた惑星数の
   節目バッジがある。レベルは解放上限15を超えても上がり続けるため、
   Lv50・Lv100も到達可能な長期目標として表示する。 */
const BADGE_TIERS=[15];
const PLAN_BADGE_TARGET=15;
const LEVEL_BADGE_TARGETS=[5,15,50,100];
const PLANET_BADGE_TARGETS=[10,50,100];
const BADGE_COLORS=['#3fd8ff','#7dff8a','#ffb347','#ff8ab0','#c792ff','#2fe8c8','#ffe28a','#8ef6ff'];
const PLAN_BADGE_DEFS=BODY_PLAN_IDS.map((plan,pi)=>({
 id:'plan-'+plan+'-1',name:bodyPlanById(plan).name+'バッジ',category:'plan',
 plan,target:PLAN_BADGE_TARGET,icon:'creature',color:BADGE_COLORS[pi%BADGE_COLORS.length]}));
const SPECIAL_BADGE_DEFS=[
 ...LEVEL_BADGE_TARGETS.map((target,i)=>({id:'level-'+target,name:'レベル'+target+'バッジ',
  category:'level',target,icon:'sparkle',color:BADGE_COLORS[(i+2)%BADGE_COLORS.length]})),
 ...PLANET_BADGE_TARGETS.map((target,i)=>({id:'planets-'+target,name:'惑星'+target+'バッジ',
  category:'planets',target,icon:'planet',color:BADGE_COLORS[(i+5)%BADGE_COLORS.length]}))];
const BADGE_DEFS=[...SPECIAL_BADGE_DEFS,...PLAN_BADGE_DEFS];
function visitedPlanetCount(state){
 const ids=new Set();
 Object.keys(state.visited||{}).forEach(id=>{if(state.visited[id])ids.add(id)});
 Object.keys(state.planetDex||{}).forEach(id=>ids.add(id));
 return ids.size;
}
function shinySpeciesCount(state){
 const ids=new Set();
 Object.entries(state.speciesDex||{}).forEach(([id,e])=>{if(e&&e.shinySeen)ids.add(id)});
 (state.creatures||[]).forEach(c=>{if(c&&c.shiny&&c.speciesId)ids.add(c.speciesId)});
 return ids.size;
}
function visitedSystemNames(state){
 const names=new Set((state.visitedSystems||[]).filter(Boolean));
 Object.values(state.planetDex||{}).forEach(e=>{
  if(e&&e.planet&&e.planet.systemName)names.add(e.planet.systemName);
 });
 if(state.currentPlanet&&state.currentPlanet.systemName)names.add(state.currentPlanet.systemName);
 if(state.solarSystem&&state.solarSystem.star&&state.solarSystem.star.systemName)
  names.add(state.solarSystem.star.systemName);
 return [...names];
}
function badgeMetrics(state){
 return {planets:visitedPlanetCount(state),
  species:namedSpeciesDexEntries(state).length,
  shiny:shinySpeciesCount(state),
  systems:visitedSystemNames(state).length,
  level:state.level||levelFromXp(state.xp||0).level};
}
/* 体型ごとの「命名して図鑑登録された異なる種」の数 */
function bodyPlanSpeciesCounts(state){
 const sets={};BODY_PLAN_IDS.forEach(id=>{sets[id]=new Set()});
 namedSpeciesDexEntries(state).forEach(e=>{
  const sp=e.species;ensureBodyPlan(sp);
  const plan=LEGACY_BODY_PLANS[sp.bodyPlan]||sp.bodyPlan;
  if(sets[plan]&&sp.id)sets[plan].add(sp.id);
 });
 const counts={};BODY_PLAN_IDS.forEach(id=>{counts[id]=sets[id].size});
 return counts;
}
function badgeLevelForCount(count){return count>=PLAN_BADGE_TARGET?1:0}
function badgeValueFor(state,def,counts,metrics){
 if(def.category==='plan')return counts[def.plan]||0;
 if(def.category==='level')return metrics.level;
 if(def.category==='planets')return metrics.planets;
 return 0;
}
function badgeConditionFor(def){
 if(def.category==='plan')return bodyPlanById(def.plan).name+'の生物 '+def.target+'種';
 if(def.category==='level')return 'レベル'+def.target+'に到達';
 if(def.category==='planets')return '惑星を'+def.target+'個訪れる';
 return '';
}
function ensureBadgeState(state){
 if(!Array.isArray(state.badges))state.badges=[];
 const valid=new Set(BADGE_DEFS.map(b=>b.id));
 /* 旧仕様の体型バッジLv2・Lv3（-2/-3）は廃止。Lv1（15種）はそのまま引き継ぐ */
 state.badges=[...new Set(state.badges.filter(id=>valid.has(id)))];
 if(!Array.isArray(state.visitedSystems))state.visitedSystems=[];
 state.visitedSystems=[...new Set(state.visitedSystems.filter(x=>typeof x==='string'&&x))];
 visitedSystemNames(state).forEach(name=>{
  if(!state.visitedSystems.includes(name))state.visitedSystems.push(name);
 });
 return state;
}
/* 条件を満たしたバッジを付与し、新しく得た分だけ返す。
   既存データでは読み込み時に現在の記録から判定する。 */
function syncBadges(state){
 ensureBadgeState(state);
 const counts=bodyPlanSpeciesCounts(state),metrics=badgeMetrics(state),
  earned=new Set(state.badges),fresh=[];
 BADGE_DEFS.forEach(b=>{
  if(badgeValueFor(state,b,counts,metrics)>=b.target&&!earned.has(b.id)){
   earned.add(b.id);state.badges.push(b.id);
   fresh.push(Object.assign({},b,{condition:badgeConditionFor(b)}));
  }
 });
 return fresh;
}
function badgeProgress(state){
 ensureBadgeState(state);
 const counts=bodyPlanSpeciesCounts(state),metrics=badgeMetrics(state);
 return BADGE_DEFS.map(b=>{
  const value=badgeValueFor(state,b,counts,metrics),earned=value>=b.target;
  return Object.assign({},b,{
   name:b.category==='plan'?bodyPlanById(b.plan).name:b.name,
   count:value,value,level:earned?1:0,earned,max:earned,nextTarget:earned?null:b.target,
   condition:badgeConditionFor(b)+'（現在 '+value+' / '+b.target+'）'});
 });
}
function recordVisitedSystem(state,systemName){
 ensureBadgeState(state);
 if(systemName&&!state.visitedSystems.includes(systemName))
  state.visitedSystems.push(systemName);
}
function defaultState(){
 return {v:APP_VERSION,xp:0,level:1,muted:false,started:false,currentPlanet:null,nearby:[],nearbySeed:1,solarSystem:null,badges:[],visitedSystems:[],
  areaIndex:0,daypart:'day',eventCycle:0,bait:defaultBaitState(),
  creatures:[],speciesDex:{},planetDex:{},visited:{},room:'forest',dexTab:'planets',dexPlanFilter:'all',migrated:false};
}
function normalizeState(s){
 const d=defaultState();if(!s||typeof s!=='object')return d;
 const out=Object.assign(d,s);out.v=APP_VERSION;delete out.shipFilter;delete out.shipPlanet;
 out.creatures=Array.isArray(s.creatures)?s.creatures:[];
 out.speciesDex=s.speciesDex&&typeof s.speciesDex==='object'?s.speciesDex:{};
 out.planetDex=s.planetDex&&typeof s.planetDex==='object'?s.planetDex:{};
 out.visited=s.visited&&typeof s.visited==='object'?s.visited:{};
 out.nearby=Array.isArray(s.nearby)?s.nearby:[];
 if(s.solarSystem&&Array.isArray(s.solarSystem.planets)&&s.solarSystem.planets.length){
  out.solarSystem=s.solarSystem;
  const sysSeed=out.solarSystem.seed||out.nearbySeed||1;
  if(!out.solarSystem.star)out.solarSystem.star=genStar(sysSeed);
  if(!out.solarSystem.star.baseName||!/恒星$/.test(out.solarSystem.star.name||'')){
   const fresh=genStar(sysSeed);
   out.solarSystem.star.baseName=fresh.baseName;
   out.solarSystem.star.name=fresh.name;
   out.solarSystem.star.systemName=fresh.systemName;
  }
  out.solarSystem.name=out.solarSystem.star.systemName;
  out.solarSystem.id=systemCode(sysSeed);
  if(!out.solarSystem.star.short)out.solarSystem.star.short=out.solarSystem.star.label||'';
  out.solarSystem.planets.forEach(pl=>{pl.systemName=out.solarSystem.star.systemName;pl.starName=out.solarSystem.star.name;delete pl.sunCode});
  /* 旧セーブの軌道は揺らぎが大きく惑星が近づくため、判定が重ならない配置に直す */
  assignOrbits(out.solarSystem.planets,sysSeed);
  out.nearby=out.solarSystem.planets;
 }else if(out.nearby.length){
  /* 旧バージョン: 近辺惑星群をそのまま星系として引き継ぐ */
  const seed=s.nearbySeed||1;
  out.solarSystem={seed:String(seed),id:systemCode(seed),star:genStar(seed),planets:assignOrbits(out.nearby.slice(),seed)};
  out.solarSystem.name=out.solarSystem.star.systemName;
  out.solarSystem.planets.forEach(pl=>{pl.systemName=out.solarSystem.star.systemName;pl.starName=out.solarSystem.star.name;delete pl.sunCode});
  out.nearby=out.solarSystem.planets;
 }else out.solarSystem=null;
 if(out.currentPlanet&&out.solarSystem&&out.solarSystem.planets.some(pl=>pl.id===out.currentPlanet.id)){
  out.currentPlanet.systemName=out.solarSystem.star.systemName;out.currentPlanet.starName=out.solarSystem.star.name;delete out.currentPlanet.sunCode;
 }
 Object.values(out.planetDex).forEach(e=>{
  if(!e)return;
  delete e.encountered;
  if(e.planet&&e.planet.systemName&&!/星系$/.test(e.planet.systemName)){delete e.planet.systemName;delete e.planet.starName}
 });
 /* 旧セーブの生物・図鑑の種に体型を後付けする */
 out.creatures.forEach(c=>{ensureBodyPlan(c);if(c.name)c.speciesName=c.name});
 Object.keys(out.speciesDex).forEach(id=>{
  const e=out.speciesDex[id];
  /* 保存するのは捕まえた生物だけ。遭遇しただけの種は残さない */
  if(!e||!e.species||!e.caughtAt){delete out.speciesDex[id];return}
  ensureBodyPlan(e.species);
  e.species.id=id;
  const owned=out.creatures.find(c=>c.speciesId===id);
  const rawName=e.playerName||(owned&&owned.name);
  const playerName=isPlayerNamed(rawName)?rawName:null;
  e.species.name=playerName||'未知の生物';
  e.species.unnamed=!playerName;
  if(playerName){e.playerName=playerName;e.species.playerName=playerName}
  else{delete e.playerName;delete e.species.playerName}
 });
 delete out.stock;
 out.eventCycle=Math.max(0,+s.eventCycle||0);
 ensureBaitState(out,out.currentPlanet||null);
 out.xp=Math.max(0,+s.xp||0);out.level=levelFromXp(out.xp).level;
 /* 未解放の部屋にいる生物は、解放済みの部屋へ移す */
 out.creatures.forEach(c=>assignUnlockedRoom(c,out.level));
 if(!roomUnlocked(out.room,out.level))out.room='forest';
 if(out.dexPlanFilter!=='all'&&!BODY_PLAN_IDS.includes(out.dexPlanFilter))out.dexPlanFilter='all';
 /* 既存データでも、訪れた惑星・生物・色違い・星系の記録からバッジを判定する */
 syncBadges(out);
 return out;
}
function gainXp(state,amount){
 const before=state.level;state.xp+=amount;state.level=levelFromXp(state.xp).level;
 const unlocked=[],unlockDetails=[];
 for(let lv=before+1;lv<=state.level;lv++){
  const u=unlocksForLevel(lv);unlockDetails.push(u);
  unlockLabels(u).forEach(x=>unlocked.push(x));
 }
 return{levelUp:state.level>before,unlocked,unlockDetails};
}
function isPlayerNamed(name){return !!name&&name!=='未命名'}
function namedSpeciesDexEntries(state){
 return Object.values(state.speciesDex||{}).filter(e=>e&&e.caughtAt&&isPlayerNamed(e.playerName));
}
function registerNamedCreature(state,creature){
 if(!creature||!isPlayerNamed(creature.name))return false;
 const prev=state.speciesDex[creature.speciesId]||{};
 const species=Object.assign({},prev.species||creature,{id:creature.speciesId,name:creature.name,playerName:creature.name,unnamed:false});
 ensureBodyPlan(species);
 state.speciesDex[creature.speciesId]={species,playerName:creature.name,
  seenAt:prev.seenAt||creature.caughtAt,caughtAt:creature.caughtAt,
  planetName:creature.planetName,areaName:creature.areaName||'',
  shinySeen:!!prev.shinySeen||!!creature.shiny};
 state.creatures.forEach(x=>{if(x.speciesId===creature.speciesId)x.speciesName=creature.name});
 return true;
}
function applyCapture(state,sp,individual,baitId){
 ensureBodyPlan(sp);ensureBodyPlan(individual);
 /* 未解放の部屋には入れない。解放済みの部屋へ自動配置する */
 assignUnlockedRoom(individual,state.level);
 if(baitId&&state.bait)state.bait.baits=(state.bait.baits||[]).filter(b=>b.id!==baitId);
 const isNew=!state.speciesDex[sp.id]||!state.speciesDex[sp.id].caughtAt;
 const hasNormal=state.creatures.some(c=>c.speciesId===sp.id&&!c.shiny);
 const hasShiny=state.creatures.some(c=>c.speciesId===sp.id&&c.shiny);
 let kept=false,note='';
 if(individual.shiny&&!hasShiny){state.creatures.push(individual);kept=true;note='色違いを船に迎えた。'}
 else if(!individual.shiny&&!hasNormal){state.creatures.push(individual);kept=true;note='船に迎えた。'}
 else note='同じ種がすでに船にいるため、図鑑記録を更新して惑星へ帰した。';
 individual.speciesName=individual.name;
 const prevDex=state.speciesDex[sp.id]||{};
 const playerName=isPlayerNamed(individual.name)?individual.name:
  (isPlayerNamed(prevDex.playerName)?prevDex.playerName:null);
 const dexSpecies=Object.assign({},sp,{name:playerName||'未知の生物',unnamed:!playerName});
 if(playerName)dexSpecies.playerName=playerName;else delete dexSpecies.playerName;
 state.speciesDex[sp.id]={species:dexSpecies,
  seenAt:prevDex.seenAt||individual.caughtAt,
  caughtAt:individual.caughtAt,planetName:individual.planetName,areaName:individual.areaName,
  shinySeen:!!prevDex.shinySeen||individual.shiny};
 if(playerName)state.speciesDex[sp.id].playerName=playerName;
 const xp=isNew?30:(individual.shiny?50:5);
 const up=gainXp(state,xp);
 return{ok:true,kept,note,isNew,xp,levelUp:up.levelUp,unlocked:up.unlocked,unlockDetails:up.unlockDetails};
}
function registerPlanet(state,planet){
 state.visited[planet.id]=true;
 recordVisitedSystem(state,planet.systemName);
 if(!state.planetDex[planet.id])state.planetDex[planet.id]={planet,firstVisit:new Date().toISOString().slice(0,10)};
 else state.planetDex[planet.id].planet=planet;
 return state.planetDex[planet.id];
}
function registerEncounter(state,planet,sp){
 ensureBodyPlan(sp);
 registerPlanet(state,planet);
 const known=state.speciesDex[sp.id];
 if(known&&known.caughtAt&&isPlayerNamed(known.playerName)){sp.name=known.playerName;sp.unnamed=false}
 /* 遭遇しただけの生物は保存しない。捕まえた時にだけ図鑑へ入る */
}
function migrateV9(collection){
 const state=defaultState();state.migrated=true;
 if(!collection||typeof collection!=='object')return state;
 (collection.dex||[]).forEach((e,i)=>{
  const type=PLANET_TYPES.find(t=>t.name===e.type)||PLANET_TYPES[0];
  const p=genPlanet('v9-'+(e.id||e.name||i),type.id);p.name=e.name||p.name;
  registerPlanet(state,p);
  (e.encountered||[]).forEach(n=>{const sp=genSpecies(p,0,'day',hashStr(String(n))%3);registerEncounter(state,p,sp)});
 });
 (collection.creatures||[]).forEach((c,i)=>{
  const p=genPlanet('v9c-'+(c.planetName||i), (PLANET_TYPES.find(t=>t.name===c.planetType)||PLANET_TYPES[0]).id);
  if(c.planetName)p.name=c.planetName;
  const sp=genSpecies(p,0,c.active==='night'?'night':'day',i%3);
  if(c.color)sp.color=c.color;if(c.personality)sp.personality=c.personality;
  const ind=makeIndividual(sp,{name:c.name||'未命名',planetName:c.planetName||p.name,areaName:'',seed:'v9'+i});
  if(!state.creatures.some(x=>x.speciesId===sp.id))state.creatures.push(ind);
  const migratedName=isPlayerNamed(ind.name)?ind.name:null;
  sp.name=migratedName||'未知の生物';sp.unnamed=!migratedName;
  if(migratedName)sp.playerName=migratedName;else delete sp.playerName;
  state.speciesDex[sp.id]={species:sp,seenAt:ind.caughtAt,caughtAt:ind.caughtAt,planetName:ind.planetName,areaName:'',shinySeen:false};
  if(migratedName)state.speciesDex[sp.id].playerName=migratedName;
  state.xp+=30;
 });
 state.level=levelFromXp(state.xp).level;
 state.creatures.forEach(c=>assignUnlockedRoom(c,state.level));
 syncBadges(state);
 return state;
}
function exportState(state){ensureBadgeState(state);return JSON.stringify({app:'PLANET',version:DISPLAY_VERSION,v:APP_VERSION,state},null,2)}
function importState(text){
 const data=JSON.parse(text);
 const s=data&&data.state?data.state:data;
 if(!s||typeof s!=='object'||!Array.isArray(s.creatures))throw new Error('形式が違う');
 return normalizeState(s);
}

/* ---------- ピクセル描画 ---------- */
function px(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.ceil(w)),Math.max(1,Math.ceil(h)))}
function drawStars(ctx,w,h,seed,n){
 const g=rngFrom('stars:'+seed);
 for(let i=0;i<(n||70);i++){const s=g.r()<.12?3:2;px(ctx,g.r()*w,g.r()*h,s,s,g.pick(['#ffffff','#c9d6e8','#ffe8b8','#8ef6ff']))}
}
function drawPlanetArt(ctx,planet,w,h,opts){
 const pl=planetWithParams(planet),type=typeById(pl.typeId),v=pl.visual;
 const kindPal=planetPalette(pl);
 const pal={sky:shade(kindPal.sky,pl.kind?1:v.variant),far:shade(kindPal.far,pl.kind?1:v.variant),
  ground:shade(kindPal.ground,pl.kind?1:v.variant),accent:shade(kindPal.accent,pl.kind?1:Math.min(1.25,v.variant+.08))};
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
  else if(v.pattern==='veins'){col=pal.ground;
   const vein=Math.abs(Math.sin(nx*4.2+ny*7.5+v.tilt*4));
   if(vein<.14)col=pal.accent;else if(vein<.3)col=pal.far}
  else if(v.pattern==='rings'){const rr=Math.hypot(nx,ny);
   col=Math.floor(rr*7)%2?pal.far:pal.ground;if(rr<.16)col=pal.accent}
  else if(v.pattern==='patchwork'){const qx=Math.floor((nx+1)*3.2),qy=Math.floor((ny+1)*3.2);
   col=(qx+qy)%3===0?pal.accent:(qx*qy)%2?pal.far:pal.ground}
  else if(v.pattern==='swirls'){const sw=Math.sin(Math.atan2(ny,nx)*3+Math.hypot(nx,ny)*9+v.tilt*3);
   col=sw>.35?pal.accent:sw<-.35?pal.ground:pal.far}
  else if(v.pattern==='facets'){const fx=Math.floor((nx+ny)*4),fy=Math.floor((nx-ny)*4);
   col=((fx+fy)%3+3)%3===0?pal.accent:((fx-fy)%2?pal.far:pal.sky)}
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
function drawScene(ctx,planet,areaIndex,daypart,w,h,roomId,eventId){
 const type=roomId?null:typeById(planet.typeId);
 const pal=roomId?roomById(roomId):planetPalette(planet);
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
 if(!roomId)drawPlanetLandmarks(ctx,planet,w,h,night);
 for(let i=0;i<130;i++)px(ctx,g.r()*w,h*.7+g.r()*h*.28,4,4,g.r()<.25?pal.accent:'rgba(0,0,0,.22)');
 /* 小物 */
 for(let i=0;i<14;i++){
  const x=g.r()*w,y=h*(.68+g.r()*.2),s=10+g.r()*22;
  if(roomId==='aquarium'||(!roomId&&type.habitat==='water')){px(ctx,x,y-s*.7,5,s*.7,pal.accent);px(ctx,x-6,y-s*.7,16,6,pal.accent)}
  else if(g.r()<.55){px(ctx,x,y-s,6,s,'#3a2a1a');px(ctx,x-s*.45,y-s*1.55,s*.95,s*.75,pal.far);px(ctx,x-s*.25,y-s*1.8,s*.55,s*.45,pal.accent)}
  else{px(ctx,x,y-s*.45,s*.8,s*.45,pal.far);px(ctx,x+s*.15,y-s*.65,s*.45,s*.25,pal.accent)}
 }
 if(night&&!roomId)for(let i=0;i<26;i++)px(ctx,g.r()*w,h*.35+g.r()*h*.5,3,3,'#d8ff7a');
 if(!roomId&&eventId)drawEventOverlay(ctx,eventId,w,h,seed);
 if(roomId){px(ctx,0,h-12,w,12,'#0b1626');for(let x=18;x<w;x+=72)px(ctx,x,h-34,34,8,pal.accent)}
}

/* 惑星タイプごとの地形ランドマーク。名前だけでなく風景の形で見分けられるようにする */
function drawPlanetLandmarks(ctx,planet,w,h,night){
 const type=typeById(planet.typeId),pal=planetPalette(planet);
 const g=rngFrom('landmark:'+planet.seed+':'+planet.typeId);
 const base=type.baseId||type.id,hab=type.habitat,gy=h*.72;
 const dark=shade(pal.far,.62),mid=pal.far,acc=pal.accent,gr=pal.ground;
 const tri=(x,y,ww,hh,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ww/2,y-hh);ctx.lineTo(x+ww,y);ctx.closePath();ctx.fill()};
 const blobS=(x,y,rx,ry,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
 const shard=(x,y,ww,hh,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ww*.35,y-hh);ctx.lineTo(x+ww,y-hh*.55);ctx.lineTo(x+ww*.8,y);ctx.closePath();ctx.fill()};
 /* 空の特徴: 亜種・気候で雲・霧・光の帯が変わる */
 const climate=String(planet.climate||type.climate||'');
 if(/霧|雲が厚/.test(climate))for(let i=0;i<5;i++)blobS(g.r()*w,h*(.14+g.r()*.3),w*.16,h*.035,'rgba(220,240,255,.20)');
 if(/雷|嵐/.test(climate)){ctx.strokeStyle='rgba(255,226,138,.8)';ctx.lineWidth=3;
  for(let i=0;i<2;i++){const x=w*(.15+g.r()*.7);ctx.beginPath();ctx.moveTo(x,h*.06);
   ctx.lineTo(x-18,h*.2);ctx.lineTo(x+6,h*.2);ctx.lineTo(x-22,h*.36);ctx.stroke()}}
 if(/オーロラ|極夜|夜光|月|星/.test(type.name+climate)&&night)
  for(let b=0;b<3;b++){ctx.fillStyle=['rgba(80,255,180,.24)','rgba(90,200,255,.18)','rgba(200,140,255,.16)'][b];
   ctx.beginPath();ctx.moveTo(0,h*(.05+b*.07));
   for(let x=0;x<=w;x+=60)ctx.lineTo(x,h*(.05+b*.07)+Math.sin(x/140+b*2)*22);
   for(let x=w;x>=0;x-=60)ctx.lineTo(x,h*(.15+b*.07)+Math.sin(x/140+b*2)*22);
   ctx.closePath();ctx.fill()}
 /* 地面の模様: 環境で波・ひび・縞・斑点が変わる */
 for(let i=0;i<26;i++){const x=g.r()*w,y=gy+g.r()*h*.24;
  if(hab==='water'){px(ctx,x,y,34+g.r()*40,4,'rgba(220,250,255,.5)')}
  else if(hab==='desert'){ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=3;ctx.beginPath();
   ctx.arc(x,y,26+g.r()*30,Math.PI*1.05,Math.PI*1.95);ctx.stroke()}
  else if(hab==='rock'){ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=3;ctx.beginPath();
   ctx.moveTo(x,y);ctx.lineTo(x+22,y+10);ctx.lineTo(x+44,y+4);ctx.stroke()}
  else if(hab==='snow'){blobS(x,y,22+g.r()*26,6,'rgba(255,255,255,.55)')}
  else if(hab==='float'){blobS(x,y,30+g.r()*36,9,'rgba(255,255,255,.35)')}
  else{px(ctx,x,y,5,12,acc)}}
 /* 大きなランドマーク */
 const spots=[.08,.3,.55,.8].map(f=>w*f+g.r()*w*.06);
 if(base==='volcano'||base==='ember'||base==='ashforest'){
  tri(w*.34,gy,w*.34,h*.44,dark);tri(w*.45,gy-h*.3,w*.12,h*.14,acc);
  for(let i=0;i<5;i++)px(ctx,w*(.47+i*.012),gy-h*(.3-i*.05),7,h*.06,'#ffb347');
  shard(w*.06,gy,w*.07,h*.2,dark);shard(w*.86,gy,w*.06,h*.16,dark);
 }else if(base==='crystal'||base==='crystalcave'||base==='prism'||base==='crystalforest'||base==='ice'||base==='aurora'){
  spots.forEach((x,i)=>{shard(x,gy,w*.05,h*(.22+g.r()*.24),i%2?acc:mid);
   shard(x+w*.035,gy,w*.035,h*(.14+g.r()*.16),i%2?mid:acc)});
 }else if(base==='ocean'||base==='coral'||base==='deepsea'||base==='abyssgarden'||base==='tide'||base==='prismsea'||base==='magneticsea'||base==='wetland'){
  px(ctx,0,gy-4,w,h*.3,'rgba(20,110,160,.35)');
  spots.forEach((x,i)=>{for(let k=0;k<4;k++)px(ctx,x+k*12,gy-h*(.06+g.r()*.12),7,h*.14,k%2?acc:mid);
   blobS(x+22,gy-h*.03,26,12,i%2?acc:mid)});
  for(let i=0;i<12;i++)px(ctx,g.r()*w,gy+g.r()*h*.2,30,4,'rgba(255,255,255,.55)');
 }else if(base==='gas'||base==='gravity'||base==='skyisland'||base==='cloudsea'||base==='rainbow'||base==='eternity'||base==='storm'||base==='magnetic'){
  spots.forEach((x,i)=>{const y=h*(.34+g.r()*.2);
   blobS(x,y,w*.09,h*.045,'rgba(255,255,255,.75)');blobS(x+w*.04,y-h*.025,w*.06,h*.04,'rgba(255,255,255,.9)');
   tri(x-w*.03,y+h*.03,w*.12,h*.1,dark)});
  if(base==='rainbow'||base==='prismsea')for(let i=0;i<5;i++){
   ctx.strokeStyle=['#ff8ab0','#ffe28a','#7dff8a','#3fd8ff','#c792ff'][i];ctx.lineWidth=8;
   ctx.beginPath();ctx.arc(w*.7,gy,w*(.3-i*.022),Math.PI,Math.PI*2);ctx.stroke()}
 }else if(base==='desert'||base==='salt'){
  spots.forEach(x=>{blobS(x,gy,w*.16,h*.09,gr);blobS(x+w*.05,gy-h*.015,w*.1,h*.06,mid)});
  shard(w*.68,gy,w*.05,h*.3,dark);shard(w*.76,gy,w*.04,h*.22,mid);
  if(base==='salt')spots.forEach(x=>shard(x+w*.06,gy,w*.03,h*.16,'#ffffff'));
 }else if(base==='caveworld'||base==='rock'){
  blobS(w*.5,gy,w*.3,h*.34,dark);blobS(w*.5,gy,w*.17,h*.22,'#02040c');
  spots.forEach(x=>shard(x,gy,w*.045,h*(.16+g.r()*.18),mid));
 }else if(hab==='forest'||base==='flower'||base==='fungal'||base==='genesis'){
  spots.forEach((x,i)=>{
   px(ctx,x,gy-h*.3,12,h*.3,'#2b1d12');
   blobS(x+6,gy-h*.36,w*.055,h*.11,i%2?mid:dark);
   blobS(x-w*.025,gy-h*.3,w*.04,h*.08,mid);blobS(x+w*.035,gy-h*.3,w*.04,h*.08,acc);
  });
  if(base==='fungal')spots.forEach(x=>{px(ctx,x+w*.05,gy-h*.12,10,h*.12,'#fff8e8');
   blobS(x+w*.05+5,gy-h*.15,w*.04,h*.055,acc)});
  if(base==='flower')for(let i=0;i<40;i++)px(ctx,g.r()*w,gy+g.r()*h*.22,7,7,['#ff9de2','#ffe28a','#ffffff','#ff8ab0'][i%4]);
 }else if(hab==='snow'){
  spots.forEach(x=>{tri(x,gy,w*.09,h*.3,dark);tri(x+w*.02,gy-h*.18,w*.05,h*.16,'#e8f4ff')});
 }else{
  spots.forEach(x=>shard(x,gy,w*.05,h*(.16+g.r()*.2),mid));
 }
 /* 亜種の色味を地面のアクセントとして散らす */
 for(let i=0;i<18;i++)px(ctx,g.r()*w,gy+g.r()*h*.24,6,6,acc);
}
function drawEventOverlay(ctx,eventId,w,h,seed){
 if(!eventId)return;
 const g=rngFrom('eventart:'+eventId+':'+seed);
 if(eventId==='meteor'){
  for(let i=0;i<9;i++){const x=g.r()*w*.85,y=g.r()*h*.4;
   ctx.strokeStyle='rgba(190,240,255,.9)';ctx.lineWidth=3;ctx.beginPath();
   ctx.moveTo(x,y);ctx.lineTo(x+70,y+34);ctx.stroke();
   px(ctx,x-4,y-4,9,9,'#ffffff')}
 }else if(eventId==='aurora'){
  for(let band=0;band<3;band++){
   ctx.fillStyle=['rgba(80,255,180,.28)','rgba(90,200,255,.22)','rgba(200,140,255,.2)'][band];
   ctx.beginPath();ctx.moveTo(0,h*(.08+band*.09));
   for(let x=0;x<=w;x+=48)ctx.lineTo(x,h*(.08+band*.09)+Math.sin(x/130+band*2)*26);
   for(let x=w;x>=0;x-=48)ctx.lineTo(x,h*(.2+band*.09)+Math.sin(x/130+band*2)*26);
   ctx.closePath();ctx.fill();
  }
 }else if(eventId==='tide'){
  px(ctx,0,h*.78,w,h*.22,'rgba(40,160,220,.45)');
  for(let i=0;i<26;i++)px(ctx,g.r()*w,h*(.78+g.r()*.16),26,4,'rgba(220,250,255,.75)');
 }else if(eventId==='spore'||eventId==='bloom'){
  for(let i=0;i<90;i++)px(ctx,g.r()*w,g.r()*h*.85,5,5,i%3?'rgba(216,255,122,.85)':'rgba(255,180,220,.85)');
 }else if(eventId==='rain'){
  ctx.strokeStyle='rgba(150,220,255,.65)';ctx.lineWidth=3;
  for(let i=0;i<70;i++){const x=g.r()*w,y=g.r()*h*.8;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-10,y+30);ctx.stroke()}
  for(let i=0;i<5;i++){ctx.strokeStyle=['#ff8ab0','#ffe28a','#7dff8a','#3fd8ff','#c792ff'][i];
   ctx.lineWidth=7;ctx.beginPath();ctx.arc(w*.72,h*.72,w*(.34-i*.025),Math.PI,Math.PI*1.85);ctx.stroke()}
 }else if(eventId==='wind'){
  ctx.strokeStyle='rgba(230,250,255,.7)';ctx.lineWidth=4;
  for(let i=0;i<16;i++){const y=g.r()*h*.65,x=g.r()*w*.6;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+110,y-18,x+220,y);ctx.stroke()}
 }else if(eventId==='ember'){
  for(let i=0;i<80;i++)px(ctx,g.r()*w,h*.35+g.r()*h*.6,5,5,i%3?'#ffb347':'#ff7a3d');
 }else if(eventId==='magnetic'){
  for(let i=0;i<7;i++){ctx.strokeStyle='rgba(255,157,226,.55)';ctx.lineWidth=4;
   ctx.beginPath();ctx.arc(w/2,h*.85,90+i*62,Math.PI*1.08,Math.PI*1.92);ctx.stroke()}
  for(let i=0;i<50;i++)px(ctx,g.r()*w,g.r()*h*.8,4,4,'#ff9de2');
 }else if(eventId==='snow'){
  for(let i=0;i<110;i++)px(ctx,g.r()*w,g.r()*h,5,5,'rgba(255,255,255,.9)');
 }
}
function drawAreaMap(ctx,planet,areaIndex,daypart,w,h){
 const type=typeById(planet.typeId),pl=planetWithParams(planet);
 const g=rngFrom('areamapart:'+planet.seed+':'+planet.typeId);
 px(ctx,0,0,w,h,daypart==='night'?shade(pl.skyNight,.9):shade(planetPalette(planet).sky,.75));
 /* 地表の地形 */
 for(let i=0;i<46;i++){
  const x=g.r()*w,y=g.r()*h,r=30+g.r()*110;
  const kindPal=planetPalette(planet);ctx.fillStyle=i%3?shade(kindPal.ground,.82+g.r()*.35):shade(kindPal.far,.9+g.r()*.3);
  ctx.beginPath();ctx.ellipse(x,y,r,r*.42,g.r()*.8-.4,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<260;i++)px(ctx,g.r()*w,g.r()*h,5,5,g.r()<.22?planetPalette(planet).accent:'rgba(0,0,0,.25)');
 /* 水系・道 */
 ctx.strokeStyle='rgba(120,220,255,.65)';ctx.lineWidth=7;ctx.beginPath();
 ctx.moveTo(-20,h*.82);
 for(let x=0;x<=w;x+=80)ctx.lineTo(x,h*.82+Math.sin(x/150+g.r())*34);
 ctx.stroke();
 const pos=areaMapPositions(planet);
 ctx.strokeStyle='rgba(255,226,138,.9)';ctx.lineWidth=5;ctx.setLineDash([12,9]);
 ctx.beginPath();
 pos.forEach((pt,i)=>{const x=pt.x/100*w,y=pt.y/100*h;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
 ctx.stroke();ctx.setLineDash([]);
 pos.forEach((pt,i)=>{
  const x=pt.x/100*w,y=pt.y/100*h;
  px(ctx,x-13,y-13,26,26,i===areaIndex?'#ffe28a':'#0b1626');
  px(ctx,x-8,y-8,16,16,i===areaIndex?'#14532d':planetPalette(planet).accent);
 });
 /* 方位と昼夜 */
 px(ctx,w-54,18,36,36,'rgba(5,11,24,.85)');
 px(ctx,w-39,24,6,18,'#ffe28a');px(ctx,w-45,30,18,6,'#3fd8ff');
 if(daypart==='night')drawStars(ctx,w,h*.5,'areamap'+planet.seed,50);
}
function drawMaterialIcon(ctx,mat,w,h){
 ctx.clearRect(0,0,w,h);
 const cx=w/2,cy=h/2,s=Math.min(w,h);
 px(ctx,cx-s*.34,cy+s*.3,s*.68,6,'rgba(0,0,0,.35)');
 const col=mat.color||'#ffe28a';
 if(mat.trait==='光る'){
  for(let i=4;i>0;i--)px(ctx,cx-s*.12*i,cy-s*.12*i,s*.24*i,s*.24*i,'rgba(255,240,180,'+(.10+(4-i)*.10)+')');
 }
 if(/結晶|氷|塩|鉱|磁|虹|欠片|粉|石/.test(mat.name)){
  ctx.fillStyle=col;ctx.beginPath();
  ctx.moveTo(cx,cy-s*.36);ctx.lineTo(cx+s*.26,cy-s*.05);ctx.lineTo(cx+s*.14,cy+s*.3);
  ctx.lineTo(cx-s*.18,cy+s*.3);ctx.lineTo(cx-s*.28,cy-s*.08);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();
  ctx.moveTo(cx,cy-s*.36);ctx.lineTo(cx+s*.26,cy-s*.05);ctx.lineTo(cx,cy+s*.02);ctx.closePath();ctx.fill();
 }else if(/蜜|樹液|雫|泉水|雲蜜|汁/.test(mat.name)){
  ctx.fillStyle=col;ctx.beginPath();
  ctx.moveTo(cx,cy-s*.38);ctx.quadraticCurveTo(cx+s*.3,cy+s*.02,cx+s*.2,cy+s*.2);
  ctx.quadraticCurveTo(cx,cy+s*.38,cx-s*.2,cy+s*.2);
  ctx.quadraticCurveTo(cx-s*.3,cy+s*.02,cx,cy-s*.38);ctx.fill();
  px(ctx,cx-s*.1,cy+s*.02,8,14,'rgba(255,255,255,.65)');
 }else if(/甲殻|貝|小魚|魚/.test(mat.name)){
  ctx.fillStyle=col;ctx.beginPath();
  ctx.moveTo(cx-s*.34,cy);ctx.lineTo(cx-s*.1,cy-s*.2);ctx.lineTo(cx+s*.3,cy-s*.08);
  ctx.lineTo(cx+s*.36,cy+s*.12);ctx.lineTo(cx-s*.05,cy+s*.24);ctx.closePath();ctx.fill();
  px(ctx,cx+s*.18,cy-s*.05,7,7,'#101820');
  px(ctx,cx-s*.3,cy-s*.18,10,10,col);px(ctx,cx-s*.3,cy+s*.1,10,10,col);
 }else if(/苔|藻|草|葉|葦|花|菌|胞子|根|穂/.test(mat.name)){
  for(let i=0;i<7;i++){
   const x=cx-s*.26+i*s*.085;
   px(ctx,x,cy+s*.28-Math.sin(i/6*Math.PI)*s*.42,7,Math.sin(i/6*Math.PI)*s*.42+10,i%2?col:'#2e7d46');
  }
  px(ctx,cx-7,cy-s*.3,14,14,'#ffe28a');
 }else{
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(cx,cy+s*.03,s*.27,0,Math.PI*2);ctx.fill();
  px(ctx,cx-3,cy-s*.34,6,s*.16,'#3a2a1a');
  ctx.fillStyle='#2e7d46';ctx.beginPath();ctx.ellipse(cx+s*.14,cy-s*.3,s*.15,s*.07,-.5,0,Math.PI*2);ctx.fill();
  px(ctx,cx-s*.16,cy-s*.12,10,10,'rgba(255,255,255,.6)');
 }
}
function paintMaterialIcons(root){
 (root||document).querySelectorAll('.materialIcon').forEach(cv=>{
  const p=currentPlanet();if(!p)return;
  const mat=planetMaterials(p).find(m=>m.id===cv.dataset.mat)||
   (state.bait&&state.bait.materialDefs[cv.dataset.mat]);
  if(mat)drawMaterialIcon(cv.getContext('2d'),mat,72,72);
 });
}

/* 生物の姿は88体型すべて専用描画。
   亜型も基本型の体に部品を重ねるのではなく、体つき・頭・手足・器官まで
   その体型だけのために描く。色・模様・目の形・体の比率だけが個体差になる。 */
const CREATURE_PAINT={
 fish(a){a.fin([[-.28,-.02],[-.58,-.28],[-.5,0],[-.58,.28]],a.a);a.fin([[-.16,-.14],[.02,-.38],[.2,-.13]],a.a);
  a.P([[-.5,-.02],[-.28,-.2],[.12,-.24],[.42,-.1],[.56,0],[.42,.12],[.08,.24],[-.3,.18]],a.c);
  a.E(.02,.1,.3,.11,a.cream);a.mark(-.08,-.02,.27,.16);a.scales(-.1,0,.27,.16,a.d);
  a.L([[.2,-.17],[.13,0],[.2,.17]],a.d,.025);a.fin([[0,.08],[.18,.3],[-.12,.24]],a.ad);
  a.eye(.36,-.05,1);a.mouth(.48,.05,.07,'line');a.cheek(.27,.07)},
 insect(a){for(let i=0;i<3;i++){const x=-.12+i*.15,o=i%2?a.step:-a.step;
   a.limb([[x,.14],[x-.14,.3+o],[x-.22,.44+o]],a.ink,.035);a.limb([[x+.05,.14],[x+.18,.3-o],[x+.26,.44-o]],a.ink,.035)}
  a.E(-.3,.02,.25,.2,a.d);for(let i=0;i<3;i++)a.B(-.43+i*.14,-.15,.035,.34,a.a);
  a.E(.02,-.02,.18,.18,a.c);a.mark(0,-.03,.13,.13);
  a.P([[-.12,-.14],[-.42,-.42-a.flap],[-.08,-.02]],'rgba(207,239,255,.72)');
  a.P([[.08,-.16],[.34,-.44-a.flap],[.22,-.02]],'rgba(232,251,255,.78)');
  a.E(.31,-.08,.16,.16,a.c);a.antenna(.36,-.2,.16,-.2,a.a);a.antenna(.25,-.22,.05,-.22,a.a);
  a.eye(.37,-.11,1.2);a.mouth(.43,.02,.06,'line');a.cheek(.29,.03)},
 bird(a){for(let i=0;i<4;i++)a.P([[-.22,.08],[-.56,.22-i*.13],[-.44,.3-i*.12],[-.18,.18]],i%2?a.ad:a.a);
  a.limb([[0,.25],[-.02,.42]],'#ffb347',.032);a.limb([[.16,.25],[.18,.42]],'#ffb347',.032);
  a.B(-.08,.42,.13,.03,'#ffb347');a.B(.12,.42,.13,.03,'#ffb347');
  a.E(-.02,.03,.32,.24,a.c);a.E(.05,.13,.2,.13,a.cream);a.mark(-.1,-.02,.2,.16);
  a.P([[-.16,-.1],[-.38,-.3-a.flap],[.08,.14],[-.04,.2]],a.a);a.feathers(-.13,.02,.18,.16,a.ad);
  a.E(.31,-.18,.17,.17,a.c);for(let i=0;i<4;i++)a.P([[.18+i*.07,-.3],[.22+i*.07,-.5-Math.sin(i/3*Math.PI)*.06],[.27+i*.07,-.3]],a.a);
  a.P([[.44,-.22],[.62,-.14],[.44,-.07]],'#ffb347');a.eye(.34,-.21,1);a.cheek(.27,-.08)},
 beast(a){a.limb([[-.3,0],[-.52,.08+a.wave],[-.58,-.08]],a.a,.075);a.E(-.58,-.12,.09,.12,a.al);
  [[-.24,a.step],[-.1,-a.step],[.16,-a.step],[.29,a.step]].forEach(([x,o])=>{a.B(x-.05,.16,.1,.25,a.d);a.B(x-.065,.39+o,.13,.05,a.ink)});
  a.E(-.02,0,.35,.24,a.c);a.E(.03,.11,.24,.13,a.cream);a.mark(-.1,-.03,.24,.17);a.fur(-.05,-.13,.3,.12,a.c,9);
  a.E(.18,-.35,.1,.11,a.c);a.E(.42,-.35,.1,.11,a.c);a.E(.18,-.35,.05,.06,a.a);a.E(.42,-.35,.05,.06,a.a);
  a.E(.32,-.15,.2,.19,a.c);a.E(.47,-.05,.12,.09,a.cream);a.eye(.3,-.19,1);a.eye(.44,-.19,.82);
  a.B(.54,-.09,.05,.04,a.ink);a.mouth(.46,.02,.08,'smile');a.cheek(.22,-.02)},
 reptile(a){a.P([[-.28,.08],[-.6,.14+a.wave],[-.58,.25+a.wave],[-.26,.2]],a.d);
  [[-.2,a.step],[.17,-a.step]].forEach(([x,o])=>{a.B(x-.055,.2,.11,.17,a.d);a.B(x-.08,.35+o,.16,.045,a.ink);
   for(let i=0;i<3;i++)a.P([[x-.06+i*.06,.39+o],[x-.03+i*.06,.45+o],[x+i*.06,.39+o]],a.cream)});
  a.E(-.02,.08,.37,.17,a.c);a.E(.02,.17,.28,.08,a.cream);a.mark(-.1,.05,.25,.12);
  for(let i=0;i<7;i++)a.P([[-.34+i*.11,-.04],[-.28+i*.11,-.2],[-.21+i*.11,-.04]],a.a);
  a.P([[.2,-.1],[.46,-.04],[.58,.04],[.48,.14],[.22,.17]],a.c);a.eye(.36,-.03,.95);
  a.mouth(.48,.08,.09,'line');a.L([[.56,.09],[.64,.09]],'#ff8ab0',.022);a.cheek(.28,.08)},
 jelly(a){for(let i=0;i<8;i++){const x=-.3+i*.085;a.tentacle([[x,.08],[x+Math.sin(a.fr/12+i)*.05,.28],[x-Math.sin(a.fr/12+i)*.04,.46]],i%2?a.a:a.c,.034)}
  for(let i=0;i<3;i++)a.tentacle([[-.1+i*.1,.1],[-.08+i*.1,.3],[ -.12+i*.12,.42]],a.cream,.05);
  a.P([[-.38,.08],[-.36,-.18],[-.18,-.38],[.18,-.38],[.36,-.18],[.38,.08],[.24,.02],[.12,.1],[0,.02],[-.12,.1],[-.24,.02]],a.c);
  a.E(0,-.16,.22,.17,'rgba(255,255,255,.34)');a.mark(0,-.15,.25,.18);
  a.glow(-.18,-.24,.07,a.a);a.glow(.18,-.24,.07,a.a);
  a.eyes(0,-.12,.13,1);a.mouth(0,-.01,.07,'o');a.cheek(-.23,-.03);a.cheek(.23,-.03)},
 crustacean(a){for(let i=0;i<4;i++){const x=-.26+i*.15,o=i%2?a.step:-a.step;
   a.limb([[x,.16],[x-.14,.32+o],[x-.24,.45+o]],a.ink,.036);a.limb([[x+.06,.16],[x+.18,.32-o],[x+.28,.45-o]],a.ink,.036)}
  a.fin([[-.3,.02],[-.56,-.14],[-.5,.08],[-.56,.27]],a.a);
  a.E(-.04,.02,.35,.23,a.c);for(let i=0;i<4;i++)a.B(-.31+i*.16,-.17,.04,.38,a.d);
  a.E(-.02,-.1,.26,.12,'rgba(255,255,255,.28)');a.mark(-.08,.04,.22,.15);
  a.antenna(.24,-.14,.24,-.24,a.a);a.antenna(.17,-.16,.1,-.27,a.a);
  a.stalkEye(.23,-.13,.08,-.2,a.ink,.9);a.stalkEye(.32,-.11,.13,-.17,a.ink,.9);
  a.E(.4,.17,.15,.13,a.a);a.P([[.48,.08],[.64,-.03-a.wave],[.58,.13],[.48,.17]],a.a);
  a.P([[.48,.21],[.62,.32+a.wave],[.5,.32]],a.ad);a.E(.2,.3,.1,.085,a.ad);a.cheek(.16,.08)},
 plant(a){for(let i=0;i<5;i++)a.limb([[(-.16+i*.08),.3],[(-.25+i*.12),.46]],a.greenD,.038);
  a.tentacle([[-.07,.12],[-.34,.02+a.wave],[-.44,-.14]],a.greenD,.045);
  a.tentacle([[.09,.12],[.34,0-a.wave],[.44,-.16]],a.greenD,.045);
  a.leaf(-.46,-.17,.2,.11,-2.5,a.green);a.leaf(.46,-.19,.2,.11,-.6,a.green);
  a.B(-.045,-.02,.09,.37,a.greenD);a.leaf(-.18,.18,.3,.13,3.0,a.green);a.leaf(.18,.22,.3,.13,.15,a.green);
  a.E(0,.29,.21,.1,a.d);a.mark(0,.27,.14,.07);
  for(let i=0;i<9;i++){const t=i/9*Math.PI*2;a.petal(Math.cos(t)*.19,-.2+Math.sin(t)*.16,.2,.12,t,i%2?a.a:a.al)}
  a.E(0,-.2,.18,.18,'#ffe28a');a.mark(0,-.2,.12,.12);a.eyes(0,-.21,.075,.9);a.mouth(0,-.11,.06,'smile');
  a.cheek(-.12,-.13);a.cheek(.12,-.13)},
 amphibian(a){a.E(-.31,.2,.18,.14,a.d);a.E(.31,.2,.18,.14,a.d);
  a.B(-.46,.35,.22,.05,a.ink);a.B(.25,.35,.22,.05,a.ink);
  for(let i=0;i<3;i++){a.E(-.42+i*.07,.41,.035,.03,a.a);a.E(.3+i*.07,.41,.035,.03,a.a)}
  a.B(-.17,.24,.09,.17,a.d);a.B(.09,.24,.09,.17,a.d);
  a.E(0,.05,.35,.26,a.c);a.E(.05,.2,.19,.13+a.pulse*.02,a.cream);a.mark(-.1,-.03,.23,.17);
  a.E(-.17,-.2,.11,.11,a.c);a.E(.17,-.2,.11,.11,a.c);a.eye(-.17,-.23,1.1);a.eye(.17,-.23,1.1);
  a.L([[-.16,.02],[0,.06],[.16,.02]],a.ink,.025);a.cheek(-.26,.02);a.cheek(.26,.02)},
 mollusk(a){a.B(-.55,.42,.78,.04,'rgba(180,240,255,.45)');
  a.E(-.02,.25,.43,.14,a.c);a.E(.19,.08,.25,.21,a.c);a.E(.23,.18,.18,.1,a.cream);
  a.spiral(-.2,-.1,.28,a.a);a.mark(.17,.03,.16,.14);
  a.stalkEye(.29,-.08,.06,-.28,a.c,1);a.stalkEye(.14,-.1,-.03,-.29,a.c,1);
  a.antenna(.37,.08,.13,-.05,a.a);a.antenna(.35,.16,.13,.01,a.a);
  a.mouth(.35,.1,.06,'smile');a.cheek(.23,.12)},
 crystal(a){for(let i=0;i<6;i++){const t=a.fr/36+i/6*Math.PI*2;
   a.crystal(Math.cos(t)*.46,Math.sin(t)*.31-.02,.09,.16,i%2?a.a:a.c,t)}
  a.crystal(-.3,-.05,.16,.34,a.a,-.7);a.crystal(.3,-.05,.16,.34,a.a,.7);
  for(let i=0;i<5;i++)a.crystal(-.18+i*.09,-.38-Math.sin(i/4*Math.PI)*.08,.1,.24,i%2?a.c:a.a,(i-2)*.18);
  a.P([[0,-.36],[.28,-.13],[.21,.25],[0,.44],[-.21,.25],[-.28,-.13]],a.c);
  a.P([[0,-.36],[.28,-.13],[0,.02]],'rgba(255,255,255,.42)');
  a.P([[0,.02],[.21,.25],[0,.44]],a.d);a.P([[0,.02],[-.21,.25],[0,.44]],a.l);
  a.mark(0,.02,.16,.2);a.glow(0,-.02,.13,a.white);a.eye(0,-.04,1.15);a.mouth(0,.1,.07,'smile');
  a.cheek(-.16,.06);a.cheek(.16,.06)},
 serpent(a){a.E(-.24,.3,.31,.13,a.d);a.E(-.04,.34,.34,.12,a.c);a.mark(-.12,.31,.25,.09);
  a.limb([[.06,.3],[.2,.08],[.27,-.14]],a.c,.14);a.limb([[.1,.28],[.24,.06],[.3,-.12]],a.cream,.07);
  for(let i=0;i<4;i++)a.B(.12+i*.045,.18-i*.11,.1,.025,a.d);
  a.E(.36,-.25,.16,.13,a.c);a.P([[.24,-.34],[.36,-.48],[.46,-.32]],a.a);
  a.eye(.4,-.28,1);a.mouth(.48,-.19,.07,'line');
  a.L([[.54,-.2],[.63,-.2]],'#ff8ab0',.022);a.L([[.63,-.2],[.68,-.24]],'#ff8ab0',.018);
  a.L([[.63,-.2],[.68,-.16]],'#ff8ab0',.018);a.cheek(.29,-.15)},
 turtle(a){a.E(-.31,.31,.15,.07,a.d);a.E(.31,.31,.15,.07,a.d);
  a.shell(-.05,.04,.39,.28,a.a,a.c);a.mark(-.08,-.02,.25,.17);
  a.B(-.4,.25,.68,.07,a.cream);
  a.E(.43,-.02,.14,.12,a.l);a.eye(.47,-.05,1);a.mouth(.53,.03,.05,'smile');a.cheek(.39,.05)},
 bat(a){a.wing([[-.08,-.05],[-.6,-.34-a.flap],[-.45,-.02],[-.54,.18],[-.31,.1],[-.36,.32],[-.1,.18]],a.d,a.a);
  a.wing([[.08,-.05],[.6,-.34-a.flap],[.45,-.02],[.54,.18],[.31,.1],[.36,.32],[.1,.18]],a.d,a.a);
  a.E(0,.02,.21,.25,a.c);a.E(0,.11,.13,.15,a.cream);a.mark(0,-.02,.13,.16);
  a.P([[-.16,-.18],[-.25,-.52],[-.03,-.3]],a.c);a.P([[.16,-.18],[.25,-.52],[.03,-.3]],a.c);
  a.P([[-.15,-.25],[-.2,-.43],[-.07,-.3]],a.a);a.P([[.15,-.25],[.2,-.43],[.07,-.3]],a.a);
  a.eyes(0,-.1,.085,1.1);a.mouth(0,0,.07,'fang');a.cheek(-.16,-.01);a.cheek(.16,-.01);
  a.B(-.13,.35,.08,.03,a.ink);a.B(.05,.35,.08,.03,a.ink)},
 octopus(a){for(let i=0;i<8;i++){const x=-.31+i*.088;
   a.tentacle([[x,.14],[x+Math.sin(a.fr/11+i*1.3)*.05,.31],[x-Math.sin(a.fr/11+i*1.3)*.06,.46]],i%2?a.d:a.c,.058,true)}
  a.P([[-.3,.16],[-.34,-.12],[-.18,-.38],[.18,-.38],[.34,-.12],[.3,.16],[.16,.08],[0,.16],[-.16,.08]],a.c);
  a.E(0,-.2,.2,.19,'rgba(255,255,255,.28)');a.mark(0,-.14,.21,.2);
  a.eyes(0,-.12,.13,1.1);a.mouth(0,.02,.05,'o');a.cheek(-.22,-.02);a.cheek(.22,-.02)},
 seahorse(a){for(let i=0;i<8;i++){const t=i/7*Math.PI*1.75;
   a.E(-.02+Math.cos(t)*.14,.35+Math.sin(t)*.11,.06,.06,i%2?a.a:a.c)}
  a.fin([[-.14,-.04],[-.42,-.2+a.flap],[-.32,.16]],a.a);
  a.E(.02,.16,.18,.21,a.c);a.E(.06,-.08,.17,.21,a.c);
  for(let i=0;i<6;i++)a.B(-.11+i*.012,-.24+i*.12,.32,.028,a.d);
  a.mark(.04,.02,.12,.2);a.E(.11,.08,.1,.16,a.cream);
  for(let i=0;i<4;i++)a.P([[.02+i*.07,-.34],[.055+i*.07,-.52-Math.sin(i/3*Math.PI)*.05],[.09+i*.07,-.34]],a.a);
  a.E(.17,-.27,.15,.14,a.c);a.B(.29,-.3,.21,.06,a.c);a.B(.48,-.295,.04,.05,a.ink);
  a.eye(.19,-.3,1);a.cheek(.11,-.17);a.fin([[.22,.02],[.44,-.07+a.flap],[.35,.15]],a.a)},
 spider(a){for(let i=0;i<4;i++){const y=-.1+i*.11,o=i%2?a.step:-a.step;
   a.limb([[-.12,y],[-.4,y-.14+o],[-.56,y+.17+o]],a.ink,.037);
   a.limb([[.12,y],[.4,y-.14-o],[.56,y+.17-o]],a.ink,.037)}
  a.E(-.22,.02,.27,.25,a.d);a.mark(-.24,0,.19,.18);
  a.E(.19,-.02,.2,.19,a.c);a.mark(.18,-.03,.13,.13);
  a.eye(.13,-.09,.95);a.eye(.26,-.09,.95);a.eye(.06,-.18,.6);a.eye(.33,-.18,.6);
  a.mouth(.19,.07,.09,'fang');a.cheek(.04,.02);a.cheek(.34,.02);
  a.L([[.37,.15],[.52,.32]],'rgba(230,250,255,.85)',.02)},
 butterfly(a){const f=a.flap*1.2;
  a.E(-.31,-.2-f*.35,.27,.21,a.a,-.45);a.E(.31,-.2-f*.35,.27,.21,a.a,.45);
  a.E(-.28,.15+f*.25,.22,.17,a.ad,.4);a.E(.28,.15+f*.25,.22,.17,a.ad,-.4);
  [[-.36,-.26],[.36,-.26],[-.25,.14],[.25,.14]].forEach(([x,y])=>{a.E(x,y,.075,.075,a.cream);a.E(x,y,.04,.04,a.c)});
  a.mark(-.31,-.18,.17,.14);a.mark(.31,-.18,.17,.14);
  a.E(0,.05,.095,.29,a.c);for(let i=0;i<4;i++)a.B(-.075,-.12+i*.13,.15,.026,a.d);
  a.E(0,-.31,.115,.115,a.c);a.antenna(-.04,-.39,-.15,-.17,a.ink);a.antenna(.04,-.39,.15,-.17,a.ink);
  a.eyes(0,-.32,.055,.85);a.mouth(0,-.23,.05,'smile')},
 fungus(a){for(let i=0;i<5;i++)a.limb([[(-.14+i*.07),.32],[(-.23+i*.11),.46]],a.cream,.034);
  a.limb([[-.12,.12],[-.35,.2+a.wave]],a.cream,.048);a.limb([[.12,.12],[.35,.2-a.wave]],a.cream,.048);
  a.E(0,.15,.2,.25,a.cream);a.mark(0,.18,.13,.16);
  a.P([[-.42,-.12],[-.36,-.34],[-.12,-.46],[.16,-.46],[.38,-.32],[.42,-.12],[.24,-.17],[0,-.1],[-.24,-.17]],a.a);
  for(let i=0;i<7;i++)a.B(-.32+i*.105,-.14,.035,.1,'rgba(0,0,0,.28)');
  [[-.25,-.3],[0,-.38],[.25,-.28],[-.11,-.22],[.14,-.22]].forEach(([x,y])=>a.E(x,y,.055,.045,a.cream));
  for(let i=0;i<9;i++)a.glow(-.42+((i*37+a.fr)%84)/100,-.02+((i*23)%32)/100,.035,'#d8ff7a');
  a.eyes(0,.06,.075,.95);a.mouth(0,.15,.06,'smile');a.cheek(-.15,.13);a.cheek(.15,.13)},
 tentacle(a){for(let i=0;i<7;i++){const x=-.31+i*.103;
   a.tentacle([[x,.1],[x+Math.sin(a.fr/11+i*1.4)*.07,.29],[x-Math.sin(a.fr/11+i*1.4)*.05,.46]],i%2?a.d:a.c,.058,true);
   a.glow(x-Math.sin(a.fr/11+i*1.4)*.05,.46,.045,a.a)}
  a.tentacle([[-.25,-.02],[-.48,.07+a.wave],[-.54,-.12]],a.c,.052,true);
  a.tentacle([[.25,-.02],[.48,.07-a.wave],[.54,-.12]],a.c,.052,true);
  a.glow(-.55,-.14,.05,a.a);a.glow(.55,-.14,.05,a.a);
  a.E(0,-.13,.31,.31,a.c);a.E(0,-.21,.2,.2,'rgba(255,255,255,.28)');a.mark(0,-.15,.21,.21);
  for(let i=0;i<5;i++)a.glow(-.18+i*.09,-.31+(i%2)*.07,.04,a.a);
  a.stalkEye(-.1,-.37,-.07,-.15,a.c,.85);a.stalkEye(.1,-.37,.07,-.15,a.c,.85);
  a.eyes(0,-.14,.12,1);a.mouth(0,-.01,.05,'o');a.cheek(-.21,-.04);a.cheek(.21,-.04)},
 manta(a){const f=a.flap;
  a.wing([[0,-.15],[-.64,-.36-f],[-.57,.09],[-.31,.21],[0,.15]],a.d,a.a);
  a.wing([[0,-.15],[.64,-.36-f],[.57,.09],[.31,.21],[0,.15]],a.c,a.a);
  for(let i=0;i<4;i++){a.glow(-.17-i*.11,-.02+(i%2)*.08-f*.35,.04,a.a);
   a.glow(.17+i*.11,-.02+(i%2)*.08-f*.35,.04,a.a)}
  a.tentacle([[0,.17],[.07,.33],[-.02,.46]],a.c,.034);a.glow(-.02,.47,.04,a.a);
  a.E(0,-.04,.21,.23,a.c);a.E(0,.07,.13,.12,a.cream);a.mark(0,-.07,.13,.15);
  a.stalkEye(-.08,-.23,-.07,-.17,a.c,.85);a.stalkEye(.08,-.23,.07,-.17,a.c,.85);
  a.eyes(0,-.1,.075,.95);a.mouth(0,0,.06,'smile');a.cheek(-.15,-.01);a.cheek(.15,-.01)},
 crab(a){for(let i=0;i<3;i++){const y=.07+i*.11,o=i%2?a.step:-a.step;
   a.limb([[-.3,y],[-.52,y+.08+o],[-.6,y+.25+o]],a.ink,.038);
   a.limb([[.3,y],[.52,y+.08-o],[.6,y+.25-o]],a.ink,.038)}
  a.E(-.43,-.13,.16,.14,a.a);a.E(.43,-.13,.16,.14,a.a);
  a.P([[-.51,-.21],[-.68,-.37-a.wave],[-.57,-.14],[-.46,-.17]],a.a);
  a.P([[.51,-.21],[.68,-.37-a.wave],[.57,-.14],[.46,-.17]],a.a);
  a.P([[-.53,-.06],[-.66,.05+a.wave],[-.48,.07]],a.ad);
  a.P([[.53,-.06],[.66,.05+a.wave],[.48,.07]],a.ad);
  a.E(0,.02,.39,.25,a.c);a.E(0,-.07,.31,.16,'rgba(255,255,255,.3)');a.mark(0,.02,.27,.16);
  for(let i=0;i<5;i++)a.B(-.29+i*.145,-.17,.03,.35,'rgba(0,0,0,.22)');
  a.stalkEye(-.1,-.17,-.05,-.2,a.ink,1);a.stalkEye(.1,-.17,.05,-.2,a.ink,1);
  for(let i=0;i<4;i++)a.E(-.12+i*.08,.21,.04,.035,a.cream);
  a.cheek(-.25,.08);a.cheek(.25,.08)},

 deepfish(a){a.limb([[.16,-.22],[.4,-.46],[.54,-.34]],a.ink,.035);a.glow(.56,-.32,.09,'#fff3c4');
  a.fin([[-.28,0],[-.52,-.16],[-.48,.08],[-.54,.24]],a.ad);
  a.P([[-.42,-.02],[-.2,-.3],[.24,-.34],[.52,-.14],[.56,.02],[.34,.08],[.48,.2],[.18,.34],[-.24,.28]],a.c);
  a.E(-.02,.12,.3,.13,a.cream);a.mark(-.12,-.05,.25,.17);
  for(let i=0;i<7;i++)a.P([[.12+i*.055,.06],[.145+i*.055,.19],[.17+i*.055,.06]],a.white);
  for(let i=0;i<5;i++)a.P([[.18+i*.06,.2],[.205+i*.06,.1],[.23+i*.06,.2]],a.white);
  a.fin([[-.05,.14],[.12,.36],[-.18,.3]],a.a);
  for(let i=0;i<6;i++)a.glow(-.34+i*.13,.24,.04,a.a);
  a.E(.34,-.16,.075,.075,a.white);a.eye(.35,-.16,1.05);a.cheek(.18,.02)},
 flyingfish(a){a.wing([[-.02,-.08],[-.34,-.48-a.flap],[-.5,-.34],[-.18,.08]],'rgba(143,246,255,.78)',a.a);
  a.wing([[.08,-.1],[.34,-.5-a.flap],[.48,-.3],[.2,.06]],'rgba(207,239,255,.82)',a.a);
  a.fin([[-.34,0],[-.6,-.3],[-.54,0],[-.6,.3]],a.a);
  a.P([[-.48,-.02],[-.2,-.17],[.28,-.16],[.56,-.03],[.58,.04],[.3,.16],[-.22,.15]],a.c);
  a.E(.02,.07,.3,.08,a.cream);a.stripes(-.05,0,.3,.13,5,a.a);
  a.fin([[-.08,.1],[.08,.3],[-.2,.22]],a.ad);a.eye(.4,-.04,1.05);a.mouth(.52,.04,.06,'line');a.cheek(.3,.05)},
 riverfish(a){a.fin([[-.36,0],[-.62,-.24],[-.56,0],[-.62,.24]],a.a);
  a.P([[-.52,-.01],[-.26,-.15],[.24,-.15],[.54,-.04],[.58,.03],[.3,.14],[-.28,.13]],a.c);
  a.B(-.42,-.025,.82,.05,a.a);a.E(.02,.07,.3,.07,a.cream);a.scales(-.08,0,.3,.12,a.d);
  a.fin([[-.12,-.13],[.02,-.3],[.16,-.12]],a.a);a.fin([[.02,.1],[.18,.27],[-.08,.2]],a.ad);
  a.antenna(.5,.06,.14,.08,a.ink);a.antenna(.48,.1,.12,.13,a.ink);
  a.eye(.38,-.04,1);a.mouth(.52,.05,.06,'line');a.cheek(.28,.05)},
 beetle(a){for(let i=0;i<3;i++){const x=-.14+i*.16,o=i%2?a.step:-a.step;
   a.limb([[x,.18],[x-.16,.34+o],[x-.25,.47+o]],a.ink,.04);a.limb([[x+.06,.18],[x+.2,.34-o],[x+.3,.47-o]],a.ink,.04)}
  a.E(-.08,.02,.4,.3,a.c);a.P([[-.08,-.28],[.3,-.12],[.34,.18],[-.08,.32]],a.a);
  a.P([[-.08,-.28],[-.42,-.1],[-.4,.2],[-.08,.32]],a.ad);a.B(-.095,-.28,.035,.6,a.ink);
  a.mark(-.2,.02,.18,.2);a.mark(.14,.02,.15,.19);
  a.E(.38,-.08,.17,.16,a.d);a.P([[.42,-.2],[.62,-.48],[.54,-.14],[.68,-.34],[.5,-.08]],a.ink);
  a.antenna(.42,-.2,.18,-.14,a.ink);a.eye(.42,-.1,1.05);a.mouth(.5,.02,.06,'line')},
 dragonfly(a){a.wing([[0,-.12],[-.58,-.46-a.flap],[-.62,-.28],[-.12,.02]],'rgba(207,239,255,.72)',a.a);
  a.wing([[.05,-.14],[.48,-.52-a.flap],[.58,-.34],[.16,-.02]],'rgba(232,251,255,.78)',a.a);
  a.wing([[-.02,-.02],[-.52,.08],[-.58,.24],[-.08,.12]],'rgba(180,240,255,.55)',a.a);
  a.wing([[.08,-.02],[.52,.04],[.58,.2],[.14,.12]],'rgba(207,239,255,.6)',a.a);
  for(let i=0;i<7;i++)a.E(-.08-i*.065,.08+i*.045,.075,.065,i%2?a.ad:a.c);
  a.E(.12,-.04,.17,.2,a.c);a.mark(.1,-.04,.11,.15);
  for(let i=0;i<3;i++){a.limb([[.02+i*.07,.12],[-.04+i*.09,.3],[.02+i*.1,.43]],a.ink,.03)}
  a.E(.3,-.18,.17,.16,a.c);a.E(.24,-.2,.1,.12,a.ink);a.E(.4,-.2,.1,.12,a.ink);
  a.B(.2,-.25,.035,.035,a.white);a.B(.36,-.25,.035,.035,a.white);a.mouth(.32,-.06,.06,'smile')},
 cicada(a){a.wing([[-.05,-.12],[-.5,-.42-a.flap],[-.42,.18],[-.08,.2]],'rgba(207,239,255,.7)',a.a);
  a.wing([[.1,-.14],[.48,-.46-a.flap],[.46,.16],[.14,.2]],'rgba(232,251,255,.76)',a.a);
  for(let i=0;i<3;i++){const x=-.1+i*.13;a.limb([[x,.18],[x-.13,.34],[x-.2,.46]],a.ink,.036);
   a.limb([[x+.05,.18],[x+.17,.34],[x+.24,.46]],a.ink,.036)}
  a.E(-.02,.08,.27,.3,a.c);for(let i=0;i<4;i++)a.B(-.24,-.08+i*.13,.48,.032,a.d);
  a.mark(0,.08,.18,.22);a.E(.05,-.24,.24,.17,a.d);
  a.E(-.14,-.27,.09,.11,a.ink);a.E(.24,-.27,.09,.11,a.ink);
  a.B(-.17,-.32,.03,.03,a.white);a.B(.21,-.32,.03,.03,a.white);
  a.glow(.05,-.34,.05,a.a);a.mouth(.05,-.14,.07,'line')},
 owl(a){a.limb([[-.14,.34],[-.16,.46]],'#ffb347',.04);a.limb([[.14,.34],[.16,.46]],'#ffb347',.04);
  for(let i=0;i<3;i++){a.P([[-.22+i*.07,.46],[-.19+i*.07,.52],[-.15+i*.07,.46]],'#ffb347');
   a.P([[.08+i*.07,.46],[.11+i*.07,.52],[.15+i*.07,.46]],'#ffb347')}
  a.E(0,.02,.34,.42,a.c);a.E(0,.14,.23,.27,a.cream);a.feathers(0,.16,.2,.24,a.ad);
  a.P([[-.3,-.18],[-.48,.18],[-.28,.34],[-.18,.05]],a.a);a.P([[.3,-.18],[.48,.18],[.28,.34],[.18,.05]],a.a);
  a.feathers(-.31,.08,.12,.2,a.ad);a.feathers(.31,.08,.12,.2,a.ad);
  a.P([[-.28,-.34],[-.34,-.56],[-.08,-.42]],a.c);a.P([[.28,-.34],[.34,-.56],[.08,-.42]],a.c);
  a.E(-.14,-.24,.15,.17,a.cream);a.E(.14,-.24,.15,.17,a.cream);
  a.eye(-.14,-.25,1.35);a.eye(.14,-.25,1.35);a.P([[-.05,-.13],[0,-.05],[.05,-.13]],'#ffb347');
  a.cheek(-.25,-.1);a.cheek(.25,-.1)},
 penguin(a){a.B(-.24,.42,.2,.06,'#ffb347');a.B(.05,.42,.2,.06,'#ffb347');
  a.P([[0,-.48],[.3,-.34],[.36,.08],[.24,.42],[-.24,.42],[-.36,.08],[-.3,-.34]],a.c);
  a.E(0,.08,.23,.34,a.cream);a.mark(0,.1,.16,.25);
  a.P([[-.3,-.18],[-.52,.12+a.flap],[-.34,.3],[-.22,.05]],a.d);
  a.P([[.3,-.18],[.52,.12-a.flap],[.34,.3],[.22,.05]],a.d);
  a.P([[-.12,-.46],[0,-.58],[.12,-.46],[.05,-.42],[-.05,-.42]],a.a);a.eyes(0,-.3,.12,1.05);
  a.P([[-.07,-.22],[0,-.13],[.07,-.22]],'#ffb347');a.cheek(-.2,-.18);a.cheek(.2,-.18)},
 hummingbird(a){a.E(-.24,-.26,.3,.11,'rgba(207,239,255,.55)',-.55);
  a.E(.16,-.3,.3,.11,'rgba(232,251,255,.62)',.5);
  a.R(-.24,-.26,.3,.11,'rgba(207,239,255,.5)',.022);
  a.R(.16,-.3,.3,.11,'rgba(232,251,255,.55)',.022);
  a.P([[-.18,.12],[-.46,.34],[-.34,.42],[-.28,.3],[-.2,.44],[-.08,.22]],a.ad);
  a.E(-.02,.02,.25,.2,a.c,-.25);a.E(.05,.1,.16,.11,a.cream);a.mark(-.06,0,.16,.13);
  a.E(.24,-.16,.15,.15,a.c);a.E(.2,-.04,.13,.1,a.a);
  a.P([[.36,-.2],[.66,-.12],[.37,-.1]],a.ink);a.eye(.27,-.19,1.05);a.cheek(.17,-.08);
  a.limb([[.02,.2],[0,.34]],a.ink,.025);a.limb([[.14,.18],[.16,.32]],a.ink,.025)},
 unicornbeast(a){a.limb([[-.3,-.04],[-.52,-.2+a.wave],[-.5,-.44]],a.a,.09);
  [[-.24,a.step],[-.08,-a.step],[.18,-a.step],[.31,a.step]].forEach(([x,o])=>{a.B(x-.045,.16,.09,.25,a.l);a.B(x-.06,.39+o,.12,.05,a.a)});
  a.E(-.02,0,.36,.24,a.c);a.E(.03,.11,.24,.13,a.cream);a.mark(-.1,-.03,.24,.17);
  a.star(-.18,-.08,.09,a.a);
  for(let i=0;i<6;i++)a.P([[.12+i*.045,-.24-i*.025],[.05+i*.04,-.42-i*.015],[.2+i*.04,-.3-i*.02]],i%2?a.a:a.al);
  a.E(.34,-.16,.19,.18,a.c);a.E(.5,-.06,.12,.09,a.cream);
  a.P([[.3,-.3],[.38,-.62],[.44,-.3]],a.gold);for(let i=0;i<3;i++)a.B(.335+i*.012,-.48+i*.08,.07,.025,a.ad);
  a.P([[.16,-.28],[.2,-.48],[.3,-.3]],a.c);a.eye(.36,-.19,1);a.B(.57,-.09,.04,.035,a.ink);
  a.mouth(.5,.02,.07,'smile');a.cheek(.27,-.04)},
 longear(a){a.E(-.18,-.38,.11,.28,a.c,-.18);a.E(.18,-.38,.11,.28,a.c,.18);
  a.E(-.18,-.38,.055,.2,a.a,-.18);a.E(.18,-.38,.055,.2,a.a,.18);
  a.E(-.34,.28,.17,.1,a.cream);a.E(.34,.28,.17,.1,a.cream);
  a.B(-.48,.38,.3,.07,a.d);a.B(.19,.38,.3,.07,a.d);
  a.E(0,.08,.32,.32,a.c);a.E(0,.18,.2,.2,a.cream);a.mark(0,.02,.21,.22);a.fur(0,-.16,.27,.12,a.c,9);
  a.E(0,-.18,.24,.21,a.c);a.eyes(0,-.21,.11,1.05);a.B(-.025,-.12,.05,.04,a.pink);
  a.B(-.045,-.06,.04,.09,a.white);a.B(.008,-.06,.04,.09,a.white);
  a.cheek(-.18,-.1);a.cheek(.18,-.1);a.E(.4,.16,.1,.1,a.cream)},
 roundbeast(a){a.B(-.3,.4,.18,.06,a.d);a.B(.13,.4,.18,.06,a.d);
  a.E(0,.02,.42,.4,a.c);a.fur(0,-.05,.4,.34,a.c,16);a.E(0,.16,.25,.2,a.cream);a.mark(0,-.02,.27,.25);
  a.E(-.3,-.3,.11,.11,a.c);a.E(.3,-.3,.11,.11,a.c);a.E(-.3,-.3,.055,.055,a.a);a.E(.3,-.3,.055,.055,a.a);
  a.E(-.42,.12,.1,.14,a.d);a.E(.42,.12,.1,.14,a.d);
  a.eyes(0,-.14,.14,1.1);a.B(-.035,-.04,.07,.05,a.pink);a.mouth(0,.04,.08,'smile');
  a.cheek(-.24,-.03);a.cheek(.24,-.03)},
 lizard(a){a.tentacle([[-.28,.12],[-.5,.2+a.wave],[-.62,.08]],a.d,.07);
  [[-.2,a.step],[.18,-a.step]].forEach(([x,o])=>{a.limb([[x,.2],[x-.08,.34+o],[x-.16,.42+o]],a.d,.045);
   for(let i=0;i<3;i++)a.E(x-.18+i*.055,.44+o,.032,.028,a.a)});
  a.E(-.02,.06,.37,.18,a.c);a.E(.02,.16,.28,.08,a.cream);a.stripes(-.08,.04,.27,.13,5,a.a);
  for(let i=0;i<6;i++)a.P([[-.3+i*.11,-.07],[-.25+i*.11,-.2],[-.19+i*.11,-.07]],a.a);
  a.P([[.24,-.08],[.5,-.03],[.58,.06],[.46,.15],[.24,.16]],a.c);
  a.P([[.28,.1],[.42,.24],[.24,.2]],a.pink);a.eye(.38,-.03,1);a.mouth(.5,.08,.07,'line');a.cheek(.3,.08)},
 crocodile(a){a.P([[-.3,.08],[-.62,.02+a.wave],[-.58,.18+a.wave],[-.28,.2]],a.d);
  [[-.18,a.step],[.2,-a.step]].forEach(([x,o])=>{a.B(x-.06,.2,.12,.16,a.d);a.B(x-.09,.34+o,.18,.05,a.ink)});
  a.E(-.08,.08,.38,.18,a.c);a.E(-.02,.17,.3,.08,a.cream);a.mark(-.14,.05,.26,.13);
  for(let i=0;i<7;i++)a.P([[-.38+i*.1,-.05],[-.33+i*.1,-.19],[-.27+i*.1,-.05]],a.ad);
  a.P([[.18,-.08],[.52,-.06],[.64,.02],[.56,.13],[.2,.16]],a.c);
  for(let i=0;i<6;i++)a.P([[.3+i*.055,.08],[.325+i*.055,.18],[.35+i*.055,.08]],a.white);
  a.E(.3,-.13,.07,.07,a.c);a.E(.44,-.12,.06,.06,a.c);a.eye(.3,-.14,.8);a.eye(.44,-.13,.75);
  a.B(.58,-.02,.035,.03,a.ink)},
 chameleon(a){a.limb([[-.42,.34],[.42,.3]],a.brown,.055);
  for(let i=0;i<8;i++){const t=i/7*Math.PI*2.2;a.E(-.38+Math.cos(t)*.13,.18+Math.sin(t)*.13,.055,.055,i%2?a.a:a.c)}
  [[-.16,a.step],[.18,-a.step]].forEach(([x,o])=>{a.limb([[x,.16],[x-.05,.3+o]],a.d,.05);
   a.E(x-.08,.34+o,.055,.04,a.a);a.E(x+.02,.34+o,.055,.04,a.a)});
  a.E(-.02,.02,.34,.24,a.c);a.B(-.34,-.02,.68,.07,a.a);a.mark(-.05,.05,.24,.16);
  for(let i=0;i<7;i++)a.P([[-.3+i*.1,-.16],[-.25+i*.1,-.3],[-.19+i*.1,-.16]],a.ad);
  a.P([[.2,-.18],[.42,-.34],[.52,-.1],[.42,.12],[.2,.16]],a.c);
  a.E(.34,-.12,.11,.11,a.ad);a.eye(.35,-.13,1.05);
  a.tentacle([[.5,.04],[.62,.1],[.58,.2]],'#ff8ab0',.028);a.glow(.58,.21,.04,'#ff8ab0');
  a.cheek(.24,.04)},
 moonjelly(a){for(let i=0;i<7;i++){const x=-.27+i*.09;
   a.tentacle([[x,.1],[x+Math.sin(a.fr/13+i)*.04,.3],[x-Math.sin(a.fr/13+i)*.03,.45]],i%2?a.a:a.c,.032)}
  for(let i=0;i<4;i++)a.tentacle([[-.15+i*.1,.12],[-.12+i*.1,.3],[-.16+i*.11,.4]],a.cream,.045);
  a.P([[-.4,.1],[-.38,-.16],[-.18,-.4],[.18,-.4],[.38,-.16],[.4,.1],[.25,.02],[.12,.12],[0,.02],[-.12,.12],[-.25,.02]],a.c);
  a.E(-.05,-.18,.17,.17,a.cream);a.E(.03,-.2,.15,.15,a.c);
  a.R(0,-.48,.3,.09,a.a,.035);a.mark(0,-.08,.25,.15);
  a.eyes(0,-.08,.12,.95);a.mouth(0,.03,.06,'smile');a.cheek(-.22,0);a.cheek(.22,0)},
 sailjelly(a){a.wing([[.02,-.18],[.08,-.58],[.42,-.18],[.16,.02]],a.a,a.ad);
  a.limb([[.02,-.16],[.06,-.56]],a.ink,.03);
  for(let i=0;i<7;i++){const x=-.27+i*.09;
   a.tentacle([[x,.12],[x+Math.sin(a.fr/12+i)*.05,.3],[x-Math.sin(a.fr/12+i)*.04,.47]],i%2?a.a:a.c,.032)}
  a.P([[-.38,.12],[-.34,-.12],[-.14,-.3],[.18,-.28],[.36,-.08],[.38,.12],[.22,.04],[.1,.14],[-.02,.04],[-.14,.14],[-.26,.04]],a.c);
  a.E(-.05,-.1,.2,.14,'rgba(255,255,255,.32)');a.mark(-.02,-.04,.23,.15);
  a.eyes(-.02,-.06,.12,.95);a.mouth(-.02,.05,.06,'smile');a.cheek(-.24,.02);a.cheek(.2,.02)},
 starjelly(a){for(let i=0;i<9;i++){const x=-.32+i*.08;
   a.tentacle([[x,.12],[x+Math.sin(a.fr/12+i)*.045,.31],[x-Math.sin(a.fr/12+i)*.035,.47]],i%2?a.a:a.c,.03);
   a.glow(x-Math.sin(a.fr/12+i)*.035,.47,.035,a.gold)}
  for(let i=0;i<7;i++){const t=-Math.PI/2+i/6*Math.PI;
   a.P([[Math.cos(t)*.18,-.12+Math.sin(t)*.18],[Math.cos(t)*.46,-.12+Math.sin(t)*.4],
    [Math.cos(t+.32)*.2,-.12+Math.sin(t+.32)*.2]],i%2?a.a:a.c)}
  a.E(0,-.12,.3,.27,a.c);a.star(0,-.2,.16,a.gold);a.mark(0,-.02,.2,.15);
  a.eyes(0,-.06,.12,.95);a.mouth(0,.05,.06,'smile');a.cheek(-.21,.02);a.cheek(.21,.02)},
 shrimp(a){a.antenna(.34,-.18,.3,-.28,a.a);a.antenna(.3,-.22,.22,-.34,a.a);
  a.antenna(.38,-.08,.28,-.1,a.ad);
  for(let i=0;i<5;i++){const x=-.02+i*.09;a.limb([[x,.2],[x-.05,.36],[x+.02,.46]],a.d,.03)}
  for(let i=0;i<6;i++){const x=.18-i*.11,y=-.08+Math.sin(i/5*Math.PI)*.13;
   a.E(x,y,.13,.15,i%2?a.ad:a.c);a.B(x-.055,y-.14,.03,.28,a.cream)}
  a.fin([[-.42,.12],[-.64,-.02],[-.58,.18],[-.64,.34]],a.a);
  a.P([[.24,-.24],[.58,-.34],[.42,-.12],[.62,-.16],[.4,-.02],[.24,.08]],a.c);
  for(let i=0;i<5;i++)a.P([[.34+i*.05,-.25-i*.012],[.37+i*.05,-.34-i*.012],[.4+i*.05,-.24-i*.012]],a.ink);
  a.stalkEye(.32,-.16,.08,-.16,a.ink,.9);a.mouth(.46,.02,.06,'line');a.cheek(.28,-.02)},
 hermit(a){for(let i=0;i<3;i++){const x=.08+i*.11,o=i%2?a.step:-a.step;
   a.limb([[x,.2],[x+.08,.36+o],[x+.16,.46+o]],a.ink,.038)}
  a.spiral(-.22,-.08,.34,a.a);a.mark(-.24,-.1,.22,.22);
  a.E(.22,.02,.24,.22,a.c);a.mark(.2,0,.15,.15);
  a.antenna(.36,-.14,.2,-.22,a.a);a.antenna(.3,-.18,.1,-.26,a.a);
  a.stalkEye(.3,-.12,.06,-.2,a.ink,.95);a.stalkEye(.42,-.1,.1,-.17,a.ink,.95);
  a.E(.46,.18,.14,.12,a.a);a.P([[.54,.1],[.68,-.02-a.wave],[.6,.16]],a.a);
  a.E(.24,.3,.1,.085,a.ad);a.mouth(.38,.06,.06,'smile');a.cheek(.24,.06)},
 barnacle(a){a.P([[-.58,.44],[-.44,.08],[-.2,-.08],[.2,-.08],[.44,.08],[.58,.44]],a.d);
  for(let i=0;i<6;i++)a.E(-.42+i*.17,.3,.07,.05,a.a);
  a.P([[-.4,.42],[-.34,-.08],[-.14,-.34],[.16,-.34],[.36,-.08],[.42,.42]],a.c);
  for(let i=0;i<5;i++)a.L([[-.3+i*.15,.4],[-.22+i*.11,-.28]],a.d,.035);
  a.E(0,-.3,.24,.12,a.ink);a.E(0,-.3,.17,.08,a.ad);
  for(let i=0;i<7;i++){const x=-.18+i*.06;
   a.tentacle([[x,-.34],[x+Math.sin(a.fr/10+i)*.05,-.48],[x-Math.sin(a.fr/10+i)*.04,-.58]],a.cream,.028)}
  a.eyes(0,-.18,.1,.85);a.mouth(0,-.08,.06,'o');a.cheek(-.18,-.1);a.cheek(.18,-.1)},
 flowercrown(a){for(let i=0;i<5;i++)a.limb([[(-.14+i*.07),.32],[(-.22+i*.11),.46]],a.greenD,.036);
  a.tentacle([[-.07,.14],[-.34,.04+a.wave],[-.44,-.1]],a.greenD,.045);
  a.tentacle([[.09,.14],[.34,.02-a.wave],[.44,-.12]],a.greenD,.045);
  a.leaf(-.46,-.13,.2,.11,-2.5,a.green);a.leaf(.46,-.15,.2,.11,-.6,a.green);
  a.B(-.045,0,.09,.36,a.greenD);a.leaf(-.17,.2,.3,.13,3,a.green);a.leaf(.17,.24,.3,.13,.15,a.green);
  a.E(0,.3,.2,.1,a.d);
  for(let i=0;i<11;i++){const t=i/11*Math.PI*2;a.petal(Math.cos(t)*.22,-.24+Math.sin(t)*.17,.22,.13,t,i%2?a.a:a.al)}
  a.E(0,-.24,.2,.2,'#ffe28a');a.mark(0,-.24,.13,.13);
  a.eyes(0,-.25,.08,.95);a.mouth(0,-.15,.06,'smile');a.cheek(-.13,-.17);a.cheek(.13,-.17);
  for(let i=0;i<6;i++)a.glow(-.42+i*.17,-.52+(i%2)*.06,.04,a.gold)},
 vine(a){for(let i=0;i<6;i++){const t=i/5*Math.PI*2.4;
   a.E(Math.cos(t)*.24,.18+Math.sin(t)*.16,.13,.1,i%2?a.greenD:a.green)}
  a.tentacle([[-.12,.22],[-.42,.3+a.wave],[-.52,.08]],a.greenD,.05);
  a.tentacle([[.14,.22],[.42,.28-a.wave],[.52,.02]],a.greenD,.05);
  a.tentacle([[0,-.08],[-.3,-.3],[-.48,-.24]],a.green,.045);
  a.tentacle([[.05,-.1],[.34,-.34],[.5,-.26]],a.green,.045);
  [[-.5,.06],[.52,0],[-.5,-.26],[.52,-.28],[-.34,.36],[.36,.34]].forEach(([x,y],i)=>
   a.leaf(x,y,.22,.12,i*.8,a.green));
  a.E(0,-.08,.25,.27,a.c);a.mark(0,-.06,.17,.19);
  for(let i=0;i<5;i++){const t=i/5*Math.PI*2;a.petal(Math.cos(t)*.13,-.38+Math.sin(t)*.1,.16,.09,t,a.a)}
  a.E(0,-.38,.09,.09,'#ffe28a');
  a.eyes(0,-.1,.11,1);a.mouth(0,.01,.07,'smile');a.cheek(-.17,-.02);a.cheek(.17,-.02)},
 pitcher(a){for(let i=0;i<5;i++)a.limb([[(-.14+i*.07),.34],[(-.22+i*.11),.47]],a.greenD,.036);
  a.leaf(-.3,.28,.36,.14,3.05,a.green);a.leaf(.3,.3,.36,.14,.1,a.green);
  a.P([[-.3,-.38],[.3,-.38],[.22,.18],[.1,.42],[-.12,.42],[-.24,.16]],a.c);
  a.E(0,-.38,.32,.1,a.ad);a.E(0,-.39,.24,.065,'#ffe28a');
  a.P([[-.34,-.44],[0,-.62],[.36,-.44],[.18,-.36],[-.18,-.36]],a.a);
  a.limb([[0,-.44],[0,-.36]],a.greenD,.04);
  a.stripes(0,.02,.24,.34,5,a.a);a.mark(0,.08,.17,.24);
  a.tentacle([[.24,-.3],[.46,-.16],[.5,.06]],a.green,.04);a.leaf(.52,.08,.2,.1,.8,a.green);
  a.eyes(0,-.08,.11,1);a.mouth(0,.03,.07,'o');a.cheek(-.17,-.01);a.cheek(.17,-.01)},
 frog(a){a.E(-.34,.2,.19,.15,a.d);a.E(.34,.2,.19,.15,a.d);
  a.B(-.5,.36,.24,.05,a.ink);a.B(.27,.36,.24,.05,a.ink);
  for(let i=0;i<3;i++){a.E(-.46+i*.08,.42,.04,.032,a.a);a.E(.31+i*.08,.42,.04,.032,a.a)}
  a.B(-.18,.25,.09,.17,a.d);a.B(.1,.25,.09,.17,a.d);
  a.E(0,.06,.36,.27,a.c);a.E(.02,.2,.2,.13+a.pulse*.025,a.cream);a.mark(-.1,-.02,.24,.18);
  a.E(-.18,-.2,.12,.12,a.c);a.E(.18,-.2,.12,.12,a.c);a.eye(-.18,-.24,1.15);a.eye(.18,-.24,1.15);
  a.L([[-.18,.01],[0,.07],[.18,.01]],a.ink,.028);a.cheek(-.27,.02);a.cheek(.27,.02)},
 salamander(a){a.fin([[-.3,.08],[-.62,-.08+a.wave],[-.58,.18],[-.62,.34]],a.a);
  [[-.18,a.step],[.2,-a.step]].forEach(([x,o])=>{a.limb([[x,.2],[x-.07,.34+o],[x-.14,.42+o]],a.d,.042);
   for(let i=0;i<4;i++)a.E(x-.16+i*.05,.44+o,.03,.026,a.a)});
  a.E(-.02,.06,.38,.19,a.c);a.E(.02,.16,.29,.08,a.cream);
  for(let i=0;i<8;i++)a.E(-.34+i*.09,-.02+(i%2)*.1,.045,.04,a.a);
  a.P([[.24,-.08],[.5,-.04],[.58,.05],[.46,.15],[.24,.16]],a.c);
  for(let i=0;i<3;i++){a.tentacle([[.28,-.06+i*.06],[.16,-.22+i*.05],[.08,-.3+i*.06]],a.pink,.035);
   a.tentacle([[.34,.12-i*.02],[.24,.28-i*.03],[.16,.36-i*.04]],a.pink,.03)}
  a.eye(.39,-.03,1);a.mouth(.5,.08,.07,'smile');a.cheek(.3,.08)},
 newt(a){a.fin([[-.28,.1],[-.6,-.16+a.wave],[-.54,.16],[-.6,.38]],a.a);
  [[-.17,a.step],[.19,-a.step]].forEach(([x,o])=>{a.limb([[x,.2],[x-.06,.34+o],[x-.13,.42+o]],a.d,.04);
   for(let i=0;i<4;i++)a.E(x-.15+i*.05,.44+o,.028,.024,a.cream)});
  a.E(-.02,.07,.37,.18,a.c);a.E(.02,.17,.28,.08,'#ffb347');
  for(let i=0;i<8;i++)a.P([[-.36+i*.1,-.06],[-.31+i*.1,-.24],[-.25+i*.1,-.06]],a.ad);
  for(let i=0;i<7;i++)a.E(-.32+i*.1,.02+(i%2)*.09,.04,.035,a.ink);
  a.P([[.24,-.07],[.5,-.03],[.58,.05],[.46,.14],[.24,.15]],a.c);
  a.eye(.38,-.02,1);a.mouth(.5,.07,.07,'smile');a.cheek(.3,.07)},
 slug(a){a.B(-.58,.42,.92,.045,'rgba(180,240,255,.5)');
  for(let i=0;i<7;i++)a.E(-.48+i*.15,.4,.05,.032,'rgba(220,250,255,.85)');
  a.P([[-.58,.36],[-.42,.08],[-.05,-.02],[.3,-.04],[.52,.12],[.56,.36]],a.c);
  a.E(-.08,.12,.28,.16,a.ad);a.mark(-.1,.1,.2,.12);
  for(let i=0;i<8;i++)a.B(-.5+i*.14,.32,.07,.08,i%2?a.d:a.c);
  a.E(.38,.08,.2,.18,a.c);
  a.stalkEye(.42,-.06,.08,-.28,a.c,1.05);a.stalkEye(.26,-.08,-.02,-.3,a.c,1.05);
  a.antenna(.52,.12,.13,.04,a.a);a.antenna(.5,.2,.13,.1,a.a);
  a.mouth(.47,.16,.06,'smile');a.cheek(.34,.16)},
 snail(a){a.B(-.55,.42,.86,.04,'rgba(180,240,255,.45)');
  a.E(0,.26,.44,.15,a.c);a.E(.28,.12,.24,.2,a.c);a.E(.32,.2,.17,.1,a.cream);
  a.spiral(-.22,-.12,.34,a.a);a.mark(-.24,-.14,.24,.24);
  a.stalkEye(.36,-.04,.07,-.3,a.c,1.05);a.stalkEye(.2,-.06,-.03,-.32,a.c,1.05);
  a.antenna(.48,.12,.13,.02,a.a);a.antenna(.45,.2,.13,.08,a.a);
  a.mouth(.44,.16,.06,'smile');a.cheek(.32,.16)},
 squid(a){for(let i=0;i<8;i++){const x=-.28+i*.08;
   a.tentacle([[x,.18],[x+Math.sin(a.fr/11+i)*.045,.34],[x-Math.sin(a.fr/11+i)*.04,.47]],i%2?a.d:a.c,.042,true)}
  a.tentacle([[-.12,.18],[-.2,.4],[-.3,.5]],a.a,.035);a.E(-.32,.5,.07,.05,a.a);
  a.tentacle([[.12,.18],[.2,.4],[.3,.5]],a.a,.035);a.E(.32,.5,.07,.05,a.a);
  a.fin([[-.2,-.3],[-.48,-.5-a.flap],[-.34,-.12]],a.a);
  a.fin([[.2,-.3],[.48,-.5-a.flap],[.34,-.12]],a.a);
  a.P([[0,-.56],[.27,-.28],[.3,.12],[.16,.24],[-.16,.24],[-.3,.12],[-.27,-.28]],a.c);
  a.E(0,-.22,.18,.24,'rgba(255,255,255,.26)');a.mark(0,-.08,.2,.25);
  a.eyes(0,.02,.15,1.2);a.mouth(0,.14,.05,'o');a.cheek(-.22,.1);a.cheek(.22,.1)},
 quartz(a){a.crystal(-.34,.28,.18,.42,a.ad,-.45);a.crystal(.34,.28,.18,.42,a.ad,.45);
  a.crystal(-.22,-.08,.2,.58,a.c,-.28);a.crystal(.22,-.08,.2,.58,a.c,.28);
  a.crystal(0,-.2,.3,.82,a.l,0);a.crystal(-.42,.08,.14,.34,a.a,-.7);a.crystal(.42,.08,.14,.34,a.a,.7);
  a.glow(0,-.02,.16,a.white);a.mark(0,.08,.16,.24);
  a.eyes(0,-.04,.09,1);a.mouth(0,.07,.06,'smile');a.cheek(-.15,.03);a.cheek(.15,.03);
  for(let i=0;i<5;i++)a.star(-.44+i*.22,-.5+(i%2)*.1,.055,a.gold)},
 gem(a){for(let i=0;i<6;i++){const t=a.fr/38+i/6*Math.PI*2;
   a.crystal(Math.cos(t)*.5,Math.sin(t)*.34-.02,.08,.14,i%2?a.a:a.c,t)}
  a.P([[-.34,-.34],[.34,-.34],[.48,-.08],[0,.48],[-.48,-.08]],a.c);
  a.P([[-.34,-.34],[.34,-.34],[.2,-.08],[-.2,-.08]],a.l);
  a.P([[-.48,-.08],[-.2,-.08],[0,.48]],a.d);a.P([[.48,-.08],[.2,-.08],[0,.48]],a.ad);
  a.P([[-.2,-.08],[.2,-.08],[0,.48]],a.a);
  a.L([[-.34,-.34],[-.2,-.08]],a.white,.025);a.L([[.34,-.34],[.2,-.08]],a.white,.025);
  a.glow(0,-.16,.14,a.white);a.eyes(0,-.02,.11,1.05);a.mouth(0,.1,.06,'smile');
  a.cheek(-.2,.05);a.cheek(.2,.05);a.star(-.42,-.42,.08,a.gold);a.star(.44,-.3,.06,a.gold)},
 icecrystal(a){for(let i=0;i<6;i++){const t=i/6*Math.PI*2-Math.PI/2;
   a.limb([[Math.cos(t)*.12,-.04+Math.sin(t)*.12],[Math.cos(t)*.48,-.04+Math.sin(t)*.44]],a.l,.055);
   a.crystal(Math.cos(t)*.5,-.04+Math.sin(t)*.46,.11,.2,i%2?a.a:a.c,t+Math.PI/2);
   const bx=Math.cos(t)*.34,by=-.04+Math.sin(t)*.31;
   a.limb([[bx,by],[bx+Math.cos(t+.7)*.14,by+Math.sin(t+.7)*.13]],a.white,.03);
   a.limb([[bx,by],[bx+Math.cos(t-.7)*.14,by+Math.sin(t-.7)*.13]],a.white,.03)}
  a.P([[0,-.34],[.24,-.18],[.24,.14],[0,.3],[-.24,.14],[-.24,-.18]],a.c);
  a.P([[0,-.34],[.24,-.18],[0,-.02]],'rgba(255,255,255,.45)');
  a.glow(0,-.04,.15,a.white);a.eyes(0,-.08,.1,1);a.mouth(0,.04,.06,'smile');
  a.cheek(-.16,0);a.cheek(.16,0);
  for(let i=0;i<7;i++)a.star(-.48+i*.16,-.54+(i%2)*.08,.045,a.white)},
 seaserpent(a){a.fin([[-.34,.24],[-.62,.02+a.wave],[-.56,.3],[-.62,.46]],a.a);
  a.E(-.24,.32,.3,.13,a.d);a.E(-.03,.35,.33,.12,a.c);a.mark(-.12,.33,.24,.09);
  a.limb([[.05,.32],[.18,.1],[.25,-.14]],a.c,.14);a.limb([[.09,.3],[.22,.08],[.29,-.12]],a.cream,.07);
  for(let i=0;i<5;i++)a.fin([[.02+i*.045,.2-i*.11],[-.14+i*.04,.08-i*.11],[.08+i*.045,.08-i*.11]],a.a);
  a.E(.35,-.26,.16,.13,a.c);a.fin([[.24,-.34],[.1,-.52],[.38,-.42]],a.a);
  a.fin([[.42,-.36],[.56,-.5],[.5,-.3]],a.a);
  a.eye(.39,-.29,1);a.mouth(.48,-.2,.07,'line');
  a.L([[.54,-.21],[.63,-.21]],'#ff8ab0',.022);a.cheek(.28,-.16)},
 tsuchinoko(a){a.E(-.05,.24,.42,.24,a.c);a.E(0,.34,.34,.14,a.cream);
  for(let i=0;i<9;i++)a.E(-.36+i*.09,.14+(i%2)*.13,.055,.05,a.ad);
  a.mark(-.08,.2,.3,.17);
  a.P([[.24,.02],[.52,.1],[.58,.24],[.4,.38],[.18,.34]],a.c);
  a.eye(.4,.16,1.05);a.mouth(.52,.27,.07,'smile');a.cheek(.32,.27);
  a.tentacle([[-.42,.3],[-.58,.36+a.wave],[-.62,.24]],a.d,.055);
  a.B(-.34,.44,.18,.05,a.d);a.B(.18,.44,.18,.05,a.d)},
 hornserpent(a){a.E(-.24,.32,.31,.13,a.d);a.E(-.03,.35,.34,.12,a.c);
  for(let i=0;i<5;i++)a.P([[-.34+i*.13,.24],[-.27+i*.13,.36],[-.2+i*.13,.24]],a.a);
  a.limb([[.05,.32],[.18,.1],[.25,-.12]],a.c,.14);a.limb([[.09,.3],[.22,.08],[.29,-.1]],a.cream,.07);
  a.E(.32,-.18,.24,.3,a.a);a.E(.32,-.18,.17,.23,a.ad);
  a.E(.36,-.27,.16,.13,a.c);
  a.P([[.26,-.36],[.2,-.58],[.36,-.42]],a.gold);a.P([[.44,-.38],[.52,-.58],[.54,-.34]],a.gold);
  a.eye(.4,-.3,1);a.mouth(.48,-.21,.07,'line');
  a.L([[.54,-.22],[.63,-.22]],'#ff8ab0',.022);a.cheek(.29,-.17)},
 seaturtle(a){a.fin([[-.3,.18],[-.58,.34+a.flap],[-.34,.38]],a.d);
  a.fin([[.3,.18],[.58,.34-a.flap],[-.34+0.92,.38]],a.d);
  a.E(-.34,.34,.13,.06,a.d);a.E(.34,.34,.13,.06,a.d);
  a.shell(-.04,.02,.4,.27,a.a,a.c);a.mark(-.07,-.03,.26,.17);
  a.B(-.42,.24,.72,.07,a.cream);
  a.E(.45,-.04,.15,.12,a.l);for(let i=0;i<4;i++)a.E(.38+i*.05,-.1+(i%2)*.07,.025,.025,a.ad);
  a.eye(.49,-.07,1);a.mouth(.56,.01,.05,'smile');a.cheek(.41,.03)},
 landturtle(a){[[-.28,a.step],[.24,-a.step]].forEach(([x,o])=>{a.B(x-.07,.24,.14,.18,a.d);
   a.B(x-.09,.4+o,.18,.05,a.ink);for(let i=0;i<3;i++)a.E(x-.06+i*.06,.45+o,.03,.026,a.cream)});
  a.P([[-.42,.24],[-.38,-.08],[-.16,-.34],[.18,-.36],[.4,-.1],[.42,.24]],a.a);
  a.P([[-.34,.2],[-.3,-.06],[-.12,-.27],[.15,-.28],[.32,-.07],[.34,.2]],a.c);
  a.mark(-.02,-.02,.26,.2);
  for(let i=0;i<4;i++)a.L([[-.3+i*.2,.2],[-.24+i*.16,-.24]],'rgba(0,0,0,.28)',.03);
  a.L([[-.36,.02],[.36,.02]],'rgba(0,0,0,.28)',.03);a.B(-.44,.23,.88,.07,a.cream);
  a.E(.48,.02,.13,.11,a.l);a.eye(.52,-.01,1);a.mouth(.58,.07,.05,'smile');a.cheek(.44,.09)},
 rockturtle(a){[[-.28,a.step],[.24,-a.step]].forEach(([x,o])=>{a.B(x-.08,.24,.16,.18,a.d);
   a.B(x-.1,.4+o,.2,.05,a.ink)});
  a.P([[-.48,.26],[-.42,-.06],[-.2,-.3],[.08,-.42],[.34,-.24],[.46,.02],[.44,.26]],a.d);
  a.P([[-.38,.2],[-.32,-.04],[-.14,-.22],[.08,-.32],[.28,-.17],[.36,.02],[.34,.2]],a.c);
  a.mark(-.02,-.02,.26,.2);
  a.crystal(-.24,-.34,.13,.3,a.a,-.35);a.crystal(.08,-.44,.15,.36,a.l,.1);a.crystal(.3,-.3,.12,.26,a.a,.45);
  for(let i=0;i<6;i++)a.E(-.34+i*.13,-.12+(i%2)*.12,.055,.04,a.green);
  a.B(-.48,.25,.92,.07,a.cream);
  a.E(.5,.04,.13,.11,a.l);a.eye(.54,.01,1);a.mouth(.6,.09,.05,'smile');a.cheek(.46,.11)},
 nightwing(a){a.wing([[-.06,-.08],[-.64,-.5-a.flap],[-.5,-.08],[-.6,.14],[-.34,.08],[-.38,.34],[-.08,.18]],a.d,a.a);
  a.wing([[.06,-.08],[.64,-.5-a.flap],[.5,-.08],[.6,.14],[.34,.08],[.38,.34],[.08,.18]],a.d,a.a);
  a.P([[-.08,.2],[0,.48],[.08,.2]],a.d);
  a.E(0,.02,.2,.27,a.c);a.E(0,.12,.12,.16,a.cream);a.mark(0,-.02,.12,.17);
  a.P([[-.15,-.2],[-.22,-.54],[-.02,-.32]],a.c);a.P([[.15,-.2],[.22,-.54],[.02,-.32]],a.c);
  a.P([[-.14,-.27],[-.18,-.45],[-.06,-.31]],a.a);a.P([[.14,-.27],[.18,-.45],[.06,-.31]],a.a);
  a.eyes(0,-.13,.085,1.15);a.mouth(0,-.02,.07,'fang');a.cheek(-.16,-.04);a.cheek(.16,-.04)},
 cavebat(a){a.B(-.42,-.56,.84,.09,a.d);for(let i=0;i<5;i++)a.P([[-.36+i*.18,-.48],[-.3+i*.18,-.38],[-.24+i*.18,-.48]],a.d);
  a.limb([[-.1,-.48],[-.12,-.34]],a.ink,.035);a.limb([[.1,-.48],[.12,-.34]],a.ink,.035);
  a.P([[-.28,-.3],[-.48,.08],[-.34,.38],[-.14,.22]],a.d);
  a.P([[.28,-.3],[.48,.08],[.34,.38],[.14,.22]],a.d);
  a.E(0,.02,.27,.38,a.c);a.E(0,.08,.17,.26,a.cream);a.mark(0,.02,.17,.24);
  a.P([[-.18,.3],[-.26,.54],[-.04,.4]],a.c);a.P([[.18,.3],[.26,.54],[.04,.4]],a.c);
  a.P([[-.16,.36],[-.2,.5],[-.07,.4]],a.a);a.P([[.16,.36],[.2,.5],[.07,.4]],a.a);
  a.eyes(0,.28,.1,1.05);a.mouth(0,.17,.07,'fang');a.cheek(-.18,.2);a.cheek(.18,.2)},
 fruitbat(a){a.wing([[-.08,-.04],[-.58,-.34-a.flap],[-.44,.02],[-.52,.24],[-.28,.14],[-.3,.36],[-.08,.18]],a.d,a.a);
  a.wing([[.08,-.04],[.58,-.34-a.flap],[.44,.02],[.52,.24],[.28,.14],[.3,.36],[.08,.18]],a.d,a.a);
  a.E(0,.04,.22,.27,a.c);a.E(0,.14,.14,.16,a.cream);a.mark(0,0,.13,.17);
  a.P([[-.18,-.18],[-.28,-.5],[-.04,-.32]],a.c);a.P([[.18,-.18],[.28,-.5],[.04,-.32]],a.c);
  a.P([[-.17,-.25],[-.22,-.42],[-.08,-.31]],a.a);a.P([[.17,-.25],[.22,-.42],[.08,-.31]],a.a);
  a.E(0,-.16,.19,.18,a.l);a.P([[-.08,-.08],[0,.02],[.08,-.08]],a.cream);
  a.eyes(0,-.2,.1,1.2);a.B(-.03,-.08,.06,.045,a.pink);a.mouth(0,0,.06,'smile');
  a.E(.28,.3,.13,.13,'#ff8ab0');a.leaf(.34,.18,.16,.08,-.5,a.green);
  a.limb([[.12,.2],[.22,.26]],a.ink,.03);a.cheek(-.17,-.1);a.cheek(.17,-.1)},
 earedopus(a){for(let i=0;i<8;i++){const x=-.31+i*.088;
   a.tentacle([[x,.15],[x+Math.sin(a.fr/11+i*1.3)*.05,.32],[x-Math.sin(a.fr/11+i*1.3)*.06,.47]],i%2?a.d:a.c,.058,true)}
  a.fin([[-.27,-.2],[-.56,-.42-a.flap],[-.42,-.02]],a.a);
  a.fin([[.27,-.2],[.56,-.42-a.flap],[.42,-.02]],a.a);
  a.P([[-.3,.17],[-.33,-.12],[-.17,-.39],[.17,-.39],[.33,-.12],[.3,.17],[.15,.09],[0,.17],[-.15,.09]],a.c);
  a.E(0,-.2,.2,.19,'rgba(255,255,255,.28)');a.mark(0,-.14,.21,.2);
  a.eyes(0,-.12,.13,1.1);a.mouth(0,.02,.05,'o');a.cheek(-.22,-.02);a.cheek(.22,-.02)},
 stripedopus(a){for(let i=0;i<8;i++){const x=-.32+i*.09;
   a.tentacle([[x,.16],[x+Math.sin(a.fr/11+i)*.05,.33],[x-Math.sin(a.fr/11+i)*.06,.48]],i%2?a.a:a.c,.056,true)}
  a.P([[-.34,.18],[-.38,-.16],[-.2,-.44],[.2,-.44],[.38,-.16],[.34,.18],[.17,.09],[0,.18],[-.17,.09]],a.c);
  for(let i=0;i<4;i++)a.B(-.34,-.34+i*.16,.68,.07,a.a);
  a.E(0,-.24,.2,.16,'rgba(255,255,255,.25)');
  a.eyes(0,-.08,.14,1.1);a.mouth(0,.06,.05,'o');a.cheek(-.24,.02);a.cheek(.24,.02)},
 glowopus(a){for(let i=0;i<8;i++){const x=-.31+i*.088;
   a.tentacle([[x,.15],[x+Math.sin(a.fr/11+i*1.3)*.05,.32],[x-Math.sin(a.fr/11+i*1.3)*.06,.47]],i%2?a.d:a.c,.058,true);
   a.glow(x+Math.sin(a.fr/11+i*1.3)*.05,.32,.045,a.a);
   a.glow(x-Math.sin(a.fr/11+i*1.3)*.06,.47,.05,a.gold)}
  a.P([[-.31,.17],[-.35,-.14],[-.18,-.42],[.18,-.42],[.35,-.14],[.31,.17],[.16,.09],[0,.17],[-.16,.09]],a.c);
  a.E(0,-.22,.2,.19,'rgba(255,255,255,.3)');
  for(let i=0;i<7;i++)a.glow(-.24+i*.08,-.3+(i%2)*.12,.045,a.a);
  a.R(0,-.48,.24,.08,a.gold,.032);
  a.eyes(0,-.12,.13,1.1);a.mouth(0,.02,.05,'o');a.cheek(-.22,-.02);a.cheek(.22,-.02)},
 crownseahorse(a){for(let i=0;i<8;i++){const t=i/7*Math.PI*1.75;
   a.E(-.02+Math.cos(t)*.14,.36+Math.sin(t)*.11,.06,.06,i%2?a.a:a.c)}
  a.fin([[-.15,-.02],[-.44,-.18+a.flap],[-.34,.18]],a.a);
  a.E(.02,.17,.18,.21,a.c);a.E(.06,-.07,.17,.21,a.c);
  for(let i=0;i<6;i++)a.B(-.11+i*.012,-.23+i*.12,.32,.028,a.d);
  a.mark(.04,.03,.12,.2);a.E(.11,.09,.1,.16,a.cream);
  for(let i=0;i<5;i++)a.P([[.0+i*.06,-.34],[.03+i*.06,-.56-Math.sin(i/4*Math.PI)*.05],[.06+i*.06,-.34]],a.gold);
  a.B(-.01,-.37,.3,.045,a.gold);
  a.E(.18,-.26,.15,.14,a.c);a.B(.3,-.29,.21,.06,a.c);a.B(.49,-.285,.04,.05,a.ink);
  a.eye(.2,-.29,1);a.cheek(.12,-.16);a.fin([[.23,.03],[.45,-.06+a.flap],[.36,.16]],a.a)},
 leafseahorse(a){for(let i=0;i<8;i++){const t=i/7*Math.PI*1.75;
   a.E(-.02+Math.cos(t)*.14,.36+Math.sin(t)*.11,.055,.055,i%2?a.green:a.c);
   a.leaf(-.02+Math.cos(t)*.18,.36+Math.sin(t)*.1,.1,.07,t,a.green)}
  [[-.24,-.28],[.3,-.34],[-.34,.02],[.36,.08],[-.28,.28],[.3,.3]].forEach(([x,y],i)=>
   a.leaf(x,y,.28,.13,i*.9,a.green));
  a.E(.02,.17,.17,.21,a.c);a.E(.06,-.07,.16,.21,a.c);
  for(let i=0;i<6;i++)a.B(-.1+i*.012,-.23+i*.12,.3,.026,a.d);
  a.mark(.04,.03,.11,.2);a.E(.11,.09,.09,.15,a.cream);
  a.E(.18,-.26,.15,.14,a.c);a.B(.3,-.29,.21,.06,a.c);a.B(.49,-.285,.04,.05,a.ink);
  a.eye(.2,-.29,1);a.cheek(.12,-.16)},
 stripeseahorse(a){for(let i=0;i<8;i++){const t=i/7*Math.PI*1.75;
   a.E(-.02+Math.cos(t)*.14,.36+Math.sin(t)*.11,.06,.06,i%2?a.a:a.c)}
  a.fin([[-.15,-.02],[-.44,-.18+a.flap],[-.34,.18]],a.a);
  a.E(.02,.17,.18,.21,a.c);a.E(.06,-.07,.17,.21,a.c);
  for(let i=0;i<7;i++)a.B(-.12+i*.01,-.26+i*.11,.34,.055,i%2?a.a:a.d);
  a.E(.11,.09,.1,.16,a.cream);
  for(let i=0;i<5;i++)a.P([[.0+i*.06,-.34],[.03+i*.06,-.52-Math.sin(i/4*Math.PI)*.04],[.06+i*.06,-.34]],a.ad);
  a.E(.18,-.26,.15,.14,a.c);a.B(.3,-.29,.21,.06,a.c);a.B(.49,-.285,.04,.05,a.ink);
  a.eye(.2,-.29,1);a.cheek(.12,-.16);a.fin([[.23,.03],[.45,-.06+a.flap],[.36,.16]],a.a)},
 webspider(a){for(let i=0;i<10;i++){const t=i/10*Math.PI*2;
   a.L([[0,-.02],[Math.cos(t)*.62,-.02+Math.sin(t)*.52]],'rgba(230,250,255,.72)',.018)}
  [.18,.32,.46,.58].forEach(rr=>a.R(0,-.02,rr,rr*.84,'rgba(230,250,255,.65)',.016));
  for(let i=0;i<4;i++){const y=-.12+i*.1;
   a.limb([[-.1,y],[-.36,y-.12],[-.52,y+.12]],a.ink,.034);
   a.limb([[.1,y],[.36,y-.12],[.52,y+.12]],a.ink,.034)}
  a.E(-.16,.08,.24,.22,a.d);a.mark(-.18,.06,.16,.16);a.star(-.18,.02,.09,a.a);
  a.E(.16,-.04,.18,.17,a.c);a.eye(.11,-.09,.9);a.eye(.23,-.09,.9);
  a.eye(.05,-.17,.55);a.eye(.29,-.17,.55);a.mouth(.17,.04,.08,'fang');a.cheek(.02,.01);a.cheek(.32,.01)},
 jumpingspider(a){for(let i=0;i<3;i++){const y=.02+i*.11,o=i%2?a.step:-a.step;
   a.limb([[-.14,y],[-.4,y-.08+o],[-.54,y+.16+o]],a.ink,.04);
   a.limb([[.14,y],[.4,y-.08-o],[.54,y+.16-o]],a.ink,.04)}
  a.limb([[-.12,-.08],[-.3,-.34+a.wave],[-.42,-.42]],a.ink,.045);
  a.limb([[.12,-.08],[.3,-.34-a.wave],[.42,-.42]],a.ink,.045);
  a.E(0,.16,.27,.25,a.d);a.mark(0,.14,.19,.18);a.fur(0,.02,.24,.16,a.d,10);
  a.E(0,-.16,.3,.25,a.c);a.fur(0,-.3,.26,.12,a.c,9);
  a.E(-.13,-.18,.11,.13,a.ink);a.E(.13,-.18,.11,.13,a.ink);
  a.B(-.17,-.25,.04,.04,a.white);a.B(.09,-.25,.04,.04,a.white);
  a.eye(-.27,-.24,.65);a.eye(.27,-.24,.65);
  a.E(-.08,.02,.07,.1,a.a);a.E(.08,.02,.07,.1,a.a);a.mouth(0,.08,.07,'fang');
  a.cheek(-.24,-.04);a.cheek(.24,-.04)},
 crabspider(a){for(let i=0;i<4;i++){const y=-.08+i*.11,o=i%2?a.step:-a.step;
   a.limb([[-.2,y],[-.48,y-.1+o],[-.62,y+.12+o]],a.ink,.04);
   a.limb([[.2,y],[.48,y-.1-o],[.62,y+.12-o]],a.ink,.04)}
  a.P([[0,-.34],[.34,-.12],[.4,.2],[.16,.4],[-.16,.4],[-.4,.2],[-.34,-.12]],a.c);
  a.mark(0,.05,.27,.27);a.P([[0,-.2],[.16,.08],[0,.3],[-.16,.08]],a.a);
  a.E(0,-.24,.24,.17,a.d);
  for(let i=0;i<4;i++)a.eye(-.15+i*.1,-.27,.62);
  a.eye(-.1,-.16,.8);a.eye(.1,-.16,.8);a.mouth(0,-.05,.08,'fang');
  a.cheek(-.22,-.08);a.cheek(.22,-.08)},
 moth(a){const f=a.flap*.7;
  a.E(-.32,-.14-f*.3,.3,.24,a.a,-.5);a.E(.32,-.14-f*.3,.3,.24,a.a,.5);
  a.E(-.28,.18+f*.2,.24,.18,a.ad,.35);a.E(.28,.18+f*.2,.24,.18,a.ad,-.35);
  [[-.38,-.2],[.38,-.2],[-.26,.18],[.26,.18]].forEach(([x,y])=>{a.E(x,y,.09,.09,a.cream);a.E(x,y,.045,.045,a.ink)});
  a.mark(-.32,-.12,.19,.16);a.mark(.32,-.12,.19,.16);
  a.E(0,.06,.13,.31,a.c);a.fur(0,-.08,.12,.24,a.c,12);
  for(let i=0;i<4;i++)a.B(-.11,-.08+i*.13,.22,.03,a.d);
  a.E(0,-.3,.14,.14,a.c);
  for(let i=0;i<5;i++){a.limb([[0,-.4],[-.16-i*.035,-.58+i*.025]],a.ink,.022);
   a.limb([[0,-.4],[.16+i*.035,-.58+i*.025]],a.ink,.022)}
  a.eyes(0,-.32,.07,.9);a.mouth(0,-.22,.05,'smile')},
 swallowtail(a){const f=a.flap;
  a.P([[-.04,-.18],[-.52,-.46-f],[-.58,-.12],[-.34,.08],[-.52,.3],[-.58,.52],[-.3,.3],[-.06,.12]],a.a);
  a.P([[.04,-.18],[.52,-.46-f],[.58,-.12],[.34,.08],[.52,.3],[.58,.52],[.3,.3],[.06,.12]],a.a);
  for(let i=0;i<4;i++){a.B(-.48+i*.11,-.34+i*.08,.055,.34,a.ink);
   a.B(.42-i*.11,-.34+i*.08,.055,.34,a.ink)}
  [[-.42,-.28],[.42,-.28],[-.36,.18],[.36,.18]].forEach(([x,y])=>{a.E(x,y,.07,.07,a.cream);a.E(x,y,.035,.035,a.c)});
  a.E(0,.05,.1,.3,a.c);for(let i=0;i<4;i++)a.B(-.085,-.1+i*.13,.17,.028,a.d);
  a.E(0,-.3,.12,.12,a.c);a.antenna(-.04,-.39,-.16,-.17,a.ink);a.antenna(.04,-.39,.16,-.17,a.ink);
  a.eyes(0,-.32,.06,.9);a.mouth(0,-.23,.05,'smile')},
 whitebutterfly(a){const f=a.flap;
  a.E(-.3,-.18-f*.35,.27,.22,a.white,-.45);a.E(.3,-.18-f*.35,.27,.22,a.white,.45);
  a.E(-.27,.16+f*.25,.22,.17,'#eef4ff',.4);a.E(.27,.16+f*.25,.22,.17,'#eef4ff',-.4);
  a.P([[-.52,-.38],[-.34,-.42],[-.38,-.16]],a.ink);a.P([[.52,-.38],[.34,-.42],[.38,-.16]],a.ink);
  a.E(-.34,-.08,.055,.055,a.ink);a.E(.34,-.08,.055,.055,a.ink);
  a.E(-.28,.16,.045,.045,a.ink);a.E(.28,.16,.045,.045,a.ink);
  a.E(0,.05,.09,.29,a.c);for(let i=0;i<4;i++)a.B(-.075,-.1+i*.13,.15,.026,a.d);
  a.E(0,-.3,.11,.11,a.c);a.antenna(-.04,-.38,-.15,-.17,a.ink);a.antenna(.04,-.38,.15,-.17,a.ink);
  a.eyes(0,-.32,.055,.85);a.mouth(0,-.23,.05,'smile')},
 capfungus(a){for(let i=0;i<5;i++)a.limb([[(-.14+i*.07),.34],[(-.23+i*.11),.47]],a.cream,.034);
  a.limb([[-.14,.14],[-.36,.22+a.wave]],a.cream,.05);a.limb([[.14,.14],[.36,.22-a.wave]],a.cream,.05);
  a.E(0,.16,.21,.27,a.cream);a.mark(0,.2,.14,.17);
  a.P([[-.48,-.08],[-.42,-.36],[-.14,-.52],[.18,-.52],[.44,-.34],[.48,-.08],[.28,-.15],[0,-.06],[-.28,-.15]],a.a);
  for(let i=0;i<8;i++)a.B(-.38+i*.105,-.13,.035,.1,'rgba(0,0,0,.28)');
  [[-.3,-.32],[-.05,-.43],[.24,-.34],[-.16,-.2],[.12,-.2],[.36,-.18]].forEach(([x,y])=>a.E(x,y,.06,.045,a.cream));
  a.eyes(0,.08,.08,.95);a.mouth(0,.17,.06,'smile');a.cheek(-.16,.15);a.cheek(.16,.15)},
 sporefungus(a){for(let i=0;i<16;i++){const t=i/16*Math.PI*2+a.fr/44;
   a.glow(Math.cos(t)*.5,-.08+Math.sin(t)*.4,.045,a.a)}
  for(let i=0;i<5;i++)a.limb([[(-.14+i*.07),.34],[(-.23+i*.11),.47]],a.cream,.034);
  a.limb([[-.2,.16],[-.42,.24+a.wave]],a.cream,.05);a.limb([[.2,.16],[.42,.24-a.wave]],a.cream,.05);
  a.E(0,.02,.36,.4,a.c);a.mark(0,.02,.26,.3);
  for(let i=0;i<10;i++)a.E(-.28+(i%5)*.14,-.24+Math.floor(i/5)*.28,.05,.045,a.cream);
  a.P([[-.24,-.34],[0,-.52],[.24,-.34],[.12,-.26],[-.12,-.26]],a.a);
  a.eyes(0,-.08,.12,1);a.mouth(0,.04,.07,'o');a.cheek(-.2,.02);a.cheek(.2,.02)},
 glowfungus(a){for(let i=0;i<5;i++)a.limb([[(-.14+i*.07),.34],[(-.23+i*.11),.47]],a.cream,.034);
  a.limb([[-.13,.15],[-.35,.23+a.wave]],a.cream,.048);a.limb([[.13,.15],[.35,.23-a.wave]],a.cream,.048);
  a.E(0,.17,.2,.26,a.cream);a.mark(0,.2,.13,.16);
  [[-.3,-.18,.2],[.3,-.2,.22],[0,-.36,.3]].forEach(([x,y,r])=>{
   a.P([[x-r,y+.08],[x-r*.8,y-r*.55],[x,y-r*.85],[x+r*.8,y-r*.55],[x+r,y+.08],[x+r*.55,y+.02],[x,y+.1],[x-r*.55,y+.02]],a.a);
   a.glow(x,y-r*.25,r*.42,a.gold)});
  for(let i=0;i<10;i++)a.glow(-.44+((i*31+a.fr)%88)/100,-.04+((i*19)%36)/100,.04,a.gold);
  a.eyes(0,.09,.08,.95);a.mouth(0,.18,.06,'smile');a.cheek(-.16,.16);a.cheek(.16,.16)},
 eyestalk(a){for(let i=0;i<7;i++){const x=-.3+i*.1;
   a.tentacle([[x,.16],[x+Math.sin(a.fr/11+i)*.05,.34],[x-Math.sin(a.fr/11+i)*.04,.48]],i%2?a.d:a.c,.05,true)}
  a.E(0,.02,.32,.3,a.c);a.E(0,-.06,.22,.2,'rgba(255,255,255,.26)');a.mark(0,.02,.22,.21);
  a.stalkEye(-.18,-.2,-.12,-.34,a.c,1.15);a.stalkEye(0,-.26,0,-.36,a.c,1.3);a.stalkEye(.18,-.2,.12,-.34,a.c,1.15);
  a.mouth(0,.13,.08,'o');a.cheek(-.22,.08);a.cheek(.22,.08);
  for(let i=0;i<5;i++)a.glow(-.24+i*.12,-.12+(i%2)*.1,.04,a.a)},
 sucker(a){for(let i=0;i<8;i++){const x=-.34+i*.097;
   a.tentacle([[x,.14],[x+Math.sin(a.fr/11+i*1.2)*.06,.32],[x-Math.sin(a.fr/11+i*1.2)*.07,.48]],i%2?a.d:a.c,.06,true)}
  a.tentacle([[-.28,-.02],[-.52,-.18+a.wave],[-.58,-.38]],a.c,.055,true);
  a.tentacle([[.28,-.02],[.52,-.18-a.wave],[.58,-.38]],a.c,.055,true);
  a.E(0,-.08,.34,.32,a.c);a.E(0,-.16,.23,.21,'rgba(255,255,255,.27)');a.mark(0,-.06,.23,.22);
  for(let i=0;i<6;i++)a.R(-.25+i*.1,-.24+(i%2)*.12,.045,.045,a.cream,.025);
  a.eyes(0,-.1,.14,1.1);a.mouth(0,.04,.06,'o');a.cheek(-.24,.01);a.cheek(.24,.01)},
 glowtentacle(a){for(let i=0;i<7;i++){const x=-.31+i*.103;
   a.tentacle([[x,.12],[x+Math.sin(a.fr/11+i*1.4)*.07,.31],[x-Math.sin(a.fr/11+i*1.4)*.06,.48]],i%2?a.d:a.c,.058,true);
   a.glow(x+Math.sin(a.fr/11+i*1.4)*.07,.31,.05,a.a);
   a.glow(x-Math.sin(a.fr/11+i*1.4)*.06,.48,.06,a.gold)}
  a.tentacle([[-.26,-.04],[-.5,-.2+a.wave],[-.56,-.42]],a.c,.052,true);a.glow(-.57,-.44,.06,a.gold);
  a.tentacle([[.26,-.04],[.5,-.2-a.wave],[.56,-.42]],a.c,.052,true);a.glow(.57,-.44,.06,a.gold);
  a.P([[-.32,.14],[-.36,-.14],[-.18,-.4],[.18,-.4],[.36,-.14],[.32,.14],[.16,.06],[0,.14],[-.16,.06]],a.c);
  a.E(0,-.2,.2,.19,'rgba(255,255,255,.3)');
  for(let i=0;i<7;i++)a.glow(-.24+i*.08,-.3+(i%2)*.13,.05,a.a);
  a.eyes(0,-.1,.13,1.05);a.mouth(0,.03,.06,'o');a.cheek(-.22,0);a.cheek(.22,0)},
 ray(a){const f=a.flap;
  a.tentacle([[0,.2],[.08,.36],[-.02,.52]],a.d,.032);
  a.P([[0,-.34],[-.64,-.08-f],[-.52,.16],[-.2,.3],[0,.24],[.2,.3],[.52,.16],[.64,-.08-f]],a.c);
  a.P([[0,-.26],[-.46,-.04-f*.7],[-.36,.13],[0,.16],[.36,.13],[.46,-.04-f*.7]],a.l);
  a.mark(0,-.02,.34,.18);
  for(let i=0;i<8;i++)a.E(-.42+i*.12,-.08+(i%2)*.13,.04,.035,a.cream);
  a.E(-.14,-.2,.07,.07,a.ink);a.E(.14,-.2,.07,.07,a.ink);
  a.B(-.165,-.235,.025,.025,a.white);a.B(.115,-.235,.025,.025,a.white);
  for(let i=0;i<3;i++){a.L([[-.18,-.02+i*.07],[-.08,.01+i*.07]],a.ink,.02);
   a.L([[.18,-.02+i*.07],[.08,.01+i*.07]],a.ink,.02)}
  a.mouth(0,.12,.07,'smile');a.cheek(-.26,.04);a.cheek(.26,.04)},
 sailwing(a){a.wing([[.02,-.2],[.1,-.62],[.48,-.2],[.18,.04]],a.a,a.ad);
  a.limb([[.02,-.18],[.08,-.6]],a.ink,.032);
  a.wing([[-.08,-.06],[-.56,-.34-a.flap],[-.44,.1],[-.12,.16]],a.d,a.a);
  a.wing([[.1,-.04],[.56,-.3-a.flap],[.46,.14],[.14,.18]],a.c,a.a);
  a.tentacle([[0,.2],[.06,.38],[-.04,.52]],a.c,.034);a.fin([[-.04,.48],[-.18,.58],[.08,.56]],a.a);
  a.E(0,.02,.21,.24,a.c);a.E(0,.11,.13,.14,a.cream);a.mark(0,-.02,.13,.16);
  a.P([[-.12,-.2],[0,-.42],[.12,-.2]],a.gold);
  a.eyes(0,-.12,.085,1);a.mouth(0,-.01,.06,'smile');a.cheek(-.16,-.04);a.cheek(.16,-.04)},
 starmembrane(a){for(let i=0;i<5;i++){const t=-Math.PI/2+i/5*Math.PI*2;
   a.P([[Math.cos(t)*.14,-.02+Math.sin(t)*.14],[Math.cos(t)*.58,-.02+Math.sin(t)*.5],
    [Math.cos(t+.55)*.2,-.02+Math.sin(t+.55)*.2]],i%2?a.a:a.c);
   a.star(Math.cos(t)*.42,-.02+Math.sin(t)*.36,.07,a.gold)}
  a.tentacle([[0,.22],[.06,.4],[-.03,.54]],a.c,.032);a.glow(-.03,.55,.045,a.gold);
  a.E(0,-.02,.27,.27,a.c);a.E(0,-.1,.18,.17,'rgba(255,255,255,.28)');a.mark(0,0,.18,.18);
  a.star(0,-.24,.1,a.gold);a.eyes(0,-.06,.12,1);a.mouth(0,.06,.06,'smile');
  a.cheek(-.19,.02);a.cheek(.19,.02)},
 bigclaw(a){for(let i=0;i<3;i++){const y=.08+i*.11,o=i%2?a.step:-a.step;
   a.limb([[-.3,y],[-.52,y+.08+o],[-.6,y+.25+o]],a.ink,.038);
   a.limb([[.3,y],[.52,y+.08-o],[.6,y+.25-o]],a.ink,.038)}
  a.E(.42,-.24,.23,.27,a.a);a.P([[.34,-.42],[.62,-.62-a.wave],[.58,-.28],[.44,-.34]],a.a);
  a.P([[.5,-.08],[.68,.06+a.wave],[.48,.08]],a.ad);
  a.E(-.44,-.08,.12,.1,a.ad);a.P([[-.52,-.14],[-.64,-.26-a.wave],[-.54,-.04]],a.ad);
  a.E(-.04,.04,.38,.25,a.c);a.E(-.04,-.05,.3,.16,'rgba(255,255,255,.3)');a.mark(-.05,.04,.26,.16);
  for(let i=0;i<5;i++)a.B(-.32+i*.14,-.15,.03,.34,'rgba(0,0,0,.22)');
  a.stalkEye(-.16,-.15,-.05,-.2,a.ink,1);a.stalkEye(.04,-.15,.04,-.2,a.ink,1);
  a.cheek(-.28,.1);a.cheek(.14,.1)},
 smallcrab(a){for(let i=0;i<4;i++){const y=.02+i*.1,o=i%2?a.step:-a.step;
   a.limb([[-.22,y],[-.44,y+.06+o],[-.54,y+.2+o]],a.ink,.032);
   a.limb([[.22,y],[.44,y+.06-o],[.54,y+.2-o]],a.ink,.032)}
  a.E(-.34,-.08,.11,.1,a.a);a.E(.34,-.08,.11,.1,a.a);
  a.P([[-.4,-.14],[-.52,-.28-a.wave],[-.44,-.04]],a.a);
  a.P([[.4,-.14],[.52,-.28-a.wave],[.44,-.04]],a.a);
  a.E(0,.04,.3,.24,a.c);a.E(0,-.04,.22,.14,'rgba(255,255,255,.3)');a.mark(0,.04,.2,.15);
  for(let i=0;i<4;i++)a.B(-.21+i*.14,-.13,.026,.32,'rgba(0,0,0,.2)');
  a.stalkEye(-.09,-.14,-.04,-.18,a.ink,.9);a.stalkEye(.09,-.14,.04,-.18,a.ink,.9);
  a.mouth(0,.12,.06,'smile');a.cheek(-.19,.08);a.cheek(.19,.08)},
 rockcrab(a){for(let i=0;i<3;i++){const y=.08+i*.11,o=i%2?a.step:-a.step;
   a.limb([[-.32,y],[-.54,y+.08+o],[-.62,y+.25+o]],a.ink,.042);
   a.limb([[.32,y],[.54,y+.08-o],[.62,y+.25-o]],a.ink,.042)}
  a.E(-.45,-.12,.16,.14,a.d);a.E(.45,-.12,.16,.14,a.d);
  a.P([[-.53,-.2],[-.68,-.38-a.wave],[-.57,-.13]],a.d);
  a.P([[.53,-.2],[.68,-.38-a.wave],[.57,-.13]],a.d);
  a.P([[-.44,.24],[-.4,-.08],[-.18,-.3],[.14,-.36],[.38,-.18],[.46,.06],[.42,.24]],a.d);
  a.P([[-.36,.18],[-.32,-.05],[-.13,-.22],[.12,-.27],[.3,-.12],[.37,.05],[.34,.18]],a.c);
  a.mark(0,.02,.27,.18);
  a.crystal(-.24,-.32,.12,.28,a.a,-.35);a.crystal(.16,-.4,.13,.32,a.l,.18);
  for(let i=0;i<6;i++)a.E(-.34+i*.13,-.1+(i%2)*.12,.055,.04,a.green);
  a.stalkEye(-.11,-.18,-.05,-.2,a.ink,1);a.stalkEye(.11,-.18,.05,-.2,a.ink,1);
  a.cheek(-.26,.1);a.cheek(.26,.1)}
};
function drawCreaturePixelSource(ctx,sp,frame,w,h,opts){
 opts=opts||{};ensureBodyPlan(sp);
 const parts=sp.parts||{},planId=sp.bodyPlan||'beast',color=sp.color||'#7dff8a',accent=sp.accent||'#ffe28a';
 const fr=frame||0,motion=sp.motion||bodyPlanById(planId).motions[0],genome=sp.genome||{};
 const effScale=clamp(opts.scale||sp.scale||1,.62,1.18);
 const gx=clamp(genome.body||1,.9,1.1),gy=clamp(genome.height||1,.9,1.1);
 /* 専用描画は横[-.68,.68]・縦[-.64,.58]の範囲に収め、動きの振幅分も含めて縮小する */
 const s=Math.min(Math.min(w,h)*.70*effScale,w*.94/(1.50*gx),h*.94/(1.36*gy));
 let bob=Math.sin(fr/9)*s*.022,sway=0;
 if(motion==='hop')bob=-Math.abs(Math.sin(fr/7))*s*.07;
 else if(motion==='swim'){bob=Math.sin(fr/11)*s*.03;sway=Math.sin(fr/13)*s*.035}
 else if(motion==='fly'){bob=Math.sin(fr/8)*s*.045;sway=Math.sin(fr/17)*s*.025}
 else if(motion==='drift'||motion==='hover')bob=Math.sin(fr/18)*s*.04;
 else if(motion==='crawl')bob=Math.abs(Math.sin(fr/6))*s*.01;
 else if(motion==='slither')sway=Math.sin(fr/9)*s*.03;
 else if(motion==='scuttle')sway=Math.sin(fr/7)*s*.022;
 else if(motion==='sway')sway=Math.sin(fr/20)*s*.03;
 else if(motion==='glide')sway=Math.sin(fr/24)*s*.018;
 else if(motion==='sleepy')bob=Math.sin(fr/22)*s*.01;
 const cx=w/2+sway,cy=h/2+s*.03+bob;
 const ink='#101820',cream='#fff8e8',grid=Math.max(2,s/30);
 const X=x=>cx+Math.round(x*gx*s/grid)*grid,Y=y=>cy+Math.round(y*gy*s/grid)*grid;
 const SX=v=>Math.max(grid,Math.round(Math.abs(v)*gx*s/grid)*grid);
 const SY=v=>Math.max(grid,Math.round(Math.abs(v)*gy*s/grid)*grid);
 ctx.clearRect(0,0,w,h);
 if(sp.shiny){
  for(let i=3;i>0;i--)px(ctx,cx-s*.11*i,cy-s*.11*i,s*.22*i,s*.22*i,'rgba(255,226,138,'+(.05+(3-i)*.06)+')');
  const gg=rngFrom('shiny'+(sp.id||sp.name));
  for(let i=0;i<9;i++){const ang=gg.r()*6.28+fr/40,d=s*(.3+gg.r()*.15);
   const sx=cx+Math.cos(ang)*d,sy=cy+Math.sin(ang)*d*.8;
   px(ctx,sx-7,sy-2,14,4,'#ffe28a');px(ctx,sx-2,sy-7,4,14,'#fff3c4')}
 }
 const airy=['fish','bird','jelly','crystal','bat','butterfly','tentacle','manta','octopus','seahorse',
  'deepfish','flyingfish','riverfish','dragonfly','owl','hummingbird','moonjelly','sailjelly','starjelly',
  'squid','quartz','gem','icecrystal','seaserpent','seaturtle','nightwing','cavebat','fruitbat',
  'earedopus','stripedopus','glowopus','crownseahorse','leafseahorse','stripeseahorse','moth','swallowtail',
  'whitebutterfly','eyestalk','sucker','glowtentacle','ray','sailwing','starmembrane'].includes(planId)||motion==='fly';
 const shadowH=Math.max(3,s*.035);px(ctx,cx-s*.3,Math.min(h-shadowH-1,cy+s*.5),s*.6,shadowH,airy?'rgba(0,0,0,.16)':'rgba(0,0,0,.32)');
 const a={fr,c:color,l:shade(color,1.18),d:shade(color,.72),a:accent,al:shade(accent,1.18),ad:shade(accent,.72),
  ink,cream,white:'#ffffff',pink:'#ff8ab0',green:'#35965a',greenD:'#2e7d46',brown:'#7a4a2e',gold:'#ffe28a',
  step:Math.sin(fr/6)*.035,flap:Math.sin(fr/5)*.08,wave:Math.sin(fr/11)*.04,pulse:Math.max(0,Math.sin(fr/16))};
 a.B=(x,y,bw,bh,col,alpha)=>{ctx.globalAlpha=alpha==null?1:alpha;
  px(ctx,X(x),Y(y),SX(bw),SY(bh),col);ctx.globalAlpha=1};
 a.E=(x,y,rx,ry,col,rot)=>{
  if(rot){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(X(x),Y(y),SX(rx),SY(ry),rot,0,Math.PI*2);ctx.fill();return}
  const stepY=Math.max(.025,grid/(gy*s));
  for(let yy=-ry;yy<ry;yy+=stepY){const t=yy/ry,half=rx*Math.sqrt(Math.max(0,1-t*t));
   if(half>.01)a.B(x-half,y+yy,half*2,stepY+.004,col)}};
 a.P=(pts,col)=>{ctx.fillStyle=col;ctx.beginPath();pts.forEach((p,i)=>{
   const x=X(p[0]),y=Y(p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(6,12,20,.42)';ctx.lineWidth=Math.max(1.5,s*.016);ctx.lineJoin='round';ctx.stroke()};
 a.L=(pts,col,width)=>{ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,(width||.035)*s);
  ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  pts.forEach((p,i)=>{const x=X(p[0]),y=Y(p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()};
 a.R=(x,y,rx,ry,col,width)=>{ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,(width||.03)*s);
  ctx.beginPath();ctx.ellipse(X(x),Y(y),SX(rx),SY(ry),0,0,Math.PI*2);ctx.stroke()};
 a.eye=(x,y,scale)=>{
  const k=(scale||1)*clamp(genome.eye||1,.8,1.25),blink=(fr%96)>90;
  if(blink||parts.eyes==='sleepy')a.B(x-.04*k,y,.08*k,.02,ink);
  else if(parts.eyes==='big'){a.B(x-.045*k,y-.06*k,.09*k,.12*k,ink);a.B(x-.02*k,y-.045*k,.03*k,.03*k,'#fff')}
  else if(parts.eyes==='star'){a.B(x-.05*k,y-.013,.1*k,.026,ink);a.B(x-.013,y-.05*k,.026,.1*k,ink)}
  else if(parts.eyes==='wink')a.B(x-.045*k,y-.01,.09*k,.022,ink);
  else if(parts.eyes==='triple'){a.B(x-.033*k,y-.02*k,.066*k,.085*k,ink);
   a.B(x-.013,y-.095*k,.026,.026,ink);a.B(x-.013,y-.038*k,.022,.022,'#fff')}
  else{a.B(x-.031*k,y-.05*k,.062*k,.1*k,ink);a.B(x-.011,y-.036*k,.022,.022,'#fff')}};
 a.eyes=(x,y,gap,k)=>{a.eye(x-gap,y,k);a.eye(x+gap,y,k)};
 a.mouth=(x,y,w2,type)=>{
  if(type==='o')a.E(x,y,w2*.32,w2*.42,ink);
  else if(type==='fang'){a.L([[x-w2/2,y],[x,y+w2*.22],[x+w2/2,y]],ink,.024);
   a.P([[x-w2*.32,y+w2*.08],[x-w2*.18,y+w2*.42],[x-w2*.05,y+w2*.1]],cream);
   a.P([[x+w2*.05,y+w2*.1],[x+w2*.18,y+w2*.42],[x+w2*.32,y+w2*.08]],cream)}
  else if(type==='line')a.B(x-w2/2,y,w2,.02,ink);
  else a.L([[x-w2/2,y],[x,y+w2*.28],[x+w2/2,y]],ink,.024)};
 a.cheek=(x,y)=>a.B(x-.04,y,.08,.045,'rgba(255,138,176,.8)');
 a.mark=(x,y,rx,ry)=>{
  const pat=parts.pattern||'none';if(pat==='none')return;
  const g=rngFrom('pattern:'+(sp.id||sp.name)+':'+pat),density=clamp(genome.pattern||1,.6,1.5);
  ctx.save();ctx.beginPath();ctx.ellipse(X(x),Y(y),SX(rx),SY(ry),0,0,Math.PI*2);ctx.clip();
  ctx.globalAlpha=.5;
  if(pat==='spots'){for(let i=0;i<Math.round(7*density);i++){const ang=g.r()*6.28,d=g.r()*.72;
    a.B(x+Math.cos(ang)*rx*d-.028,y+Math.sin(ang)*ry*d-.028,.056,.056,accent)}}
  else if(pat==='stripes'){const n=Math.max(2,Math.round(3*density));
   for(let i=0;i<n;i++)a.B(x+(i-(n-1)/2)*rx*.42-.024,y-ry,.048,ry*2,accent)}
  else if(pat==='belly')a.E(x,y+ry*.48,rx*.58,ry*.5,cream);
  else if(pat==='crescent'){a.E(x,y,rx*.48,ry*.72,accent);a.E(x+rx*.26,y,rx*.48,ry*.72,color)}
  else if(pat==='diamond')a.P([[x,y-ry*.68],[x+rx*.46,y],[x,y+ry*.68],[x-rx*.46,y]],accent);
  else if(pat==='speckle'){for(let i=0;i<Math.round(22*density);i++){const ang=g.r()*6.28,d=Math.sqrt(g.r())*.88;
    a.B(x+Math.cos(ang)*rx*d-.015,y+Math.sin(ang)*ry*d-.015,.03,.03,accent)}}
  else if(pat==='stars'){a.star(x-rx*.42,y,rx*.22,accent);a.star(x+rx*.34,y+ry*.3,rx*.17,accent)}
  else if(pat==='rings'){for(let i=3;i>0;i--)a.E(x,y,rx*.26*i,ry*.26*i,i%2?accent:color)}
  else if(pat==='checker'){for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2)
    a.B(x-rx*.72+i*rx*.4,y-ry*.58+j*ry*.44,rx*.36,ry*.4,accent)}
  else if(pat==='zigzag'){for(let i=0;i<4;i++)
    a.P([[x-rx*.72+i*rx*.4,y+ry*.24],[x-rx*.52+i*rx*.4,y-ry*.28],[x-rx*.32+i*rx*.4,y+ry*.24]],accent)}
  else if(pat==='heart'){a.E(x-rx*.18,y-ry*.12,rx*.22,ry*.22,accent);
   a.E(x+rx*.18,y-ry*.12,rx*.22,ry*.22,accent);
   a.P([[x-rx*.38,y-ry*.05],[x+rx*.38,y-ry*.05],[x,y+ry*.54]],accent)}
  ctx.restore();ctx.globalAlpha=1};
 a.spots=(list,col,r)=>list.forEach(([x,y])=>a.E(x,y,r||.05,r||.05,col));
 a.stripes=(x,y,rx,ry,n,col)=>{for(let i=0;i<n;i++)a.B(x-rx+i*(2*rx/Math.max(1,n-1))-.022,y-ry,.044,ry*2,col,.62)};
 a.glow=(x,y,r,col)=>{a.B(x-r,y-r,r*2,r*2,col,.18);a.B(x-r*.62,y-r*.62,r*1.24,r*1.24,col,.32);
  a.B(x-r*.3,y-r*.3,r*.6,r*.6,'#fff8e8',.9)};
 a.star=(x,y,r,col)=>{a.B(x-r,y-r*.22,r*2,r*.44,col);a.B(x-r*.22,y-r,r*.44,r*2,col)};
 a.leaf=(x,y,len,wid,ang,col)=>{
  const tip=[x+Math.cos(ang)*len,y+Math.sin(ang)*len];
  const n=[-Math.sin(ang)*wid,Math.cos(ang)*wid];
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X(x),Y(y));
  ctx.quadraticCurveTo(X(x+Math.cos(ang)*len*.45+n[0]),Y(y+Math.sin(ang)*len*.45+n[1]),X(tip[0]),Y(tip[1]));
  ctx.quadraticCurveTo(X(x+Math.cos(ang)*len*.45-n[0]),Y(y+Math.sin(ang)*len*.45-n[1]),X(x),Y(y));
  ctx.fill();ctx.strokeStyle='rgba(6,12,20,.4)';ctx.lineWidth=Math.max(1.5,s*.015);ctx.stroke();
  a.L([[x,y],tip],'rgba(0,0,0,.25)',.016)};
 a.petal=a.leaf;
 a.limb=(pts,col,width)=>{a.L(pts,col,width);
  pts.forEach(p=>a.E(p[0],p[1],(width||.04)*.62,(width||.04)*.62,col))};
 a.tentacle=(pts,col,width,suckers)=>{
  a.L(pts,col,width);
  for(let i=1;i<pts.length;i++){
   const [x0,y0]=pts[i-1],[x1,y1]=pts[i];
   for(let j=1;j<=3;j++){const t=j/4,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
    if(suckers)a.E(x,y,width*.34,width*.34,cream);
    else a.E(x,y,width*.42,width*.42,col)}}};
 a.antenna=(x,y,dx,dy,col)=>{a.L([[x,y],[x+dx*.55,y+dy*.7],[x+dx,y+dy]],col,.028);
  a.E(x+dx,y+dy,.045,.045,accent)};
 a.stalkEye=(x,y,dx,dy,col,k)=>{a.L([[x,y],[x+dx*.55,y+dy*.72],[x+dx,y+dy]],col,.034);
  a.E(x+dx,y+dy,.062*(k||1),.062*(k||1),ink);
  a.B(x+dx-.022,y+dy-.026,.026,.026,'#fff')};
 a.wing=(pts,col,vein)=>{a.P(pts,col);
  for(let i=1;i<pts.length;i++)a.L([pts[0],pts[i]],vein||'rgba(0,0,0,.25)',.016)};
 a.fin=(pts,col)=>{a.P(pts,col);
  for(let i=1;i<pts.length;i++)a.L([pts[0],pts[i]],'rgba(0,0,0,.25)',.016)};
 a.shell=(x,y,rx,ry,col,inner)=>{a.E(x,y,rx,ry,col);a.E(x,y-.015,rx*.84,ry*.82,inner||color);
  ctx.save();ctx.beginPath();ctx.ellipse(X(x),Y(y),SX(rx*.84),SY(ry*.82),0,0,Math.PI*2);ctx.clip();
  for(let i=0;i<4;i++)a.L([[x-rx*.62+i*rx*.42,y+ry*.72],[x-rx*.42+i*rx*.3,y-ry*.72]],'rgba(0,0,0,.28)',.026);
  a.L([[x-rx*.8,y],[x+rx*.8,y]],'rgba(0,0,0,.28)',.026);ctx.restore();
  a.E(x,y-.02,rx*.34,ry*.3,accent)};
 a.spiral=(x,y,r,col)=>{a.E(x,y,r,r,col);a.E(x,y,r*.76,r*.76,shade(col,.76));
  a.E(x,y,r*.54,r*.54,col);a.E(x,y,r*.32,r*.32,shade(col,.82));a.E(x,y,r*.15,r*.15,cream);
  for(let i=0;i<6;i++){const t=i/6*Math.PI*2;
   a.B(x+Math.cos(t)*r*.82-.022,y+Math.sin(t)*r*.82-.022,.044,.044,'rgba(255,255,255,.5)')}};
 a.crystal=(x,y,w2,h2,col,rot)=>{
  const c=Math.cos(rot||0),sn=Math.sin(rot||0);
  const pt=(dx,dy)=>[x+dx*c-dy*sn,y+dx*sn+dy*c];
  a.P([pt(0,-h2/2),pt(w2/2,-h2*.08),pt(w2*.28,h2/2),pt(-w2*.28,h2/2),pt(-w2/2,-h2*.08)],col);
  a.P([pt(0,-h2/2),pt(w2/2,-h2*.08),pt(0,0)],'rgba(255,255,255,.42)');
  a.L([pt(0,-h2/2),pt(0,h2/2)],'rgba(255,255,255,.35)',.016)};
 a.fur=(x,y,rx,ry,col,n)=>{
  for(let i=0;i<(n||10);i++){const t=Math.PI*(.08+.84*i/Math.max(1,(n||10)-1));
   const px0=x+Math.cos(t)*rx,py0=y-Math.sin(t)*ry;
   a.P([[px0-.04,py0+.035],[px0,py0-.055],[px0+.04,py0+.035]],col)}};
 a.scales=(x,y,rx,ry,col)=>{
  ctx.save();ctx.beginPath();ctx.ellipse(X(x),Y(y),SX(rx),SY(ry),0,0,Math.PI*2);ctx.clip();
  ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.5,s*.016);ctx.globalAlpha=.55;
  for(let row=0;row<4;row++)for(let i=0;i<5;i++){
   ctx.beginPath();ctx.arc(X(x-rx*.72+i*rx*.36+(row%2)*rx*.16),Y(y-ry*.55+row*ry*.38),
    SX(rx*.2),0,Math.PI);ctx.stroke()}
  ctx.restore();ctx.globalAlpha=1};
 a.feathers=(x,y,rx,ry,col)=>{
  ctx.save();ctx.beginPath();ctx.ellipse(X(x),Y(y),SX(rx),SY(ry),0,0,Math.PI*2);ctx.clip();
  for(let row=0;row<4;row++)for(let i=0;i<4;i++)
   a.E(x-rx*.62+i*rx*.42+(row%2)*rx*.18,y-ry*.55+row*ry*.38,rx*.24,ry*.2,col);
  ctx.restore()};
 const paint=CREATURE_PAINT[planId]||CREATURE_PAINT.beast;
 paint(a);
 if(sp.shiny){a.B(.36,-.54,.16,.045,'#ffe28a');a.B(.42,-.6,.045,.16,'#ffe28a')}
}
function drawCreature(ctx,sp,frame,w,h,opts){
 /* 専用描画を低解像度でラスタライズし、補間なしで拡大して粗いドットと
    はっきりしたピクセルの輪郭にする。個性や個体差はそのまま残す。 */
 if(typeof document==='undefined'||!document.createElement||Math.min(w,h)<36){
  drawCreaturePixelSource(ctx,sp,frame,w,h,opts);return;
 }
 const pixel=Math.max(2,Math.min(w,h)/72);
 const lowW=Math.max(24,Math.round(w/pixel)),lowH=Math.max(24,Math.round(h/pixel));
 if(lowW>=w&&lowH>=h){drawCreaturePixelSource(ctx,sp,frame,w,h,opts);return}
 const src=document.createElement('canvas');src.width=lowW;src.height=lowH;
 const sctx=src.getContext('2d');sctx.imageSmoothingEnabled=false;
 drawCreaturePixelSource(sctx,sp,frame,lowW,lowH,opts);
 ctx.clearRect(0,0,w,h);ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(src,0,0,w,h);ctx.restore();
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
 ensureBodyPlan(creature);
 ctx.fillText((creature.bodyPlanName||'')+(creature.shiny?' ／ 色違い':''),400,620);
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
let selectedMaterials=[],selectedBaitId=null,selectedTrapType='cage',trapTimer=null;
/* タイトルを開くたびに、地球の仲間から届いた通信をランダムに表示する */
const EARTH_MESSAGE_SENDERS=[
 'アオイ','ミナト','ハル','ソラ','ユイ','レン','ナギ','カイ','リン','ツバサ',
 'Maya','Leo','Nora','Eli','Iris','Jonah','Mina','Theo','Ava','Noah',
 'サクラ','ヒカリ','ダイチ','メイ','Kaito','Sena','Ruth','Owen'
];
const EARTH_MESSAGES=[
 '地球は今日も青いよ。そちらの空はどんな色？',
 '無理はしないで。新しい生物に出会えたら教えてね。',
 'こちらは雨上がり。船の窓からも星が見えますように。',
 '記録、受け取ったよ。名前の付け方がいつも楽しみです。',
 '帰ってきたら、みんなで図鑑を眺めよう。',
 '地球の海は穏やかです。そちらの惑星も静かだといいね。',
 'ごはんは食べた？探索より先に、まず休んでね。',
 '信号は届いているよ。今日も安全な航行を。',
 'こっちでは新しい花が咲いたよ。そちらにも春はある？',
 '未知の生物を見つけたら、慌てずゆっくり近づいてね。',
 '地球の夜空に月が出ているよ。同じ宇宙を見ているね。',
 '船の部屋、にぎやかになってきた？写真が楽しみです。',
 '今日の地球は風が強いです。そちらは穏やかでありますように。',
 '無事の知らせが一番うれしい。焦らず進んでね。',
 'こちらでは朝焼けがきれいでした。良い一日を。',
 '新しい星の話、帰ったらたくさん聞かせて。',
 'Earth is quiet tonight. Hope your ship feels like home.',
 'We received your signal. Take your time out there.',
 'The ocean looked silver this morning. What colors did you find?',
 'No need to rush. Every new creature is worth the wait.',
 'Thinking of you from Earth. Stay curious, stay safe.',
 'Your latest records made everyone smile here.',
 'It is raining softly at home. Hope your sky is clear.',
 'When you return, we will look through the encyclopedia together.',
 'A bright moon is over Earth tonight. Can you see distant light too?',
 'Please rest when you can. The stars will still be there.',
 'We planted new flowers today. Hope you find a gentle planet.',
 'Your signal came through clearly. Good hunting, explorer.',
 'Earth says hello. Tell the creatures we mean no harm.',
 'Home is waiting, but there is no hurry to come back.'
];
function randomEarthMessage(random){
 const pick=typeof random==='function'?random:Math.random;
 const at=list=>list[Math.min(list.length-1,Math.floor(Math.max(0,pick())*list.length))];
 return {sender:at(EARTH_MESSAGE_SENDERS),message:at(EARTH_MESSAGES)};
}
let earthMessage=randomEarthMessage();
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
function toast(msg){
 toastMsg=msg;
 let el=document.querySelector('.toast');
 if(!el){el=document.createElement('div');el.className='toast';document.getElementById('app').appendChild(el)}
 el.textContent=msg;
 setTimeout(()=>{if(toastMsg===msg){toastMsg='';const t=document.querySelector('.toast');if(t)t.remove()}},3200);
}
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
 if(!state.currentPlanet||state.currentPlanet.id!==planet.id){clearBait(state);selectedMaterials=[];selectedBaitId=null;state.eventCycle=(state.eventCycle||0)+1}
 state.currentPlanet=planet;state.areaIndex=0;state.daypart='day';selected=null;sceneCreatures=[];
 ensureBaitState(state,planet);
 const isNew=!state.visited[planet.id];
 registerPlanet(state,planet);
 const newBadges=syncBadges(state);
 screen='planet';modal=null;save();
 AudioSys.startBgm(planet);
 if(isNew)modal={kind:'landing',planet,newBadges};
 render();
 if(!isNew&&newBadges.length)showModal({kind:'badges',badges:newBadges});
 return true;
}
function goAnotherSystem(){
 state.nearbySeed=(+state.nearbySeed||1)+1;
 state.solarSystem=genSolarSystem(state.level,state.nearbySeed);
 state.nearby=state.solarSystem.planets;
 state.currentPlanet=null;state.areaIndex=0;selected=null;sceneCreatures=[];modal=null;clearBait(state);selectedMaterials=[];selectedBaitId=null;
 recordVisitedSystem(state,state.solarSystem.star.systemName);
 const newBadges=syncBadges(state);
 screen='universe';save();render();
 if(newBadges.length)showModal({kind:'badges',badges:newBadges});
}
function visibleSpecies(){
 const p=currentPlanet();if(!p)return[];
 return speciesForArea(p,state.areaIndex,state.daypart,currentEvent(),state.level);
}
function spawnScene(){
 const p=currentPlanet();if(!p){sceneCreatures=[];return}
 const g=rngFrom('spawn:'+p.seed+':'+state.areaIndex+':'+state.daypart+':'+Math.floor(Date.now()/60000));
 sceneCreatures=visibleSpecies().map((sp,i)=>{
  const ev=currentEvent();
  const shiny=g.chance((sp.rarity==='legendary'?.08:.025)+(ev?ev.shinyBonus||0:0));
  const bp=bodyBase(sp.bodyPlan);
  const yBase=(bp==='bird'||bp==='bat'||bp==='butterfly')?54:(bp==='jelly'||bp==='crystal'||bp==='tentacle'||bp==='manta')?58:
   sp.motion==='fly'?58:(bp==='fish'||bp==='octopus'||bp==='seahorse')?78:bp==='amphibian'?74:76;
  return{sp,shiny,x:16.7+i*33.3+g.rf(-0.6,0.6),y:yBase+g.rf(-2,2),phase:g.rf(0,6.28),id:sp.id+'-'+i};
 });
 sceneCreatures.forEach(sc=>registerEncounter(state,p,sc.sp));
 save();
}
function headerHtml(){
 const lv=levelFromXp(state.xp);
 return '<header class="systemStatus"><div class="sysIdentity"><canvas id="headerWindow" width="260" height="72" aria-hidden="true"></canvas>'+
 '<div><div class="logoSmall">PLANET</div><span class="shipPlate">EXPLORER STATION / CONTROL</span></div></div>'+
 '<button class="shipStatusPanel" data-act="shipDetail" aria-label="レベルと船の詳細を見る">'+
 '<span class="sysCell"><span>レベル</span><b>Lv '+state.level+'</b></span>'+
 '<span class="sysCell"><span>経験値</span><b>'+lv.into+' / '+lv.next+'</b></span>'+
 '<span class="sysCell"><span>船の生物</span><b>'+state.creatures.length+'匹</b></span>'+
 '<span class="sysCell"><span>訪れた惑星</span><b>'+visitedPlanetCount(state)+'</b></span>'+
 '<span class="shipXpBar" aria-hidden="true"><i style="width:'+Math.round(lv.into/lv.next*100)+'%"></i></span></button></header>';
}
function earthMessageHtml(){
 return '<section class="sideEarthMessage" aria-label="地球からの通信">'+
 '<div class="earthMessageHead"><span>地球からの通信</span><span>FROM '+esc(earthMessage.sender)+'</span></div>'+
 '<p>'+esc(earthMessage.message)+'</p></section>';
}
function sidePanelHtml(){
 const p=currentPlanet(),system=ensureSystem();
 let cells;
 if(p){const pl=planetWithParams(p),ev=currentEvent();
  cells=[['星系',p.systemName||system.star.systemName],['惑星',p.name],
  ['種別',planetKindName(p)],['エリア',p.areas[state.areaIndex].name],
  ['気候',p.climate],['気温',p.temp+'℃'],['湿度',pl.humidity+'%'],
  ['重力',p.gravity+'G'],['酸素',p.oxygen+'%'],['大気',pl.atmosphere],
  ['時刻',(state.daypart==='day'?'昼':'夜')+'・1日'+pl.dayLength+'h'],
  ['環境',ev?ev.name:'安定',ev?'warn':'ok']];
 }else{
  cells=[['星系',system.star.systemName],['恒星',system.star.name],
  ['恒星タイプ',system.star.short||system.star.label],
  ['現在地',screen==='ship'?roomById(state.room).name:'航行中'],
  ['環境','安定','ok']];
 }
 return '<aside class="statusPanel sideLeft envConsole" aria-label="環境センサー"><div class="panelHead"><span>ENVIRONMENT</span><i class="led ledCyan"></i></div>'+
 '<div class="envScreen"><div class="radar" aria-hidden="true"><i class="radarSweep"></i><i class="radarDot d1"></i><i class="radarDot d2"></i><i class="radarDot d3"></i></div>'+
 '<div class="envCells">'+cells.map(c=>'<div class="envCell"><span>'+esc(c[0])+'</span><b'+(c[2]?' class="'+c[2]+'"':'')+'>'+esc(c[1])+'</b></div>').join('')+'</div></div>'+earthMessageHtml()+'</aside>';
}
function commandHtml(){
 return '<footer class="commandDeck"><nav class="nav" aria-label="機能画面">'+
 [['universe','宇宙'],['planet','惑星'],['ship','宇宙船'],['dex','図鑑'],['settings','設定']].map(x=>
  '<button data-act="nav" data-screen="'+x[0]+'" class="'+(screen===x[0]?'on':'')+'" aria-current="'+(screen===x[0]?'page':'false')+'"><i class="lamp"></i>'+x[1]+'</button>').join('')+'</nav></footer>';
}
function render(){
 const app=document.getElementById('app');if(!app)return;
 if(animId)cancelAnimationFrame(animId);
 let h='';
 if(screen==='title')h='<div class="hull stationShell titleShell"><main class="mainDisplay">'+titleHtml()+'</main></div>';
 else{
  let content='';
  if(screen==='universe')content=universeHtml();
  else if(screen==='planet')content=planetHtml();
  else if(screen==='ship')content=shipHtml();
  else if(screen==='dex')content=dexHtml();
  else if(screen==='settings')content=settingsHtml();
  h='<div class="hull stationShell screen-'+screen+'">'+headerHtml()+
   '<div class="stationGrid">'+sidePanelHtml()+'<main class="mainDisplay">'+content+'</main></div>'+
   commandHtml()+'</div>';
 }
 if(modal)h+=modalHtml();
 if(toastMsg)h+='<div class="toast">'+esc(toastMsg)+'</div>';
 app.innerHTML=h;
 bind();paintCanvases();startAnimation();
}
function titleHtml(){
 return '<div class="title"><canvas id="logoCv" width="900" height="300" aria-label="PLANET"></canvas>'+
 '<section class="earthMessage" aria-label="地球からのメッセージ">'+
 '<div class="earthMessageHead"><span>地球からの通信</span><span>FROM '+esc(earthMessage.sender)+'</span></div>'+
 '<p>'+esc(earthMessage.message)+'</p></section>'+
 '<div class="actions"><button class="primary" data-act="start">'+(state.started?'つづきから':'探索をはじめる')+'</button></div>'+
 '<button class="titleDex" data-act="nav" data-screen="dex">図鑑を見る</button>'+
 '<div class="titleVersion" aria-label="バージョン '+DISPLAY_VERSION+'">v'+DISPLAY_VERSION+'</div></div>';
}
function universeHtml(){
 const system=ensureSystem(),star=system.star;
 const planets=solarLayout(system).map(({planet:p,index:i,x,y})=>{
  const t=typeById(p.typeId),req=planetReqLevel(p),locked=req>state.level;
  const isCurrent=state.currentPlanet&&state.currentPlanet.id===p.id;
  const visited=!isCurrent&&state.visited[p.id];
  const size=78+i*4;
  const nameChars=Array.from(p.name);
  const labelName=nameChars.length>6?nameChars.slice(0,6).join('')+'…':p.name;
  return '<button class="orbitPlanet'+(locked?' locked':'')+(isCurrent?' current':'')+(visited?' visited':'')+'"'+
  ' data-act="planetPreview" data-id="'+p.id+'" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--ps:'+size+'px"'+
  ' aria-label="'+esc(p.name)+'（'+esc(planetKindName(p))+'）">'+
  '<canvas class="orbitPlanetCv" width="160" height="160" data-planet="'+i+'"></canvas>'+
  (isCurrent?'<span class="hereBadge">現在地</span>':'')+
  '<span class="tag'+((y<50&&!isCurrent)?' tagUp':'')+(x<26?' tagLeft':x>74?' tagRight':'')+'">'+esc(labelName)+(visited?'・訪問済み':'')+'</span></button>';
 }).join('');
 return '<section class="panel"><h2>宇宙マップ <span class="systemName">'+esc(star.systemName)+'</span></h2>'+
 '<div class="solarWrap"><canvas id="universeCv" width="920" height="920"></canvas>'+planets+
 '<div class="sunInfo" aria-label="'+esc(star.systemName)+'、中心の恒星は'+esc(star.name)+'、'+esc(star.label)+'">'+
 '<span class="sunId">'+esc(star.name)+'</span>'+
 '<span>'+esc(star.short||star.label)+'</span></div></div>'+
 '<div class="actions"><button data-act="anotherSystem">別の星系へ</button></div></section>';
}
function currentEvent(){
 const p=currentPlanet();if(!p)return null;
 return planetEvent(p,state.areaIndex,state.daypart,state.eventCycle||0);
}
function areaMapPositions(p){
 const g=rngFrom('areamap:'+p.seed+':'+p.typeId);
 const base=[[18,64],[42,34],[66,60],[86,32]];
 return p.areas.map((a,i)=>({x:base[i][0]+g.rf(-3,3),y:base[i][1]+g.rf(-4,4)}));
}
function planetPanelsHtml(p){
 const bait=ensureBaitState(state,p);
 const mats=materialsForArea(p,state.areaIndex);
 const ev=currentEvent();
 let left='<section class="panel capturePanel">';
 if(selected!=null&&sceneCreatures[selected]){
  const sc=sceneCreatures[selected],sp=sc.sp;
  left+='<div class="captureHead"><h3>'+esc(sp.bodyPlanName||'生物')+(sc.shiny?' <span class="shiny">色違い</span>':'')+'</h3>'+
  '<button class="panelClose" data-act="deselectCreature" aria-label="生物の情報を閉じる">閉じる</button></div>'+
  '<div class="captureTop"><canvas class="bigCreature" id="selectedCv" width="300" height="300"></canvas>'+
  '<div class="rows"><div><span>珍しさ</span><b>'+esc(sp.rarityName)+'</b></div>'+
  '<div><span>性格</span><b>'+esc(sp.personality+(sp.temperament?'・'+sp.temperament:''))+'</b></div>'+
  '<div><span>大きさ</span><b>'+esc(sp.size)+'</b></div></div></div>'+
  '<p class="small muted">'+esc(sp.ecology)+'</p>'+
  '<h3>罠を仕掛ける</h3>'+
  '<div class="chips trapChips">'+trapTypes(state.level).map(t=>
   '<button data-act="selectTrap" data-id="'+t.id+'" class="'+(selectedTrapType===t.id?'on':'')+'" title="'+esc(t.desc)+'">'+esc(t.name)+'</button>').join('')+'</div>'+
  '<div class="actions"><button class="primary" data-act="setTrap" '+(selectedBaitId?'':'disabled')+'>餌を置いて罠を仕掛ける</button></div>';
 }else{
  left+='<h3>'+esc(p.areas[state.areaIndex].name)+'</h3>'+
  (ev?'<div class="eventBanner"><b>'+esc(ev.name)+'</b><span>'+esc(ev.desc)+'</span></div>':'');
 }
 left+='</section>';
 const allMats=planetMaterials(p);
 allMats.forEach(m=>{bait.materialDefs[m.id]=m});
 const right='<section class="panel baitPanel"><h3>現地素材（3つまで）</h3>'+
 '<div class="materialGrid">'+allMats.map(m=>{
  const chosen=selectedMaterials.includes(m.id);
  const here=m.areaIndex===state.areaIndex;
  return '<button class="materialPick'+(chosen?' on':'')+'" data-act="toggleMaterial" data-id="'+m.id+'" aria-pressed="'+chosen+'">'+
  '<canvas class="materialIcon" width="72" height="72" data-mat="'+m.id+'"></canvas>'+
  '<span class="grow"><b>'+esc(m.name)+'</b><span class="small muted">'+esc(m.trait)+(ev&&ev.trait===m.trait?' ／ イベント':'')+(here?'':' ／ '+esc(m.areaName))+'</span></span>'+
  '<span class="pickMark">'+(chosen?'選択中':'使う')+'</span></button>';
 }).join('')+'</div>'+
 '<div class="actions"><button class="primary" data-act="makeBait" '+(selectedMaterials.length>=1?'':'disabled')+'>選んだ素材で餌を作る（'+selectedMaterials.length+'）</button></div>'+
 (bait.baits.length?'<h3>作った餌</h3><div class="baitList">'+baitsNewestFirst(bait.baits).map(b=>
  '<button data-act="selectBait" data-id="'+b.id+'" class="'+(selectedBaitId===b.id?'on':'')+'">'+
  esc(b.name)+'<span class="small muted"> '+esc(b.traits.join('・'))+'</span></button>').join('')+'</div>':'')+
 '</section>';
 return left+right;
}
function planetHtml(){
 const p=currentPlanet();
 if(!p)return '<section class="panel"><h2>惑星</h2><p class="muted">宇宙マップから惑星を選ぼう。</p></section>';
 ensureBaitState(state,p);
 if(!sceneCreatures.length)spawnScene();
 const ev=currentEvent();
 const positions=areaMapPositions(p);
 const nodes=p.areas.map((a,i)=>
  '<button class="areaNode'+(i===state.areaIndex?' on':'')+'" data-act="area" data-i="'+i+'" '+
  'style="left:'+positions[i].x+'%;top:'+positions[i].y+'%" aria-label="'+esc(a.name)+'">'+
  '<span class="areaDot"></span><span class="tag">'+esc(a.name)+'</span></button>').join('');
 const creatures=sceneCreatures.map((sc,i)=>
  '<button class="creatureBtn '+(selected===i?'selected':'')+'" data-act="selectCreature" data-i="'+i+'" style="left:'+sc.x+'%;top:'+sc.y+'%" aria-label="'+esc(sc.sp.bodyPlanName||'生物')+(sc.shiny?'（色違い）':'')+'">'+
  '<canvas class="sceneCreature" width="128" height="128" data-i="'+i+'"></canvas></button>').join('');
 return '<div class="planetLayout"><section class="panel planetHero"><div class="planetHeroHead"><h2>'+esc(p.name)+'</h2>'+
 '<span class="muted">'+esc(planetKindName(p))+(p.systemName?' ／ '+esc(p.systemName):'')+'</span>'+
 (ev?'<span class="eventChip">'+esc(ev.name)+'</span>':'')+
 '<span class="heroActions"><button data-act="daypart">'+(state.daypart==='day'?'夜にする':'朝にする')+'</button>'+
 '<button data-act="planetInfo">惑星情報</button></span></div>'+
 '<div class="areaMapWrap"><canvas id="areaMap" width="960" height="300"></canvas>'+nodes+'</div>'+
 '<div class="sceneWrap heroScene"><canvas id="areaScene" width="960" height="540"></canvas>'+creatures+'</div></section>'+
 '<div class="planetSide'+(selected!=null&&sceneCreatures[selected]?' focused':'')+'" id="planetPanels">'+planetPanelsHtml(p)+'</div></div>';
}
function updatePlanetPanels(){
 const p=currentPlanet(),wrap=document.getElementById('planetPanels');
 if(!p||!wrap){render();return}
 document.querySelectorAll('.creatureBtn[data-act="selectCreature"]').forEach((el,i)=>{
  el.classList.toggle('selected',i===selected);
 });
 wrap.classList.toggle('focused',selected!=null&&!!sceneCreatures[selected]);
 wrap.innerHTML=planetPanelsHtml(p);
 bind(wrap);paintSelectedCanvas();paintMaterialIcons(wrap);
}
function updatePlanetSide(){updatePlanetPanels()}
function shipHtml(){
 const room=roomById(state.room);
 const tabs=ROOMS.map(r=>{
  const locked=r.level>state.level;
  return '<button data-act="room" data-room="'+r.id+'" class="'+(state.room===r.id?'on':'')+'" '+(locked?'disabled title="Lv '+r.level+'で解放" aria-label="'+esc(r.name)+'（Lv '+r.level+'で解放）"':'')+'>'+esc(r.name)+(locked?' Lv'+r.level:'')+'</button>';
 }).join('');
 const inRoom=state.creatures.filter(c=>c.room===state.room);
 const btns=inRoom.map((c,i)=>{
  ensureBodyPlan(c);
  const bp=bodyBase(c.bodyPlan);
  const yBase=(bp==='bird'||bp==='bat'||bp==='butterfly')?42:(bp==='jelly'||bp==='crystal'||bp==='tentacle'||bp==='manta')?48:
   c.motion==='fly'?48:(bp==='fish'||bp==='octopus'||bp==='seahorse')?62:(bp==='plant'||bp==='fungus')?80:78;
  const x=14+(i%5)*18+(c.perch||0)*2,y=yBase-Math.floor(i/5)*24;
  return '<button class="creatureBtn" data-act="creatureCard" data-id="'+c.id+'" data-x="'+clamp(x,13,89)+'" data-y="'+clamp(y,30,86)+'" style="left:'+clamp(x,13,89)+'%;top:'+clamp(y,30,86)+'%" aria-label="'+esc(c.name)+'（'+esc(c.bodyPlanName||'')+'）">'+
  '<canvas class="shipCreature" width="128" height="128" data-id="'+c.id+'"></canvas><span class="tag">'+esc(c.name)+'</span></button>';
 }).join('');
 const list=inRoom.length?'<div class="list">'+inRoom.map(c=>
  '<button class="listRow creatureListRow" data-act="creatureCard" data-id="'+c.id+'"><canvas class="thumbCreature" width="140" height="140" data-id="'+c.id+'"></canvas><span class="grow"><b>'+esc(c.name)+'</b> <span class="muted">'+(c.shiny?'色違い':'')+'</span><br>'+
  '<span class="small muted">'+esc(c.bodyPlanName||'')+' ／ '+esc(c.planetName)+'</span></span></button>').join('')+'</div>'
  :'<p class="muted">この部屋にはまだ生物がいない。</p>';
 const nextRoom=ROOMS.find(r=>r.level>state.level);
 return '<section class="panel shipPanel"><h2>宇宙船</h2>'+
 '<div class="roomTabs corridor">'+tabs+'</div>'+
 (nextRoom?'<p class="small muted nextRoomLine">次の部屋: Lv '+nextRoom.level+'で「'+esc(nextRoom.name)+'」が解放</p>':'')+
 '<div class="sceneWrap habitat"><button class="habitatPlate roomTitleBtn" data-act="roomZoom" aria-label="'+esc(room.name)+'を拡大表示">'+esc(room.name)+' ／ HABITAT<span class="roomZoomHint">拡大</span></button>'+
 '<canvas id="roomScene" width="960" height="520"></canvas>'+btns+'</div>'+
 '</section><section class="panel"><h3>船の生物（'+esc(room.name)+'）</h3>'+list+'</section>';
}
function dexHtml(){
 const tabs='<div class="dexTabs"><button data-act="dexTab" data-tab="planets" class="'+(state.dexTab==='planets'?'on':'')+'">惑星図鑑</button>'+
 '<button data-act="dexTab" data-tab="creatures" class="'+(state.dexTab==='creatures'?'on':'')+'">生物図鑑</button></div>';
 if(state.dexTab==='creatures'){
  const all=namedSpeciesDexEntries(state);
  const counts={};all.forEach(e=>{ensureBodyPlan(e.species);
   const plan=LEGACY_BODY_PLANS[e.species.bodyPlan]||e.species.bodyPlan;
   counts[plan]=(counts[plan]||0)+1});
  const filter=state.dexPlanFilter||'all';
  const options='<option value="all"'+(filter==='all'?' selected':'')+'>すべての型（'+all.length+'種）</option>'+
   BODY_PLAN_IDS.filter(id=>counts[id]).map(id=>
    '<option value="'+id+'"'+(filter===id?' selected':'')+'>'+esc(bodyPlanById(id).name)+'（'+counts[id]+'種）</option>').join('');
  const filterHtml='<div class="dexFilter"><label class="small muted">型で絞る<select id="dexPlanFilter" aria-label="生物図鑑を型で絞る">'+options+'</select></label></div>';
  if(!all.length)return tabs+filterHtml+'<section class="panel"><p class="muted">名前をつけた生物がまだいない。</p></section>';
  const entries=filter==='all'?all:all.filter(e=>(LEGACY_BODY_PLANS[e.species.bodyPlan]||e.species.bodyPlan)===filter);
  if(!entries.length)return tabs+filterHtml+'<section class="panel"><p class="muted">この型の生物はまだいない。</p></section>';
  return tabs+filterHtml+'<div class="list dexList">'+entries.map(e=>{
   const sp=e.species;
   return '<button class="listRow dexRow" data-act="dexCreature" data-sp="'+sp.id+'" aria-label="'+esc(sp.name)+'の詳細を見る">'+
   '<canvas class="dexCreature" width="140" height="140" data-sp="'+sp.id+'"></canvas>'+
   '<span class="grow"><b>'+esc(sp.name)+'</b>'+(e.shinySeen?' <span class="shiny">色違い確認</span>':'')+'<br>'+
   '<span class="small muted">'+esc(sp.bodyPlanName||bodyPlanById(sp.bodyPlan).name)+' ／ '+esc(sp.rarityName)+' ／ '+esc(sp.personality)+' ／ 好物 '+FOOD_NAME[sp.favorite]+'</span><br>'+
   '<span class="small muted">'+esc(e.planetName||'')+' ／ 捕獲 '+esc(e.caughtAt)+'</span></span></button>';
  }).join('')+'</div>';
 }
 const entries=Object.values(state.planetDex);
 if(!entries.length)return tabs+'<section class="panel"><p class="muted">まだ訪れた惑星がない。</p></section>';
 return tabs+'<div class="grid">'+entries.map(e=>{
  const p=e.planet,t=typeById(p.typeId);
  return '<div class="cardItem"><canvas class="dexPlanet" width="360" height="260" data-pid="'+p.id+'"></canvas>'+
  '<h3>'+esc(p.name)+'</h3><div class="small muted">'+(p.systemName?esc(p.systemName)+' ／ ':'')+esc(planetKindName(p))+' ／ '+esc(p.climate)+' ／ '+p.temp+'℃</div>'+
  '<div class="chips"><span class="chip">'+p.temp+'℃</span><span class="chip">湿度 '+planetWithParams(p).humidity+'%</span>'+
  '<span class="chip">重力 '+p.gravity+'G</span><span class="chip">衛星 '+planetWithParams(p).moons+'</span></div>'+
  '<div class="small">'+esc(t.desc)+'</div>'+  '</div>';
 }).join('')+'</div>';
}
function settingsHtml(){
 return '<section class="panel"><h2>設定</h2><div class="actions">'+
 '<button data-act="mute">音 '+(state.muted?'OFF':'ON')+'</button>'+
 '<button data-act="export">セーブを書き出す</button>'+
 '</div>'+
 '<h3>セーブの読み込み</h3><textarea id="importText" placeholder="書き出したJSONを貼る"></textarea>'+
 '<div class="actions"><button data-act="import">読み込む</button>'+
 '<label style="flex:1 1 130px"><input type="file" id="importFile" accept=".json,application/json" style="display:none"><button data-act="importFileBtn" type="button">ファイルから読み込む</button></label></div>'+
 '<div id="exportBox"></div>'+
 '<h3>バージョン</h3><p class="small muted">現在のバージョン v'+DISPLAY_VERSION+'</p>'+
 '<div class="actions"><button data-act="forceUpdate">最新版に更新</button></div>'+
 '<p class="small muted">更新しても保存データは消えません。</p>'+
 '<h3>データ削除</h3><p class="small muted">捕まえた生物、図鑑、レベルなど、すべてのデータを削除します。</p>'+
 '<div class="actions"><button class="danger" data-act="deleteData">データを削除する</button></div></section>';
}
function planetModalActions(m,p,t){
 if(m.kind!=='planetPreview')
  return '<div class="actions"><button class="primary" data-act="closeModal">探索する</button></div>';
 const check=canTravelTo(state,p);
 let main;
 if(check.ok)main='<button class="primary" data-act="travelSystem" data-id="'+p.id+'">この惑星へ行く</button>';
 else if(check.current)main='<button class="primary" data-act="closeModal">現在地（探索に戻る）</button>';
 else main='<button disabled>'+esc(check.reason)+'</button>';
 return '<div class="rows"><div><span>必要レベル</span><b>'+planetReqLevel(p)+(check.locked?'（未到達）':'')+'</b></div>'+
 '<div><span>軌道</span><b>内側から '+(p.distance||((p.orbitIndex||0)+1))+' 番目</b></div></div>'+
 '<div class="actions">'+main+'<button data-act="closeModal">閉じる</button></div>';
}

function badgeIconHtml(b,earned){
 const main=earned?b.color:'#334155',dark=earned?'#8a5a12':'#1e293b',
  light=earned?'#fff3c4':'#64748b',ribbon=earned?'#315f9e':'#263449',
  ribbon2=earned?'#7c2d4e':'#1c2738';
 let emblem='';
 if(b.icon==='planet')emblem='<rect x="17" y="13" width="14" height="4" fill="'+dark+'"/><rect x="14" y="17" width="20" height="12" fill="'+main+'"/><rect x="17" y="29" width="14" height="4" fill="'+dark+'"/><rect x="10" y="24" width="28" height="3" fill="'+light+'"/><rect x="20" y="19" width="5" height="5" fill="'+light+'"/>';
 else if(b.icon==='creature')emblem='<rect x="15" y="11" width="4" height="7" fill="'+dark+'"/><rect x="29" y="11" width="4" height="7" fill="'+dark+'"/><rect x="14" y="16" width="20" height="16" fill="'+main+'"/><rect x="18" y="21" width="4" height="5" fill="#07101f"/><rect x="27" y="21" width="4" height="5" fill="#07101f"/><rect x="21" y="28" width="7" height="3" fill="'+light+'"/>';
 else if(b.icon==='sparkle')emblem='<rect x="21" y="10" width="6" height="26" fill="'+main+'"/><rect x="11" y="20" width="26" height="6" fill="'+main+'"/><rect x="18" y="17" width="12" height="12" fill="'+light+'"/><rect x="34" y="11" width="4" height="4" fill="'+light+'"/><rect x="10" y="32" width="4" height="4" fill="'+light+'"/>';
 else emblem='<rect x="19" y="18" width="10" height="10" fill="'+main+'"/><rect x="10" y="14" width="5" height="4" fill="'+light+'"/><rect x="33" y="28" width="5" height="4" fill="'+light+'"/><rect x="13" y="30" width="22" height="3" fill="'+dark+'"/><rect x="13" y="13" width="22" height="3" fill="'+dark+'"/><rect x="10" y="16" width="3" height="14" fill="'+dark+'"/><rect x="35" y="16" width="3" height="14" fill="'+dark+'"/>';
 return '<svg class="badgeIcon" viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true">'+
 '<polygon points="15,2 22,2 24,14 17,14" fill="'+ribbon+'"/><polygon points="26,2 33,2 31,14 24,14" fill="'+ribbon2+'"/>'+
 '<rect x="15" y="8" width="18" height="4" fill="'+dark+'"/><rect x="11" y="12" width="26" height="4" fill="'+dark+'"/>'+
 '<rect x="8" y="16" width="32" height="20" fill="'+dark+'"/><rect x="11" y="36" width="26" height="4" fill="'+dark+'"/>'+
 '<rect x="15" y="40" width="18" height="4" fill="'+dark+'"/><rect x="11" y="14" width="26" height="24" fill="'+(earned?'#172a42':'#0b1626')+'"/>'+
 emblem+'</svg>';
}
function badgeAwardHtml(badges){
 if(!badges||!badges.length)return'';
 return '<div class="badgeAward"><h3>バッジ獲得</h3><div class="badgeAwardList">'+
 badges.map(b=>'<span>'+badgeIconHtml(b,true)+'<b>'+esc(b.name)+'</b></span>').join('')+'</div></div>';
}
function badgeGridHtml(){
 const list=badgeProgress(state);
 const special=list.filter(b=>b.category!=='plan');
 const plans=list.filter(b=>b.category==='plan');
 const earnedCount=list.filter(b=>b.earned).length;
 const item=(b,label)=>'<div class="badgeItem'+(b.earned?' earned':' locked')+'" title="'+esc(b.condition)+'">'+
  badgeIconHtml(b,b.earned)+'<b>'+esc(label)+'</b>'+
  '<span>'+b.value+'/'+b.target+'</span></div>';
 return '<div class="badgeSection"><div class="badgeHead"><h3>バッジ</h3><span>獲得 '+earnedCount+' / '+list.length+'</span></div>'+
 '<div class="badgeGrid badgeSpecialGrid">'+special.map(b=>
  item(b,b.category==='level'?'Lv'+b.target:'惑星'+b.target)).join('')+'</div>'+
 '<div class="badgeSubHead">体型バッジ（各型15種で獲得）</div>'+
 '<div class="badgeGrid">'+plans.map(b=>item(b,b.name.replace(/型$/,''))).join('')+
 '</div></div>';
}
function modalHtml(){
 const m=modal;if(!m)return'';
 if(m.kind==='landing'||m.kind==='planetInfo'||m.kind==='planetPreview'){
  const p=m.planet,t=typeById(p.typeId);
  return '<div class="modal"><div class="modalCard planetModalCard '+m.kind+'Card'+(m.kind==='planetPreview'?' planetPreviewCard':'')+'"><canvas id="landingCv" width="560" height="380"></canvas>'+
  '<h2>'+esc(p.name)+'</h2><div class="muted">'+esc(planetKindName(p))+'</div>'+
  '<div class="rows">'+(p.systemName?'<div><span>星系</span><b>'+esc(p.systemName)+(p.starName?'（'+esc(p.starName)+'）':'')+'</b></div>':'')+
  '<div><span>気候</span><b>'+esc(p.climate)+'</b></div>'+
  '<div><span>気温</span><b>'+p.temp+'℃</b></div><div><span>酸素</span><b>'+p.oxygen+'%</b></div>'+
  '<div><span>重力</span><b>'+p.gravity+'G</b></div><div><span>湿度</span><b>'+planetWithParams(p).humidity+'%</b></div>'+
  '<div><span>大気</span><b>'+esc(planetWithParams(p).atmosphere)+'</b></div>'+
  '<div><span>1日の長さ</span><b>'+planetWithParams(p).dayLength+'時間</b></div>'+
  '<div><span>衛星</span><b>'+planetWithParams(p).moons+(planetWithParams(p).ring?' ／ 環あり':'')+'</b></div>'+
  '<div><span>生物の傾向</span><b>'+esc(planetWithParams(p).tendency)+'</b></div>'+
  '<div><span>エリア</span><b>'+p.areas.map(a=>esc(a.name)).join('・')+'</b></div>'+
  '<div><span>特徴</span><b>'+esc(p.feature)+'</b></div></div>'+
  '<p class="small">'+esc(t.desc)+'</p>'+badgeAwardHtml(m.newBadges)+planetModalActions(m,p,t)+'</div></div>';
 }
 if(m.kind==='name'){
  return '<div class="modal"><div class="modalCard nameModalCard"><canvas id="nameCv" width="320" height="320"></canvas>'+
  '<h2>捕まえた</h2><div class="muted">'+esc(m.sp.bodyPlanName||'')+'</div>'+(m.individual.shiny?'<p class="shiny">色違い</p>':'')+
  '<input class="nameInput" id="nameInput" maxlength="16" value="" placeholder="名前をつける（空欄なら未命名）">'+
  '<div class="actions"><button class="primary" data-act="confirmName">名前を決める</button></div></div></div>';
 }
 if(m.kind==='level'){
  const details=(m.unlockDetails&&m.unlockDetails.length)?m.unlockDetails:[unlocksForLevel(state.level)];
  const rows=details.map(u=>
   (u.planets.length?'<div><span>行ける惑星</span><b>'+esc(unlockPlanetSummary(u))+'</b></div>':'')+
   (u.rooms.length?'<div><span>船の部屋</span><b>'+u.rooms.map(r=>esc(r.name)).join('・')+'</b></div>':'')+
   (u.traps.length?'<div><span>罠</span><b>'+u.traps.map(t=>esc(t.name)).join('・')+'</b></div>':'')
  ).join('');
  const next=nextUnlock(state.level);
  return '<div class="modal"><div class="modalCard levelModalCard"><h2>レベル '+state.level+'</h2>'+
  '<div class="rows unlockRows">'+rows+'</div>'+
  (next?'<p class="small muted">次は Lv '+next.level+'：'+esc(unlockLabels(next).join('、'))+'</p>'
       :'<p class="small muted">惑星と部屋は全て解放された。</p>')+badgeAwardHtml(m.newBadges)+
  '<div class="actions"><button class="primary" data-act="closeModal">つづける</button></div></div></div>';
 }
 if(m.kind==='trap'){
  return '<div class="modal"><div class="modalCard trapCard"><canvas id="trapCv" width="640" height="400"></canvas>'+
  '<h2>'+esc(m.trap.name)+'を仕掛けた</h2><p class="small muted">'+esc(m.bait.name)+'</p>'+
  '<p id="trapStatus">様子を見ている…</p></div></div>';
 }
 if(m.kind==='trapResult'){
  return '<div class="modal"><div class="modalCard trapResultCard"><canvas id="trapCv" width="640" height="400"></canvas>'+
  '<h2>'+esc(m.message||(m.outcome==='badTrap'?BAD_TRAP_MESSAGE:m.outcome==='noBite'?'寄ってこなかった':'反応なし'))+'</h2><p>'+esc(m.reason)+'</p>'+
  '<div class="actions"><button class="primary" data-act="closeModal">つづける</button></div></div></div>';
 }
 if(m.kind==='shipDetail'){
  const lv=levelFromXp(state.xp),next=nextUnlock(state.level),xpLeft=xpToNextLevel(state);
  const metrics=badgeMetrics(state);
  const shinyCount=state.creatures.filter(c=>c.shiny).length;
  const nextRows=next?
   '<div><span>次のレベル</span><b>Lv '+next.level+'（あと '+xpLeft+' XP）</b></div>'+
   (next.planets.length?'<div><span>行ける惑星</span><b>'+esc(unlockPlanetSummary(next))+'</b></div>':'')+
   (next.rooms.length?'<div><span>船の部屋</span><b>'+next.rooms.map(r=>esc(r.name)).join('・')+'</b></div>':'')+
   (next.traps.length?'<div><span>罠</span><b>'+next.traps.map(t=>esc(t.name)).join('・')+'</b></div>':'')
   :'<div><span>次のレベル</span><b class="ok">惑星と部屋は全解放</b></div>';
  return '<div class="modal"><div class="modalCard shipDetailCard"><h2>探索者と船</h2>'+
  '<div class="rows shipSummaryRows"><div><span>レベル</span><b>Lv '+state.level+'</b></div>'+
  '<div><span>経験値</span><b>'+lv.into+' / '+lv.next+'（合計 '+state.xp+'）</b></div>'+
  '<div><span>生物図鑑</span><b>'+metrics.species+'種</b></div>'+
  '<div><span>惑星図鑑</span><b>'+Object.keys(state.planetDex).length+'惑星</b></div>'+
  '<div><span>船の生物</span><b>'+state.creatures.length+'匹'+(shinyCount?'（色違い '+shinyCount+'匹）':'')+'</b></div>'+
  '<div><span>訪れた惑星</span><b>'+metrics.planets+'</b></div>'+
  '<div><span>訪れた星系</span><b>'+metrics.systems+'</b></div>'+
  '<div><span>色違いの種</span><b>'+metrics.shiny+'</b></div></div>'+
  '<div class="nextUnlockBox"><h3>次のレベルで得られるもの</h3><div class="rows nextUnlockRows">'+nextRows+'</div></div>'+
  badgeGridHtml()+
  '<div class="actions"><button class="primary" data-act="closeModal">閉じる</button></div></div></div>';
 }
 if(m.kind==='deleteData'){
  return '<div class="modal"><div class="modalCard deleteDataCard"><h2>データを削除しますか</h2>'+
  '<p>捕まえた生物、図鑑、レベルなど、すべてのデータが消えます。この操作は取り消せません。</p>'+
  '<div class="actions"><button data-act="closeModal">やめる</button>'+
  '<button class="danger" data-act="confirmDeleteData">削除する</button></div></div></div>';
 }
 if(m.kind==='badges'){
  return '<div class="modal"><div class="modalCard badgeModalCard"><h2>バッジ獲得</h2>'+
  '<div class="badgeAwardList large">'+(m.badges||[]).map(b=>
   '<span>'+badgeIconHtml(b,true)+'<b>'+esc(b.name)+'</b><small>'+esc(b.condition||'')+'</small></span>').join('')+'</div>'+
  '<div class="actions"><button class="primary" data-act="closeModal">つづける</button></div></div></div>';
 }
 if(m.kind==='roomZoom'){
  const room=roomById(state.room);
  const inRoom=state.creatures.filter(c=>c.room===state.room);
  return '<div class="modal"><div class="modalCard roomZoomCard"><h2>'+esc(room.name)+'</h2>'+
  '<canvas id="roomZoomCv" width="1200" height="680"></canvas>'+
  '<div class="actions roomZoomActions"><button data-act="closeModal">戻る</button>'+
  '<button class="primary" data-act="saveRoomImage">写真を撮る（'+inRoom.length+'匹）</button></div></div></div>';
 }
 if(m.kind==='dexCreature'){
  const e=state.speciesDex[m.spId];if(!e||!e.species)return'';
  const sp=e.species;ensureBodyPlan(sp);
  const owned=state.creatures.find(c=>c.speciesId===sp.id);
  return '<div class="modal"><div class="modalCard creatureCard dexCreatureCard"><canvas id="dexCardCv" width="640" height="440"></canvas>'+
  '<h2>'+esc(sp.name)+(e.shinySeen?' <span class="shiny">色違い確認</span>':'')+'</h2>'+
  '<div class="muted">'+esc(sp.bodyPlanName||bodyPlanById(sp.bodyPlan).name)+' ／ '+esc(sp.rarityName)+'</div>'+
  '<div class="rows"><div><span>体型</span><b>'+esc(sp.bodyPlanName||bodyPlanById(sp.bodyPlan).name)+'</b></div>'+
  '<div><span>性格</span><b>'+esc(sp.personality+(sp.temperament?'・'+sp.temperament:''))+'</b></div>'+
  '<div><span>好物</span><b>'+FOOD_NAME[sp.favorite]+'</b></div>'+
  '<div><span>大きさ</span><b>'+esc(sp.size)+'</b></div>'+
  (owned?'<div><span>部屋</span><b>'+esc(roomById(owned.room).name)+'</b></div>':'')+
  '<div><span>捕まえた場所</span><b>'+esc(e.planetName||'')+(e.areaName?'・'+esc(e.areaName):'')+'</b></div>'+
  '<div><span>捕獲日</span><b>'+esc(e.caughtAt)+'</b></div></div>'+
  '<p class="small muted creatureEcology">'+esc(sp.ecology||'')+'</p>'+
  '<div class="actions">'+(owned?'<button data-act="creatureCard" data-id="'+owned.id+'">船の生物を見る</button>':'')+
  '<button class="primary" data-act="closeModal">閉じる</button></div></div></div>';
 }
 if(m.kind==='creature'){
  const c=state.creatures.find(x=>x.id===m.id);if(!c)return'';
  const roomOptions=ROOMS.map(r=>'<option value="'+r.id+'" '+(c.room===r.id?'selected':'')+(r.level>state.level?' disabled':'')+'>'+esc(r.name)+(r.level>state.level?' Lv'+r.level:'')+'</option>').join('');
  return '<div class="modal"><div class="modalCard creatureCard"><canvas id="cardCv" width="640" height="440"></canvas>'+
  '<h2>'+esc(c.name)+(c.shiny?' <span class="shiny">色違い</span>':'')+'</h2><div class="muted">'+esc(c.bodyPlanName||'')+' ／ '+esc(c.rarityName)+'</div>'+
  '<div class="rows"><div><span>体型</span><b>'+esc(c.bodyPlanName||bodyPlanById(c.bodyPlan).name)+'</b></div>'+
  '<div><span>性格</span><b>'+esc(c.personality+(c.temperament?'・'+c.temperament:''))+'</b></div>'+
  '<div><span>好物</span><b>'+FOOD_NAME[c.favorite]+'</b></div>'+
  '<div><span>大きさ</span><b>'+esc(c.size)+'（個体差 '+Math.round((c.scale||1)*100)+'%）</b></div>'+
  (c.trait?'<div><span>特徴</span><b>'+esc(c.trait)+'</b></div>':'')+
  (c.voice?'<div><span>鳴き声</span><b>「'+esc(c.voice.label)+'」</b></div>':'')+
  '<div><span>部屋</span><b>'+esc(roomById(c.room).name)+'</b></div>'+
  '<div><span>捕まえた場所</span><b>'+esc(c.planetName)+(c.areaName?'・'+esc(c.areaName):'')+'</b></div>'+
  '<div><span>捕獲日</span><b>'+esc(c.caughtAt)+'</b></div></div>'+
  '<p class="small muted creatureEcology">'+esc(c.ecology)+'</p>'+
  '<div class="creatureEdit"><label class="small muted">名前<input id="renameInput" maxlength="16" value="'+esc(c.name)+'"></label>'+
  '<label class="small muted">部屋<select id="roomSelect">'+roomOptions+'</select></label>'+
  '<label class="small muted">配置<select id="perchSelect">'+[0,1,2].map(i=>'<option value="'+i+'" '+(c.perch===i?'selected':'')+'>'+['左','中央','右'][i]+'</option>').join('')+'</select></label></div>'+
  '<div class="actions creatureActions"><button class="primary" data-act="saveCreature" data-id="'+c.id+'">保存</button>'+
  '<button data-act="shareCreature" data-id="'+c.id+'">画像を共有</button>'+
  '<button data-act="release" data-id="'+c.id+'">惑星へ帰す</button>'+
  '<button data-act="closeModal">閉じる</button></div></div></div>';
 }
 return'';
}

function drawTrapScene(ctx,m,frame,w,h){
 const p=currentPlanet(),ev=currentEvent();
 if(p)ctx.drawImage(cachedCanvas('trapbg:'+p.seed+':'+state.areaIndex+':'+state.daypart+':'+(ev?ev.id:''),w,h,
  cctx=>drawScene(cctx,p,state.areaIndex,state.daypart,w,h,null,ev?ev.id:null)),0,0);
 else px(ctx,0,0,w,h,'#07101f');
 const elapsed=m.startedAt?Math.min(1,(performance.now()-m.startedAt)/1400):1;
 const ease=1-Math.pow(1-elapsed,3);
 let cx=90;
 if(m.outcome==='capture')cx=90+ease*250;
 else if(m.outcome==='badTrap')cx=90+Math.sin(Math.min(1,elapsed)*Math.PI)*215;
 else if(m.outcome==='noBite')cx=90+Math.sin(Math.min(1,elapsed)*Math.PI)*80;
 /* 罠 */
 const tx=w-210,ty=h-150;
 px(ctx,tx,ty,150,12,'#33517a');px(ctx,tx,ty+104,150,12,'#33517a');
 for(let i=0;i<6;i++)px(ctx,tx+i*28,ty,8,116,'#5f86ad');
 if(m.trap.id==='pitfall'){px(ctx,tx-16,ty+112,182,18,'#1a1208')}
 if(m.trap.id==='net'||m.trap.id==='float'){
  ctx.strokeStyle='rgba(220,250,255,.8)';ctx.lineWidth=3;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(tx+i*36,ty-34);ctx.lineTo(tx+150-i*20,ty+110);ctx.stroke()}
 }
 /* 餌 */
 const mat={name:m.bait.materialNames[0],trait:m.bait.traits[0],color:'#ffe28a'};
 const icon=document.createElement('canvas');icon.width=72;icon.height=72;
 drawMaterialIcon(icon.getContext('2d'),mat,72,72);
 ctx.drawImage(icon,tx+42,ty+42,64,64);
 /* 生物 */
 const tmp=document.createElement('canvas');tmp.width=220;tmp.height=220;
 drawCreature(tmp.getContext('2d'),Object.assign({},m.sp,{shiny:m.shiny,
  color:m.shiny?shiftColor(m.sp.color):m.sp.color,accent:m.shiny?shiftColor(m.sp.accent):m.sp.accent}),frame,220,220,{});
 ctx.drawImage(tmp,cx,h-250);
 if((m.outcome==='capture'||m.outcome==='badTrap')&&elapsed>.35){
  for(let i=0;i<6;i++){const x=cx+170+Math.sin(frame/9+i)*18,y=h-250+Math.cos(frame/11+i*2)*22;
   px(ctx,x,y,12,4,'#ffe28a');px(ctx,x+4,y-4,4,12,'#fff3c4')}
 }
 const status=document.getElementById('trapStatus');
 if(status)status.textContent=m.outcome==='noBite'?(elapsed<.5?'様子を見ている…':(m.message||'寄ってこなかった')+'…'):
  elapsed<.45?'匂いに気づいた':
  m.outcome==='badTrap'&&elapsed>.8?BAD_TRAP_MESSAGE+'…':'寄ってくる…';
}
function drawCardScene(ctx,c,frame,w,h){
 ensureBodyPlan(c);
 ctx.drawImage(cachedCanvas('cardRoom:'+c.room+':'+w+'x'+h,w,h,
  cctx=>drawScene(cctx,null,0,'day',w,h,c.room)),0,0);
 const tmp=document.createElement('canvas');tmp.width=320;tmp.height=320;
 drawCreature(tmp.getContext('2d'),c,frame,320,320,{});
 ctx.drawImage(tmp,w/2-190,h-392,380,380);
}
function drawSolarSystem(ctx,system,w,h){
 const cx=w/2,cy=h/2,star=system.star;
 px(ctx,0,0,w,h,'#02040c');drawStars(ctx,w,h,'system'+system.seed,170);
 /* 軌道の輪 */
 solarLayout(system).forEach(({radius})=>{
  ctx.strokeStyle='rgba(95,150,200,.42)';ctx.lineWidth=2;ctx.setLineDash([7,7]);
  ctx.beginPath();ctx.arc(cx,cy,radius*w,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 });
 /* 中心の恒星をピクセルで描画。恒星名等の文字はHTML側で中心に重ねる */
 const g=rngFrom('sun:'+system.seed),r=star.radius||88,cell=6;
 for(let yy=-r*2;yy<r*2;yy+=8)for(let xx=-r*2;xx<r*2;xx+=8){const d=Math.hypot(xx,yy);if(d>r&&d<r*2&&((xx+yy)/8)%3===0)px(ctx,cx+xx,cy+yy,5,5,star.glow)}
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
/* 静的な絵はキャッシュし、タップ時の再描画を軽くする */
const canvasCache=new Map();
function cachedCanvas(key,w,h,draw){
 let cv=canvasCache.get(key);
 if(cv)return cv;
 cv=document.createElement('canvas');cv.width=w;cv.height=h;
 draw(cv.getContext('2d'));
 canvasCache.set(key,cv);
 if(canvasCache.size>90)canvasCache.delete(canvasCache.keys().next().value);
 return cv;
}
function paintSelectedCanvas(){
 const sel=document.getElementById('selectedCv');
 if(sel&&selected!=null&&sceneCreatures[selected]){const sc=sceneCreatures[selected];
  drawCreature(sel.getContext('2d'),Object.assign({},sc.sp,{shiny:sc.shiny,color:sc.shiny?shiftColor(sc.sp.color):sc.sp.color,accent:sc.shiny?shiftColor(sc.sp.accent):sc.sp.accent}),animFrame,300,300,{})}
}
function paintModalCanvases(){
 const landing=document.getElementById('landingCv');
 if(landing&&modal&&modal.planet){
  const pl=modal.planet;
  landing.getContext('2d').drawImage(cachedCanvas('landing:'+pl.id,560,380,ctx=>drawPlanetArt(ctx,pl,560,380)),0,0);
 }
 const nameCv=document.getElementById('nameCv');
 if(nameCv&&modal&&modal.individual)drawCreature(nameCv.getContext('2d'),modal.individual,24,320,320,{});
 const card=document.getElementById('cardCv');
 if(card&&modal&&modal.id){const c=state.creatures.find(x=>x.id===modal.id);if(c)drawCardScene(card.getContext('2d'),c,animFrame,640,440)}
 const dexCard=document.getElementById('dexCardCv');
 if(dexCard&&modal&&modal.kind==='dexCreature'){const e=state.speciesDex[modal.spId];
  if(e){const owned=state.creatures.find(c=>c.speciesId===e.species.id);
   drawCardScene(dexCard.getContext('2d'),owned||e.species,animFrame,640,440)}}
 const roomZoom=document.getElementById('roomZoomCv');
 if(roomZoom&&modal&&modal.kind==='roomZoom'){
  roomZoom.getContext('2d').drawImage(
   makeRoomImage(state.room,state.creatures.filter(c=>c.room===state.room),animFrame),0,0)}
 const trapCv=document.getElementById('trapCv');
 if(trapCv&&modal&&(modal.kind==='trap'||modal.kind==='trapResult'))drawTrapScene(trapCv.getContext('2d'),modal,animFrame,640,400);
}
function showModal(m){
 modal=m;
 const old=document.querySelector('.modal');if(old)old.remove();
 const app=document.getElementById('app');if(!app)return;
 app.insertAdjacentHTML('beforeend',modalHtml());
 const el=app.querySelector('.modal:last-of-type')||app.querySelector('.modal');
 if(el)bind(el);
 paintModalCanvases();
}
function closeModalDOM(){
 modal=null;
 const el=document.querySelector('.modal');if(el)el.remove();
}
function paintCanvases(){
 const title=document.getElementById('titleScene');
 if(title)title.getContext('2d').drawImage(cachedCanvas('titleScene',960,420,ctx=>{
  const p=genPlanet('title','jungle');drawScene(ctx,p,0,'night',960,420);
  const sp=genSpecies(p,0,'night',1);const tmp=document.createElement('canvas');tmp.width=220;tmp.height=220;
  drawCreature(tmp.getContext('2d'),sp,30,220,220,{});ctx.drawImage(tmp,610,190);
 }),0,0);
 const logo=document.getElementById('logoCv');
 if(logo)logo.getContext('2d').drawImage(cachedCanvas('logo',900,300,ctx=>drawLogo(ctx,900,300)),0,0);
 const uni=document.getElementById('universeCv');
 if(uni){const system=ensureSystem();
  uni.getContext('2d').drawImage(cachedCanvas('solar:'+system.seed+':'+system.star.name,920,920,
   ctx=>drawSolarSystem(ctx,system,920,920)),0,0)}
 document.querySelectorAll('.orbitPlanetCv').forEach(cv=>{
  const pl=ensureSystem().planets[+cv.dataset.planet];
  if(pl)cv.getContext('2d').drawImage(cachedCanvas('orbit:'+pl.id,160,160,
   ctx=>drawPlanetArt(ctx,pl,160,160,{transparent:true,radiusFactor:.42})),0,0);
 });
 const areaMap=document.getElementById('areaMap');
 if(areaMap&&currentPlanet()){const p=currentPlanet();
  areaMap.getContext('2d').drawImage(cachedCanvas('areamap:'+p.seed+':'+state.areaIndex+':'+state.daypart,960,300,
   ctx=>drawAreaMap(ctx,p,state.areaIndex,state.daypart,960,300)),0,0)}
 const area=document.getElementById('areaScene');
 if(area&&currentPlanet()){const p=currentPlanet(),ev=currentEvent();
  area.getContext('2d').drawImage(cachedCanvas('area:'+p.seed+':'+state.areaIndex+':'+state.daypart+':'+(ev?ev.id:''),960,540,
   ctx=>drawScene(ctx,p,state.areaIndex,state.daypart,960,540,null,ev?ev.id:null)),0,0)}
 paintMaterialIcons(document);
 const room=document.getElementById('roomScene');
 if(room)room.getContext('2d').drawImage(cachedCanvas('room:'+state.room,960,520,
  ctx=>drawScene(ctx,null,0,'day',960,520,state.room)),0,0);
 document.querySelectorAll('.dexPlanet').forEach(cv=>{const e=state.planetDex[cv.dataset.pid];
  if(e)cv.getContext('2d').drawImage(cachedCanvas('dexPlanet:'+e.planet.id,360,260,
   ctx=>drawPlanetArt(ctx,e.planet,360,260)),0,0)});
 document.querySelectorAll('.dexCreature').forEach(cv=>{const e=state.speciesDex[cv.dataset.sp];
  if(e){ensureBodyPlan(e.species);
   cv.getContext('2d').drawImage(cachedCanvas('dexCreature:'+e.species.id+':'+e.species.bodyPlan,140,140,
    ctx=>drawCreature(ctx,e.species,24,140,140,{})),0,0)}});
 document.querySelectorAll('.thumbCreature').forEach(cv=>{const c=state.creatures.find(x=>x.id===cv.dataset.id);
  if(c){ensureBodyPlan(c);
   cv.getContext('2d').drawImage(cachedCanvas('thumb:'+c.id+':'+c.bodyPlan+':'+c.color+':'+(c.shiny?1:0),140,140,
    ctx=>drawCreature(ctx,c,24,140,140,{})),0,0)}});
 paintSelectedCanvas();
 paintModalCanvases();
 const hw=document.getElementById('headerWindow');
 if(hw){const p=currentPlanet();
  hw.getContext('2d').drawImage(cachedCanvas('header:'+(p?p.id:'none'),260,72,ctx=>{
   px(ctx,0,0,260,72,'#02040c');drawStars(ctx,260,72,'header',46);
   if(p){const tmp=document.createElement('canvas');tmp.width=110;tmp.height=72;
    drawPlanetArt(tmp.getContext('2d'),p,110,72);ctx.drawImage(tmp,150,0)}
   px(ctx,0,0,260,4,'#33517a');px(ctx,0,68,260,4,'#33517a');px(ctx,128,0,4,72,'#33517a');
  }),0,0)}
}
function startAnimation(){
 if(animId)cancelAnimationFrame(animId);
 const tick=()=>{
  animFrame++;
  const drawNow=animFrame%2===0;
  document.querySelectorAll('.sceneCreature').forEach(cv=>{
   const sc=sceneCreatures[+cv.dataset.i];if(!sc)return;
   const btn=cv.parentElement;
   /* 揺れはcanvasだけに付け、ボタンの判定位置は固定する */
   const dx=Math.sin(animFrame/55+sc.phase)*3,dy=Math.cos(animFrame/70+sc.phase)*2;
   btn.style.transform='';
   cv.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
   if(drawNow)drawCreature(cv.getContext('2d'),Object.assign({},sc.sp,{shiny:sc.shiny,
    color:sc.shiny?shiftColor(sc.sp.color):sc.sp.color,accent:sc.shiny?shiftColor(sc.sp.accent):sc.sp.accent}),
    animFrame+sc.phase*10,128,128,{});
  });
  const shipEntries=[];
  document.querySelectorAll('.shipCreature').forEach((cv,i)=>{
   const c=state.creatures.find(x=>x.id===cv.dataset.id);if(!c)return;
   ensureBodyPlan(c);
   const btn=cv.parentElement;
   if(!shipPos[c.id])shipPos[c.id]={x:+btn.dataset.x||50,y:+btn.dataset.y||78,tx:+btn.dataset.x||50,ty:+btn.dataset.y||78,wait:i*90,hold:false};
   shipEntries.push({cv,btn,c,pos:shipPos[c.id],i});
  });
  if(drawNow){
   shipEntries.forEach(({c,pos})=>{
    if(pos.hold)return;
    pos.wait-=2;
    if(pos.wait<=0){
     const bp=bodyBase(c.bodyPlan);
     const yRange=bp==='bird'||c.motion==='fly'?[34,58]:
      bp==='jelly'||bp==='crystal'?[38,66]:
      bp==='fish'||c.room==='aquarium'?[44,82]:
      bp==='plant'?[76,84]:[60,84];
     let best=null,bestDist=-1;
     for(let k=0;k<8;k++){
      const tx=13+Math.random()*74,ty=yRange[0]+Math.random()*(yRange[1]-yRange[0]);
      let minD=1e9;
      shipEntries.forEach(o=>{if(o.c.id!==c.id)minD=Math.min(minD,Math.hypot((tx-o.pos.x)*3.2,(ty-o.pos.y)*1.8))});
      if(minD>bestDist){bestDist=minD;best={tx,ty}}
     }
     if(best){pos.tx=best.tx;pos.ty=best.ty}
     pos.wait=300+Math.random()*460;
    }
    const speed=c.motion==='fly'||c.motion==='dart'?.032:
     c.motion==='sleepy'||c.motion==='sway'?.006:
     c.motion==='swim'||c.motion==='drift'||c.motion==='glide'||c.motion==='hover'?.014:.02;
    pos.x+=(pos.tx-pos.x)*speed*.85;
    pos.y+=(pos.ty-pos.y)*speed*.85;
   });
   /* 隣同士が重ならないよう軽く押し合う */
   for(let i=0;i<shipEntries.length;i++)for(let j=i+1;j<shipEntries.length;j++){
    const a=shipEntries[i].pos,b=shipEntries[j].pos;
    let dx=(b.x-a.x)*3.2,dy=(b.y-a.y)*1.8;
    let d=Math.hypot(dx,dy);
    if(d<64){
     if(d<.01){dx=1;dy=0;d=1}
     const push=(64-d)/d*.16;
     if(!a.hold){a.x-=dx*push/3.2;a.y-=dy*push/1.8}
     if(!b.hold){b.x+=dx*push/3.2;b.y+=dy*push/1.8}
    }
   }
   shipEntries.forEach(({cv,btn,c,pos,i})=>{
    pos.x=clamp(pos.x,11,91);pos.y=clamp(pos.y,28,88);
    btn.style.left=pos.x+'%';btn.style.top=pos.y+'%';
    btn.style.zIndex=String(2+Math.round(pos.y));
    cv.style.transform=(pos.tx-pos.x)<-0.4?'scaleX(-1)':'';
    if((animFrame+i)%4<2)drawCreature(cv.getContext('2d'),c,animFrame+i*13,128,128,{});
   });
  }
  if(animFrame%480===0&&AudioSys.ctx&&!state.muted&&screen==='ship'){
   const inRoom=state.creatures.filter(c=>c.room===state.room);
   if(inRoom.length)AudioSys.voice(inRoom[Math.floor(Math.random()*inRoom.length)]);
  }
  if(animFrame%3===0){
   const card=document.getElementById('cardCv');
   if(card&&modal&&modal.id){const c=state.creatures.find(x=>x.id===modal.id);if(c)drawCardScene(card.getContext('2d'),c,animFrame,640,440)}
   const dexCard=document.getElementById('dexCardCv');
   if(dexCard&&modal&&modal.kind==='dexCreature'){const e=state.speciesDex[modal.spId];
    if(e){const owned=state.creatures.find(c=>c.speciesId===e.species.id);
     drawCardScene(dexCard.getContext('2d'),owned||e.species,animFrame,640,440)}}
   const roomZoom=document.getElementById('roomZoomCv');
   if(roomZoom&&modal&&modal.kind==='roomZoom'){
    roomZoom.getContext('2d').drawImage(
     makeRoomImage(state.room,state.creatures.filter(c=>c.room===state.room),animFrame),0,0)}
  }
  if(drawNow){paintSelectedCanvas();
   const trapCv=document.getElementById('trapCv');
   if(trapCv&&modal&&modal.kind==='trap')drawTrapScene(trapCv.getContext('2d'),modal,animFrame,640,400);
  }
  animId=requestAnimationFrame(tick);
 };
 animId=requestAnimationFrame(tick);
}
function downloadBlob(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

/* 部屋に生息しているままを撮影したような1枚画像。
   カード一覧ではなく、部屋の風景の中で生物がいる様子をそのまま描く。 */
function roomPhotoLayout(count){
 const n=Math.max(1,count||0);
 const width=1200,height=680;
 /* 名前プレートを生物の下に置く分、生物は少し小さく・上寄せに配置する */
 const size=n<=3?264:n<=6?212:n<=10?178:n<=16?136:n<=25?100:84;
 const cols=Math.max(1,Math.ceil(Math.sqrt(n*1.7)));
 const rows=Math.ceil(n/cols);
 const topY=rows>=4?.24:rows===3?.26:.28,spanY=rows>=4?.44:.4;
 const positions=[];
 for(let i=0;i<n;i++){
  const col=i%cols,row=Math.floor(i/cols);
  const inRow=Math.min(cols,n-row*cols);
  const x=width*(col+1)/(inRow+1);
  const y=rows===1?height*.5:height*(topY+spanY*(row/(rows-1||1)));
  positions.push({x:Math.round(x),y:Math.round(y),size});
 }
 return {width,height,size,cols,rows,positions};
}
/* 旧名の互換用 */
function roomImageLayout(count){return roomPhotoLayout(count)}
function makeRoomImage(roomId,creatures,frame){
 const room=roomById(roomId),list=(creatures||[]).slice()
  .sort((a,b)=>(a.perch||0)-(b.perch||0));
 const layout=roomPhotoLayout(list.length);
 const cv=document.createElement('canvas');cv.width=layout.width;cv.height=layout.height;
 const ctx=cv.getContext('2d');
 /* 部屋の風景そのもの */
 ctx.drawImage(cachedCanvas('roomPhotoScene:'+roomId,layout.width,layout.height,
  cctx=>drawScene(cctx,null,0,'day',layout.width,layout.height,roomId)),0,0);
 /* 奥の生物から描く。位置は体型に合わせて高さを変える */
 const placed=list.map((c,i)=>{
  ensureBodyPlan(c);
  const pos=layout.positions[i],bp=bodyBase(c.bodyPlan);
  const lift=(bp==='bird'||bp==='bat'||bp==='butterfly'||c.motion==='fly')?.16:
   (bp==='jelly'||bp==='crystal'||bp==='tentacle'||bp==='manta')?.1:
   (bp==='fish'||bp==='octopus'||bp==='seahorse')?.04:0;
  const size=Math.round(pos.size*clamp(c.scale||1,.82,1.18));
  return {c,x:pos.x,y:pos.y-layout.height*lift,size};
 }).sort((a,b)=>a.y-b.y);
 placed.forEach(({c,x,y,size},i)=>{
  const tmp=document.createElement('canvas');tmp.width=320;tmp.height=320;
  drawCreature(tmp.getContext('2d'),c,(frame||24)+i*11,320,320,{});
  ctx.drawImage(tmp,Math.round(x-size/2),Math.round(y-size/2),size,size);
 });
 /* 各生物の名前プレート（部屋拡大表示と写真の両方に入る）。
    小さめにして、生物の姿に被らないよう足元より下に置く */
 placed.forEach(({c,x,y,size})=>{
  const name=c.name||'未命名';
  let fs=Math.round(clamp(size*.1,15,25));
  ctx.font=fs+'px DotGothic16, monospace';
  const maxW=Math.max(96,Math.min(230,size*1.25));
  while(ctx.measureText(name).width>maxW-14&&fs>12){fs-=1;ctx.font=fs+'px DotGothic16, monospace'}
  const tw=Math.ceil(ctx.measureText(name).width)+14,th=fs+8;
  const lx=Math.round(clamp(x-tw/2,8,layout.width-tw-8));
  const ly=Math.round(clamp(y+size*.46+3,8,layout.height-th-8));
  px(ctx,lx,ly,tw,th,'rgba(2,8,15,.78)');
  ctx.strokeStyle='rgba(63,216,255,.55)';ctx.lineWidth=1.5;ctx.strokeRect(lx,ly,tw,th);
  ctx.fillStyle='#dff7ff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(name,lx+tw/2,ly+th/2+1);
 });
 ctx.textAlign='left';ctx.textBaseline='alphabetic';
 /* 部屋名のプレートを添える（カード一覧は付けない） */
 const label=room.name+' ／ '+list.length+'匹';
 ctx.font='30px DotGothic16, monospace';
 const tw=Math.ceil(ctx.measureText(label).width)+36;
 px(ctx,24,layout.height-66,tw,46,'rgba(2,8,15,.88)');
 ctx.strokeStyle='#3fd8ff';ctx.lineWidth=3;ctx.strokeRect(24,layout.height-66,tw,46);
 ctx.fillStyle='#dff7ff';ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.fillText(label,42,layout.height-42);
 ctx.textBaseline='alphabetic';
 return cv;
}
async function shareCanvasImage(cv,filename,toastMsg){
 cv.toBlob(async blob=>{
  if(!blob)return;
  const file=new File([blob],filename,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:'PLANET'});return}catch(e){}
  }
  downloadBlob(blob,file.name);toast(toastMsg);
 },'image/png');
}
async function shareRoomImage(roomId){
 const list=state.creatures.filter(c=>c.room===roomId);
 if(!list.length){toast('この部屋にはまだ生物がいない。');return}
 const cv=makeRoomImage(roomId,list);
 await shareCanvasImage(cv,'planet-'+roomById(roomId).name+'.png','部屋の生物の画像を保存した。');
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
function setTrap(){
 if(selected==null||!sceneCreatures[selected])return;
 const sc=sceneCreatures[selected],p=currentPlanet();
 if(!selectedBaitId){toast('餌を選ぼう。現地素材で作れる。');return}
 const result=attemptTrap(state,p,sc.sp,selectedBaitId,selectedTrapType);
 if(!result.ok){toast(result.reason);return}
 save();
 const individual=result.outcome==='capture'?
  makeIndividual(sc.sp,{shiny:sc.shiny,planetName:p.name,areaName:p.areas[state.areaIndex].name}):null;
 const trapModal={kind:'trap',sp:sc.sp,shiny:sc.shiny,bait:result.bait,trap:result.trap,
  outcome:result.outcome,message:result.message,reason:result.reason,individual,sceneIndex:selected,startedAt:performance.now()};
 AudioSys.sfx('click');
 showModal(trapModal);
 if(trapTimer)clearTimeout(trapTimer);
 trapTimer=setTimeout(()=>{
  if(modal!==trapModal)return;
  if(result.outcome==='capture'){
   AudioSys.sfx('capture');AudioSys.voice(sc.sp);
   showModal({kind:'name',sp:sc.sp,individual,method:result.bait.id,sceneIndex:selected});
   const input=document.getElementById('nameInput');if(input){input.focus();input.select()}
  }else{
   AudioSys.sfx('fail');
   showModal(Object.assign({},trapModal,{kind:'trapResult',startedAt:performance.now()-1400}));
   if(result.outcome==='badTrap'&&selectedBaitId===result.bait.id)selectedBaitId=null;
   updatePlanetPanels();
  }
 },1500);
}
function confirmName(){
 if(!modal||modal.kind!=='name')return;
 const input=document.getElementById('nameInput');
 modal.individual.name=(input&&input.value.trim().slice(0,16))||'未命名';
 const result=applyCapture(state,modal.sp,modal.individual,modal.method);
 const newBadges=result.ok?syncBadges(state):[];
 const idx=modal.sceneIndex;modal=null;selected=null;
 if(result.ok)sceneCreatures.splice(idx,1);
 save();render();
 if(result.levelUp){AudioSys.sfx('level');showModal({kind:'level',unlocked:result.unlocked,unlockDetails:result.unlockDetails,newBadges})}
 else if(newBadges.length){AudioSys.sfx('level');showModal({kind:'badges',badges:newBadges})}
 else toast(result.ok?(result.note+' XP +'+result.xp):result.reason);
}
function bind(root){
 root=root||document;
 root.querySelectorAll('[data-act]').forEach(el=>{
  if(el.dataset.bound)return;
  el.dataset.bound='1';
  /* タップ直後に即時フィードバック。船の生物は押している間止める */
  el.addEventListener('pointerdown',()=>{
   el.classList.add('tap-feedback');
   if(el.dataset.act==='creatureCard'&&shipPos[el.dataset.id])shipPos[el.dataset.id].hold=true;
   if(navigator.vibrate&&(el.classList.contains('orbitPlanet')||el.classList.contains('creatureBtn')))navigator.vibrate(8);
  },{passive:true});
  const clearFeedback=()=>{
   el.classList.remove('tap-feedback');
   if(el.dataset.act==='creatureCard'&&shipPos[el.dataset.id])shipPos[el.dataset.id].hold=false;
  };
  el.addEventListener('pointerup',clearFeedback,{passive:true});
  el.addEventListener('pointercancel',clearFeedback,{passive:true});
  el.addEventListener('pointerleave',clearFeedback,{passive:true});
  el.addEventListener('click',ev=>{
   const act=el.dataset.act;AudioSys.ensure();
   if(act==='start'){AudioSys.sfx('click');startGame()}
   else if(act==='nav'){screen=el.dataset.screen;if(screen==='planet'&&!currentPlanet())screen='universe';if(screen==='planet')sceneCreatures=[];save();render()}
   else if(act==='mute'){state.muted=!state.muted;if(state.muted)AudioSys.stop();else if(currentPlanet())AudioSys.startBgm(currentPlanet());save();render()}
   else if(act==='planetPreview'){const p=ensureSystem().planets.find(x=>x.id===el.dataset.id);
    if(p){AudioSys.sfx('click');showModal({kind:'planetPreview',planet:p})}}
   else if(act==='travelSystem'){const p=ensureSystem().planets.find(x=>x.id===el.dataset.id);
    if(p)landOn(p)}
   else if(act==='anotherSystem'){AudioSys.sfx('click');goAnotherSystem()}
   else if(act==='area'){state.areaIndex=+el.dataset.i;selected=null;sceneCreatures=[];state.eventCycle=(state.eventCycle||0)+1;save();render()}
   else if(act==='daypart'){state.daypart=state.daypart==='day'?'night':'day';selected=null;sceneCreatures=[];state.eventCycle=(state.eventCycle||0)+1;save();render()}
   else if(act==='planetInfo'){showModal({kind:'planetInfo',planet:currentPlanet()})}
   else if(act==='shipDetail'){AudioSys.sfx('click');showModal({kind:'shipDetail'})}
   else if(act==='selectCreature'){selected=+el.dataset.i;if(sceneCreatures[selected])AudioSys.voice(sceneCreatures[selected].sp);updatePlanetSide()}
   else if(act==='deselectCreature'){selected=null;updatePlanetPanels()}
   else if(act==='toggleMaterial'){
    const id=el.dataset.id;
    if(selectedMaterials.includes(id))selectedMaterials=selectedMaterials.filter(x=>x!==id);
    else if(selectedMaterials.length>=3){toast('素材は3つまで組み合わせられる。');return}
    else selectedMaterials=[...selectedMaterials,id];
    updatePlanetPanels();
   }
   else if(act==='makeBait'){
    const r=makeBait(state,currentPlanet(),selectedMaterials);
    if(r.ok){selectedMaterials=[];selectedBaitId=r.bait.id;AudioSys.sfx('capture');save();updatePlanetPanels();toast(r.bait.name+'を作った。')}
    else toast(r.reason);
   }
   else if(act==='selectBait'){selectedBaitId=el.dataset.id;updatePlanetPanels()}
   else if(act==='selectTrap'){selectedTrapType=el.dataset.id;updatePlanetPanels()}
   else if(act==='setTrap')setTrap();
   else if(act==='confirmName')confirmName();
   else if(act==='closeModal'){closeModalDOM()}
   else if(act==='forceUpdate'){forceUpdateToLatest(el)}
   else if(act==='deleteData'){showModal({kind:'deleteData'})}
   else if(act==='confirmDeleteData'){
    try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem('return-window-collection-v9')}catch(e){}
    AudioSys.stop();if(trapTimer){clearTimeout(trapTimer);trapTimer=null}
    state=defaultState();screen='title';modal=null;selected=null;sceneCreatures=[];shipPos={};earthMessage=randomEarthMessage();
    selectedMaterials=[];selectedBaitId=null;selectedTrapType='cage';canvasCache.clear();
    render();toast('データを削除した。');
   }
   else if(act==='room'){if(!roomUnlocked(el.dataset.room,state.level))return;
    state.room=el.dataset.room;AudioSys.sfx('click');save();render()}
   else if(act==='creatureCard'){const c=state.creatures.find(x=>x.id===el.dataset.id);if(c)AudioSys.voice(c);showModal({kind:'creature',id:el.dataset.id})}
   else if(act==='saveCreature'){const c=state.creatures.find(x=>x.id===el.dataset.id);
    if(c){const n=document.getElementById('renameInput');if(n&&n.value.trim())c.name=n.value.trim().slice(0,16);
     c.speciesName=c.name;
     if(isPlayerNamed(c.name))registerNamedCreature(state,c);
     else{const dex=state.speciesDex[c.speciesId];
      if(dex){delete dex.playerName;if(dex.species){dex.species.name='未知の生物';delete dex.species.playerName;dex.species.unnamed=true}}}
     const wantedRoom=document.getElementById('roomSelect').value;
     c.room=roomUnlocked(wantedRoom,state.level)?wantedRoom:c.room;
     assignUnlockedRoom(c,state.level);
     c.perch=+document.getElementById('perchSelect').value;state.room=c.room;}
    const newBadges=syncBadges(state);
    modal=null;screen='ship';save();render();
    if(newBadges.length){AudioSys.sfx('level');showModal({kind:'badges',badges:newBadges})}
    else toast('保存した。')}
   else if(act==='release'){state.creatures=state.creatures.filter(x=>x.id!==el.dataset.id);modal=null;save();render();toast('惑星へ帰した。')}
   else if(act==='shareCreature'){const c=state.creatures.find(x=>x.id===el.dataset.id);if(c)shareCreatureImage(c)}
   else if(act==='saveRoomImage'){shareRoomImage(state.room)}
   else if(act==='roomZoom'){AudioSys.sfx('click');showModal({kind:'roomZoom'})}
   else if(act==='dexTab'){state.dexTab=el.dataset.tab;save();render()}
   else if(act==='dexCreature'){AudioSys.sfx('click');showModal({kind:'dexCreature',spId:el.dataset.sp})}
   else if(act==='export'){const text=exportState(state);
    downloadBlob(new Blob([text],{type:'application/json'}),'planet-save.json');
    const box=document.getElementById('exportBox');if(box)box.innerHTML='<textarea readonly>'+esc(text)+'</textarea>';
    toast('セーブを書き出した。')}
   else if(act==='import'){try{state=importState(document.getElementById('importText').value);screen='ship';sceneCreatures=[];save();render();toast('セーブを読み込んだ。')}catch(e){toast('読み込めなかった。JSONを確認してほしい。')}}
   else if(act==='importFileBtn'){ev.preventDefault();document.getElementById('importFile').click()}
  });
 });
 const dexFilter=root.querySelector?root.querySelector('#dexPlanFilter'):null;
 if(dexFilter&&!dexFilter.dataset.bound){dexFilter.dataset.bound='1';
  dexFilter.addEventListener('change',()=>{state.dexPlanFilter=dexFilter.value;save();render()})}
 const file=root.querySelector?root.querySelector('#importFile'):null;
 if(file&&!file.dataset.bound){file.dataset.bound='1';file.addEventListener('change',()=>{
  const f=file.files[0];if(!f)return;
  f.text().then(text=>{try{state=importState(text);screen='ship';sceneCreatures=[];save();render();toast('セーブを読み込んだ。')}catch(e){toast('読み込めなかった。')}});
 });}
 const nameInput=root.querySelector?root.querySelector('#nameInput'):null;
 if(nameInput&&!nameInput.dataset.bound){nameInput.dataset.bound='1';
  nameInput.addEventListener('keydown',e=>{if(e.key==='Enter')confirmName()})}
}
let swRegistration=null;
let swLastCheck=0;
const watchedSwWorkers=(typeof WeakSet!=='undefined')?new WeakSet():null;
function activateWaitingWorker(reg){
 if(reg&&reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});
}
function watchInstallingWorker(reg){
 const worker=reg&&reg.installing;
 if(!worker||(watchedSwWorkers&&watchedSwWorkers.has(worker)))return;
 if(watchedSwWorkers)watchedSwWorkers.add(worker);
 worker.addEventListener('statechange',()=>{
  if(worker.state==='installed'&&navigator.serviceWorker.controller)
   worker.postMessage({type:'SKIP_WAITING'});
 });
}
function checkForServiceWorkerUpdate(force){
 if(!swRegistration)return Promise.resolve(false);
 const now=Date.now();
 if(!force&&now-swLastCheck<5000)return Promise.resolve(false);
 swLastCheck=now;
 activateWaitingWorker(swRegistration);
 watchInstallingWorker(swRegistration);
 return swRegistration.update().then(()=>{
  activateWaitingWorker(swRegistration);
  watchInstallingWorker(swRegistration);
  return true;
 }).catch(()=>false);
}
async function forceUpdateToLatest(button){
 if(button){
  if(button.disabled)return;
  button.disabled=true;
  button.textContent='更新を確認中…';
 }
 const restore=()=>{
  if(button){button.disabled=false;button.textContent='最新版に更新';}
 };
 try{
  /* 保存データは消さない。念のため現在の状態を保存してから進める。 */
  save();
  const stamp=Date.now();
  /* オフライン時にキャッシュだけ消して開けなくならないよう、先に通信できるか確認する。 */
  const probe=await fetch('./index.html?update-check='+stamp,{cache:'no-store'});
  if(!probe||!probe.ok)throw new Error('update probe failed');
  if('serviceWorker' in navigator){
   const reg=swRegistration||await navigator.serviceWorker.getRegistration().catch(()=>null);
   if(reg){
    swRegistration=reg;
    await checkForServiceWorkerUpdate(true);
    /* 新しいSWが待機・インストール中なら、少しだけ有効化を待つ。 */
    for(let i=0;i<20&&(reg.waiting||reg.installing);i++){
     activateWaitingWorker(reg);
     watchInstallingWorker(reg);
     await new Promise(resolve=>setTimeout(resolve,150));
    }
   }
  }
  if('caches' in window){
   const keys=await caches.keys();
   await Promise.all(keys.map(key=>caches.delete(key)));
  }
  if('serviceWorker' in navigator){
   const regs=await navigator.serviceWorker.getRegistrations().catch(()=>[]);
   await Promise.all(regs.map(reg=>reg.unregister().catch(()=>false)));
  }
  try{sessionStorage.removeItem('planet-sw-reloaded');}catch(e){}
  const url=new URL('./',location.href);
  url.searchParams.set('v',String(APP_VERSION));
  url.searchParams.set('update',String(stamp));
  location.replace(url.href);
 }catch(e){
  restore();
  toast('更新を確認できなかった。通信を確認してほしい。');
 }
}
function setupServiceWorkerUpdates(){
 if(!('serviceWorker' in navigator))return;
 let firstClaim=!navigator.serviceWorker.controller;
 let reloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(firstClaim){firstClaim=false;return;}
  if(reloading)return;
  try{
   const last=Number(sessionStorage.getItem('planet-sw-reloaded')||0);
   if(Date.now()-last<30000)return;
   sessionStorage.setItem('planet-sw-reloaded',String(Date.now()));
  }catch(e){}
  reloading=true;
  location.reload();
 });
 const check=()=>{checkForServiceWorkerUpdate(false);};
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then((reg)=>{
  swRegistration=reg;
  activateWaitingWorker(reg);
  watchInstallingWorker(reg);
  reg.addEventListener('updatefound',()=>watchInstallingWorker(reg));
  swLastCheck=0;
  checkForServiceWorkerUpdate(true);
  /* 起動直後はSW登録や通信が落ち着く前に終わることがあるため、少し置いて再確認する。 */
  setTimeout(()=>checkForServiceWorkerUpdate(true),3000);
 }).catch(()=>{});
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible')checkForServiceWorkerUpdate(true);
 });
 window.addEventListener('pageshow',()=>checkForServiceWorkerUpdate(true));
 window.addEventListener('focus',check);
 window.addEventListener('online',()=>checkForServiceWorkerUpdate(true));
 setInterval(()=>{
  if(document.visibilityState==='visible')checkForServiceWorkerUpdate(true);
 },5*60*1000);
}
if(typeof document!=='undefined'){
 load();ensureSystem();
 setupServiceWorkerUpdates();
 render();
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={APP_VERSION,DISPLAY_VERSION,PLANET_TYPES,ROOMS,BODY_PLANS,BODY_PLAN_IDS,bodyPlanWeights,ensureBodyPlan,genPlanet,genNearby,genSolarSystem,genStar,STAR_PALETTES,STAR_NAME_A,STAR_NAME_MID,STAR_NAME_B,solarLayout,canTravelTo,ORBIT_RADII,genSpecies,speciesForArea,makeIndividual,applyCapture,materialsForArea,planetEvent,gatherMaterial,makeBait,baitMatch,baitFailureMessage,BAD_TRAP_MESSAGE,attemptTrap,trapTypes,trapById,TRAP_DEFS,BAIT_TRAITS,PREFERENCE_STAGES,PREFERENCE_SCORES,BAIT_BITE_THRESHOLD,ensureTastePreference,baitScore,ensureCompatibility,badTrapCountForReqLevel,unlockedTrapCount,HIGH_LEVEL_REQ,ensureBaitState,clearBait,planetMaterials,baitsNewestFirst,
 registerPlanet,registerEncounter,isPlayerNamed,namedSpeciesDexEntries,registerNamedCreature,BADGE_DEFS,BADGE_TIERS,PLAN_BADGE_DEFS,SPECIAL_BADGE_DEFS,LEVEL_BADGE_TARGETS,PLANET_BADGE_TARGETS,PLAN_BADGE_TARGET,roomUnlocked,unlockedRooms,assignUnlockedRoom,fallbackRoomFor,badgeMetrics,badgeProgress,syncBadges,bodyPlanSpeciesCounts,badgeLevelForCount,visitedPlanetCount,shinySpeciesCount,visitedSystemNames,recordVisitedSystem,gainXp,levelFromXp,xpForLevel,cumulativeXpForLevel,unlocksForLevel,unlockLabels,nextUnlock,xpToNextLevel,unlockPlanetSummary,BASE_PLANET_TYPES,MAX_UNLOCK_LEVEL,UNLOCKS,migrateV9,exportState,importState,normalizeState,defaultState,makeDexCardImage,makeRoomImage,roomImageLayout,roomPhotoLayout,bodyBase,BASE_BODY_PLAN_IDS,BODY_SUBTYPES,CREATURE_ART_IDS:Object.keys(CREATURE_PAINT),drawCreature,shiftColor,planetParams,planetWithParams,typeById,planetKindFor,planetKind,planetKindName,planetReqLevel,planetPalette,creatureGenome,shiftHue,planetName,EARTH_MESSAGE_SENDERS,EARTH_MESSAGES,randomEarthMessage};
}
