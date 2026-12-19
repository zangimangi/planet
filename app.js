'use strict';
/* PLANET 7.0.0（資産v53） — 生物の種と惑星図鑑を集め、船の部屋と図鑑で眺める収集ゲーム */
const SAVE_KEY='planet-v10';
const APP_VERSION=53;
const DISPLAY_VERSION='7.0.0';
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

/* 生物の体型は基本型50種のみ（亜型・派生型はない）。
   魚型・深海魚型・虫型・甲虫型・蜻蛉型・鳥型・フクロウ型・ペンギン型・獣型・一角獣型・
   長耳型・爬虫型・トカゲ型・ワニ型・カメレオン型・クラゲ型・甲殻型・
   エビ型・ヤドカリ型・植物型・花冠型・捕虫型・両生型・カエル型・軟体型・
   カタツムリ型・イカ型・結晶型・宝石型・蛇型・ツチノコ型・亀型・海亀型・
   コウモリ型・タコ型・海馬型・クモ型・蝶型・キノコ型・触手型・膜翼型・カニ型・
   象型・虎型・猿型・ライオン型・キリン型・カバ型・熊型・ウサギ型。
   機械型・幽霊型のような生物らしくない形は入れない。
   group は出現傾向・動きの高さ・パーツ候補を共有する系統で、型そのものは50種すべて独立している。 */
const PLAN_ORDER=['fish','deepfish','insect','beetle','dragonfly','bird','owl','penguin',
 'beast','unicornbeast','longear','reptile','lizard','crocodile','chameleon','jelly',
 'crustacean','shrimp','hermit','plant','flowercrown','pitcher','amphibian','frog',
 'mollusk','snail','squid','crystal','gem','serpent','tsuchinoko','turtle','seaturtle',
 'bat','octopus','seahorse','spider','butterfly','fungus','tentacle','manta','crab',
 'elephant','tiger','monkey','lion','giraffe','hippo','bear','rabbit',
 'shark','whale','dolphin','seal','starfish','anglerfish','oarfish','coelacanth',
 'nautilus','tubeworm','plesiosaur','mammoth','rhino','moose','camel','wolf',
 'fox','deer','horse','cheetah','mantis','stagbeetle','grasshopper','bee','ant',
 'eyeball','brain','ring','multihead','balloon','mouthbelly','gloworgan','eyeburst',
 'symbiont','reversejoint','liquid','kangaroo','koala','panda','sloth','armadillo',
 'hedgehog','mole','beaver','flamingo','peacock','ostrich','wombat','platypus','frilled'];
/* [id, 名前, 系統, 出やすい環境, 生態の一文, 色相のずれ] */
const EXTRA_PLANS=[
 ['deepfish','深海魚型','fish','water','暗い深みで頭の発光器官を光らせ、獲物と仲間を引き寄せる',70],
 ['beetle','甲虫型','insect','forest','硬い鞘翅で体を守り、角で木の実や倒木を押しのける',40],
 ['dragonfly','蜻蛉型','insect','water','透き通る翅を高速で震わせ、水辺を自在に飛び回る',110],
 ['owl','フクロウ型','bird','forest','大きな目と静かな羽音で、夜の森を音もなく飛ぶ',30],
 ['penguin','ペンギン型','bird','snow','翼をヒレのように使い、冷たい水を泳いで魚を追う',200],
 ['unicornbeast','一角獣型','beast','forest','額の一本角で木の実を落とし、群れの先頭を歩く',90],
 ['longear','長耳型','beast','desert','大きな耳で遠くの音を聞き分け、跳ねて素早く逃げる',150],
 ['lizard','トカゲ型','reptile','desert','細い体と長い尾で岩場を素早く駆け、壁も登る',60],
 ['crocodile','ワニ型','reptile','water','水辺で目と鼻だけを出して待ち、大きな顎で獲物を捕らえる',-30],
 ['chameleon','カメレオン型','reptile','forest','左右別々に動く目と長い舌で、枝の上から虫を捕る',120],
 ['shrimp','エビ型','crustacean','water','長い触角と曲がった体で、後ろ向きに素早く跳ねて逃げる',25],
 ['hermit','ヤドカリ型','crustacean','water','空の殻を背負って暮らし、成長すると大きな殻へ引っ越す',80],
 ['flowercrown','花冠型','plant','forest','頭の花冠から甘い香りを放ち、虫や小鳥を呼び寄せる',140],
 ['pitcher','捕虫型','plant','forest','壺のような葉に甘い蜜をため、小さな虫を捕らえる',-60],
 ['frog','カエル型','amphibian','water','発達した後脚で跳ね、長い舌で虫を捕らえる',35],
 ['snail','カタツムリ型','mollusk','forest','渦巻きの殻を背負い、眼柄を伸ばして周囲を見回す',55],
 ['squid','イカ型','mollusk','water','筒状の体から水を噴き出して泳ぎ、10本の腕で獲物を捕らえる',-45],
 ['gem','宝石型','crystal','rock','宝石のような多面体が七色に輝き、光の角度で色が変わる',100],
 ['tsuchinoko','ツチノコ型','serpent','forest','太く短い体で跳ねるように進み、木の実を丸呑みする',45],
 ['seaturtle','海亀型','turtle','water','大きな前ヒレで海を泳ぎ、砂浜に上がって休む',75]
];
/* 新規の哺乳類型8種。色は種らしい色を土台に、ゲノムで個体差がつく */
const MAMMAL_PLANS={
 elephant:{name:'象型',group:'beast',habitatAffinity:'forest',motions:['walk','walk','sleepy'],foods:['fruit','fruit','nectar'],
  personalities:['のんびり','人懐こい','マイペース','甘えん坊'],sizes:['大きい','とても大きい','中くらい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','spots','belly','none'],
  colors:['#9db4c8','#8fa8c8','#b8c4d4','#a8b8c8','#c4b8d4','#93a8b8'],
  voice:{waves:['triangle','sine'],base:[220,420],labels:['パオーン','プァー','モォー']},
  adaptations:['長い鼻で水や木の実をつかみ、大きな耳で体温を逃がす','太い脚で大地をゆっくり歩き、群れで子を守る','牙で木の皮を剥ぎ、鼻で匂いの地図を読む'],
  traits:['鼻で水を噴いて遊ぶ','耳をぱたぱた動かして涼む','仲間の背に鼻を乗せて挨拶する']},
 tiger:{name:'虎型',group:'beast',habitatAffinity:'forest',motions:['walk','walk','hop'],foods:['fish','bug','fish'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','のんびり'],sizes:['大きい','中くらい','大きい'],
  eyes:['dot','big','star'],patterns:['stripes','stripes','belly','none'],
  colors:['#ffb347','#ff9a3d','#f4a259','#ffb877','#e8935c','#ffc46b'],
  voice:{waves:['sawtooth','triangle'],base:[300,560],labels:['ガオ','グルル','ニャー']},
  adaptations:['縞模様で草むらに溶け込み、音もなく獲物に近づく','しなやかな体で跳び、水辺も泳いで渡る','鋭い爪と牙を持ち、縄張りを匂いで知らせる'],
  traits:['縞の模様が個体ごとに違う','日向で丸くなって眠る','水浴びが大好き']},
 monkey:{name:'猿型',group:'beast',habitatAffinity:'forest',motions:['hop','walk','hop'],foods:['fruit','fruit','bug'],
  personalities:['好奇心旺盛','人懐こい','食いしん坊','甘えん坊'],sizes:['小さい','中くらい','中くらい'],
  eyes:['big','dot','star'],patterns:['belly','spots','speckle','none'],
  colors:['#c98f5c','#b87a4a','#d8a878','#a8734a','#e0b890','#9a7a5c'],
  voice:{waves:['square','triangle'],base:[700,1300],labels:['ウキキ','キャッ','ホホ']},
  adaptations:['器用な手と長い尾で枝を渡り、木の実を集める','群れで暮らし、毛づくろいで絆を深める','表情と声で仲間と細かく意思を通わせる'],
  traits:['尾で枝にぶら下がって休む','集めた木の実を頬にためる','真似っこが上手い']},
 lion:{name:'ライオン型',group:'beast',habitatAffinity:'desert',motions:['walk','sleepy','walk'],foods:['fish','bug','fruit'],
  personalities:['マイペース','のんびり','警戒心が強い','甘えん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['dot','sleepy','big'],patterns:['belly','speckle','none','spots'],
  colors:['#e8c47a','#dcb26a','#f0d094','#d4a85c','#e8bc88','#cfa15e'],
  voice:{waves:['sawtooth','triangle'],base:[260,480],labels:['ガオー','グルル','モフ']},
  adaptations:['立派なたてがみで威厳を示し、群れで暮らす','昼は木陰で眠り、夕方に活動を始める','大きな声が遠くまで響き、縄張りを知らせる'],
  traits:['たてがみの色が個性になる','あくびがとても大きい','仲間と身を寄せて眠る']},
 giraffe:{name:'キリン型',group:'beast',habitatAffinity:'desert',motions:['walk','walk','sleepy'],foods:['fruit','nectar','fruit'],
  personalities:['のんびり','臆病','マイペース','好奇心旺盛'],sizes:['とても大きい','大きい','大きい'],
  eyes:['big','dot','sleepy'],patterns:['spots','spots','speckle','none'],
  colors:['#f4d35e','#eec95c','#f7dc7a','#e8c47a','#f2c14e','#ecd28a'],
  voice:{waves:['sine','triangle'],base:[500,900],labels:['モォ','フーン','ポロン']},
  adaptations:['長い首で高い木の葉を食べ、遠くの敵も見渡す','体の斑点模様で木漏れ日に溶け込む','長い脚でゆったり歩き、走ると速い'],
  traits:['斑点の形が個体ごとに違う','首を曲げて眠る姿勢が決まっている','舌が長くて器用']},
 hippo:{name:'カバ型',group:'beast',habitatAffinity:'water',motions:['walk','swim','sleepy'],foods:['fruit','nectar','fruit'],
  personalities:['のんびり','食いしん坊','マイペース','甘えん坊'],sizes:['大きい','とても大きい','中くらい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','belly','spots','none'],
  colors:['#a89cc8','#9a8fc0','#b8a8cc','#8f9bb8','#c0a8b8','#a398b8'],
  voice:{waves:['triangle','sine'],base:[240,460],labels:['モォー','ブフォ','ガバ']},
  adaptations:['昼は水に浸かって体を冷やし、夜に草を食べる','大きな口を開けて威嚇し、仲間と挨拶する','目と耳と鼻が頭の上にあるため、水面から顔だけ出せる'],
  traits:['水中で耳をぱたぱた動かす','あくびのような口開けが挨拶','泥浴びが大好き']},
 bear:{name:'熊型',group:'beast',habitatAffinity:'forest',motions:['walk','sleepy','walk'],foods:['fish','fruit','nectar'],
  personalities:['のんびり','食いしん坊','マイペース','甘えん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['dot','big','sleepy'],patterns:['belly','speckle','spots','none'],
  colors:['#a8734a','#96603c','#b8845c','#8a5a34','#c49a72','#7d6a58'],
  voice:{waves:['triangle','sawtooth'],base:[280,520],labels:['モフ','グルル','クゥン']},
  adaptations:['大きな体と鋭い爪で木に登り、木の実や魚を捕る','冬は巣穴で眠り、蓄えた脂肪で過ごす','優れた嗅覚で遠くの食べ物の匂いを嗅ぎ分ける'],
  traits:['蜂蜜の場所をよく覚えている','背中を木にこすりつける','眠ると小さく鼻を鳴らす']},
 rabbit:{name:'ウサギ型',group:'beast',habitatAffinity:'forest',motions:['hop','hop','walk'],foods:['fruit','nectar','fruit'],
  personalities:['臆病','好奇心旺盛','甘えん坊','人懐こい'],sizes:['小さい','小さい','中くらい'],
  eyes:['big','dot','star'],patterns:['belly','spots','speckle','none'],
  colors:['#f4f1de','#e8e4f4','#d8d8e8','#f7e8ee','#c9d6e8','#e8d8c8'],
  voice:{waves:['sine','triangle'],base:[800,1400],labels:['キュッ','プキュ','モグモグ']},
  adaptations:['長い耳で遠くの音を聞き、発達した後脚で跳ねて逃げる','地中に巣穴を掘り、群れで暮らす','前歯で草や木の実をかじり、絶えず伸びる歯をすり減らす'],
  traits:['嬉しいと高く跳ねる','耳の内側の色が個性になる','鼻をひくひく動かして匂いを嗅ぐ']}
};
Object.entries(BODY_PLANS).forEach(([id,def])=>{def.group=id;def.habitatAffinity=null});
EXTRA_PLANS.forEach(([id,name,group,affinity,text,hue])=>{
 const base=BODY_PLANS[group];
 BODY_PLANS[id]=Object.assign({},base,{
  name,group,habitatAffinity:affinity,
  colors:base.colors.map(c=>shiftHue(c,hue,1,0)),
  patterns:base.patterns.slice(1).concat(base.patterns.slice(0,1)),
  eyes:base.eyes.slice(1).concat(base.eyes.slice(0,1)),
  sizes:base.sizes.slice(1).concat(base.sizes.slice(0,1)),
  personalities:base.personalities.slice(1).concat(base.personalities.slice(0,1)),
  voice:Object.assign({},base.voice,{base:base.voice.base.map(v=>Math.round(v*1.08))}),
  adaptations:[text].concat(base.adaptations),
  traits:[text+'姿が特徴的'].concat(base.traits)
 });
});
Object.entries(MAMMAL_PLANS).forEach(([id,def])=>{BODY_PLANS[id]=def});
/* v6.0.0 新規の基本型25種（海洋・深海・大型・獣・虫）。
   既存50種と同じく、すべて独立した基本型として専用の形で描く */
const NEW_PLANS={
 shark:{name:'サメ型',group:'fish',habitatAffinity:'water',motions:['swim'],foods:['fish','fish','bug'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','のんびり'],sizes:['大きい','中くらい','大きい'],
  eyes:['dot','big','star'],patterns:['belly','speckle','none'],
  colors:['#7d93a8','#6e859c','#8fa4b8','#5f7d99','#9db2c4','#71879b'],
  voice:{waves:['sawtooth','triangle'],base:[260,480],labels:['ザブン','シャッ','グオ']},
  adaptations:['流線型の体と大きな尾ビレで海を巡り、鋭い嗅覚で獲物を探す','背ビレを水面に出して泳ぎ、獲物の影を下から狙う','何列もの歯が絶えず生え替わり、硬い殻も噛み砕く'],
  traits:['尾ビレの切り込みが個体ごとに違う','泳ぎながら眠ることがある','静かな海域ではのんびり回遊する']},
 whale:{name:'クジラ型',group:'fish',habitatAffinity:'water',motions:['swim','drift'],foods:['fish','nectar','fish'],
  personalities:['のんびり','マイペース','人懐こい','甘えん坊'],sizes:['とても大きい','大きい','大きい'],
  eyes:['dot','sleepy','big'],patterns:['belly','speckle','none'],
  colors:['#5d7d99','#4e6d8c','#6e8ca8','#71879b','#7d93a8','#5f7d99'],
  voice:{waves:['sine'],base:[120,300],labels:['ホォー','プハー','モォー']},
  adaptations:['巨大な体で大海を回遊し、潮吹きで大きく息継ぎをする','喉の溝を広げて大量の水ごと小さな生物をこし取る','低い歌声が遠くの仲間まで届き、海の中で呼び合う'],
  traits:['潮吹きの形が個体ごとに違う','歌の節回しを仲間とそろえる','眠るときは片目ずつ閉じる']},
 dolphin:{name:'イルカ型',group:'fish',habitatAffinity:'water',motions:['swim'],foods:['fish','fish','bug'],
  personalities:['人懐こい','好奇心旺盛','甘えん坊','食いしん坊'],sizes:['中くらい','大きい','中くらい'],
  eyes:['dot','big','star'],patterns:['belly','speckle','none'],
  colors:['#8fa4b8','#7d99b5','#9db2c4','#6e94b8','#a8bccd','#86a3bd'],
  voice:{waves:['sine','square'],base:[900,1800],labels:['キュッ','ピピッ','チチチ']},
  adaptations:['くちばし状の口と流線型の体で速く泳ぎ、跳ねて息継ぎをする','音を出して反響で周囲と獲物の位置を知る','群れで協力して魚の群れを追い込む'],
  traits:['跳ねる高さに個性がある','泡の輪を作って遊ぶ','仲間の名前のような笛を持つ']},
 seal:{name:'アザラシ型',group:'beast',habitatAffinity:'water',motions:['swim','walk'],foods:['fish','fish','bug'],
  personalities:['のんびり','甘えん坊','人懐こい','マイペース'],sizes:['中くらい','大きい','中くらい'],
  eyes:['big','dot','sleepy'],patterns:['spots','speckle','belly','none'],
  colors:['#a8a29a','#98928a','#b5aea4','#8f968f','#b0a696','#9aa4a0'],
  voice:{waves:['sine','triangle'],base:[400,800],labels:['キュウ','モフ','アオ']},
  adaptations:['ヒレ状の手足で泳ぎ、氷や岩の上で体を休める','長いひげで水の流れと獲物の動きを感じ取る','厚い脂肪で冷たい海でも体温を保つ'],
  traits:['ひげの本数が個性になる','腹を見せて浮くのが好き','眠ると小さく鼻を鳴らす']},
 starfish:{name:'ヒトデ型',group:'tentacle',habitatAffinity:'water',motions:['crawl','glide'],foods:['fish','bug','nectar'],
  personalities:['のんびり','マイペース','臆病','好奇心旺盛'],sizes:['小さい','中くらい','中くらい'],
  eyes:['dot','big','star'],patterns:['speckle','spots','stars','none'],
  colors:['#e8763a','#e0852f','#d96a4a','#c9533a','#e8a33a','#cd7a3a'],
  voice:{waves:['sine'],base:[500,900],labels:['ポヨン','ヌルリ','コポ']},
  adaptations:['5本の腕をゆっくり動かして海底を歩き、腕の先の目で光を感じる','管足の吸盤で岩に張り付き、貝をこじ開けて食べる','失った腕は少しずつ再生し、模様も新たに描かれる'],
  traits:['腕の長さが左右で少し違う','裏側の管足が波のように動く','好みの岩の色に寄せて休む']},
 anglerfish:{name:'チョウチンアンコウ型',group:'fish',habitatAffinity:'water',motions:['swim'],foods:['fish','fish','bug'],
  personalities:['マイペース','警戒心が強い','のんびり','食いしん坊'],sizes:['中くらい','大きい','中くらい'],
  eyes:['dot','star','big'],patterns:['speckle','spots','none'],
  colors:['#4a3a52','#3d3247','#57455e','#463950','#524058','#3a2f42'],
  voice:{waves:['sawtooth','sine'],base:[200,420],labels:['グオ','ポワン','カポ']},
  adaptations:['頭の誘引突起の先を光らせ、暗い深海で獲物をおびき寄せる','大きな口と伸びる胃で、自分に近い大きさの獲物も飲み込む','光のない深みでは発光菌と共生して穏やかに漂う'],
  traits:['提灯の光の色が個体ごとに違う','口の大きさが自慢','獲物が来るまでじっと待つ']},
 oarfish:{name:'リュウグウノツカイ型',group:'fish',habitatAffinity:'water',motions:['swim'],foods:['fish','bug','nectar'],
  personalities:['のんびり','マイペース','臆病','好奇心旺盛'],sizes:['大きい','とても大きい','大きい'],
  eyes:['big','dot','star'],patterns:['spots','speckle','none'],
  colors:['#b8c4cc','#a8b6c2','#c2ccd4','#9fb0bc','#bcc8d2','#aebcc8'],
  voice:{waves:['sine'],base:[300,600],labels:['ユラリ','スイ','ポコ']},
  adaptations:['帯のように長く薄い体を波打たせ、体を立てたまま泳ぐ','背に沿う赤い房状の背ビレを揺らして進む','深海から浅い場所へまれに姿を現し、銀色の体が光る'],
  traits:['体の長さが自慢','背ビレの房の色が個性になる','波打つ速さで気分が分かる']},
 coelacanth:{name:'シーラカンス型',group:'fish',habitatAffinity:'water',motions:['swim'],foods:['fish','fish','bug'],
  personalities:['のんびり','マイペース','警戒心が強い','臆病'],sizes:['大きい','中くらい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['spots','speckle','none'],
  colors:['#4a5d78','#3f5269','#55687f','#46586e','#5d6f88','#3a4c63'],
  voice:{waves:['sine','triangle'],base:[240,460],labels:['ゴポ','ユラ','ポコ']},
  adaptations:['肉厚の葉状ヒレを脚のように動かし、深い岩礁をゆっくり泳ぐ','3つに分かれた尾ビレの中央の突起が舵の役目をする','硬いうろこと厚い頭骨で、太古から変わらぬ姿を守る'],
  traits:['白い斑点の配置が個体ごとに違う','ヒレの動かし方が交互で独特','暗い洞窟の奥が住処']},
 nautilus:{name:'オウムガイ型',group:'mollusk',habitatAffinity:'water',motions:['swim','drift'],foods:['fish','bug','fish'],
  personalities:['のんびり','マイペース','臆病','好奇心旺盛'],sizes:['中くらい','中くらい','大きい'],
  eyes:['big','dot','star'],patterns:['stripes','speckle','none'],
  colors:['#c9853f','#b8763a','#d1944a','#a8763f','#cd8f45','#ba7f3f'],
  voice:{waves:['sine'],base:[420,800],labels:['シュー','ポコ','コポン']},
  adaptations:['渦巻きの殻の部屋にガスをため、浮力を調整して上下に泳ぐ','殻口から多数の短い触手を伸ばし、獲物をつかむ','殻の縞模様が成長とともに増え、年齢が分かる'],
  traits:['殻の縞の数が個性になる','後ろ向きに泳ぐのが得意','殻の光沢を保つのが日課']},
 tubeworm:{name:'チューブワーム型',group:'plant',habitatAffinity:'water',motions:['sway'],foods:['nectar','nectar','bug'],
  personalities:['のんびり','マイペース','臆病','甘えん坊'],sizes:['小さい','中くらい','中くらい'],
  eyes:['sleepy','dot','big'],patterns:['stripes','speckle','none'],
  colors:['#e8e2d8','#ded6c8','#efe9e0','#d5ccbd','#e6dfd2','#d8d0c2'],
  voice:{waves:['sine'],base:[520,950],labels:['ユラ','フワ','ポワ']},
  adaptations:['白い管の中に住み、羽毛状の赤い鰓冠を広げて水中の養分と酸素を取り込む','危険を感じると管の中へ素早く引っ込む','熱い水が湧く場所でも、共生する菌の力で生き抜く'],
  traits:['鰓冠の赤さが個性になる','揺れ方で機嫌が分かる','管の長さが少しずつ伸びる']},
 plesiosaur:{name:'首長竜型',group:'turtle',habitatAffinity:'water',motions:['swim'],foods:['fish','fish','bug'],
  personalities:['のんびり','マイペース','好奇心旺盛','人懐こい'],sizes:['とても大きい','大きい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','spots','belly','none'],
  colors:['#5d7d6e','#4e6d5f','#6c8c7c','#557568','#75907f','#48655a'],
  voice:{waves:['sine','triangle'],base:[280,540],labels:['シュー','ポチャ','モォ']},
  adaptations:['4枚の大きなヒレを羽ばたくように動かし、水中を飛ぶように泳ぐ','長い首を素早く伸ばし、小魚の群れに頭を突っ込んで捕らえる','小さな頭と鋭い歯で、逃げる獲物を逃がさない'],
  traits:['首の曲げ方に癖がある','ヒレの大きさが個性になる','水面から首だけ出して休む']},
 mammoth:{name:'マンモス型',group:'beast',habitatAffinity:'snow',motions:['walk','walk','sleepy'],foods:['fruit','fruit','nectar'],
  personalities:['のんびり','人懐こい','マイペース','甘えん坊'],sizes:['とても大きい','大きい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','spots','none'],
  colors:['#8a6242','#7a5438','#966e4c','#6e4c32','#a07852','#755234'],
  voice:{waves:['triangle','sine'],base:[180,380],labels:['パオーン','モォー','プァー']},
  adaptations:['長く曲がった牙と長い鼻で雪を掘り、草を引き抜いて食べる','長い毛と厚い脂肪で極寒の地でも体温を保つ','盛り上がった肩と頭が、雪原を進む力強さを生む'],
  traits:['牙の曲がり方が個体ごとに違う','毛の長さが自慢','鼻で雪を噴いて遊ぶ']},
 rhino:{name:'サイ型',group:'beast',habitatAffinity:'desert',motions:['walk','walk'],foods:['fruit','nectar','fruit'],
  personalities:['マイペース','警戒心が強い','のんびり','臆病'],sizes:['大きい','とても大きい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','none','belly'],
  colors:['#9a958c','#8c877f','#a5a099','#847f78','#aba49c','#918c84'],
  voice:{waves:['triangle','sawtooth'],base:[240,460],labels:['モォ','ブフォ','グオ']},
  adaptations:['鼻の上の大きな角で身を守り、厚い皮膚が棘や日差しを防ぐ','優れた嗅覚と聴覚で、視力が弱くても周囲を知る','泥浴びで皮膚を守り、涼を取る'],
  traits:['角の形が個性になる','皮膚のひだが深い','泥浴びの跡が勲章']},
 moose:{name:'ヘラジカ型',group:'beast',habitatAffinity:'forest',motions:['walk','walk'],foods:['fruit','nectar','fruit'],
  personalities:['のんびり','マイペース','臆病','好奇心旺盛'],sizes:['大きい','とても大きい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','belly','none'],
  colors:['#6e5136','#5f4630','#7a5c40','#55402c','#83644a','#63482f'],
  voice:{waves:['triangle','sine'],base:[260,500],labels:['モォー','フーン','ブオ']},
  adaptations:['掌のように広がる大きな角を毎年生え替え、森の王者として示す','長い脚で深い雪や湿地を歩き、水草を食べる','喉の下の肉垂れ（ベル）が個体ごとに揺れる'],
  traits:['角の広がり方が個性になる','水辺で長く佇む','脚が長くて背が高い']},
 camel:{name:'ラクダ型',group:'beast',habitatAffinity:'desert',motions:['walk','walk','sleepy'],foods:['fruit','nectar','fruit'],
  personalities:['のんびり','マイペース','人懐こい','食いしん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['dot','sleepy','big'],patterns:['speckle','belly','none'],
  colors:['#c9973f','#ba8a3a','#d4a54a','#ad8136','#cfa152','#b78c3e'],
  voice:{waves:['triangle','sawtooth'],base:[300,560],labels:['モォー','グオ','モグモグ']},
  adaptations:['背のこぶに脂肪を蓄え、水が少ない砂漠でも長く歩ける','長いまつげと閉じられる鼻で砂嵐から目と鼻を守る','幅広い足裏で砂に沈まず、ゆったりと歩く'],
  traits:['こぶの形が個性になる','まつげが長い','歩くリズムが独特']},
 wolf:{name:'オオカミ型',group:'beast',habitatAffinity:'forest',motions:['walk','walk','hop'],foods:['fish','bug','fish'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','人懐こい'],sizes:['大きい','中くらい','大きい'],
  eyes:['dot','big','star'],patterns:['belly','speckle','spots','none'],
  colors:['#8b8f96','#7c8087','#9a9ea6','#6f7d8c','#a3a8b0','#757a82'],
  voice:{waves:['sawtooth','sine'],base:[320,620],labels:['ワオーン','グルル','クゥン']},
  adaptations:['群れで協力して獲物を追い、長い脚で雪原も森も駆ける','遠吠えで仲間と連絡を取り、縄張りを知らせる','鋭い嗅覚と聴覚で、遠くの獲物の気配を知る'],
  traits:['遠吠えの節回しが個性になる','尾の毛量が違う','仲間との距離感を大切にする']},
 fox:{name:'キツネ型',group:'beast',habitatAffinity:'forest',motions:['walk','hop','walk'],foods:['bug','fruit','fish'],
  personalities:['好奇心旺盛','警戒心が強い','人懐こい','食いしん坊'],sizes:['中くらい','中くらい','小さい'],
  eyes:['dot','big','star'],patterns:['belly','speckle','none'],
  colors:['#e8763a','#e0852f','#eda34a','#d96f3a','#f0a34a','#e07f3a'],
  voice:{waves:['square','sine'],base:[600,1100],labels:['コン','キャン','クルル']},
  adaptations:['大きなふさふさの尾でバランスを取り、雪の下の音を聞き分けて跳び込む','鋭い耳で小さな獲物の音を捉え、素早く捕らえる','季節で毛の色と量が変わり、寒さに備える'],
  traits:['尾の先の白さが個性になる','雪へ飛び込むのが得意','集めた木の実を隠す']},
 deer:{name:'シカ型',group:'beast',habitatAffinity:'forest',motions:['walk','hop','walk'],foods:['fruit','nectar','fruit'],
  personalities:['臆病','のんびり','好奇心旺盛','甘えん坊'],sizes:['中くらい','大きい','中くらい'],
  eyes:['big','dot','sleepy'],patterns:['spots','speckle','belly','none'],
  colors:['#b08954','#a87f52','#bc975e','#9a7a4e','#c49a68','#a3804f'],
  voice:{waves:['sine','triangle'],base:[500,950],labels:['ピィー','キュン','プルル']},
  adaptations:['枝分かれした角を毎年生え替え、森の中で存在を示す','細い脚で跳ねるように走り、敵から素早く逃げる','大きな耳と鋭い嗅覚で、森の気配をいち早く知る'],
  traits:['角の枝数が個性になる','白い斑点が残る個体もいる','跳ねる歩き方が特徴的']},
 horse:{name:'ウマ型',group:'beast',habitatAffinity:'desert',motions:['walk','walk','hop'],foods:['fruit','nectar','fruit'],
  personalities:['人懐こい','好奇心旺盛','のんびり','食いしん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','spots','belly','none'],
  colors:['#96603c','#87552f','#a8734a','#6e5136','#c4b8a8','#54381f'],
  voice:{waves:['triangle','square'],base:[400,800],labels:['ヒヒーン','ブルル','パカラ']},
  adaptations:['長い脚と強い心肺で草原を速く、長く走る','首筋のたてがみと長い尾で虫を払う','立ったまま眠ることができ、すぐに走り出せる'],
  traits:['たてがみの色が個性になる','蹄の音のリズムが違う','鼻を鳴らして挨拶する']},
 cheetah:{name:'チーター型',group:'beast',habitatAffinity:'desert',motions:['walk','hop','walk'],foods:['fish','bug','fish'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','のんびり'],sizes:['中くらい','大きい','中くらい'],
  eyes:['dot','big','star'],patterns:['spots','spots','speckle','belly'],
  colors:['#e8bc5c','#e0aa44','#edb95e','#d8a33f','#f0c66a','#dda845'],
  voice:{waves:['sawtooth','sine'],base:[500,950],labels:['ニャー','グルル','ピィ']},
  adaptations:['しなやかな背骨と長い脚で、短距離を猛烈な速さで駆ける','目から口へ伸びる黒い涙線が、日差しの眩しさを和らげる','斑点模様で草原の光と影に溶け込む'],
  traits:['斑点の密度が個体ごとに違う','涙線の濃さが個性になる','走った後は木陰で長く休む']},
 mantis:{name:'カマキリ型',group:'insect',habitatAffinity:'forest',motions:['crawl','crawl'],foods:['bug','bug','nectar'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','臆病'],sizes:['小さい','中くらい','小さい'],
  eyes:['big','dot','star'],patterns:['speckle','stripes','none'],
  colors:['#5ca84f','#4a9a44','#6ab04a','#8aa83f','#7aa83f','#549e48'],
  voice:{waves:['square'],base:[900,1700],labels:['カサ','シュッ','カチ']},
  adaptations:['鎌状の前脚で獲物を素早く捕らえ、三角の頭を回して周囲を見る','大きな複眼で小さな動きも見逃さず、葉の上でじっと待つ','体の色を葉や枯れ枝に寄せ、敵の目を逃れる'],
  traits:['鎌の構え方に癖がある','頭を傾けてこちらを見る','脱皮の殻を枝に残す']},
 stagbeetle:{name:'クワガタ型',group:'insect',habitatAffinity:'forest',motions:['crawl','crawl'],foods:['nectar','fruit','bug'],
  personalities:['警戒心が強い','マイペース','食いしん坊','好奇心旺盛'],sizes:['小さい','中くらい','中くらい'],
  eyes:['dot','big','star'],patterns:['speckle','none','belly'],
  colors:['#3a2a20','#2e211a','#463226','#241a14','#52402e','#33241c'],
  voice:{waves:['square','sawtooth'],base:[700,1300],labels:['カチ','コツ','カリ']},
  adaptations:['大きく発達した大顎で相手を挟んで投げ飛ばし、縄張りを守る','硬い鞘翅と光沢のある体で、樹液の出る木に集まる','夜に活動し、灯りや樹液の匂いに引き寄せられる'],
  traits:['大顎の形が個体ごとに違う','体の光沢が自慢','樹液の場所をよく覚えている']},
 grasshopper:{name:'バッタ型',group:'insect',habitatAffinity:'forest',motions:['hop','hop','crawl'],foods:['nectar','fruit','bug'],
  personalities:['好奇心旺盛','臆病','マイペース','食いしん坊'],sizes:['小さい','中くらい','小さい'],
  eyes:['big','dot','star'],patterns:['stripes','speckle','none'],
  colors:['#7aa83f','#6a9a3a','#8ab04a','#a8893f','#86ac44','#759e3e'],
  voice:{waves:['square'],base:[1000,1900],labels:['チョン','ギーッ','カサカサ']},
  adaptations:['大きく発達した後脚の腿で、体長の何倍も跳ぶ','翅をこすり合わせて音を出し、仲間と合図する','腹の耳で鳥の羽音を聞き分け、素早く跳んで逃げる'],
  traits:['跳ぶ距離に個性がある','後脚の腿の太さが違う','音の出し方が上手い']},
 bee:{name:'ハチ型',group:'insect',habitatAffinity:'forest',motions:['fly','fly'],foods:['nectar','nectar','fruit'],
  personalities:['人懐こい','好奇心旺盛','食いしん坊','甘えん坊'],sizes:['とても小さい','小さい','小さい'],
  eyes:['big','dot','star'],patterns:['stripes','stripes','speckle','none'],
  colors:['#e8bc3a','#dda92f','#f0c644','#d4a52a','#e8b83a','#cfa02c'],
  voice:{waves:['square','sawtooth'],base:[1100,2000],labels:['ブーン','ブブブ','プーン']},
  adaptations:['透ける翅を高速で羽ばたかせ、花から花へ蜜と花粉を運ぶ','体の縞模様で敵に毒針の存在を知らせる','8の字ダンスで仲間に花の場所を教える'],
  traits:['縞の数が個体ごとに違う','翅の透け具合が違う','花の蜜の好みがはっきりしている']},
 ant:{name:'アリ型',group:'insect',habitatAffinity:'forest',motions:['crawl','crawl'],foods:['nectar','fruit','bug'],
  personalities:['食いしん坊','好奇心旺盛','マイペース','人懐こい'],sizes:['とても小さい','小さい','小さい'],
  eyes:['dot','big','star'],patterns:['speckle','none','stripes'],
  colors:['#8a4a2a','#7a3f24','#96603c','#5c3420','#a85a34','#6e4526'],
  voice:{waves:['square'],base:[1200,2100],labels:['カサカサ','コツ','テケテケ']},
  adaptations:['細い柄でつながった大きな腹部と胸部を持ち、体重の何倍もの物を運ぶ','肘状の触角で匂いの道をたどり、仲間と行列を作る','強い顎で種子や獲物を細かくして巣へ運ぶ'],
  traits:['運ぶ物の大きさに個性がある','触角の動かし方が速い','行列の先頭を歩くのが好き']}
};
Object.entries(NEW_PLANS).forEach(([id,def])=>{BODY_PLANS[id]=def});
/* v7.0.0 新規の基本型25種（エイリアン系10種・素材系1種・現実の未登場種14種）。
   既存75種と同じく、すべて独立した基本型として専用の形で描く。
   エイリアン系は地球に存在しない見た目を優先し、現実種はモデル生物の
   解剖構造と比率を再現して、他の型と見分けがつく姿にする */
const NEW2_PLANS={
 eyeball:{name:'眼球茎型',group:'tentacle',habitatAffinity:'rock',motions:['crawl','drift'],foods:['bug','nectar','fish'],
  personalities:['好奇心旺盛','警戒心が強い','マイペース','臆病'],sizes:['中くらい','中くらい','小さい'],
  eyes:['big','dot','star'],patterns:['speckle','spots','none'],
  colors:['#8a6ab0','#7a5ca8','#9a74bc','#6a5ca8','#a884c4','#7d6ab0'],
  voice:{waves:['sine'],base:[600,1150],labels:['ヌル','ピョコ','クネ']},
  adaptations:['根元から伸びる複数の眼球茎をそれぞれ独立に動かし、全方向を同時に見渡す','眼球茎は危険が迫ると体の中へ引っ込み、目だけが残って周囲をうかがう','柔らかい体の下部の触手で岩に張り付き、茎を揺らして獲物をおびき寄せる'],
  traits:['茎の本数と長さが個体ごとに違う','目の動きが茎ごとにバラバラ','驚くと全ての目が一斉にこちらを向く']},
 brain:{name:'浮遊脳型',group:'jelly',habitatAffinity:'rock',motions:['drift','hover'],foods:['nectar','nectar','bug'],
  personalities:['マイペース','警戒心が強い','のんびり','好奇心旺盛'],sizes:['中くらい','大きい','中くらい'],
  eyes:['dot','sleepy','star'],patterns:['speckle','none','stars'],
  colors:['#e8a8b8','#e09bb0','#f0bcc8','#d98aa5','#eab0a0','#e5a8c0'],
  voice:{waves:['sine'],base:[300,650],labels:['ブクブク','ポワン','ヌルン']},
  adaptations:['脳のような溝の走る体が半透明の膜に包まれ、空中に浮かんで漂う','体表の溝が思考のように明滅し、仲間とは光のパターンで意思を通わせる','下部に垂れる細い触手が風と振動を感じ、獲物と敵の接近を知る'],
  traits:['溝の走り方が個体ごとに違う','明滅のリズムで気分が分かる','眠るとゆっくり回転する']},
 ring:{name:'環状型',group:'serpent',habitatAffinity:'rock',motions:['crawl','glide'],foods:['bug','fruit','bug'],
  personalities:['マイペース','好奇心旺盛','のんびり','食いしん坊'],sizes:['中くらい','中くらい','大きい'],
  eyes:['dot','big','star'],patterns:['stripes','speckle','spots','none'],
  colors:['#7a9a5c','#6a8a4e','#8aa864','#5c7a44','#9ab06a','#74904f'],
  voice:{waves:['triangle','sine'],base:[380,760],labels:['コロコロ','グルン','ポロン']},
  adaptations:['ドーナツ状の環になった体を転がして移動し、坂道では勢いよく転がる','環の内側の口で、通り抜ける小さな生物や木の実をそのまま取り込む','体を平たく潰して岩の隙間に隠れ、環の穴から目だけ出して様子を見る'],
  traits:['環の太さが個体ごとに違う','転がる速さに個性がある','穴の大きさが自慢']},
 multihead:{name:'多頭型',group:'serpent',habitatAffinity:'rock',motions:['slither','crawl'],foods:['bug','fish','bug'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','食いしん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['dot','star','big'],patterns:['speckle','spots','diamond','none'],
  colors:['#4a7a6a','#3f6d5e','#557f6e','#35604f','#628a72','#3a6656'],
  voice:{waves:['sawtooth','sine'],base:[260,540],labels:['シュー','シャッ','グオ']},
  adaptations:['太い胴から3つの首と頭が分かれ、それぞれ別の方向を見て獲物と敵を監視する','頭ごとに性格が異なり、獲物の取り合いで小さな争いが起きる','失われた頭は時間をかけて再生し、若い頭は色が薄い'],
  traits:['頭の配置と大きさが個体ごとに違う','真ん中の頭が最年長','眠る頭と起きている頭がいる']},
 balloon:{name:'気球型',group:'jelly',habitatAffinity:'float',motions:['drift','fly'],foods:['nectar','bug','nectar'],
  personalities:['のんびり','マイペース','臆病','甘えん坊'],sizes:['中くらい','大きい','中くらい'],
  eyes:['sleepy','dot','big'],patterns:['spots','speckle','none','belly'],
  colors:['#e8b84a','#e0aa44','#f0cc6a','#d99a3f','#edb95e','#e8c47a'],
  voice:{waves:['sine'],base:[450,900],labels:['プカプカ','ポヨン','フワ']},
  adaptations:['大きく膨らむ袋状の体に軽いガスをため、風に乗って空を漂う','袋の膨らみを調整して上昇と下降を繰り返し、好みの高さを保つ','下に垂れる短い触手で、通り過ぎる木の実や虫をつかんで口へ運ぶ'],
  traits:['袋の膨らみ具合が個性になる','萎むと小さな音が鳴る','風向きを読むのが上手い']},
 mouthbelly:{name:'口腹型',group:'mollusk',habitatAffinity:'forest',motions:['glide','crawl'],foods:['bug','fruit','fish'],
  personalities:['食いしん坊','マイペース','のんびり','好奇心旺盛'],sizes:['中くらい','大きい','中くらい'],
  eyes:['big','dot','star'],patterns:['speckle','spots','none'],
  colors:['#a85a7a','#9a4e6e','#b8688a','#8f4563','#c07894','#a35274'],
  voice:{waves:['sine','sawtooth'],base:[300,620],labels:['パクッ','モグモグ','ガブ']},
  adaptations:['腹全体が大きな口になっており、近づく獲物を丸ごと飲み込む','口の縁の牙が内側へ倒れ、飲み込んだ獲物を逃がさない','小さな目が体の上に並び、口を開けたまま獲物が来るのを待ち続ける'],
  traits:['口の大きさが自慢','牙の並びが個体ごとに違う','満腹だと口が半分閉じる']},
 gloworgan:{name:'発光臓器露出型',group:'crystal',habitatAffinity:'rock',motions:['drift','hover'],foods:['nectar','bug','nectar'],
  personalities:['マイペース','警戒心が強い','好奇心旺盛','のんびり'],sizes:['中くらい','中くらい','小さい'],
  eyes:['star','dot','big'],patterns:['stars','speckle','none'],
  colors:['#5c8a7a','#4e7a6a','#6a9a86','#44705f','#759e8c','#527f6f'],
  voice:{waves:['triangle','sine'],base:[700,1400],labels:['ピカ','リン','ボワン']},
  adaptations:['半透明の膜を通して発光する臓器が透けて見え、心拍に合わせて明滅する','臓器の光で暗い場所を照らし、仲間へ合図を送る','光の色は体調で変わり、弱ると光も弱くなる'],
  traits:['臓器の形と配置が個体ごとに違う','明滅のリズムが心拍そのもの','驚くと一斉に強く光る']},
 eyeburst:{name:'目玉群生型',group:'spider',habitatAffinity:'rock',motions:['crawl'],foods:['bug','bug','nectar'],
  personalities:['警戒心が強い','好奇心旺盛','マイペース','臆病'],sizes:['中くらい','中くらい','小さい'],
  eyes:['big','dot','star'],patterns:['speckle','spots','none'],
  colors:['#6a5a8a','#5d4e7c','#786a9a','#52446e','#8577a8','#635582'],
  voice:{waves:['square'],base:[850,1650],labels:['カサカサ','ジッ','コツ']},
  adaptations:['全身に大小の目が点在し、死角なく全方向を同時に見渡す','目はそれぞれ独立に動き、獲物と敵を別々の目で追い続ける','暗い場所では目が淡く光り、群生する目の配置が星図のように見える'],
  traits:['目の数と配置が個体ごとに違う','まばたきが順番に起きる','視線の多さで圧倒する']},
 symbiont:{name:'共生二体型',group:'beast',habitatAffinity:'forest',motions:['walk','crawl'],foods:['fruit','bug','nectar'],
  personalities:['人懐こい','甘えん坊','マイペース','好奇心旺盛'],sizes:['中くらい','中くらい','大きい'],
  eyes:['dot','big','star'],patterns:['spots','speckle','belly','none'],
  colors:['#7a9a8a','#6a8a7a','#8aa894','#5f7d6e','#94b09c','#718f80'],
  voice:{waves:['sine','triangle'],base:[500,1000],labels:['ポコ','クゥ','ピィ']},
  adaptations:['大きな個体の背に小さな個体が張り付いて暮らし、互いに利益を分け合う','小さい個体は大きな個体の体表を掃除し、見返りに移動と保護を受ける','2つの体は脈拍をそろえて眠り、離れると互いを探して鳴く'],
  traits:['小さい個体の乗る位置が個体ごとに違う','大小の色の組み合わせが個性になる','挨拶は2体同時にする']},
 reversejoint:{name:'逆関節四足型',group:'beast',habitatAffinity:'rock',motions:['walk'],foods:['fruit','bug','fish'],
  personalities:['警戒心が強い','マイペース','好奇心旺盛','のんびり'],sizes:['大きい','中くらい','大きい'],
  eyes:['dot','big','star'],patterns:['speckle','stripes','spots','none'],
  colors:['#8a7a5c','#7d6e50','#97855f','#6e6046','#a3906a','#837452'],
  voice:{waves:['triangle','square'],base:[350,700],labels:['コツコツ','ガシャ','クオ']},
  adaptations:['4本の脚の関節が通常と逆向きに曲がり、奇妙だが確実な足運びで岩場を歩く','逆関節のバネで高い段差を一気に跳び越え、敵の予測を外す','長い首と下向きの頭で、足元の獲物と水場を常に確認する'],
  traits:['脚の曲がり方に左右差がある','歩く音のリズムが独特','段差で真価を発揮する']},
 liquid:{name:'液体型',group:'jelly',habitatAffinity:'water',motions:['glide','drift'],foods:['bug','nectar','fish'],
  personalities:['マイペース','のんびり','臆病','好奇心旺盛'],sizes:['中くらい','中くらい','小さい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','none','stars'],
  colors:['#4aa8c9','#3f9ab8','#5cb8d4','#3590ac','#6ac2da','#46a2c2'],
  voice:{waves:['sine'],base:[480,950],labels:['ポタリ','ヌル','トロリ']},
  adaptations:['液体の体がゆっくりと形を変え、狭い隙間にも流れ込んで移動する','体の表面張力で丸くまとまり、滴が分かれても再び合体する','体内に取り込んだ獲物が透けて見え、消化とともにゆっくり消える'],
  traits:['形の変わり方が個体ごとに違う','表面に泡が浮かぶことがある','眠ると水たまりのようになる']},
 kangaroo:{name:'カンガルー型',group:'beast',habitatAffinity:'desert',motions:['hop'],foods:['fruit','nectar','fruit'],
  personalities:['好奇心旺盛','人懐こい','食いしん坊','のんびり'],sizes:['大きい','中くらい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['belly','speckle','none'],
  colors:['#b08954','#a87f52','#bc975e','#9a7a4e','#c49a68','#a3804f'],
  voice:{waves:['triangle','sine'],base:[380,760],labels:['ピョン','ポン','モグモグ']},
  adaptations:['発達した後脚と太い尾で跳躍し、尾を支えにして立つ','腹の袋で子を育て、子は顔を出して周りを眺める','大きな耳を別々に動かして、草原の音を聞き分ける'],
  traits:['跳ぶ距離に個性がある','袋から覗く子の表情が違う','前脚で器用に実をつかむ']},
 koala:{name:'コアラ型',group:'beast',habitatAffinity:'forest',motions:['walk','sleepy'],foods:['nectar','fruit','nectar'],
  personalities:['のんびり','甘えん坊','マイペース','人懐こい'],sizes:['中くらい','中くらい','小さい'],
  eyes:['dot','sleepy','big'],patterns:['belly','speckle','none'],
  colors:['#9aa0a8','#8b9096','#a5aab2','#82878f','#b0b5bc','#8f959e'],
  voice:{waves:['sine','triangle'],base:[300,600],labels:['モフ','スヤ','グオ']},
  adaptations:['大きな丸い耳と大きな鼻を持ち、木の上でほとんどの時間を眠って過ごす','鋭い爪と対向する指で枝をしっかりつかみ、落ちずに眠る','特定の葉だけを食べ、ゆっくり消化してエネルギーを節約する'],
  traits:['耳の毛のふさふさ具合が個性になる','鼻の大きさが自慢','起きている時間がとても短い']},
 panda:{name:'パンダ型',group:'beast',habitatAffinity:'forest',motions:['walk','sleepy'],foods:['fruit','nectar','fruit'],
  personalities:['のんびり','甘えん坊','マイペース','食いしん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['dot','big','sleepy'],patterns:['belly','speckle','none'],
  colors:['#e8e4dc','#ded9d0','#f0ece4','#d5d0c6','#e6e1d8','#d9d4ca'],
  voice:{waves:['triangle','sine'],base:[320,640],labels:['モフ','パンダ','クゥ']},
  adaptations:['白い体に黒い耳と目の周りの模様が特徴で、竹林で座って食事をする','手首の骨が親指のように発達し、竹の茎を器用につかむ','大きな頭と強い顎で硬い竹を噛み砕く'],
  traits:['目の周りの黒い模様の形が個体ごとに違う','座り方に癖がある','竹の好みがはっきりしている']},
 sloth:{name:'ナマケモノ型',group:'beast',habitatAffinity:'forest',motions:['crawl','sleepy'],foods:['nectar','fruit','nectar'],
  personalities:['のんびり','マイペース','甘えん坊','臆病'],sizes:['中くらい','中くらい','小さい'],
  eyes:['sleepy','dot','big'],patterns:['belly','speckle','none'],
  colors:['#8a7a5e','#7d6e54','#97876a','#6e6048','#a3906e','#837452'],
  voice:{waves:['sine'],base:[350,700],labels:['スヤ','モソ','フワ']},
  adaptations:['長い鉤爪で枝にぶら下がり、逆さまのまま食事も睡眠もする','動きが極めてゆっくりで、毛に苔が生えて緑色に染まる','首を大きく回すことができ、後ろも見渡せる'],
  traits:['毛の苔の色が個体ごとに違う','笑うような顔つき','爪の長さが自慢']},
 armadillo:{name:'アルマジロ型',group:'beast',habitatAffinity:'desert',motions:['walk','crawl'],foods:['bug','bug','fruit'],
  personalities:['臆病','マイペース','好奇心旺盛','のんびり'],sizes:['中くらい','中くらい','小さい'],
  eyes:['dot','big','sleepy'],patterns:['stripes','speckle','none'],
  colors:['#a8906a','#9a805e','#b59e78','#8f7752','#c0aa82','#a08660'],
  voice:{waves:['square','triangle'],base:[500,950],labels:['コツコツ','カリ','モグ']},
  adaptations:['帯状の硬い甲羅で身を守り、危険では丸まって身を固める','強い爪で地面を掘り、地中の虫や巣穴を掘り当てる','甲羅の帯の数が体の柔軟さを決め、帯ごとに模様が違う'],
  traits:['甲羅の帯の数が個性になる','丸まる速さが自慢','掘った穴の形が独特']},
 hedgehog:{name:'ハリネズミ型',group:'beast',habitatAffinity:'forest',motions:['walk','crawl'],foods:['bug','fruit','bug'],
  personalities:['臆病','好奇心旺盛','甘えん坊','人懐こい'],sizes:['小さい','小さい','中くらい'],
  eyes:['dot','big','star'],patterns:['speckle','none','belly'],
  colors:['#8a6a44','#7d5f3a','#97804f','#6e5136','#a8895a','#83704a'],
  voice:{waves:['square','sine'],base:[700,1300],labels:['シュッ','プシュ','モグモグ']},
  adaptations:['背中の針で身を守り、危険では丸まって針の球になる','鋭い嗅覚で地中の虫を探し、細長い口で捕らえる','針は毛が変化したもので、抜けても新しく生え替わる'],
  traits:['針の色の混ざり方が個体ごとに違う','丸まり方が上手い','鼻をひくひく動かす']},
 mole:{name:'モグラ型',group:'beast',habitatAffinity:'rock',motions:['crawl'],foods:['bug','bug','fruit'],
  personalities:['マイペース','臆病','好奇心旺盛','食いしん坊'],sizes:['小さい','小さい','中くらい'],
  eyes:['dot','sleepy','big'],patterns:['speckle','none','belly'],
  colors:['#5c5468','#524a5e','#665e74','#483f52','#726a82','#574f63'],
  voice:{waves:['square'],base:[600,1150],labels:['モソモソ','カリカリ','プス']},
  adaptations:['シャベルのような大きな前足で土を掘り、地中にトンネル網を作る','目は退化して毛に隠れ、鼻とひげの感覚で地中の獲物を探す','ビロードのような毛はどの方向にも倒れ、狭い穴でも前後へ進める'],
  traits:['前足の大きさが個性になる','鼻の形が星型に近い','トンネルの地図を覚えている']},
 beaver:{name:'ビーバー型',group:'beast',habitatAffinity:'water',motions:['swim','walk'],foods:['fruit','bug','nectar'],
  personalities:['食いしん坊','好奇心旺盛','人懐こい','マイペース'],sizes:['中くらい','中くらい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['belly','speckle','none'],
  colors:['#8a5f36','#7a5130','#966e42','#6a4526','#a87f52','#7d5a34'],
  voice:{waves:['triangle','square'],base:[420,820],labels:['カリカリ','パチャ','モグ']},
  adaptations:['平たく大きな尾を舵にして泳ぎ、強い前歯で木をかじり倒す','倒した木と泥でダムと巣を作り、水位を調整して暮らす','泳ぐときは目と耳と鼻だけを水面に出す'],
  traits:['尾の幅が個性になる','前歯の立派さが自慢','ダムの形にこだわりがある']},
 flamingo:{name:'フラミンゴ型',group:'bird',habitatAffinity:'water',motions:['walk','fly'],foods:['bug','nectar','fish'],
  personalities:['人懐こい','好奇心旺盛','のんびり','甘えん坊'],sizes:['中くらい','大きい','中くらい'],
  eyes:['dot','big','star'],patterns:['belly','speckle','none'],
  colors:['#f0a8b8','#e89bab','#f4bcc8','#e08fa5','#f7c3ce','#eaa2b2'],
  voice:{waves:['square','sine'],base:[550,1050],labels:['グワッ','カッカ','ピィ']},
  adaptations:['長い脚と長い首で浅い水辺を歩き、曲がったくちばしで水中の小さな生物をこし取る','一本脚で立って眠り、体の色は食べ物の色素で桃色に染まる','群れで一斉に助走して飛び立ち、水面を蹴って加速する'],
  traits:['桃色の濃さが個体ごとに違う','一本立ちの安定感が自慢','首の曲げ方が優雅']},
 peacock:{name:'クジャク型',group:'bird',habitatAffinity:'forest',motions:['walk'],foods:['bug','fruit','nectar'],
  personalities:['好奇心旺盛','人懐こい','警戒心が強い','食いしん坊'],sizes:['中くらい','大きい','中くらい'],
  eyes:['dot','big','star'],patterns:['spots','speckle','stars','none'],
  colors:['#2e6da8','#276398','#3a7ab5','#1f5a94','#4685bd','#2a68a2'],
  voice:{waves:['square','sine'],base:[700,1350],labels:['ミャーオ','カァ','ピィ']},
  adaptations:['長い飾り羽を扇のように広げ、目玉模様で求愛と威嚇をする','金属光沢の青い首と冠羽が光の角度で色を変える','飾り羽を震わせて音を出し、離れた仲間にも存在を知らせる'],
  traits:['飾り羽の目玉模様の数が個体ごとに違う','羽を広げる大きさが自慢','冠羽の形が個性になる']},
 ostrich:{name:'ダチョウ型',group:'bird',habitatAffinity:'desert',motions:['walk'],foods:['fruit','bug','nectar'],
  personalities:['好奇心旺盛','臆病','人懐こい','食いしん坊'],sizes:['大きい','大きい','中くらい'],
  eyes:['big','dot','star'],patterns:['belly','speckle','none'],
  colors:['#6e6258','#62564e','#7a6e64','#574d46','#867a70','#665c52'],
  voice:{waves:['triangle','sawtooth'],base:[280,560],labels:['ボォ','グオ','モグ']},
  adaptations:['飛べない代わりに長い脚で速く走り、2本指の足で地面を蹴る','長い首と大きな目で遠くの敵をいち早く見つける','羽は走る際のバランスと体温調整に使う'],
  traits:['まつげの長さが個性になる','脚の速さが自慢','首の動きが素早い']},
 wombat:{name:'ウォンバット型',group:'beast',habitatAffinity:'forest',motions:['walk','crawl'],foods:['fruit','nectar','bug'],
  personalities:['のんびり','マイペース','警戒心が強い','甘えん坊'],sizes:['中くらい','中くらい','大きい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','belly','none'],
  colors:['#8a7a68','#7d6e5e','#978874','#6e6050','#a3907c','#83745f'],
  voice:{waves:['triangle'],base:[340,680],labels:['モソ','グゥ','モグモグ']},
  adaptations:['ずんぐりした体と短い脚で地面を掘り、長い巣穴を掘って暮らす','背中の硬い軟骨の板で、巣穴の天井から身を守る','後ろ向きの腹の袋を持ち、掘った土が子に被らない'],
  traits:['体のずんぐり具合が個性になる','掘る速さが自慢','座ると動かない']},
 platypus:{name:'カモノハシ型',group:'beast',habitatAffinity:'water',motions:['swim','crawl'],foods:['bug','fish','bug'],
  personalities:['臆病','マイペース','好奇心旺盛','のんびり'],sizes:['中くらい','小さい','中くらい'],
  eyes:['dot','big','sleepy'],patterns:['speckle','belly','none'],
  colors:['#7a5c3a','#6e5136','#866644','#5f4630','#93744c','#75582f'],
  voice:{waves:['sine','triangle'],base:[400,780],labels:['パチャ','グルル','ポコ']},
  adaptations:['アヒルのようなくちばしで水底の獲物の電気を感じ取り、目を閉じて探す','ビーバーのような平たい尾に脂肪を蓄え、水かきのある足で泳ぐ','水辺の土手に巣穴を掘り、くちばしと尾と足の組み合わせは他にない'],
  traits:['くちばしの大きさが個性になる','尾の平たさが自慢','泳ぐとき目を閉じる']},
 frilled:{name:'エリマキトカゲ型',group:'reptile',habitatAffinity:'desert',motions:['dart','crawl'],foods:['bug','bug','fruit'],
  personalities:['警戒心が強い','臆病','好奇心旺盛','マイペース'],sizes:['小さい','中くらい','小さい'],
  eyes:['dot','big','star'],patterns:['spots','speckle','stripes','none'],
  colors:['#a8895a','#9a7a4e','#b59a68','#8f6f42','#c2aa76','#a3804f'],
  voice:{waves:['sawtooth','square'],base:[450,900],labels:['シャッ','カサ','シュー']},
  adaptations:['首の大きな襟巻きを傘のように広げ、口を開けて敵を威嚇する','襟巻きを畳むと細い体になり、後脚だけで立ち上がって走る','襟巻きの模様と色が個体ごとに異なり、広げた姿が最大の特徴になる'],
  traits:['襟巻きの大きさが個性になる','広げる速さが自慢','二足で走る姿が独特']}
};
Object.entries(NEW2_PLANS).forEach(([id,def])=>{BODY_PLANS[id]=def});


/* 色・模様・目・大きさの幅を広げ、同じ型でも姿が大きく変わるようにする */
Object.values(BODY_PLANS).forEach(def=>{
 def.colors=[...new Set(def.colors.concat(['#ff6b6b','#4ecdc4','#ffe66d','#a78bfa']))];
 def.patterns=[...new Set(def.patterns.concat(['rings','checker','zigzag','heart']))];
 def.eyes=[...new Set(def.eyes.concat(['dot','big','sleepy','star','wink','triple']))];
 def.sizes=def.sizes.concat(['とても小さい','とても大きい']);
});
/* 型ごとの動きはモデル生物に合わせる（トカゲは素早く這い回る、カエルは跳ぶ、
   魚は泳ぐ、鳥は羽ばたく、クラゲは漂う、カニは横歩き、等） */
const PLAN_MOTIONS={
 fish:['swim'],deepfish:['swim'],insect:['crawl','fly'],beetle:['crawl'],dragonfly:['fly'],
 bird:['fly'],owl:['fly'],penguin:['swim','walk'],beast:['walk'],unicornbeast:['walk'],
 longear:['hop'],reptile:['crawl','slither'],lizard:['dart','crawl'],crocodile:['swim','crawl'],
 chameleon:['crawl'],jelly:['drift'],crustacean:['scuttle'],shrimp:['swim','dart'],
 hermit:['scuttle','crawl'],plant:['sway'],flowercrown:['sway'],pitcher:['sway'],
 amphibian:['hop','swim'],frog:['hop'],mollusk:['glide'],snail:['glide'],squid:['swim','glide'],
 crystal:['hover'],gem:['hover'],serpent:['slither'],tsuchinoko:['hop','crawl'],
 turtle:['walk','swim'],seaturtle:['swim'],bat:['fly'],octopus:['swim','glide'],
 seahorse:['swim','drift'],spider:['crawl'],butterfly:['fly'],fungus:['sway'],
 tentacle:['drift','swim'],manta:['glide','fly'],crab:['scuttle'],
 elephant:['walk','sleepy'],tiger:['walk'],monkey:['hop','walk'],lion:['walk','sleepy'],
 giraffe:['walk'],hippo:['walk','swim'],bear:['walk','sleepy'],rabbit:['hop'],
 shark:['swim'],whale:['swim','drift'],dolphin:['swim'],seal:['swim','walk'],
 starfish:['crawl','glide'],anglerfish:['swim'],oarfish:['swim'],coelacanth:['swim'],
 nautilus:['swim','drift'],tubeworm:['sway'],plesiosaur:['swim'],mammoth:['walk','sleepy'],
 rhino:['walk'],moose:['walk'],camel:['walk','sleepy'],wolf:['walk'],fox:['walk','hop'],
 deer:['walk','hop'],horse:['walk'],cheetah:['walk'],mantis:['crawl'],stagbeetle:['crawl'],
 grasshopper:['hop'],bee:['fly'],ant:['crawl'],
 eyeball:['crawl','drift'],brain:['drift','hover'],ring:['crawl','glide'],
 multihead:['slither','crawl'],balloon:['drift'],mouthbelly:['glide','crawl'],
 gloworgan:['drift','hover'],eyeburst:['crawl'],symbiont:['walk','crawl'],
 reversejoint:['walk'],liquid:['glide','drift'],kangaroo:['hop'],
 koala:['walk','sleepy'],panda:['walk','sleepy'],sloth:['crawl','sleepy'],
 armadillo:['walk','crawl'],hedgehog:['walk','crawl'],mole:['crawl'],
 beaver:['swim','walk'],flamingo:['walk','fly'],peacock:['walk'],ostrich:['walk'],
 wombat:['walk','crawl'],platypus:['swim','crawl'],frilled:['dart','crawl']
};
Object.entries(PLAN_MOTIONS).forEach(([id,m])=>{if(BODY_PLANS[id])BODY_PLANS[id].motions=m});
const BODY_PLAN_IDS=PLAN_ORDER.slice();
const BASE_BODY_PLAN_IDS=PLAN_ORDER.slice();
const bodyPlanById=id=>BODY_PLANS[id]||BODY_PLANS.beast;
/* 系統（出現傾向・高さ・パーツ候補の共有用）。型そのものは50種すべて基本型 */
function bodyBase(id){const d=BODY_PLANS[id];return d&&d.group?d.group:(id||'beast')}
/* 系統の出現重みを各型へ配分する割合。環境が合う型は出やすく、合わない型も最低限出る */
const PLAN_SHARES={
 fish:[.62],deepfish:[.38,'water'],insect:[.4],beetle:[.3,'forest'],dragonfly:[.3,'water'],
 bird:[.45],owl:[.3,'forest'],penguin:[.25,'snow'],
 beast:[.45],unicornbeast:[.3,'forest'],longear:[.25,'desert'],
 reptile:[.34],lizard:[.24,'desert'],crocodile:[.2,'water'],chameleon:[.22,'forest'],
 jelly:[1],crustacean:[.4],shrimp:[.32,'water'],hermit:[.28,'water'],
 plant:[.42],flowercrown:[.3,'forest'],pitcher:[.28,'forest'],
 amphibian:[.5],frog:[.5,'water'],mollusk:[.36],snail:[.32,'forest'],squid:[.32,'water'],
 crystal:[.55],gem:[.45,'rock'],serpent:[.6],tsuchinoko:[.4,'forest'],
 turtle:[.55],seaturtle:[.45,'water'],bat:[1],octopus:[1],seahorse:[1],spider:[1],
 butterfly:[1],fungus:[1],tentacle:[1],manta:[1],crab:[1],
 elephant:[.17,'forest'],tiger:[.15,'forest'],monkey:[.17,'forest'],lion:[.13,'desert'],
 giraffe:[.13,'desert'],hippo:[.13,'water'],bear:[.17,'forest'],rabbit:[.19,'forest'],
 shark:[.3,'water'],whale:[.22,'water'],dolphin:[.26,'water'],seal:[.16,'water'],
 starfish:[.45,'water'],anglerfish:[.3,'water'],oarfish:[.18,'water'],coelacanth:[.2,'water'],
 nautilus:[.3,'water'],tubeworm:[.3,'water'],plesiosaur:[.35,'water'],mammoth:[.13,'snow'],
 rhino:[.13,'desert'],moose:[.14,'forest'],camel:[.13,'desert'],wolf:[.15,'forest'],
 fox:[.15,'forest'],deer:[.15,'forest'],horse:[.13,'desert'],cheetah:[.12,'desert'],
 mantis:[.22,'forest'],stagbeetle:[.2,'forest'],grasshopper:[.22,'forest'],bee:[.24,'forest'],
 ant:[.22,'forest'],
 eyeball:[.3,'rock'],brain:[.28],ring:[.3,'rock'],multihead:[.28,'rock'],
 balloon:[.24],mouthbelly:[.28,'forest'],gloworgan:[.34,'rock'],eyeburst:[.38,'rock'],
 symbiont:[.13,'forest'],reversejoint:[.13,'rock'],liquid:[.28,'water'],
 kangaroo:[.14,'desert'],koala:[.13,'forest'],panda:[.12,'forest'],sloth:[.12,'forest'],
 armadillo:[.13,'desert'],hedgehog:[.14,'forest'],mole:[.12,'rock'],beaver:[.14,'water'],
 flamingo:[.15,'water'],peacock:[.13,'forest'],ostrich:[.13,'desert'],wombat:[.13,'forest'],
 platypus:[.14,'water'],frilled:[.2,'desert']
};
/* 旧セーブの型の移行先。機械型・幽霊型と、廃止した旧亜型は最も近い基本型へ移す。
   名前・色・ゲノム・部屋・図鑑登録はそのまま残す */
const LEGACY_BODY_PLANS={
 mech:'tentacle',ghost:'manta',
 flyingfish:'fish',riverfish:'fish',cicada:'insect',hummingbird:'bird',roundbeast:'beast',
 moonjelly:'jelly',sailjelly:'jelly',starjelly:'jelly',barnacle:'crustacean',vine:'plant',
 salamander:'amphibian',newt:'amphibian',slug:'mollusk',quartz:'crystal',icecrystal:'crystal',
 seaserpent:'serpent',hornserpent:'serpent',landturtle:'turtle',rockturtle:'turtle',
 nightwing:'bat',cavebat:'bat',fruitbat:'bat',earedopus:'octopus',stripedopus:'octopus',
 glowopus:'octopus',crownseahorse:'seahorse',leafseahorse:'seahorse',stripeseahorse:'seahorse',
 webspider:'spider',jumpingspider:'spider',crabspider:'spider',moth:'butterfly',
 swallowtail:'butterfly',whitebutterfly:'butterfly',capfungus:'fungus',sporefungus:'fungus',
 glowfungus:'fungus',eyestalk:'tentacle',sucker:'tentacle',glowtentacle:'tentacle',
 ray:'manta',sailwing:'manta',starmembrane:'manta',bigclaw:'crab',smallcrab:'crab',rockcrab:'crab'
};
const LEGACY_PLAN_NAMES={
 mech:'機械型',ghost:'幽霊型',flyingfish:'飛魚型',riverfish:'川魚型',cicada:'蝉型',
 hummingbird:'ハチドリ型',roundbeast:'丸獣型',moonjelly:'月クラゲ型',sailjelly:'帆クラゲ型',
 starjelly:'星クラゲ型',barnacle:'フジツボ型',vine:'蔦巻型',salamander:'サンショウウオ型',
 newt:'イモリ型',slug:'ナメクジ型',quartz:'水晶型',icecrystal:'氷晶型',seaserpent:'ウミヘビ型',
 hornserpent:'角蛇型',landturtle:'陸亀型',rockturtle:'岩亀型',nightwing:'夜翼型',
 cavebat:'洞窟コウモリ型',fruitbat:'果実コウモリ型',earedopus:'耳タコ型',stripedopus:'縞タコ型',
 glowopus:'発光タコ型',crownseahorse:'冠海馬型',leafseahorse:'葉海馬型',stripeseahorse:'縞海馬型',
 webspider:'網張り型',jumpingspider:'跳蛛型',crabspider:'蟹蛛型',moth:'蛾型',swallowtail:'揚羽型',
 whitebutterfly:'紋白型',capfungus:'傘茸型',sporefungus:'胞子茸型',glowfungus:'発光茸型',
 eyestalk:'眼柄型',sucker:'吸盤型',glowtentacle:'発光触手型',ray:'エイ型',sailwing:'帆翼型',
 starmembrane:'星膜型',bigclaw:'大鋏型',smallcrab:'小蟹型',rockcrab:'岩蟹型'
};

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
 if(Array.isArray(env.focus))env.focus.forEach((id,i)=>add(bodyBase(LEGACY_BODY_PLANS[id]||id),34-i*7));
 /* 系統の重みを基本型50種へ配分する。環境が合う型は出やすく、
    合わない型も最低限の重みで出現しうる */
 const expanded={};
 BODY_PLAN_IDS.forEach(id=>{
  const share=PLAN_SHARES[id]||[1];
  const bw=Math.max(.4,w[bodyBase(id)]||.4);
  const affinity=share[1]?(share[1]===habitat?1.6:.55):1;
  expanded[id]=Math.max(.4,bw*share[0]*affinity);
 });
 if(habitat==='water')expanded.hippo+=8;
 if(habitat==='snow'){expanded.bear+=6;expanded.rabbit+=6}
 return expanded;
}
function addPlanWeight(weights,id,n){
 const group=bodyBase(LEGACY_BODY_PLANS[id]||id);
 const members=BODY_PLAN_IDS.filter(pid=>bodyBase(pid)===group);
 const denom=members.reduce((sum,pid)=>sum+(PLAN_SHARES[pid]||[1])[0],0)||1;
 members.forEach(pid=>{
  weights[pid]=(weights[pid]||0)+n*(PLAN_SHARES[pid]||[1])[0]/denom;
 });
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
 const planId=plan;plan=bodyBase(plan);
 const options={
  fish:{head:['stream','round','flat'],ears:['gills','fin','crest','none'],limbs:['fin'],tail:['fin','fin','long','curl','fan']},
  insect:{head:['round','pointy'],ears:['antenna','antenna','horn','none'],limbs:['sixlegs','wings','shellwings'],tail:['none','sting','leaf']},
  bird:{head:['round','crested','longbeak'],ears:['crest','none','tuft','crest'],limbs:['wings'],tail:['feathers','long','fan','short']},
  beast:{head:['round','long','flat'],ears:['round','pointy','horn','big','none'],limbs:['legs'],tail:['fluffy','long','curl','tuft','short','none']},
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
  fish:['none','fin','crest','star','ring'],insect:['none','horn','antenna','spikes','star'],bird:['none','crest','tuft','leaf','star'],
  beast:['none','horn','tuft','leaf','star','ring'],reptile:['none','spikes','crest','horn','star'],jelly:['none','star','ring','crest','leaf'],
  crustacean:['none','spikes','antenna','star','crest'],plant:['none','leaf','star','ring','tuft'],amphibian:['none','leaf','tuft','star','ring'],
  mollusk:['none','leaf','star','ring','crest'],crystal:['none','star','ring','spikes','crest'],serpent:['none','crest','horn','spikes','star'],
  turtle:['none','leaf','star','spikes','ring'],bat:['none','tuft','horn','star','ring'],octopus:['none','star','ring','leaf','crest'],
  seahorse:['none','crest','star','fin','ring'],spider:['none','spikes','tuft','star','horn'],butterfly:['none','antenna','star','leaf','ring'],
  fungus:['none','leaf','star','spikes','ring'],tentacle:['none','star','ring','crest','leaf'],manta:['none','star','ring','leaf','crest'],
  crab:['none','spikes','star','antenna','crest']}[plan]||['none','star','leaf'];
 /* 装飾パーツは全型でランダムに組み合わせ、個体差を大きく出す */
 Object.keys(decorOptions).forEach(k=>{
  decorOptions[k]=[...new Set(decorOptions[k].concat(['horn','antenna','crest','fin','leaf','star','spikes','tuft','ring','feather']))];
 });
 return {body:planId,head:pg.pick(options.head||['round']),ears:pg.pick(options.ears||['none']),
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
  /* 機械型・幽霊型と廃止した旧亜型は最も近い基本型へ移す。
     名前・色・ゲノム・部屋・図鑑登録はそのまま残し、型と説明だけ新しい型に合わせる */
  const oldId=current,oldName=LEGACY_PLAN_NAMES[oldId]||'';
  current=LEGACY_BODY_PLANS[current];
  const def=bodyPlanById(current),pg=rngFrom('legacy-plan:'+(entity.speciesId||entity.id||entity.name||'creature')+':'+current);
  const oldParts=entity.parts||{};
  entity.bodyPlan=current;entity.bodyPlanName=def.name;
  entity.adaptation=def.adaptations[0];
  if(!def.motions.includes(entity.motion))entity.motion=def.motions[0];
  entity.parts=Object.assign(planParts(current,pg),{
   pattern:oldParts.pattern||pg.pick(def.patterns),
   eyes:oldParts.eyes||pg.pick(def.eyes),
   decor:oldParts.decor||'none'});
  if(!entity.voice)entity.voice=planVoice(current,pg);
  if(entity.ecology&&oldName)entity.ecology=entity.ecology.split(oldName).join(def.name);
 }
 if(BODY_PLANS[current]){
  entity.bodyPlan=current;entity.bodyPlanName=bodyPlanById(current).name;
  if(!entity.adaptation)entity.adaptation=bodyPlanById(current).adaptations[0];
  if(!entity.motion||!bodyPlanById(current).motions.includes(entity.motion))
   entity.motion=bodyPlanById(current).motions[0];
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
 return Object.assign({},e,{yieldBonus:1});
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

/* 生物の姿は基本型50種を土台に、シード由来のゲノムで無限に変える。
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
 const decorPool=['none','horn','antenna','crest','fin','leaf','star','spikes','tuft','ring','feather'];
 return {
  body:Math.round(g.rf(.78,1.24)*1000)/1000,
  height:Math.round(g.rf(.78,1.24)*1000)/1000,
  eye:Math.round(g.rf(.68,1.5)*1000)/1000,
  pattern:Math.round(g.rf(.55,1.8)*1000)/1000,
  pattern2:g.chance(.55)?g.pick(def.patterns.concat(['rings','checker','zigzag','heart','stars','speckle'])):null,
  decor2:g.chance(.5)?g.pick(decorPool):null,
  hue:Math.round(g.rf(-72,72)*10)/10,
  accentHue:Math.round(g.rf(-130,130)*10)/10,
  saturation:Math.round(g.rf(.65,1.4)*1000)/1000,
  lightness:Math.round(g.rf(-.11,.11)*1000)/1000,
  scale:Math.round(g.rf(.82,1.22)*1000)/1000,
  cheek:g.ri(0,2),
  belly:g.ri(0,2),
  pose:g.ri(0,2),
  /* Alien Creature Generator 仕様の追加軸（既存のランダム仕様に追加する）。
     基本型の同一性は保ったまま、付属器官・質感・発光・感覚器官・体節で
     構造的な個体差を大きくし、同じ見た目が実質出ないようにする */
  appendage:g.pick(['none','fin','arm','tentacle','spikelimb','winglet','none','fin','tentacle']),
  appendageCount:g.ri(1,3),
  appendageSide:g.ri(0,2),
  appendageHue:Math.round(g.rf(-160,160)*10)/10,
  texture:g.pick(['smooth','scales','fur','shell','chitin','membrane','rough','metallic','smooth','scales']),
  texture2:g.chance(.45)?g.pick(['scales','fur','shell','membrane','metallic','rough','chitin']):null,
  glowMark:g.ri(0,2),
  eyeLayout:g.pick(['normal','normal','compound','triple','stalk','single']),
  segment:g.chance(.4)?g.ri(1,3):0,
  organ:g.pick(['none','sac','crestfin','sensorypit','glowcore','none']),
  /* Base Anatomy and Randomized Mutations 仕様の追加軸（v5.3.0）。
     リアルさは基本型の骨格・比率にだけ適用し、追加特徴と突然変異は
     無制限にランダム化する。基本型の同一性（シルエットと構造）は壊さない。
     変異の強さに段階を持たせ、軽い個体から過剰な変異の個体まで分布させる */
  mutVersion:1,
  mutSeverity:(()=>{const r=g.r();return r<.22?0:r<.62?1:r<.88?2:3})(),
  /* 角・棘の房: 数・形・左右の偏り・色を独立に決める */
  mutHornCount:g.ri(0,5),
  mutHornShape:g.pick(['spike','curved','branch','crystal','bulb']),
  mutHornSide:g.ri(0,2),
  mutHue:Math.round(g.rf(-180,180)*10)/10,
  /* 追加の目: 数・置き場所・左右非対称 */
  mutEyeCount:g.ri(0,4),
  mutEyePlace:g.pick(['forehead','side','crown','stalk']),
  mutEyeAsym:g.chance(.45),
  /* 尾の変異: 追加・分岐・ヒレ化・触手化・輪化 */
  mutTail:g.pick(['none','extra','forked','fintail','tentacletail','ringtail','none']),
  mutTailCount:g.ri(1,3),
  /* 膜の変異: 体の輪郭に沿って統合する */
  mutMembrane:g.pick(['none','veil','frill','sail','web','none']),
  /* 左右で種類と数が違う付属器官（非対称変異） */
  mutAppL:g.pick(['fin','arm','tentacle','spikelimb','winglet','claw','antenna','none']),
  mutAppR:g.pick(['fin','arm','tentacle','spikelimb','winglet','claw','antenna','none']),
  mutAppCountL:g.ri(0,3),
  mutAppCountR:g.ri(0,3),
  /* 第2の器官と、模様色の独立シフト（型破りな色・模様用） */
  mutOrgan:g.pick(['none','sac','crestfin','sensorypit','glowcore','twinspine','eyecrown','none']),
  mutPatternHue:Math.round(g.rf(-180,180)*10)/10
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
 /* 同じ種でも個体ごとに色・模様密度・目・体格へ小さな揺らぎを加え、
    同じ見た目が重ならないようにする。種としての同一性は保たれる範囲に収める */
 const gj=sp.genome?Object.assign({},sp.genome):null;
 if(gj){
  if(gj.hue!=null)gj.hue=Math.round(clamp(gj.hue+g.rf(-6,6),-80,80)*10)/10;
  if(gj.accentHue!=null)gj.accentHue=Math.round(clamp(gj.accentHue+g.rf(-10,10),-140,140)*10)/10;
  if(gj.pattern)gj.pattern=Math.round(clamp(gj.pattern+g.rf(-.15,.15),.5,1.9)*1000)/1000;
  if(gj.eye)gj.eye=Math.round(clamp(gj.eye+g.rf(-.08,.08),.6,1.6)*1000)/1000;
  if(gj.body)gj.body=Math.round(clamp(gj.body+g.rf(-.04,.04),.74,1.28)*1000)/1000;
  if(gj.height)gj.height=Math.round(clamp(gj.height+g.rf(-.04,.04),.74,1.28)*1000)/1000;
  if(gj.appendageHue!=null)gj.appendageHue=Math.round(clamp(gj.appendageHue+g.rf(-14,14),-170,170)*10)/10;
  if(gj.mutHue!=null)gj.mutHue=Math.round(clamp(gj.mutHue+g.rf(-18,18),-185,185)*10)/10;
  if(gj.mutPatternHue!=null)gj.mutPatternHue=Math.round(clamp(gj.mutPatternHue+g.rf(-18,18),-185,185)*10)/10;
 }
 const indColor=shiftHue(sp.color,Math.round(g.rf(-5,5)),g.rf(.96,1.04),g.rf(-.02,.02));
 const indAccent=shiftHue(sp.accent,Math.round(g.rf(-8,8)),g.rf(.95,1.05),g.rf(-.02,.02));
 return {id:'c'+Date.now().toString(36)+Math.floor(Math.random()*99999).toString(36),
  speciesId:sp.id,speciesName:opts.name||'未命名',name:opts.name||'未命名',
  color:indColor,accent:indAccent,
  bodyPlan:sp.bodyPlan,bodyPlanName:sp.bodyPlanName,adaptation:sp.adaptation,parts:Object.assign({},sp.parts),personality:sp.personality,favorite:sp.favorite,size:sp.size,rarity:sp.rarity,rarityName:sp.rarityName,
  ecology:sp.ecology,habitat:sp.habitat,room:sp.room,motion:sp.motion||'walk',voice:sp.voice||null,trait:sp.trait||'',temperament:sp.temperament||'',genome:gj,baitPreference:sp.baitPreference||null,tastePreference:sp.tastePreference?Object.assign({},sp.tastePreference):null,captureCompatibility:sp.captureCompatibility?Object.assign({},sp.captureCompatibility):null,
  scale:Math.round(g.rf(.85,1.18)*(sp.scale||1)*({'とても小さい':.9,'小さい':.95,'中くらい':1,'大きい':1.05,'とても大きい':1.1}[sp.size]||1)*1000)/1000,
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
 /* 旧仕様の体型バッジLv2・Lv3（-2/-3）は廃止。Lv1（15種）はそのまま引き継ぐ。
    廃止した型のバッジは移行先の型のバッジへ読み替え、条件は記録から再計算する */
 state.badges=[...new Set(state.badges.map(id=>{
  const m=/^plan-(.+)-1$/.exec(id);
  return m&&LEGACY_BODY_PLANS[m[1]]?'plan-'+LEGACY_BODY_PLANS[m[1]]+'-1':id;
 }).filter(id=>valid.has(id)))];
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
 /* 色違いの仕組みは廃止。旧セーブの色違い生物は通常個体として保持する */
 out.creatures.forEach(c=>{ensureBodyPlan(c);delete c.shiny;if(c.name)c.speciesName=c.name});
 Object.keys(out.speciesDex).forEach(id=>{
  const e=out.speciesDex[id];
  /* 保存するのは捕まえた生物だけ。遭遇しただけの種は残さない */
  if(!e||!e.species||!e.caughtAt){delete out.speciesDex[id];return}
  ensureBodyPlan(e.species);
  delete e.shinySeen;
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
 if(out.dexPlanFilter!=='all'&&!BODY_PLAN_IDS.includes(out.dexPlanFilter))
  out.dexPlanFilter=LEGACY_BODY_PLANS[out.dexPlanFilter]||'all';
 /* 既存データでも、訪れた惑星・生物・星系の記録からバッジを判定する */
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
  planetName:creature.planetName,areaName:creature.areaName||''};
 state.creatures.forEach(x=>{if(x.speciesId===creature.speciesId)x.speciesName=creature.name});
 return true;
}
function applyCapture(state,sp,individual,baitId){
 ensureBodyPlan(sp);ensureBodyPlan(individual);
 /* 未解放の部屋には入れない。解放済みの部屋へ自動配置する */
 assignUnlockedRoom(individual,state.level);
 if(baitId&&state.bait)state.bait.baits=(state.bait.baits||[]).filter(b=>b.id!==baitId);
 const isNew=!state.speciesDex[sp.id]||!state.speciesDex[sp.id].caughtAt;
 const hasSame=state.creatures.some(c=>c.speciesId===sp.id);
 let kept=false,note='';
 if(!hasSame){state.creatures.push(individual);kept=true;note='船に迎えた。'}
 else note='同じ種がすでに船にいるため、図鑑記録を更新して惑星へ帰した。';
 individual.speciesName=individual.name;
 const prevDex=state.speciesDex[sp.id]||{};
 const playerName=isPlayerNamed(individual.name)?individual.name:
  (isPlayerNamed(prevDex.playerName)?prevDex.playerName:null);
 const dexSpecies=Object.assign({},sp,{name:playerName||'未知の生物',unnamed:!playerName});
 if(playerName)dexSpecies.playerName=playerName;else delete dexSpecies.playerName;
 state.speciesDex[sp.id]={species:dexSpecies,
  seenAt:prevDex.seenAt||individual.caughtAt,
  caughtAt:individual.caughtAt,planetName:individual.planetName,areaName:individual.areaName};
 if(playerName)state.speciesDex[sp.id].playerName=playerName;
 const xp=isNew?30:5;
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
  state.speciesDex[sp.id]={species:sp,seenAt:ind.caughtAt,caughtAt:ind.caughtAt,planetName:ind.planetName,areaName:'',};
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

/* v5.4.0: Base Anatomy and Randomized Mutations の基本解剖を適応。
   基本型50種はモデル生物の実際の解剖構造（体の節・骨格・関節・筋肉の
   つながり）と自然な比率で描き、トカゲはトカゲ、カエルはカエルと
   形そのもので判別できるようにする。変異・装飾・色などのランダム要素は
   その上に統合する（基本の骨格とシルエットは変異で崩さない）。
   生物は8bitピクセルアートとして、最初から24×24ドットの格子で描く。
   高解像度の絵を低解像度化するのではなく、輪郭・顔・手足・翼・触手などの
   パーツをすべてドット単位で組み合わせる。陰影は左上の明部と右下の暗部だけに絞り、
   ディザリングや滑らかなグラデーションは使わない。色数は限る。
   基本型50種はそれぞれ独立した姿で描き分ける。四足歩行・横長シルエットが自然な型は
   横向き（頭は右、尾は左、遠い側の脚は暗く）、正面が自然な型は正面寄りで、
   大きな頭と小さな体、はっきりした輪郭、シンプルな目にする。
   個体差（色・模様・目・耳・尾・装飾・ゲノム）はパーツの組み合わせで出す。
   機械型・幽霊型のような形は入れない。
   v5.5.0: Realistic Shape and Form を追加適応。リアルさは物理的な形と
   体積感だけに集中させ、基盤の体には左上光源の球面状ボリューム陰影（5段）と
   仕上げのフォルムパス（上面の受光・下面の接地影）を通して、有機的な体積・
   自然な曲線・部位同士の自然な移行を出す。体を幾何形やカートゥーン風に
   単純化はしない。ランダムな特徴・器官・色・模様は無制限のままにする。
   v5.6.0: リアルさは陰影ではなく基本形の「形」そのものの話として再適応。
   陰影（5段パレット・球面陰影・フォルムパス）は v5.5.0 のまま変更せず、
   基本型の輪郭・シルエット・各部位の形とつながり・比率だけを、断面
   プロファイル（profH/profV）でモデル生物の実際の形に合わせて描き直した
   （四足の有機的な胴、魚の紡錘形、鳥の涙形、ペンギンの卵形、カエルの
   平たい頭、クモの大小の腹部と頭胸部など）。 */
const CREATURE_SPRITE_SIZE=24;
/* Alien Creature Generator 仕様の追加形質。
   ゲノムに新しい軸がある種はそれを使い、旧セーブのゲノムには種IDから
   決定的に導いて後付けする（同じ種は常に同じ追加形質。保存データは壊さない） */
function alienTraitsOf(sp,genome){
 genome=genome||{};
 let base;
 if(genome.appendage!==undefined){
  base={appendage:genome.appendage,appendageCount:genome.appendageCount||1,
   appendageSide:genome.appendageSide||0,appendageHue:genome.appendageHue||0,
   texture:genome.texture||'smooth',texture2:genome.texture2||null,
   glowMark:genome.glowMark||0,eyeLayout:genome.eyeLayout||'normal',
   segment:genome.segment||0,organ:genome.organ||'none'};
 }else{
  const g=rngFrom('alien8:'+(sp.id||sp.speciesId||sp.name||'creature'));
  base={
   appendage:g.pick(['none','fin','arm','tentacle','spikelimb','winglet','none','fin','tentacle']),
   appendageCount:g.ri(1,3),appendageSide:g.ri(0,2),
   appendageHue:Math.round(g.rf(-160,160)*10)/10,
   texture:g.pick(['smooth','scales','fur','shell','chitin','membrane','rough','metallic','smooth','scales']),
   texture2:g.chance(.45)?g.pick(['scales','fur','shell','membrane','metallic','rough','chitin']):null,
   glowMark:g.ri(0,2),
   eyeLayout:g.pick(['normal','normal','compound','triple','stalk','single']),
   segment:g.chance(.4)?g.ri(1,3):0,
   organ:g.pick(['none','sac','crestfin','sensorypit','glowcore','none'])};
 }
 /* 突然変異の軸。新しいゲノムはそのまま使い、旧セーブのゲノムには
    種IDから決定的に導いて後付けする（同じ種は常に同じ変異。保存は壊さない） */
 if(genome.mutVersion){
  base.mutSeverity=genome.mutSeverity||0;
  base.mutHornCount=genome.mutHornCount||0;
  base.mutHornShape=genome.mutHornShape||'spike';
  base.mutHornSide=genome.mutHornSide||0;
  base.mutHue=genome.mutHue||0;
  base.mutEyeCount=genome.mutEyeCount||0;
  base.mutEyePlace=genome.mutEyePlace||'forehead';
  base.mutEyeAsym=!!genome.mutEyeAsym;
  base.mutTail=genome.mutTail||'none';
  base.mutTailCount=genome.mutTailCount||1;
  base.mutMembrane=genome.mutMembrane||'none';
  base.mutAppL=genome.mutAppL||'none';
  base.mutAppR=genome.mutAppR||'none';
  base.mutAppCountL=genome.mutAppCountL||0;
  base.mutAppCountR=genome.mutAppCountR||0;
  base.mutOrgan=genome.mutOrgan||'none';
  base.mutPatternHue=genome.mutPatternHue||0;
 }else{
  const m=rngFrom('alien53:'+(sp.id||sp.speciesId||sp.name||'creature'));
  const r=m.r();
  base.mutSeverity=r<.22?0:r<.62?1:r<.88?2:3;
  base.mutHornCount=m.ri(0,5);
  base.mutHornShape=m.pick(['spike','curved','branch','crystal','bulb']);
  base.mutHornSide=m.ri(0,2);
  base.mutHue=Math.round(m.rf(-180,180)*10)/10;
  base.mutEyeCount=m.ri(0,4);
  base.mutEyePlace=m.pick(['forehead','side','crown','stalk']);
  base.mutEyeAsym=m.chance(.45);
  base.mutTail=m.pick(['none','extra','forked','fintail','tentacletail','ringtail','none']);
  base.mutTailCount=m.ri(1,3);
  base.mutMembrane=m.pick(['none','veil','frill','sail','web','none']);
  base.mutAppL=m.pick(['fin','arm','tentacle','spikelimb','winglet','claw','antenna','none']);
  base.mutAppR=m.pick(['fin','arm','tentacle','spikelimb','winglet','claw','antenna','none']);
  base.mutAppCountL=m.ri(0,3);
  base.mutAppCountR=m.ri(0,3);
  base.mutOrgan=m.pick(['none','sac','crestfin','sensorypit','glowcore','twinspine','eyecrown','none']);
  base.mutPatternHue=Math.round(m.rf(-180,180)*10)/10;
 }
 return base;
}
function creaturePalette(hex){
 /* v5.5.0: 体積感を出すため陰影を5段にする（ハイライト／明部／基色／影／最暗部） */
 return {base:hex,hi:shade(hex,1.52),light:shade(hex,1.28),dark:shade(hex,.68),deep:shade(hex,.46)};
}
/* 型ごとの自然な色の候補（参考用に保持。体の色は種ごとのランダム生成を使う） */
const NATURAL_COLORS={
 fish:{c:['#3f8fd8','#e8763a','#c94f43','#8fa8b8','#3fae8a'],a:['#f4f1de','#ffe28a','#2b4a73']},
 deepfish:{c:['#2e3a5c','#3a2e5c','#26343e','#4a2e3e'],a:['#8ef6ff','#ffe28a','#7dffc8']},
 insect:{c:['#7a9a3a','#8a6a34','#5c7a34','#a8733a'],a:['#3a2a1a','#d8c98a','#f4f1de']},
 beetle:{c:['#3a2a20','#5c2e22','#2e3a26','#6e3a1e'],a:['#8a5a34','#c98f3d','#3a2a1a']},
 dragonfly:{c:['#3a7a8a','#4a8a5c','#7a5c8a','#8a4a3a'],a:['#cfe8ff','#e8f4ff','#ffe28a']},
 bird:{c:['#4a8ac9','#c9533a','#e8c33a','#5c9a6a','#7a6ab0'],a:['#f4f1de','#ffe28a','#2b4a73']},
 owl:{c:['#8a6a44','#6e5136','#9a7a52','#5c4630'],a:['#f4f1de','#d8c98a','#3a2a1a']},
 penguin:{c:['#232c3e','#2b3648','#1e2836'],a:['#f4f1de','#ffb347','#ffe28a']},
 beast:{c:['#b08954','#9a7a4e','#c9a06a','#8a6a44'],a:['#f4f1de','#6e5136','#3a2a1a']},
 unicornbeast:{c:['#e8e2d4','#d8cfc0','#cbbfa8','#e4d8e2'],a:['#ffe28a','#c9a06a','#f4f1de']},
 longear:{c:['#b08954','#9a7a4e','#c9b18a','#8a6a44'],a:['#f4f1de','#ff9db8','#3a2a1a']},
 reptile:{c:['#6a9a4a','#7a8a3a','#8a7a3a','#5c8a44'],a:['#d8c98a','#4a6a34','#f4f1de']},
 lizard:{c:['#6aa84f','#8aa83f','#a8893f','#5c9a5c'],a:['#d8c98a','#3f6a34','#ffe28a']},
 crocodile:{c:['#5c7a3a','#4e6a34','#6a7a3a','#556b2f'],a:['#d8c98a','#3a4a26','#f4f1de']},
 chameleon:{c:['#5ca84f','#4a9a6a','#6ab04a','#3f9a7a'],a:['#ffe28a','#ff9db8','#3fd8ff']},
 jelly:{c:['#e8a8c8','#a8c8e8','#c8a8e0','#f0c8d8'],a:['#ffffff','#ffe28a','#8ef6ff']},
 crustacean:{c:['#c9533a','#b04a34','#cd6a3a','#a8432e'],a:['#f4f1de','#ffe28a','#3a2a1a']},
 shrimp:{c:['#e88a6a','#e07a5f','#eda07e','#d96f52'],a:['#f4f1de','#c9533a','#ffe28a']},
 hermit:{c:['#d97a4a','#c96a3f','#e08a54'],a:['#c98f6a','#a8763f','#8a5a34']},
 plant:{c:['#4a9a4e','#5ca854','#3f8a44'],a:['#ff8ab0','#ffe28a','#ff6b6b']},
 flowercrown:{c:['#5ca854','#4a9a4e','#6ab04a'],a:['#ff8ab0','#ff6b6b','#ffe28a']},
 pitcher:{c:['#4a9a4e','#5c9a44','#6a9a3f'],a:['#a83a4a','#c9533a','#d8c98a']},
 amphibian:{c:['#5ca84f','#4a9a44','#6ab04a','#7aa83f'],a:['#f4f1de','#ffe28a','#3a2a1a']},
 frog:{c:['#4fae4a','#5cb85c','#43a047','#6ab04a'],a:['#f4f1de','#ffe28a','#2e5c2e']},
 mollusk:{c:['#b09a7a','#a88a68','#c0aa86','#9a8262'],a:['#f4f1de','#d8c98a','#8a6a4a']},
 snail:{c:['#c9a06a','#b8905c','#d8b07e'],a:['#a85a3a','#c9733a','#8a6a34']},
 squid:{c:['#c9738a','#b85c74','#d98aa0','#a85a6a'],a:['#f4f1de','#8ef6ff','#3a2a1a']},
 crystal:{c:['#8ec9d8','#a8b8e0','#98d8c8','#b8a8d8'],a:['#ffffff','#ffe28a','#8ef6ff']},
 gem:{c:['#7ab8d8','#b87ad8','#7ad8a8','#d87a9a'],a:['#ffffff','#ffe28a','#f4f1de']},
 serpent:{c:['#5c9a44','#6aa84f','#8a7a3a','#4a8a5c'],a:['#d8c98a','#3a2a1a','#f4f1de']},
 tsuchinoko:{c:['#8a7a4a','#7a6a3e','#9a8656','#6a5c34'],a:['#d8c98a','#f4f1de','#3a2a1a']},
 turtle:{c:['#7a8a4a','#6a7a3e','#8a8656'],a:['#5c7a3a','#4a6a34','#6a8a44']},
 seaturtle:{c:['#5c8a6a','#4e7a5e','#6a9a74'],a:['#7aa84f','#5c8a44','#d8c98a']},
 bat:{c:['#6a5136','#7a5c40','#5c4a6a','#86644a'],a:['#d8c98a','#2b2233','#f4f1de']},
 octopus:{c:['#c95a6a','#b84a5c','#d96a74','#a84352'],a:['#f4f1de','#ffe28a','#8ef6ff']},
 seahorse:{c:['#d8a84a','#c9973f','#e0b45c','#c9853f'],a:['#f4f1de','#ff8ab0','#3a2a1a']},
 spider:{c:['#5c4a38','#6a5136','#4e4238','#7a5c40'],a:['#c9533a','#d8c98a','#f4f1de']},
 butterfly:{c:['#e8763a','#7a6ab0','#c9537a','#4a8ac9'],a:['#f4f1de','#ffe28a','#2b2233']},
 fungus:{c:['#c9533a','#b85c3a','#d98a5c','#a8432e'],a:['#f4f1de','#ffffff','#d8c98a']},
 tentacle:{c:['#7a6ab0','#8a5c9a','#6a5ca8','#9a6ab0'],a:['#f4f1de','#ff9db8','#8ef6ff']},
 manta:{c:['#3a4453','#46525f','#323c47'],a:['#f4f1de','#d8e2ea','#8ef6ff']},
 crab:{c:['#c9432e','#b83a28','#d94f33','#a83224'],a:['#f4f1de','#ffe28a','#3a2a1a']},
 elephant:{c:['#9aa4ae','#8b95a1','#a5adb6','#939ea9'],a:['#f4f1de','#d8d2c4','#6a747e']},
 tiger:{c:['#e8933a','#e0852f','#eda34a'],a:['#2b2118','#3a2a1a','#f4f1de']},
 monkey:{c:['#9a7248','#8a6238','#a87f52'],a:['#e8cba8','#f4e3c8','#3a2a1a']},
 lion:{c:['#d8a95c','#c9973f','#e0b45c'],a:['#8a5a26','#6e451e','#f4f1de']},
 giraffe:{c:['#e8bc5c','#e0aa44','#edb95e'],a:['#9a6224','#8a5a26','#6e451e']},
 hippo:{c:['#8d8296','#7e7389','#9a8fa3'],a:['#f4f1de','#d8cfd8','#5c5468']},
 bear:{c:['#7a5130','#6a4526','#8a5f36','#54381f'],a:['#d8b98a','#3a2a1a','#f4f1de']},
 rabbit:{c:['#e8e2d8','#d8cfc4','#efe9e0','#cbbfae'],a:['#ff9db8','#f4f1de','#8a6a4a']},
 shark:{c:['#7d93a8','#6e859c','#8fa4b8','#5f7d99'],a:['#f4f1de','#d8e2ea','#3a4c63']},
 whale:{c:['#5d7d99','#4e6d8c','#6e8ca8','#71879b'],a:['#f4f1de','#d8e2ea','#ffe28a']},
 dolphin:{c:['#8fa4b8','#7d99b5','#9db2c4','#6e94b8'],a:['#f4f1de','#ffffff','#3a4c63']},
 seal:{c:['#a8a29a','#98928a','#b5aea4','#8f968f'],a:['#f4f1de','#6e6258','#3a2a1a']},
 starfish:{c:['#e8763a','#e0852f','#d96a4a','#c9533a'],a:['#ffe28a','#f4f1de','#a8432e']},
 anglerfish:{c:['#4a3a52','#3d3247','#57455e','#463950'],a:['#ffe93d','#8ef6ff','#f4f1de']},
 oarfish:{c:['#b8c4cc','#a8b6c2','#c2ccd4','#9fb0bc'],a:['#c9432e','#e8763a','#3a4c63']},
 coelacanth:{c:['#4a5d78','#3f5269','#55687f','#46586e'],a:['#f4f1de','#d8e2ea','#8ef6ff']},
 nautilus:{c:['#c9853f','#b8763a','#d1944a','#a8763f'],a:['#f4f1de','#8a5a34','#3a2a1a']},
 tubeworm:{c:['#e8e2d8','#ded6c8','#efe9e0','#d5ccbd'],a:['#c9432e','#e8763a','#f4f1de']},
 plesiosaur:{c:['#5d7d6e','#4e6d5f','#6c8c7c','#557568'],a:['#f4f1de','#d8c98a','#3a4c63']},
 mammoth:{c:['#8a6242','#7a5438','#966e4c','#6e4c32'],a:['#f4f1de','#d8c98a','#3a2a1a']},
 rhino:{c:['#9a958c','#8c877f','#a5a099','#847f78'],a:['#f4f1de','#d8d2c4','#3a2a1a']},
 moose:{c:['#6e5136','#5f4630','#7a5c40','#55402c'],a:['#d8b98a','#3a2a1a','#f4f1de']},
 camel:{c:['#c9973f','#ba8a3a','#d4a54a','#ad8136'],a:['#8a5a26','#f4f1de','#3a2a1a']},
 wolf:{c:['#8b8f96','#7c8087','#9a9ea6','#6f7d8c'],a:['#f4f1de','#3a2a1a','#d8e2ea']},
 fox:{c:['#e8763a','#e0852f','#eda34a','#d96f3a'],a:['#f4f1de','#ffffff','#3a2a1a']},
 deer:{c:['#b08954','#a87f52','#bc975e','#9a7a4e'],a:['#f4f1de','#ffffff','#6e5136']},
 horse:{c:['#96603c','#87552f','#a8734a','#6e5136'],a:['#3a2a1a','#f4f1de','#d8b98a']},
 cheetah:{c:['#e8bc5c','#e0aa44','#edb95e','#d8a33f'],a:['#2b2118','#3a2a1a','#f4f1de']},
 mantis:{c:['#5ca84f','#4a9a44','#6ab04a','#8aa83f'],a:['#3a2a1a','#d8c98a','#f4f1de']},
 stagbeetle:{c:['#3a2a20','#2e211a','#463226','#241a14'],a:['#8a5a34','#c98f3d','#f4f1de']},
 grasshopper:{c:['#7aa83f','#6a9a3a','#8ab04a','#a8893f'],a:['#3a2a1a','#d8c98a','#f4f1de']},
 bee:{c:['#e8bc3a','#dda92f','#f0c644','#d4a52a'],a:['#2b2118','#3a2a1a','#e8f4ff']},
 ant:{c:['#8a4a2a','#7a3f24','#96603c','#5c3420'],a:['#3a2a1a','#d8c98a','#f4f1de']},
 eyeball:{c:['#8a6ab0','#7a5ca8','#9a74bc','#6a5ca8'],a:['#f4f1de','#8ef6ff','#ffe28a']},
 brain:{c:['#e8a8b8','#e09bb0','#f0bcc8','#d98aa5'],a:['#f4f1de','#8ef6ff','#ffffff']},
 ring:{c:['#7a9a5c','#6a8a4e','#8aa864','#5c7a44'],a:['#d8c98a','#3a2a1a','#f4f1de']},
 multihead:{c:['#4a7a6a','#3f6d5e','#557f6e','#35604f'],a:['#d8c98a','#ffe28a','#3a2a1a']},
 balloon:{c:['#e8b84a','#e0aa44','#f0cc6a','#d99a3f'],a:['#f4f1de','#ff8ab0','#3fd8ff']},
 mouthbelly:{c:['#a85a7a','#9a4e6e','#b8688a','#8f4563'],a:['#f4f1de','#ffe28a','#3a2a1a']},
 gloworgan:{c:['#5c8a7a','#4e7a6a','#6a9a86','#44705f'],a:['#39f5e6','#b6ff3d','#ffe93d']},
 eyeburst:{c:['#6a5a8a','#5d4e7c','#786a9a','#52446e'],a:['#f4f1de','#8ef6ff','#ffe28a']},
 symbiont:{c:['#7a9a8a','#6a8a7a','#8aa894','#5f7d6e'],a:['#ff8ab0','#ffe28a','#f4f1de']},
 reversejoint:{c:['#8a7a5c','#7d6e50','#97855f','#6e6046'],a:['#d8c98a','#3a2a1a','#f4f1de']},
 liquid:{c:['#4aa8c9','#3f9ab8','#5cb8d4','#3590ac'],a:['#ffffff','#8ef6ff','#b6ff3d']},
 kangaroo:{c:['#b08954','#a87f52','#bc975e','#9a7a4e'],a:['#f4f1de','#6e5136','#3a2a1a']},
 koala:{c:['#9aa0a8','#8b9096','#a5aab2','#82878f'],a:['#f4f1de','#ff9db8','#3a2a1a']},
 panda:{c:['#e8e4dc','#ded9d0','#f0ece4','#d5d0c6'],a:['#2b2118','#3a2a1a','#f4f1de']},
 sloth:{c:['#8a7a5e','#7d6e54','#97876a','#6e6048'],a:['#5c7a34','#d8c98a','#3a2a1a']},
 armadillo:{c:['#a8906a','#9a805e','#b59e78','#8f7752'],a:['#d8c98a','#3a2a1a','#f4f1de']},
 hedgehog:{c:['#8a6a44','#7d5f3a','#97804f','#6e5136'],a:['#f4e3c8','#3a2a1a','#d8b98a']},
 mole:{c:['#5c5468','#524a5e','#665e74','#483f52'],a:['#ff9db8','#d8c98a','#3a2a1a']},
 beaver:{c:['#8a5f36','#7a5130','#966e42','#6a4526'],a:['#f4f1de','#d8b98a','#3a2a1a']},
 flamingo:{c:['#f0a8b8','#e89bab','#f4bcc8','#e08fa5'],a:['#f4f1de','#ffe28a','#3a2a1a']},
 peacock:{c:['#2e6da8','#276398','#3a7ab5','#1f5a94'],a:['#2fe8c8','#ffe28a','#3a7a34']},
 ostrich:{c:['#6e6258','#62564e','#7a6e64','#574d46'],a:['#f4f1de','#d8cfc4','#3a2a1a']},
 wombat:{c:['#8a7a68','#7d6e5e','#978874','#6e6050'],a:['#f4f1de','#d8b98a','#3a2a1a']},
 platypus:{c:['#7a5c3a','#6e5136','#866644','#5f4630'],a:['#e8c98a','#3a2a1a','#f4f1de']},
 frilled:{c:['#a8895a','#9a7a4e','#b59a68','#8f6f42'],a:['#e8763a','#d8c98a','#3a2a1a']}
};
/* 型ごとの代表模様（参考用に保持。模様はランダムに選ぶ） */
const PLAN_PATTERNS={
 fish:['stripes','spots','belly','speckle','none'],deepfish:['speckle','spots','none'],
 insect:['stripes','spots','speckle','none'],beetle:['speckle','none','belly'],
 dragonfly:['none','speckle'],bird:['belly','spots','speckle','none','stripes'],
 owl:['speckle','belly','none'],penguin:['belly','none'],
 beast:['spots','speckle','belly','none'],unicornbeast:['none','speckle','belly'],
 longear:['none','spots','belly','speckle'],reptile:['spots','stripes','speckle','diamond','belly'],
 lizard:['spots','stripes','speckle','none'],crocodile:['speckle','spots','none'],
 chameleon:['spots','speckle','stripes','none'],jelly:['spots','speckle','none','stars'],
 crustacean:['stripes','spots','speckle','none'],shrimp:['stripes','speckle','none'],
 hermit:['none','speckle'],plant:['none','spots','speckle'],flowercrown:['none','spots'],
 pitcher:['none','speckle','stripes'],amphibian:['spots','speckle','belly','none'],
 frog:['spots','speckle','belly','none'],mollusk:['none','speckle','stripes'],
 snail:['none','speckle'],squid:['spots','speckle','none','stripes'],
 crystal:['stars','speckle','none'],gem:['none','stars','speckle'],
 serpent:['stripes','spots','diamond','speckle','belly','none'],tsuchinoko:['spots','speckle','none'],
 turtle:['diamond','spots','speckle','none'],seaturtle:['spots','diamond','speckle','none'],
 bat:['none','belly','speckle'],octopus:['spots','speckle','none'],
 seahorse:['stripes','spots','speckle','none'],spider:['spots','speckle','none','stripes'],
 butterfly:['spots','stripes','speckle','stars'],fungus:['spots','speckle','none'],
 tentacle:['spots','speckle','none'],manta:['spots','speckle','none'],
 crab:['spots','speckle','stripes','none'],elephant:['none','speckle'],
 tiger:['stripes','none'],monkey:['belly','none','speckle'],lion:['none','belly','speckle'],
 giraffe:['spots','speckle','none'],hippo:['none','speckle'],bear:['none','belly','speckle'],
 rabbit:['none','belly','spots','speckle'],
 shark:['belly','none','speckle'],whale:['belly','none','speckle'],dolphin:['belly','none','speckle'],
 seal:['spots','speckle','belly','none'],starfish:['speckle','spots','stars','none'],
 anglerfish:['speckle','spots','none'],oarfish:['spots','speckle','none'],coelacanth:['spots','speckle','none'],
 nautilus:['stripes','speckle','none'],tubeworm:['stripes','speckle','none'],plesiosaur:['speckle','spots','belly','none'],
 mammoth:['speckle','none'],rhino:['none','speckle'],moose:['none','speckle','belly'],
 camel:['none','speckle','belly'],wolf:['belly','speckle','none'],fox:['belly','none','speckle'],
 deer:['spots','speckle','belly','none'],horse:['none','speckle','spots','belly'],
 cheetah:['spots','speckle','none'],mantis:['none','speckle','stripes'],stagbeetle:['none','speckle'],
 grasshopper:['stripes','speckle','none'],bee:['stripes','none','speckle'],ant:['none','speckle','stripes'],
 eyeball:['speckle','spots','none'],brain:['speckle','none','stars'],ring:['stripes','speckle','spots','none'],
 multihead:['speckle','spots','diamond','none'],balloon:['spots','speckle','none','belly'],
 mouthbelly:['speckle','spots','none'],gloworgan:['stars','speckle','none'],eyeburst:['speckle','spots','none'],
 symbiont:['spots','speckle','belly','none'],reversejoint:['speckle','stripes','spots','none'],
 liquid:['speckle','none','stars'],kangaroo:['belly','none','speckle'],koala:['belly','none','speckle'],
 panda:['belly','none','speckle'],sloth:['belly','none','speckle'],armadillo:['stripes','none','speckle'],
 hedgehog:['none','speckle','belly'],mole:['none','speckle','belly'],beaver:['belly','none','speckle'],
 flamingo:['belly','none','speckle'],peacock:['spots','stars','speckle','none'],ostrich:['belly','none','speckle'],
 wombat:['none','speckle','belly'],platypus:['none','speckle','belly'],frilled:['spots','speckle','stripes','none']
};
/* 型ごとの自然な大きさ（表示倍率）。虫・クモ・蝶などの小さい型は小さく、
   象・キリン・カバなどの大きい型でも1.0を超えない */
const PLAN_NATURAL_SCALE={
 fish:.72,deepfish:.78,insect:.55,beetle:.58,dragonfly:.6,bird:.68,owl:.72,penguin:.78,
 beast:.85,unicornbeast:.9,longear:.7,reptile:.8,lizard:.66,crocodile:.92,chameleon:.62,
 jelly:.8,crustacean:.66,shrimp:.6,hermit:.64,plant:.7,flowercrown:.68,pitcher:.7,
 amphibian:.62,frog:.6,mollusk:.6,snail:.58,squid:.74,crystal:.7,gem:.66,
 serpent:.84,tsuchinoko:.7,turtle:.8,seaturtle:.88,bat:.66,octopus:.8,seahorse:.6,
 spider:.52,butterfly:.55,fungus:.66,tentacle:.82,manta:.9,crab:.68,
 elephant:1,giraffe:1,hippo:.96,bear:.92,tiger:.9,lion:.92,monkey:.72,rabbit:.64,
 shark:.92,whale:1,dolphin:.88,seal:.82,starfish:.6,anglerfish:.8,oarfish:.95,
 coelacanth:.85,nautilus:.7,tubeworm:.66,plesiosaur:.98,mammoth:1,rhino:.97,
 moose:.95,camel:.95,wolf:.86,fox:.74,deer:.9,horse:.96,cheetah:.86,mantis:.56,
 stagbeetle:.58,grasshopper:.55,bee:.5,ant:.48,
 eyeball:.7,brain:.78,ring:.8,multihead:.9,balloon:.85,mouthbelly:.82,
 gloworgan:.75,eyeburst:.8,symbiont:.78,reversejoint:.88,liquid:.8,
 kangaroo:.9,koala:.72,panda:.88,sloth:.7,armadillo:.7,hedgehog:.55,mole:.55,
 beaver:.74,flamingo:.85,peacock:.84,ostrich:.95,wombat:.7,platypus:.66,frilled:.62
};
function naturalScaleOf(sp){
 const plan=(sp&&(sp.bodyPlan||(sp.parts&&sp.parts.body)))||'beast';
 return PLAN_NATURAL_SCALE[plan]||.78;
}
/* 表示倍率: 型の自然な大きさ × 控えめな個体差（±8%程度）。
   旧セーブの極端な scale 値でも大きすぎる表示にならない */
function creatureDisplayScale(sp){
 const raw=clamp((sp&&sp.scale)||1,.6,1.8);
 /* 個体差の幅は大きく取る（小さい個体から大きい個体まで）。
    型ごとの自然な大きさの比率は保つので、クモが象より大きくはならない */
 const ind=.78+(raw-.6)/1.2*.44;
 return clamp(naturalScaleOf(sp)*ind,.22,1.12);
}
function buildCreatureSpriteUncached(sp,frame){
 ensureBodyPlan(sp);
 const parts=sp.parts||{},planId=sp.bodyPlan||'beast',genome=sp.genome||{};
 const fr=(frame||0)+(genome.pose||0)*6;
 const def=bodyPlanById(planId),motion=sp.motion||def.motions[0];
 /* 色はランダム。種ごとに生成された色（型の色候補＋ゲノムの色相・彩度・明度の
    大きなずれ）をそのまま使い、個体ごとの色の違いをはっきり出す。
    色が変わっても、シルエットと型固有の体の構造でモデル生物だと判別できる */
 let baseHex=sp.color||'#7dff8a',accentHex=sp.accent||'#ffe28a';
 const C=creaturePalette(baseHex),A=creaturePalette(accentHex);
 const ink='#14202b',cream='#fff3d6',white='#ffffff',pink='#ff9db8',gold='#ffe28a';
 const green=creaturePalette('#43a85c'),brown=creaturePalette('#8a5a34');
 const bellyCol=genome.belly===1?A.light:genome.belly===2?C.light:cream;
 /* 内部座標は余白つきで持ち、最終スプライトは y*24+x のキーで返す */
 const cells=new Map(),K=(x,y)=>(y+8)*40+(x+8),kx=k=>k%40-8,ky=k=>Math.floor(k/40)-8;
 const set=(x,y,col)=>{x=Math.round(x);y=Math.round(y);
  if(x>=-6&&x<30&&y>=-6&&y<30&&col)cells.set(K(x,y),col)};
 const get=(x,y)=>cells.get(K(Math.round(x),Math.round(y)));
 const mEllipse=(cx,cy,rx,ry)=>{
  const m=new Set();
  for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
   const nx=(x-cx)/(rx+.45),ny=(y-cy)/(ry+.45);
   if(nx*nx+ny*ny<=1)m.add(K(x,y));
  }
  return m;
 };
 const mRect=(x,y,w,h)=>{
  const m=new Set();
  for(let yy=Math.round(y);yy<Math.round(y+h);yy++)for(let xx=Math.round(x);xx<Math.round(x+w);xx++)m.add(K(xx,yy));
  return m;
 };
 const mRound=(x,y,w,h,r)=>{
  const m=mRect(x,y,w,h);
  [[x,y,1,1],[x+w-1,y,-1,1],[x,y+h-1,1,-1],[x+w-1,y+h-1,-1,-1]].forEach(([cx,cy,dx,dy])=>{
   for(let j=0;j<r;j++)for(let i=0;i<r-j;i++)m.delete(K(cx+dx*i,cy+dy*j));
  });
  return m;
 };
 const mPoly=pts=>{
  const m=new Set(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const inside=(x,y)=>{
   let hit=false;
   for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const xi=pts[i][0],yi=pts[i][1],xj=pts[j][0],yj=pts[j][1];
    if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))hit=!hit;
   }
   return hit;
  };
  for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)
   for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++)
    if(inside(x,y))m.add(K(x,y));
  pts.forEach(p=>m.add(K(Math.round(p[0]),Math.round(p[1]))));
  return m;
 };
 const mLine=(pts,width)=>{
  const m=new Set(),w=width||1,o=Math.floor(w/2);
  for(let i=1;i<pts.length;i++){
   const [x0,y0]=pts[i-1],[x1,y1]=pts[i],steps=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));
   for(let j=0;j<=steps;j++){
    const x=Math.round(x0+(x1-x0)*j/steps),y=Math.round(y0+(y1-y0)*j/steps);
    for(let yy=0;yy<w;yy++)for(let xx=0;xx<w;xx++)m.add(K(x-o+xx,y-o+yy));
   }
  }
  return m;
 };
 const boundsOf=mask=>{
  let x0=99,y0=99,x1=-1,y1=-1;
  mask.forEach(k=>{const x=kx(k),y=ky(k);
   x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});
  return {x0,y0,x1,y1,w:Math.max(1,x1-x0+1),h:Math.max(1,y1-y0+1)};
 };
 const paint=(mask,col,opts)=>{
  opts=opts||{};
  if(opts.outline!==false){
   const edge=new Set();
   mask.forEach(k=>{const x=kx(k),y=ky(k);
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{
     if(!mask.has(K(x+d[0],y+d[1])))edge.add(K(x+d[0],y+d[1]));
    })});
   edge.forEach(k=>set(kx(k),ky(k),ink));
  }
  const b=boundsOf(mask),pal=typeof col==='object'?col:null;
  /* v5.5.0 Realistic Shape and Form: パーツごとに、左上を光源とする球面状の
     ボリューム陰影を付ける。光源に近い面はハイライト、下部と外周は影、
     最下部は最暗部にして、有機的な体積・曲面・厚みを出す。
     幾何学的な平坦化はせず、陰影はパレットの5段内に限る */
  const lx=b.x0+(b.w-1)*.36,ly=b.y0+(b.h-1)*.3,lr=Math.max(b.w,b.h)*.68;
  mask.forEach(k=>{
   const x=kx(k),y=ky(k);let c=pal?pal.base:col;
   if(pal&&opts.shade!==false&&b.w>=4&&b.h>=4){
    const d=Math.hypot(x-lx,y-ly)/lr,v=(y-b.y0)/Math.max(1,b.h-1);
    if(d<.3)c=pal.hi;
    else if(d<.62)c=pal.light;
    else if(v>.84)c=pal.deep;
    else if(v>.62||d>1.04)c=pal.dark;
   }
   set(x,y,c);
  });
  return mask;
 };
 const ellipse=(cx,cy,rx,ry,col,opts)=>paint(mEllipse(cx,cy,rx,ry),col,opts);
 const rect=(x,y,w,h,col,opts)=>paint(mRect(x,y,w,h),col,opts);
 const round=(x,y,w,h,r,col,opts)=>paint(mRound(x,y,w,h,r),col,opts);
 const poly=(pts,col,opts)=>paint(mPoly(pts),col,opts);
 const tri=(x,y,w,h,col,dir,opts)=>{
  const pts=dir==='down'?[[x,y],[x+w-1,y],[x+(w-1)/2,y+h-1]]:
   dir==='left'?[[x+w-1,y],[x+w-1,y+h-1],[x,y+(h-1)/2]]:
   dir==='right'?[[x,y],[x,y+h-1],[x+w-1,y+(h-1)/2]]:
   [[x,y+h-1],[x+w-1,y+h-1],[x+(w-1)/2,y]];
  return poly(pts,col,opts);
 };
 const line=(pts,width,col,opts)=>paint(mLine(pts,width),col,opts);
 /* v5.6.0: 基本形の「形」そのものを作り直すための断面プロファイル。
    列（または行）ごとに中心と半分の厚みを変えてマスクを作り、楕円や
    角丸矩形のような幾何学的な単純形ではなく、モデル生物の実際の
    輪郭（紡錘形・涙形・背の隆起・先細りなど）に合わせた有機的な
    シルエットにする。陰影（paint のシェーディング）には触れない */
 const profH=(x0,x1,cyOf,hOf)=>{
  const m=new Set();
  for(let x=Math.round(x0);x<=Math.round(x1);x++){
   const cy=cyOf(x),hh=Math.max(0,Math.round(hOf(x)));
   for(let y=Math.round(cy)-hh;y<=Math.round(cy)+hh;y++)m.add(K(x,y));
  }
  return m;
 };
 const profV=(y0,y1,cxOf,wOf)=>{
  const m=new Set();
  for(let y=Math.round(y0);y<=Math.round(y1);y++){
   const cx=cxOf(y),hw=Math.max(0,Math.round(wOf(y)));
   for(let x=Math.round(cx)-hw;x<=Math.round(cx)+hw;x++)m.add(K(x,y));
  }
  return m;
 };
 const clipTo=(mask,keep)=>{const out=new Set();
  mask.forEach(k=>{if(keep.has(k))out.add(k)});return out};
 const dot=(x,y,col,w,h)=>rect(x,y,w||1,h||1,col,{outline:false,shade:false});
 const sparkle=(x,y,col)=>{dot(x,y-1,col);dot(x,y+1,col);dot(x-1,y,col);dot(x+1,y,col);dot(x,y,white)};
 const glow=(x,y,col)=>{ellipse(x,y,2,2,col);dot(x,y,white);dot(x-1,y-1,white)};
 const star=(x,y,col)=>{dot(x,y-1,col);dot(x-1,y,col,3,1);dot(x,y+1,col);dot(x,y,white)};
 const pattern=(mask,kind,again)=>{
  if(!mask||!kind||kind==='none')return;
  const b=boundsOf(mask),g=rngFrom('sprite8-pattern:'+(sp.id||sp.name||planId)+':'+kind);
  const density=clamp(genome.pattern||1,.6,1.5);
  const put=(x,y,col)=>{if(mask.has(K(x,y)))set(x,y,col)};
  if(kind==='spots'){
   for(let i=0;i<Math.round(7*density);i++){
    const x=b.x0+Math.floor(g.r()*b.w),y=b.y0+Math.floor(g.r()*b.h);
    put(x,y,A.base);put(x+1,y,A.base);put(x,y+1,A.base);put(x+1,y+1,A.base);
   }
  }else if(kind==='stripes'){
   const gap=density>1.2?3:density<.8?5:4;
   for(let x=b.x0+1;x<=b.x1;x+=gap)for(let y=b.y0;y<=b.y1;y++)put(x,y,A.dark);
  }else if(kind==='belly'){
   mEllipse((b.x0+b.x1)/2,b.y0+b.h*.74,b.w*.3,b.h*.26).forEach(k=>{
    if(mask.has(k))set(kx(k),ky(k),cream)});
  }else if(kind==='speckle'){
   for(let i=0;i<Math.round(20*density);i++)
    put(b.x0+Math.floor(g.r()*b.w),b.y0+Math.floor(g.r()*b.h),g.chance(.5)?A.base:A.light);
  }else if(kind==='diamond'){
   const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
   mPoly([[cx,b.y0+1],[b.x1-1,cy],[cx,b.y1-1],[b.x0+1,cy]]).forEach(k=>{
    if(mask.has(k))set(kx(k),ky(k),A.base)});
  }else if(kind==='crescent'){
   const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
   const inner=mEllipse(cx+b.w*.18,cy,b.w*.26,b.h*.34);
   mEllipse(cx,cy,b.w*.26,b.h*.34).forEach(k=>{
    if(mask.has(k)&&!inner.has(k))set(kx(k),ky(k),A.light)});
  }else if(kind==='stars'){
   for(let i=0;i<3;i++){
    const x=Math.round(b.x0+(.25+.25*i)*b.w),y=Math.round(b.y0+(i%2?.66:.34)*b.h);
    if(mask.has(K(x,y)))star(x,y,A.light);
   }
  }else if(kind==='rings'){
   const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
   mask.forEach(k=>{
    const x=kx(k),y=ky(k);
    const d=Math.hypot((x-cx)/Math.max(1,b.w/2),(y-cy)/Math.max(1,b.h/2));
    if(d<.9&&Math.floor(d*5)%2===0)set(x,y,A.base);
   });
  }else if(kind==='checker'){
   for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++)
    if(mask.has(K(x,y))&&((Math.floor((x-b.x0)/2)+Math.floor((y-b.y0)/2))%2))set(x,y,A.base);
  }else if(kind==='zigzag'){
   for(let x=b.x0;x<=b.x1;x++){
    const y=Math.round((b.y0+b.y1)/2+((Math.floor((x-b.x0)/2)%2)?-1:1));
    put(x,y,A.base);put(x,y+1,A.dark);
   }
  }else if(kind==='heart'){
   const cx=Math.round((b.x0+b.x1)/2),cy=Math.round((b.y0+b.y1)/2);
   [[-2,-1],[-1,-1],[1,-1],[2,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2]]
    .forEach(([dx,dy])=>put(cx+dx,cy+dy,A.base));
  }
  if(!again&&genome.pattern2&&genome.pattern2!==kind&&kind!=='belly'&&
   ['spots','stripes','speckle','rings','checker','zigzag','heart','stars','diamond','crescent'].includes(genome.pattern2))
   pattern(mask,genome.pattern2,true);
 };
 /* 模様はランダム。縞・斑点・輪・チェッカー・ジグザグ・ハート・星などもそのまま描き、
    第2模様との重ね合わせでも個体差を大きく出す */
 let bodyPattern=parts.pattern||'none';
 const blink=(fr%96)>90;
 const eye=(cx,cy,scale)=>{
  /* 目はデフォルメでよいが、型の顔つきを壊さない大きさに抑える。
     白目の大きな丸目は使わず、瞳＋小さなハイライトで表現する */
  const type=parts.eyes||'dot',big=(genome.eye||1)*(scale||1)>=1.18,small=(genome.eye||1)*(scale||1)<=.8;
  if(blink||type==='sleepy'){dot(cx-1,cy,ink,3,1);return}
  if(type==='star'){
   rect(cx-1,cy-1,3,3,ink,{outline:false,shade:false});
   dot(cx,cy-1,gold);dot(cx-1,cy,gold,3,1);dot(cx,cy+1,gold);
  }
  else if(type==='triple'){
   rect(cx-1,cy-1,2,3,ink,{outline:false,shade:false});dot(cx,cy-1,white);
   dot(cx,cy-4,ink,2,2);
  }
  else if(type==='wink'){dot(cx-1,cy,ink,3,1);dot(cx,cy+1,ink)}
  else if(big){rect(cx-1,cy-1,3,3,ink,{outline:false,shade:false});dot(cx,cy-1,white);dot(cx-1,cy+1,white)}
  else if(small){rect(cx-1,cy-1,2,2,ink,{outline:false,shade:false});dot(cx,cy-1,white)}
  else{rect(cx-1,cy-1,2,3,ink,{outline:false,shade:false});dot(cx,cy-1,white)}
 };
 const eyes=(cx,y,gap,scale)=>{eye(cx-gap,y,scale);eye(cx+gap,y,scale)};
 const CHEEK_PLANS=['beast','unicornbeast','longear','elephant','tiger','monkey','lion','giraffe','hippo','bear','rabbit','bird','owl','penguin','butterfly','fungus','flowercrown','plant','amphibian','frog','fox','seal','dolphin','bee','deer','wolf','horse','camel','koala','panda','wombat','sloth','kangaroo','symbiont'];
 const cheek=(x,y)=>{if(!CHEEK_PLANS.includes(planId))return;
  if(genome.cheek===2)dot(x,y,A.base,2,1);
  else if(genome.cheek===1)dot(x,y-1,pink,2,2);
  else dot(x,y,pink,2,1)};
 const cheeks=(cx,y,gap)=>{cheek(cx-gap-1,y);cheek(cx+gap-1,y)};
 const mouth=(cx,y,type,w)=>{
  w=w||3;
  if(type==='o'){rect(cx-1,y,2,2,ink,{outline:false,shade:false});dot(cx-1,y,pink)}
  else if(type==='line'){dot(cx-Math.floor(w/2),y,ink,w,1)}
  else if(type==='fang'){
   dot(cx-2,y,ink,5,1);tri(cx-2,y+1,2,2,white,'down',{outline:false,shade:false});
   tri(cx+1,y+1,2,2,white,'down',{outline:false,shade:false});
  }else if(type==='cat'){
   dot(cx-2,y,ink);dot(cx-1,y+1,ink);dot(cx,y,ink);dot(cx+1,y+1,ink);dot(cx+2,y,ink);
  }else{
   dot(cx-Math.floor(w/2),y,ink);dot(cx+Math.floor(w/2),y,ink);
   dot(cx-Math.floor(w/2)+1,y+1,ink,Math.max(1,w-2),1);
  }
 };
 const face=(cx,eyeY,gap,mouthY,type,scale)=>{
  eyes(cx,eyeY,gap,scale);mouth(cx,mouthY,type||'smile');cheeks(cx,mouthY-1,gap+3);
 };
 const antenna=(x,y,dx,dy,club)=>{
  line([[x,y],[x+dx,y+dy]],1,'#8a6a4a');
  ellipse(x+dx,y+dy,club?2:1,club?2:1,A);
 };
 const stalkEye=(x,y,dx,dy,scale)=>{
  line([[x,y],[x+dx,y+dy]],2,C);
  ellipse(x+dx,y+dy,2,2,white);eye(x+dx,y+dy,scale||.85);
 };
 const tentacle=(pts,col,width,suckers)=>{
  line(pts,width||2,col);
  if(suckers)for(let i=1;i<pts.length;i++){
   const [x0,y0]=pts[i-1],[x1,y1]=pts[i];
   dot(Math.round((x0+x1)/2),Math.round((y0+y1)/2),cream);
  }
 };
 const claw=(x,y,side,size,col)=>{
  const s=size||1;
  ellipse(x,y,Math.round(3*s),Math.round(3*s),col||A);
  poly([[x+side*1,y-3*s],[x+side*3*s,y-5*s],[x+side*3*s,y-1],[x+side*1,y]],col||A);
  poly([[x+side*2,y+1],[x+side*3*s,y+3*s],[x+side*1,y+3*s]],(col||A).dark);
 };
 const fin=(x,y,side,size,col)=>{
  const s=size||1;
  return poly([[x,y],[x+side*5*s,y-3*s],[x+side*4*s,y],[x+side*5*s,y+3*s]],col||A);
 };
 const leaf=(x,y,side,size,col)=>{
  const s=size||1;
  const m=poly([[x,y],[x+side*3*s,y-3*s],[x+side*6*s,y-2*s],[x+side*5*s,y+2*s],[x+side*1,y+2*s]],col||green);
  line([[x,y],[x+side*5*s,y-1]],1,(col||green).dark,{outline:false});
  return m;
 };
 const petal=(cx,cy,ang,len,wid,col)=>{
  const dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx;
  return poly([[cx+dx*2,cy+dy*2],[cx+dx*len*.55+nx*wid,cy+dy*len*.55+ny*wid],
   [cx+dx*len,cy+dy*len],[cx+dx*len*.55-nx*wid,cy+dy*len*.55-ny*wid]],col);
 };
 const shard=(x,y,w,h,col,lean)=>{
  const l=lean||0;
  const m=poly([[x+l,y-h/2],[x+w/2,y],[x+w*.3,y+h/2],[x-w*.3,y+h/2],[x-w/2,y]],col);
  poly([[x+l,y-h/2],[x+w/2,y],[x,y]],col.light,{outline:false,shade:false});
  return m;
 };
 const spiral=(cx,cy,r,col)=>{
  ellipse(cx,cy,r,r,col);
  ellipse(cx,cy,Math.max(1,r-2),Math.max(1,r-2),col.dark);
  ellipse(cx,cy,Math.max(1,r-3),Math.max(1,r-3),col);
  dot(cx,cy,cream);
 };
 const spikesRow=(cx,y,n,span,h,col)=>{
  for(let i=0;i<n;i++){
   const x=cx-span/2+(n===1?span/2:i*span/(n-1));
   tri(x-1,y-h,3,h,col,'up');
  }
 };
 const crestRow=(cx,y,n,col)=>{
  for(let i=0;i<n;i++){
   const x=cx-(n-1)*1.5+i*3,h=2+(i%2);
   tri(x-1,y-h,3,h,col,'up');
  }
 };
 const earPair=(type,cx,y,rx)=>{
  const lx=cx-rx,rxp=cx+rx;
  if(type==='round'||type==='big'){
   const r=type==='big'?3:2;
   ellipse(lx,y,r,r,C);ellipse(rxp,y,r,r,C);
   ellipse(lx,y,1,1,A,{outline:false});ellipse(rxp,y,1,1,A,{outline:false});
  }else if(type==='pointy'||type==='tuft'){
   tri(lx-2,y-3,5,4,C,'up');tri(rxp-2,y-3,5,4,C,'up');
   tri(lx-1,y-1,3,3,A,'up',{outline:false});tri(rxp-1,y-1,3,3,A,'up',{outline:false});
  }else if(type==='long'){
   ellipse(lx,y,2,3,C);ellipse(rxp,y,2,3,C);
   ellipse(lx,y,1,2,pink,{outline:false,shade:false});
   ellipse(rxp,y,1,2,pink,{outline:false,shade:false});
  }else if(type==='horn'){
   tri(lx-1,y-4,3,5,cream,'up');tri(rxp-1,y-4,3,5,cream,'up');
  }else if(type==='antenna'||type==='club'){
   antenna(lx+1,y+1,-3,-3,parts.ears==='club');antenna(rxp-1,y+1,3,-3,parts.ears==='club');
  }else if(type==='eyestalk'){
   stalkEye(lx+1,y+1,-2,-3);stalkEye(rxp-1,y+1,2,-3);
  }else if(type==='fin'||type==='gills'){
   fin(cx-rx,y+3,-1,.7,A);fin(cx+rx,y+3,1,.7,A);
  }else if(type==='crest'){crestRow(cx,y+1,3,A)}
  else if(type==='leaf'){leaf(lx,y,-1,.7,green);leaf(rxp,y,1,.7,green)}
  else if(type==='petal'){
   petal(lx,y,Math.PI*.82,6,2,A);petal(rxp,y,Math.PI*.18,6,2,A);
  }else if(type==='crystal'){
   shard(lx,y-1,4,7,A,-1);shard(rxp,y-1,4,7,A,1);
  }
 };
 const decor=(type,cx,y)=>{
  if(!type||type==='none')return;
  /* 追加パーツにも動きをつける。星は瞬き、輪は回り、羽と葉は揺れ、
     触角は跳ね、ヒレは波打ち、トサカと房毛は位相で形が変わる */
  const ph=Math.floor(fr/6)%2,tw=Math.floor(fr/4)%2;
  if(type==='horn')tri(cx-1,y-2+bob,3,3,cream,'up');
  else if(type==='antenna'){antenna(cx-1,y,-2,-1-(ph?1:0));antenna(cx+1,y,2,-1-(ph?0:1))}
  else if(type==='crest'){
   for(let i=0;i<3;i++){
    const x=cx-(3-1)*1.5+i*3,h=2+((i+ph)%2);
    tri(x-1,y+1-h,3,h,A,'up');
   }
  }
  else if(type==='fin')fin(cx,y-1,1,.7+flap*.18,A);
  else if(type==='leaf')leaf(cx+sway,y,-1,.7,green);
  else if(type==='star'){
   if(tw)star(cx,y-2,gold);
   else{dot(cx,y-3,gold);dot(cx,y-2,white)}
  }
  else if(type==='spikes')spikesRow(cx,y+1+bob,3,6,3,A);
  else if(type==='tuft'){
   tri(cx-4+sway,y-1,3,3,C,'up');tri(cx-1+sway,y-2,3,4,C,'up');tri(cx+2+sway,y-1,3,3,C,'up');
  }else if(type==='ring'){
   const rot=ph*Math.PI/8;
   for(let i=0;i<8;i++){const t=i/8*Math.PI*2+rot;
    dot(Math.round(cx+Math.cos(t)*4),Math.round(y-1+Math.sin(t)*2),gold)}
  }else if(type==='feather'){
   const sw=sway*.18;
   petal(cx-2,y+1,Math.PI*1.3+sw,6,2,A);
   petal(cx+2,y+1,Math.PI*1.7+sw,6,2,A.light);
   petal(cx,y,Math.PI*1.5+sw,7,2,A);
  }
 };
 const stepRate=motion==='dart'?2:(motion==='crawl'&&(planId==='lizard'||planId==='chameleon'))?3:
  motion==='crawl'||motion==='scuttle'?3:motion==='hop'?5:6;
 const step=(Math.floor(fr/stepRate)%2)?1:-1;
 const flap=(Math.floor(fr/5)%3)-1;
 const sway=Math.round(Math.sin(fr/11));
 const bob=motion==='hop'?-Math.abs(Math.round(Math.sin(fr/7)*2)):
  motion==='fly'||motion==='drift'||motion==='hover'?Math.round(Math.sin(fr/9)):
  motion==='swim'?Math.round(Math.sin(fr/11)):
  motion==='glide'?Math.round(Math.sin(fr/13)):
  motion==='walk'||motion==='scuttle'||motion==='crawl'?(Math.floor(fr/6)%2?-1:0):0;
 /* 体の比率の個体差は最大2ドットまで広げ、個体ごとの体格差をはっきり出す。
    シルエットの向きや構造は変えないので、型の判別は崩れない */
 const gw=(genome.body||1)>=1.16?2:(genome.body||1)>1.05?1:(genome.body||1)<=.84?-2:(genome.body||1)<.95?-1:0;
 const gh=(genome.height||1)>=1.16?2:(genome.height||1)>1.05?1:(genome.height||1)<=.84?-2:(genome.height||1)<.95?-1:0;
 const headShape=parts.head||'round';
 const shapeAdj={
  flat:[1,-1],long:[0,1],pointy:[-1,1],wedge:[1,-1],dome:[0,1],bell:[1,0],
  flower:[1,0],bulb:[0,1],mushroom:[1,-1],cap:[1,-1],flatcap:[2,-1],
  mantle:[0,1],snout:[0,0],coronet:[0,1],small:[-1,-1],wide:[1,-1],
  shell:[1,0],soft:[0,0],shard:[-1,1],core:[0,0],stream:[1,-1],
  crested:[0,0],longbeak:[0,0],frill:[1,0],hood:[1,0],round:[0,0]
 }[headShape]||[0,0];
 const H=(rx,ry)=>[Math.max(3,rx+clamp(gw+shapeAdj[0],-2,2)),
  Math.max(3,ry+clamp(gh+shapeAdj[1],-2,2))];
 /* 横向き四足の骨格。頭は右、尾は左、遠い側の脚は暗くする */
 const quad=(o)=>{
  o=Object.assign({bodyX:5,bodyY:10,bodyW:12,bodyH:6,headCx:17,headCy:8,headRx:4,headRy:4,
   belly:true,tail:'long',muzzle:true,eyeX:17,eyeY:7},o||{});
  const legBottom=21,bodyBottom=o.bodyY+o.bodyH;
  const leg=(x,col,phase)=>{
   /* 脚は太腿→膝→脛→足の2関節構造にする（解剖学的な脚のライン） */
   const lift=phase>0?1:0,kneeY=Math.min(19,legBottom-2);
   rect(x,bodyBottom-1,2,Math.max(1,kneeY-(bodyBottom-1)),col);
   rect(x+phase,kneeY,2,Math.max(1,legBottom-lift-kneeY),col);
   rect(x+phase-1,legBottom-lift,3,1,col);
   dot(x, kneeY, col===C.dark?col:C.dark);
  };
  leg(o.bodyX+3,C.dark,-step);leg(o.bodyX+o.bodyW-5,C.dark,step);
  if(o.tail==='long')line([[o.bodyX+1,o.bodyY+2],[4+sway,o.bodyY-1],[4+sway,o.bodyY-5]],2,C);
  else if(o.tail==='fluffy'){ellipse(5+sway,o.bodyY-2,2,4,A)}
  else if(o.tail==='curl')line([[o.bodyX+1,o.bodyY+3],[3,o.bodyY+1],[4+sway,o.bodyY-3],[6,o.bodyY-2]],2,C);
  else if(o.tail==='tuft'){
   line([[o.bodyX+1,o.bodyY+2],[3,o.bodyY+4],[3,o.bodyY+6]],2,C);
   ellipse(4,Math.min(o.bodyY+8,19),2,2,A);
  }else if(o.tail==='short')ellipse(o.bodyX,o.bodyY+2,2,2,C);
  else if(o.tail==='point')tri(2,o.bodyY+1,5,3,C,'left');
  if(o.beforeBody)o.beforeBody();
  /* 胴は角丸矩形ではなく、肩と腰で厚みが変わり背が緩く隆起する有機的な胴体にする */
  const tq0=o.bodyX,tq1=o.bodyX+o.bodyW-1,tcy=o.bodyY+o.bodyH/2-.5;
  const body=paint(profH(tq0,tq1,
   x=>tcy-Math.sin(Math.PI*(x-tq0)/Math.max(1,tq1-tq0))*.6,
   x=>{const t=(x-tq0)/Math.max(1,tq1-tq0);
    return Math.max(1.4,o.bodyH/2*(0.68+0.34*Math.sin(Math.PI*Math.pow(t,0.85))))}),C);
  pattern(body,bodyPattern);
  if(o.belly)paint(clipTo(mRect(o.bodyX+2,bodyBottom-2,o.bodyW-4,2),body),bellyCol,{outline:false,shade:false});
  if(o.afterBody)o.afterBody(body);
  leg(o.bodyX+1,C,step);leg(o.bodyX+o.bodyW-3,C,-step);
  if(o.beforeHead)o.beforeHead();
  /* 首: 胴と頭を台形の首でつなぎ、頭だけ浮いた形にしない */
  poly([[o.bodyX+o.bodyW-4,o.bodyY+1],[o.headCx-2,o.headCy-1],[o.headCx-1,o.headCy+o.headRy],[o.bodyX+o.bodyW-3,o.bodyY+o.bodyH-1]],C);
  const head=ellipse(o.headCx,o.headCy,o.headRx,o.headRy,C);
  if(o.headPattern)pattern(head,bodyPattern==='stripes'||bodyPattern==='spots'?bodyPattern:'none');
  if(o.ear)o.ear();
  if(o.muzzle)round(o.headCx+1,o.headCy+1,o.muzzleW||3,3,1,cream);
  eye(o.eyeX,o.eyeY,o.eyeScale);
  cheek(o.eyeX-2,o.eyeY+3);
  if(o.afterHead)o.afterHead(head);
  return {body,head};
 };
 /* 正面寄りの骨格。大きな頭と小さな体 */
 const front=(o)=>{
  o=Object.assign({headRx:7,headRy:6,headCy:9,bodyRx:5,bodyRy:4,bodyCy:17,
   belly:true,arms:true,feet:true,eyeGap:3,eyeY:9,mouthY:13,mouth:'smile'},o||{});
  if(o.beforeBody)o.beforeBody();
  const body=paint(profH(12-o.bodyRx,12+o.bodyRx,
   x=>o.bodyCy-Math.sin(Math.PI*(x-12+o.bodyRx)/Math.max(1,o.bodyRx*2))*.4,
   x=>{const t=(x-12+o.bodyRx)/Math.max(1,o.bodyRx*2);
    return Math.max(1.2,o.bodyRy*(0.6+0.42*Math.sin(Math.PI*t)))}),C);
  pattern(body,bodyPattern);
  if(o.belly)paint(clipTo(mEllipse(12,o.bodyCy+1,Math.max(2,o.bodyRx-2),Math.max(2,o.bodyRy-1)),body),bellyCol,{outline:false});
  if(o.afterBody)o.afterBody(body);
  if(o.arms){
   line([[12-o.bodyRx,o.bodyCy-1],[12-o.bodyRx-3,Math.min(20,o.bodyCy+2+step)]],2,C);
   line([[12+o.bodyRx,o.bodyCy-1],[12+o.bodyRx+3,Math.min(20,o.bodyCy+2-step)]],2,C);
  }
  if(o.feet){ellipse(8,20,3,1,C);ellipse(16,20,3,1,C)}
  if(o.beforeHead)o.beforeHead();
  const head=paint(profH(12-o.headRx,12+o.headRx,
   ()=>o.headCy,
   x=>{const t=(x-12+o.headRx)/Math.max(1,o.headRx*2);
    return Math.max(1.4,o.headRy*(0.66+0.36*Math.sin(Math.PI*Math.pow(t,0.9))))}),C);
  if(o.headPattern!==false)pattern(head,bodyPattern==='stripes'||bodyPattern==='spots'?bodyPattern:'none');
  if(o.afterHead)o.afterHead(head);
  face(12,o.eyeY,o.eyeGap,o.mouthY,o.mouth,o.eyeScale);
  return {body,head};
 };
 let decorX=12,decorY=4;
 /* 影もドットで置く */
 rect(7,22,10,1,'rgba(0,0,0,.30)',{outline:false,shade:false});

 if(planId==='fish'||planId==='deepfish'){
  /* 横向き。頭は右、尾ビレは左 */
  const tailType=parts.tail||'fin';
  if(tailType==='curl')line([[7,14],[3,16],[3,11],[5,9]],2,A);
  else if(tailType==='long')line([[7,13],[3,15]],3,A);
  else if(tailType==='fan')poly([[7,11],[2+sway,6],[4,12],[2+sway,18],[7,15]],A);
  else poly([[7,12],[2+sway,7],[3,12],[2+sway,17],[7,15]],A);
  fin(11,17,-1,.8,A);
  fin(14,18,-1,.6,A);
  const [rx,ry]=H(7,6);
  /* 紡錘形: 尾柄は細く、体の中ほどで最も厚く、吻へ向けて先細りにする */
  const body=paint(profH(6,20,()=>12,
   x=>{const s=Math.sqrt(Math.max(0,1-Math.pow((x-13)/7.6,2)));
    let hh=(ry+.3)*Math.pow(s,0.7);
    if(x>13)hh*=1-(x-13)/7*.35; else if(x<9)hh*=0.5+(x-6)/3*.5;
    return Math.max(1,hh)}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(14,15,4,3),body),bellyCol,{outline:false});
  /* 側線と鱗の列、鰓蓋の弧で魚の解剖を出す */
  for(let lx=8;lx<=17;lx+=2)dot(lx,12,C.dark);
  dot(10,10,C.dark);dot(13,10,C.dark);dot(11,14,C.dark);dot(14,14,C.dark);
  line([[16,8],[15,12],[16,16]],1,C.dark,{outline:false});
  tri(10,4,6,4,A,'up');
  fin(12,14,1,.7,A);
  if(planId==='deepfish'){
   line([[16,6],[17,3],[19,3]],1,C.dark);
   glow(19,4,A.light);
   ellipse(19,14,3,2,ink,{outline:false,shade:false});
   tri(17,13,2,2,white,'down',{outline:false,shade:false});
   tri(20,13,2,2,white,'down',{outline:false,shade:false});
   dot(18,15,pink,2,1);
   for(let lx=9;lx<=15;lx+=2)dot(lx,16,A.light);
  }else mouth(18,14,'o');
  eye(17,10);
  cheek(15,13);
  decorX=13;decorY=4;
 }else if(planId==='insect'){
  /* 横向き。腹部（左・節あり）―胸部―頭部の3節構造に、胸部から関節のある6脚。
     昆虫の基本解剖そのままの姿にする */
  for(let i=0;i<3;i++){
   const lx=11+i*3,o=i%2?step:-step;
   line([[lx,15],[lx-1,18],[lx-2+o,21]],1,ink);
  }
  poly([[10,9],[4,5+flap],[5,11],[10,12]],A);
  const abdomen=ellipse(7,12,4,4,C);
  pattern(abdomen,bodyPattern);
  line([[5,9],[5,15]],1,C.dark,{outline:false});
  line([[8,8],[8,16]],1,C.dark,{outline:false});
  const thorax=ellipse(12,12,3,3,C.dark);
  pattern(thorax,bodyPattern==='spots'?'spots':'none');
  const [rx,ry]=H(4,3);
  ellipse(17,11,rx,ry,C);
  antenna(18,8,3,-3,false);antenna(19,9,3,-2,false);
  eye(18,10,1.1);
  dot(20,13,pink,1,1);dot(16,14,ink,2,1);
  decorX=14;decorY=5;
 }else if(planId==='beetle'){
  /* 上から見た鞘翅と角 */
  for(let i=0;i<3;i++){
   const y=12+i*3,o=i%2?step:-step;
   line([[7,y],[4,y+2+o]],2,ink);line([[17,y],[20,y+2-o]],2,ink);
  }
  /* 鞘翅は円ではなく、後方へ丸く先細りする縦長の甲殻にする */
  const shell=paint(profV(10,20,()=>12,
   y=>{const t=(y-10)/10;return 5.6*Math.pow(Math.sin(Math.PI*(0.12+0.82*t)),0.8)+0.4}),C);
  pattern(shell,bodyPattern);
  paint(clipTo(mEllipse(9,15,3,5),shell),A,{outline:false});
  paint(clipTo(mEllipse(15,15,3,5),shell),A,{outline:false});
  line([[12,10],[12,20]],1,ink,{outline:false});
  paint(profH(7,17,()=>8,
   x=>{const t=(x-7)/10;return Math.max(1.2,3.4*Math.sin(Math.PI*(0.15+0.7*t))+0.6)}),C);
  line([[7,10],[17,10]],1,ink,{outline:false});
  antenna(8,6,-3,-3,false);antenna(16,6,3,-3,false);
  tri(10,2,5,4,brown,'up');
  dot(12,2,ink);
  face(12,8,3,11,'smile');
  dot(9,12,ink);dot(15,12,ink);
  decorY=4;
 }else if(planId==='dragonfly'){
  poly([[11,9],[3,4+flap],[4,9],[11,11]],A.light);
  poly([[13,9],[21,4-flap],[20,9],[13,11]],A.light);
  poly([[11,12],[4,10+flap],[5,15],[11,14]],A.light);
  poly([[13,12],[20,10-flap],[19,15],[13,14]],A.light);
  for(let i=0;i<4;i++)ellipse(12,14+i*2,2,1,i%2?A:C);
  line([[10,15],[14,15]],1,C.dark,{outline:false});
  line([[10,19],[14,19]],1,C.dark,{outline:false});
  ellipse(12,8,5,4,C);
  eye(9,7,1.3);eye(15,7,1.3);
  mouth(12,11,'smile');cheeks(12,10,5);
 }else if(planId==='bird'){
  /* 横向き。くちばしは右、尾羽は左 */
  const tailType=parts.tail||'feathers';
  if(tailType==='long')line([[7,15],[3,19]],3,A);
  else if(tailType==='fan')poly([[8,13],[2,10],[3,16],[2,20],[8,17]],A);
  else if(tailType==='short')poly([[8,14],[4,17],[8,17]],A);
  else{poly([[8,14],[2,16],[8,17]],A);poly([[8,16],[3,20],[9,18]],A.dark)}
  /* 涙形: 胸は丸く膨らみ、尾へ向けて細くなる */
  const body=paint(profH(6,18,
   x=>14-(x-6)/12*1.5,
   x=>{const t=(x-6)/12;return Math.max(1.2,5.4*Math.pow(Math.sin(Math.PI*(0.1+0.85*t)),0.75))}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(14,16,4,4),body),bellyCol,{outline:false});
  poly([[9,11],[5,13+flap],[7,18],[11,17]],A);
  line([[10,12],[7,14+flap],[9,17]],1,A.dark,{outline:false});
  line([[11,13],[8,15+flap]],1,A.dark,{outline:false});
  const [rx,ry]=H(5,5);
  ellipse(15,8,Math.min(rx,4),ry,C);
  if(parts.ears==='crest')crestRow(14,5,3,A);
  poly([[18,8],[21,10],[18,12]],gold);
  eye(16,7);cheek(14,10);
  line([[11,20],[10,21],[11,22]],1,gold,{outline:false});
  line([[14,20],[15,21],[14,22]],1,gold,{outline:false});
  decorX=14;decorY=4;
 }else if(planId==='owl'){
  ellipse(5,13,2,6,A);ellipse(19,13,2,6,A);
  const [rx,ry]=H(8,9);
  /* 頭と胴が一体の縦型: 頭部は幅広く、下へわずかにすぼまる */
  const body=paint(profV(12-ry,12+ry,()=>12,
   y=>{const t=(y-(12-ry))/Math.max(1,ry*2);return Math.max(2,rx*(1.02-0.22*t))}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(12,17,5,4),body),bellyCol,{outline:false});
  tri(5,2,4,5,C,'up');tri(15,2,4,5,C,'up');
  ellipse(9,10,3,3,cream,{outline:false});ellipse(15,10,3,3,cream,{outline:false});
  eye(9,10,1.3);eye(15,10,1.3);
  poly([[11,13],[13,13],[12,15]],gold);
  cheeks(12,13,6);
  ellipse(9,20,2,1,gold);ellipse(15,20,2,1,gold);
 }else if(planId==='penguin'){
  poly([[7,10],[3,13],[5,18],[8,15]],C);
  poly([[17,10],[21,13],[19,18],[16,15]],C);
  const [rx,ry]=H(7,9);
  /* 卵形: 上は細く、下腹へ向けて太くなる */
  const body=paint(profV(12-ry,12+ry,()=>12,
   y=>{const t=(y-(12-ry))/Math.max(1,ry*2);
    return Math.max(1.6,rx*(0.45+0.62*Math.sin(Math.PI*Math.pow(t,0.75))))}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(12,14,5,7),body),white,{outline:false});
  eye(9,8);eye(15,8);
  poly([[10,10],[14,10],[12,13]],gold);
  cheeks(12,11,6);
  ellipse(8,20,3,1,gold);ellipse(16,20,3,1,gold);
 }else if(planId==='beast'||planId==='unicornbeast'||planId==='longear'){
  decorX=16;decorY=4;
  quad({
   tail:planId==='beast'?(parts.tail==='none'?'short':parts.tail||'fluffy'):planId==='longear'?'short':'long',
   headPattern:true,
   ear:()=>{
    if(planId==='longear'){
     ellipse(14,5,2,3,C);ellipse(14,5,1,2,pink,{outline:false,shade:false});
     ellipse(17,5,2,3,C);ellipse(17,5,1,2,pink,{outline:false,shade:false});
    }else if(planId==='unicornbeast'){
     tri(13,2,4,4,C,'up');tri(14,3,2,2,A,'up',{outline:false});
    }else if(parts.ears==='pointy'){tri(13,2,5,4,C,'up');tri(14,3,3,3,A,'up',{outline:false})}
    else if(parts.ears==='horn'){tri(14,2,3,4,cream,'up')}
    else if(parts.ears!=='none'){
     ellipse(14,4,2,2,C);ellipse(14,4,1,1,A,{outline:false});
    }
   },
   beforeHead:()=>{
    if(planId==='unicornbeast')
     for(let i=0;i<4;i++)ellipse(13,6+i*3,2,2,i%2?A:A.light);
   },
   afterHead:()=>{
    if(planId==='unicornbeast')tri(17,2,3,3,cream,'up');
    dot(20,9,pink,2,1);
   }
  });
 }else if(planId==='reptile'||planId==='lizard'){
  /* 横向き・低姿勢。細長い胴、地面すれすれの短い脚、先細りの長い尾、
     胴と同じ高さにある尖った頭。トカゲと一目で分かる形にする */
  const liz=planId==='lizard';
  const bodyY=liz?15:14,bodyRy=liz?3:4;
  /* 遠い側の脚（暗く） */
  rect(8,bodyY+bodyRy-1,2,3,C.dark);rect(16,bodyY+bodyRy-1,2,3,C.dark);
  /* 尾: 根元は太く、先へ細く */
  line([[6,bodyY],[3,bodyY-1]],3,C);
  line([[3,bodyY-1],[1,bodyY-2+step]],1,C);
  /* 細長い胴は両端へ先細りにし、尾側はより細くする */
  const lizBody=paint(profH(5,19,()=>bodyY,
   x=>{const t=(x-5)/14;
    return Math.max(0.9,bodyRy*Math.sin(Math.PI*(0.1+0.82*t))+0.5)}),C);
  pattern(lizBody,liz?'spots':'stripes');
  paint(clipTo(mRect(7,bodyY+bodyRy-1,10,1),lizBody),bellyCol,{outline:false,shade:false});
  if(!liz)spikesRow(11,bodyY-bodyRy,4,9,2,A.dark);
  else for(let i=0;i<4;i++)dot(8+i*3,bodyY-2,A.dark);
  /* 近い側の脚: 短く、歩行で前後に振れる */
  rect(7+step,bodyY+bodyRy-1,2,3,C);rect(6+step,20,3,1,C);
  rect(16-step,bodyY+bodyRy-1,2,3,C);rect(15-step,20,3,1,C);
  /* 頭: 胴と同じ高さで、吻が尖る */
  poly([[16,bodyY-2],[20,bodyY-1],[22,bodyY],[20,bodyY+2],[16,bodyY+2]],C);
  dot(21,bodyY-1,ink);
  eye(18,bodyY-1,.8);
  dot(22,bodyY,pink);
  dot(17,bodyY,ink);
  dot(6,20,ink);dot(8,20,ink);dot(14,20,ink);dot(16,20,ink);
 }else if(planId==='crocodile'){
  /* 横向き。水面から出す平たい体、長い吻と歯、背の鱗板、太く長い尾 */
  rect(7,17,2,3,C.dark);rect(15,17,2,3,C.dark);
  poly([[7,13],[1,15],[7,17]],C);
  line([[4,14],[4,16]],1,C.dark,{outline:false});
  const crocBody=paint(profH(4,18,()=>15,
   x=>{const t=(x-4)/14;return Math.max(0.9,2.7*Math.sin(Math.PI*(0.12+0.8*t))+0.4)}),C);
  pattern(crocBody,'speckle');
  spikesRow(10,12,5,10,2,A.dark);
  rect(6,17,2,3,C);rect(6,20,3,1,C);
  rect(14,17,2,3,C);rect(14,20,3,1,C);
  /* 長い吻 */
  round(16,13,6,4,1,C);
  line([[17,16],[22,16]],1,ink,{outline:false});
  tri(18,17,1,2,white,'down',{outline:false,shade:false});
  tri(20,17,1,2,white,'down',{outline:false,shade:false});
  dot(21,13,ink);dot(22,14,ink);
  /* 目は頭の上の隆起に付く */
  ellipse(17,12,2,2,C);eye(17,11,.7);
  ellipse(20,12,1,1,C);eye(20,11,.7);
 }else if(planId==='chameleon'){
  /* 横向き。枝につかまり、渦巻き尾、高い背、三角の頭と眼球の突起 */
  line([[2,19],[21,18]],2,brown);
  spiral(5,16,3,C);
  line([[9,16],[8,19]],2,C);line([[15,16],[16,18]],2,C);
  dot(7,19,C.dark,2,1);dot(16,19,C.dark,2,1);
  /* 背が高く隆起し、腹へ向けてすぼまる体高のある胴 */
  const chamBody=paint(profH(6,18,
   x=>13-Math.sin(Math.PI*(x-6)/12)*1.1,
   x=>{const t=(x-6)/12;return Math.max(1.2,3.6*Math.sin(Math.PI*(0.14+0.76*t))+0.5)}),C);
  pattern(chamBody,'spots');
  crestRow(12,10,4,C.dark);
  /* 兜状の頭と眼球突起 */
  poly([[16,9],[19,10],[21,12],[20,14],[16,15]],C);
  tri(16,6,4,4,C,'up');
  ellipse(18,11,2,2,C.light);eye(18,11,.7);
  line([[21,13],[22,13]],1,pink,{outline:false});dot(22,12,pink);
 }else if(planId==='jelly'){
  for(let i=0;i<6;i++){
   const x=6+i*2.4,s=Math.round(Math.sin(fr/10+i)*1);
   tentacle([[x,14],[x+s,17],[x-s,20]],i%2?A:C,2,i%2===0);
  }
  tentacle([[11,14],[10,18],[11,21]],A,2,false);
  tentacle([[13,14],[14,18],[13,21]],A,2,false);
  const [rx,ry]=H(8,7);
  const dome=poly([[12-rx,15],[12-rx,9],[8,4],[16,4],[12+rx,9],[12+rx,15],
   [17,13],[14,16],[10,13],[7,16]],C);
  pattern(dome,bodyPattern);
  line([[12,5],[8,12]],1,C.light,{outline:false});
  line([[12,5],[16,12]],1,C.light,{outline:false});
  line([[12,5],[12,12]],1,C.light,{outline:false});
  face(12,10,3,13,'o');
  dot(6,7,A.light,2,1);dot(17,7,A.light,2,1);
 }else if(planId==='crustacean'){
  for(let i=0;i<3;i++){
   const y=14+i*2,o=i%2?step:-step;
   line([[7,y],[4,y-1],[3,y+2+o]],1,ink);line([[17,y],[20,y-1],[21,y+2-o]],1,ink);
  }
  line([[9,8],[3,3]],1,C.dark);line([[15,8],[21,3]],1,C.dark);
  claw(6,12,-1,.9,C);claw(18,12,1,.9,C);
  const [rx,ry]=H(7,7);
  /* 甲殻は上下に平たく、左右の端がやや尖る横長の甲にする */
  const body=paint(profH(12-rx,12+rx,()=>14,
   x=>{const t=(x-12+rx)/Math.max(1,rx*2);
    return Math.max(1.4,ry*(0.5+0.55*Math.sin(Math.PI*t)))}),C);
  pattern(body,bodyPattern);
  for(let i=0;i<3;i++)line([[8+i*4,9],[8+i*4,19]],1,C.dark,{outline:false});
  line([[9,8],[4,4]],1,C.dark);line([[15,8],[20,4]],1,C.dark);
  dot(4,4,C.dark);dot(20,4,C.dark);
  if(parts.ears==='eyestalk'){
   stalkEye(9,9,-2,-4);stalkEye(15,9,2,-4);
   mouth(12,15,'smile');cheeks(12,14,5);
  }else face(12,12,3,16,'smile');
 }else if(planId==='shrimp'){
  /* 横向き。曲がった体と長い触角、頭胸部から伸びる額角 */
  antenna(18,7,2,-4);antenna(17,8,3,-3);
  tri(19,8,4,2,C,'right');
  poly([[6,13],[2,9],[3,14],[2,19],[7,16]],A);
  for(let i=0;i<4;i++){
   const x=8+i*3,y=15-Math.round(Math.sin(i/3*Math.PI)*3);
   ellipse(x,y,3,3,C);
   dot(x-1,y-2,A.dark);
  }
  const head=ellipse(17,11,4,4,C);
  pattern(head,bodyPattern==='spots'?'spots':'none');
  dot(9,12,C.dark);dot(12,11,C.dark);dot(14,13,C.dark);
  for(let i=0;i<3;i++)line([[10+i*3,17],[9+i*3,19],[10+i*3,20]],1,ink);
  eye(18,10);cheek(16,13);mouth(19,14,'o');
  decorX=16;decorY=5;
 }else if(planId==='hermit'){
  /* 横向き。殻は左、体は右 */
  spiral(9,12,7,A);
  for(let i=0;i<2;i++){
   line([[15,17+i*2],[12,20+i]],2,ink);
   line([[19,17+i*2],[20,20+i]],2,ink);
  }
  claw(18,15,1,.9,A);
  const body=ellipse(17,13,4,4,C);
  pattern(body,bodyPattern==='spots'?'spots':'none');
  stalkEye(15,10,-1,-4);stalkEye(18,10,1,-4);
  antenna(16,11,3,-2,false);
  mouth(17,15,'smile');cheek(14,14);
  decorX=16;decorY=4;
 }else if(planId==='plant'||planId==='flowercrown'){
  line([[10,19],[7,20]],2,brown);line([[14,19],[17,20]],2,brown);
  if(planId==='plant'){
   rect(11,15,3,6,green);
   leaf(11,18,-1,.9,green);leaf(13,18,1,.9,green);
   const petals=8;
   for(let i=0;i<petals;i++)petal(12,10,i/petals*Math.PI*2,8,3,i%2?A:A.light);
   const [rx,ry]=H(5,5);
   ellipse(12,10,rx,ry,gold);
   face(12,10,2,13,'smile',.9);
  }else{
   front({headRx:6,headRy:5,headCy:11,bodyRx:4,bodyRy:3,bodyCy:18,eyeY:11,mouthY:14,
    beforeHead:()=>{
     for(let i=0;i<7;i++){
      const t=Math.PI*(.05+.9*i/6);
      petal(12,9,-t,7,3,i%2?A:A.light);
     }
     leaf(7,13,-1,.7,green);leaf(17,13,1,.7,green);
    }});
  }
 }else if(planId==='pitcher'){
  line([[10,19],[7,20]],2,brown);line([[14,19],[17,20]],2,brown);
  leaf(8,17,-1,.9,green);leaf(16,17,1,.9,green);
  const body=poly([[7,20],[8,8],[16,8],[17,20]],C);
  pattern(body,bodyPattern);
  ellipse(12,8,5,2,A);
  poly([[8,6],[17,6],[20,2],[11,2]],green);
  glow(12,17,A.light);
  face(12,12,3,15,'smile',.9);
 }else if(planId==='amphibian'){
  /* 横向きの有尾両生類。細長い胴、体と同じ高さの平たい頭、短い4脚、
     根元が太く先細りの長い尾。カエルとは骨格から違う姿にする */
  line([[6,14],[2,13],[1,15]],3,C);
  line([[3,16],[1,18]],2,C);
  rect(8,16,2,3,C.dark);rect(15,16,2,3,C.dark);
  const salBody=paint(profH(5,17,()=>14,
   x=>{const t=(x-5)/12;return Math.max(0.9,2.6*Math.sin(Math.PI*(0.14+0.78*t))+0.4)}),C);
  pattern(salBody,bodyPattern);
  paint(clipTo(mRect(6,16,11,1),salBody),bellyCol,{outline:false,shade:false});
  for(let lx=7;lx<=14;lx+=3)dot(lx,12,C.dark);
  rect(7+step,16,2,3,C);rect(6+step,19,3,1,C);
  rect(14-step,16,2,3,C);rect(13-step,19,3,1,C);
  poly([[15,12],[19,12],[21,14],[19,16],[15,16]],C);
  dot(20,13,ink);dot(18,16,pink,2,1);
  eye(17,13,.8);
  decorX=12;decorY=9;
 }else if(planId==='frog'){
  ellipse(6,17,3,4,C);ellipse(18,17,3,4,C);
  ellipse(7,20,3,1,C);ellipse(17,20,3,1,C);
  if(planId==='amphibian'){
   line([[8,19],[4,20]],3,A);
   fin(6,10,-1,.6,A);fin(18,10,1,.6,A);
  }
  const body=paint(profH(6,18,()=>16,
   x=>{const t=(x-6)/12;return Math.max(1.4,4.6*Math.sin(Math.PI*(0.14+0.74*t))+0.5)}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(12,18,4,3),body),bellyCol,{outline:false});
  /* 後脚の大腿と趾: 折り畳んだ後脚の関節を出す */
  ellipse(6,15,2,3,C.dark);ellipse(18,15,2,3,C.dark);
  dot(4,20,ink);dot(6,20,ink);dot(18,20,ink);dot(20,20,ink);
  const [rx,ry]=H(7,5);
  /* カエルの頭は横に広く平たい形にする */
  paint(profH(12-rx,12+rx,()=>10,
   x=>{const t=(x-12+rx)/Math.max(1,rx*2);
    return Math.max(1.3,ry*(0.62+0.4*Math.sin(Math.PI*t)))}),C);
  ellipse(8,6,3,3,C);ellipse(16,6,3,3,C);
  eye(8,6,planId==='frog'?1.3:.8);eye(16,6,planId==='frog'?1.3:.8);
  if(planId==='frog'){dot(6,10,A.base,2,2);dot(16,10,A.base,2,2)}
  if(planId==='frog')ellipse(12,15,4,3,cream,{outline:false});
  mouth(12,12,'smile',7);cheeks(12,11,6);
 }

 else if(planId==='mollusk'){
  /* 横向きの軟体動物（ウミウシ／ナメクジ型）。平たい腹足の上に外套膜の
     ドーム、頭部（右）に大小2対の触角。腹足で這う姿にする */
  const foot=round(3,18,18,3,1,C.dark);
  pattern(foot,'none');
  const mantle=poly([[4,18],[5,12],[8,9],[13,8],[17,10],[19,14],[19,18]],C);
  pattern(mantle,bodyPattern);
  ellipse(13,11,3,2,C.light,{outline:false});
  ellipse(19,14,3,4,C);
  stalkEye(18,10,1,-4);stalkEye(20,10,2,-3);
  antenna(19,15,2,2,false);
  mouth(20,16,'smile',2);
  line([[4,20],[20,20]],1,ink,{outline:false});
  decorX=12;decorY=6;
 }else if(planId==='snail'){
  /* 横向き。殻は左、頭は右 */
  spiral(9,11,7,A);
  /* 腹足は平たく、尾側（左）へ先細り、頭側でわずかに厚くなる */
  const foot=paint(profH(4,20,()=>19,
   x=>{const t=(x-4)/16;return Math.max(0.4,1.3*Math.sin(Math.PI*(0.2+0.75*t)))}),C);
  pattern(foot,bodyPattern==='stripes'?'stripes':'none');
  ellipse(17,14,4,5,C);
  stalkEye(15,10,-1,-5);stalkEye(18,10,1,-5);
  antenna(17,15,2,2,false);
  line([[5,20],[20,20]],1,C.dark,{outline:false});
  mouth(18,16,'smile',3);
  decorX=16;decorY=4;
 }else if(planId==='squid'){
  fin(8,8,-1,.8,C);fin(16,8,1,.8,C);
  for(let i=0;i<6;i++){
   const x=7+i*2,s=Math.round(Math.sin(fr/10+i)*1);
   tentacle([[x,17],[x+s,19],[x-s,20]],i%2?A:C,2,true);
  }
  const [rx,ry]=H(6,8);
  const body=poly([[12,2],[12+rx,9],[17,18],[7,18],[12-rx,9]],C);
  pattern(body,bodyPattern);
  dot(7,13,ink,2,2);dot(16,13,ink,2,2);dot(7,13,white);dot(16,13,white);
  tri(11,17,2,3,A,'down');
  face(12,12,3,15,'o');
 }else if(planId==='crystal'){
  shard(5,14,4,11,A,-1);shard(19,14,4,11,A,1);
  shard(7,6,4,8,A,-1);shard(17,6,4,8,A,1);
  const body=poly([[12,3],[18,10],[16,19],[12,21],[8,19],[6,10]],C);
  pattern(body,bodyPattern);
  poly([[12,3],[18,10],[12,13]],C.light,{outline:false,shade:false});
  poly([[12,13],[16,19],[12,21]],C.dark,{outline:false,shade:false});
  glow(12,16,A.light);
  face(12,10,3,13,'smile');
 }else if(planId==='gem'){
  shard(5,16,4,8,A,-1);shard(19,16,4,8,A,1);
  const body=poly([[7,6],[17,6],[20,11],[12,21],[4,11]],C);
  pattern(body,bodyPattern==='diamond'?'none':bodyPattern);
  poly([[7,6],[12,6],[9,11],[4,11]],C.light,{outline:false,shade:false});
  poly([[12,6],[17,6],[20,11],[15,11]],C.light,{outline:false,shade:false});
  dot(9,8,A.base,2,2);dot(14,14,A.base,2,2);
  poly([[9,11],[12,21],[12,11]],C.dark,{outline:false,shade:false});
  line([[4,11],[20,11]],1,ink,{outline:false});
  sparkle(18,4,gold);
  face(12,13,3,16,'smile',.9);
 }else if(planId==='serpent'){
  /* 横向きにうねるヘビ。S字にくねる胴（腹板つき）、先細りの尾（左）、
     胴から連続する平たい頭（右）と二股の舌。とぐろ＋直立はやめる */
  line([[8,18],[4,19],[2,17]],2,C);
  const seg1=ellipse(7,16,4,3,C);
  pattern(seg1,bodyPattern);
  const seg2=ellipse(12,18,4,2,C.dark);
  pattern(seg2,bodyPattern==='spots'?'spots':'none');
  const seg3=ellipse(14,15,4,3,C);
  pattern(seg3,bodyPattern);
  rect(5,18,4,1,bellyCol,{outline:false,shade:false});
  rect(11,19,4,1,bellyCol,{outline:false,shade:false});
  for(let lx=6;lx<=15;lx+=3)dot(lx,14,C.dark);
  poly([[15,13],[19,12],[22,14],[20,16],[16,16]],C);
  eye(18,13,.8);dot(21,13,ink);
  line([[22,14],[23,14]],1,pink,{outline:false});
  dot(23,13,pink);dot(23,15,pink);
  decorX=13;decorY=10;
 }else if(planId==='tsuchinoko'){
  /* 横向きの太く短い体。頭は右 */
  tri(2,14,5,4,C,'left');
  /* ツチノコは中ほどが太く両端が細い短い胴 */
  const body=paint(profH(4,20,()=>14,
   x=>{const t=(x-4)/16;return Math.max(1.4,5.6*Math.pow(Math.sin(Math.PI*t),0.8))}),C);
  pattern(body,'spots');
  paint(clipTo(mEllipse(13,17,5,3),body),bellyCol,{outline:false});
  ellipse(17,11,4,4,C);
  eye(18,10);cheek(15,13);mouth(19,13,'o');
  ellipse(9,20,3,1,C);ellipse(16,20,3,1,C);
  decorX=16;decorY=5;
 }else if(planId==='turtle'||planId==='seaturtle'){
  /* 横向き。ドーム型の甲羅、横に突き出す頭、短い脚（海亀はヒレ） */
  if(planId==='seaturtle'){
   poly([[15,17],[20,20],[13,20]],A);
   poly([[7,18],[2,20],[8,21]],A);
  }else{
   rect(6,19,3,2,C);rect(13,19,3,2,C);
  }
  const shell=poly([[3,18],[4,11],[7,7],[11,6],[15,7],[18,10],[19,18]],A);
  const plates=poly([[6,16],[7,10],[11,8],[14,10],[16,16]],C);
  pattern(plates,'diamond');
  line([[11,8],[11,16]],1,A.dark,{outline:false});
  rect(3,18,16,2,C.dark);
  line([[5,19],[17,19]],1,bellyCol,{outline:false});
  if(planId!=='seaturtle'){dot(6,21,white);dot(8,21,white);dot(13,21,white);dot(15,21,white)}
  ellipse(20,13,2,3,C);
  tri(21,14,2,2,C.light,'right',{outline:false,shade:false});
  eye(20,12,.8);mouth(21,15,'smile',2);
 }else if(planId==='bat'){
  const wingShape=(side)=>{
   poly([[12+side*3,11],[12+side*9,5+flap],[12+side*9,12],
    [12+side*7,10],[12+side*7,15],[12+side*4,12],[12+side*3,16]],C);
  };
  wingShape(-1);wingShape(1);
  line([[10,11],[5,7],[5,12]],1,C.dark,{outline:false});
  line([[10,12],[6,14]],1,C.dark,{outline:false});
  line([[14,11],[19,7],[19,12]],1,C.dark,{outline:false});
  line([[14,12],[18,14]],1,C.dark,{outline:false});
  const body=paint(profV(12,20,()=>12,
   y=>{const t=(y-12)/8;return Math.max(0.9,3.4*Math.sin(Math.PI*(0.16+0.76*t)))}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(12,18,3,3),body),bellyCol,{outline:false});
  earPair(parts.ears==='round'?'round':'pointy',12,5,4);
  const [rx,ry]=H(6,5);
  ellipse(12,9,rx,ry,C);
  face(12,9,3,12,'fang');
  ellipse(10,20,2,1,ink);ellipse(14,20,2,1,ink);
 }else if(planId==='octopus'){
  for(let i=0;i<6;i++){
   const x=5+i*2.8,s=Math.round(Math.sin(fr/10+i*1.2)*1);
   tentacle([[x,16],[x+s,18],[x-s,20]],i%2?C.dark:C,3,true);
  }
  const [rx,ry]=H(8,8);
  const head=poly([[12-rx,17],[6,9],[9,3],[15,3],[18,9],[12+rx,17],
   [16,15],[12,18],[8,15]],C);
  pattern(head,bodyPattern);
  rect(5,11,3,2,ink,{outline:false,shade:false});dot(6,11,white);
  rect(17,11,3,2,ink,{outline:false,shade:false});dot(18,11,white);
  tri(18,15,3,2,A,'right');
  face(12,11,3,14,'o');
 }else if(planId==='seahorse'){
  /* 横向き。管状の口は右、尾は下で巻く */
  fin(8,13,-1,.9,C);
  line([[13,18],[16,19],[13,20],[11,18]],3,C);
  const body=poly([[9,20],[8,12],[11,7],[16,8],[17,15],[15,20]],C);
  pattern(body,bodyPattern);
  ellipse(14,15,3,5,bellyCol,{outline:false});
  for(let i=0;i<3;i++)line([[9,11+i*3],[16,11+i*3]],1,C.dark,{outline:false});
  ellipse(14,7,4,4,C);
  rect(17,6,5,3,C);
  dot(21,6,ink,1,3);
  fin(8,10,-1,.6,A);
  crestRow(13,5,3,A);
  eye(15,6);cheek(12,9);
  fin(16,13,1,.6,C);
  decorX=13;decorY=4;
 }else if(planId==='spider'){
  for(let i=0;i<4;i++){
   const y=8+i*3,o=i%2?step:-step;
   line([[8,y],[3,y-3+o],[2,y+2+o]],2,C);
   line([[16,y],[20,y-3-o],[21,y+2-o]],2,C);
  }
  /* クモの実際の比率: 腹部が大きく、頭胸部は小さい */
  const abdomen=ellipse(12,17,6,5,C);
  pattern(abdomen,bodyPattern);
  const [rx,ry]=H(4,3);
  ellipse(12,10,Math.min(rx,4),Math.min(ry,3),C);
  eye(10,10,1.0);eye(14,10,1.0);
  dot(10,7,ink,2,2);dot(13,7,ink,2,2);
  line([[10,13],[8,15]],1,C.dark);line([[14,13],[16,15]],1,C.dark);
  dot(12,21,A.dark,2,1);
  mouth(12,13,'fang');cheeks(12,13,5);
 }else if(planId==='butterfly'){
  const wl=poly([[11,10],[4,4+flap],[3,11],[6,14],[4,19],[8,21],[11,16]],A);
  const wr=poly([[13,10],[20,4-flap],[21,11],[18,14],[20,19],[16,21],[13,16]],A);
  pattern(wl,bodyPattern);pattern(wr,bodyPattern);
  ellipse(6,10,2,2,C,{outline:false});ellipse(18,10,2,2,C,{outline:false});
  ellipse(7,17,1,1,C,{outline:false});ellipse(17,17,1,1,C,{outline:false});
  /* 腹部は下へ先細りする */
  paint(profV(10,20,()=>12,
   y=>{const t=(y-10)/10;return Math.max(0.5,2.3*(1-t*0.65))}),C);
  line([[10,12],[14,12]],1,C.dark,{outline:false});
  line([[10,16],[14,16]],1,C.dark,{outline:false});
  const [rx,ry]=H(4,4);
  ellipse(12,7,rx,ry,C);
  antenna(10,6,-3,-2,true);antenna(14,6,3,-2,true);
  face(12,7,2,10,'smile',.85);
 }else if(planId==='fungus'){
  line([[10,19],[7,20]],2,brown);line([[14,19],[17,20]],2,brown);
  /* 柄は下へわずかに広がる */
  const body=paint(profV(12,20,()=>12,
   y=>Math.max(1.6,2.7+(y-12)*0.14)),cream);
  pattern(body,'belly');
  line([[8,15],[5,18+step]],2,cream);line([[16,15],[19,18-step]],2,cream);
  const [rx,ry]=H(8,5);
  const cap=poly([[12-rx,12],[6,6],[9,3],[15,3],[18,6],[12+rx,12],[16,14],[8,14]],C);
  pattern(cap,bodyPattern==='none'?'spots':bodyPattern);
  for(let i=0;i<4;i++)line([[8+i*3,13],[8+i*3,15]],1,C.dark,{outline:false});
  face(12,16,2,19,'smile',.9);
 }else if(planId==='tentacle'){
  /* 丸い体の下側にだけ長い触手が垂れる（タコに近い有機的な形） */
  for(let i=0;i<7;i++){
   const x=6+i*2,s2=Math.round(Math.sin(fr/10+i*1.3)*1);
   tentacle([[x,14],[x+s2,17],[x-s2,20]],i%2?C.dark:C,2,true);
  }
  const [rx,ry]=H(7,6);
  /* 下側がやや平らで上へ丸く膨らむドーム形の体 */
  const body=paint(profH(12-rx,12+rx,
   x=>10+Math.pow(Math.abs(x-12)/Math.max(1,rx),2)*1.2,
   x=>{const t=(x-12+rx)/Math.max(1,rx*2);
    return Math.max(1.6,ry*(0.6+0.44*Math.sin(Math.PI*t)))}),C);
  pattern(body,bodyPattern);
  face(12,9,3,12,'o');
 }else if(planId==='manta'){
  /* 上から見たエイ。菱形の平たい体、頭の小さな目と口、細く長い尾 */
  line([[12,16],[12,21]],1,C.dark,{outline:false});
  const left=poly([[11,9],[2,6+flap],[3,13],[8,17],[11,15]],C);
  const right=poly([[13,9],[22,6-flap],[21,13],[16,17],[13,15]],C);
  pattern(left,'spots');pattern(right,'spots');
  ellipse(12,11,4,5,C);
  poly([[8,7],[10,5],[11,8]],C);poly([[16,7],[14,5],[13,8]],C);
  dot(9,8,ink,2,2);dot(14,8,ink,2,2);
  dot(10,13,ink);dot(11,14,ink);dot(12,14,ink);dot(13,14,ink);dot(14,13,ink);
  line([[9,16],[10,17]],1,C.light,{outline:false});
  line([[12,17],[12,18]],1,C.light,{outline:false});
  line([[15,16],[14,17]],1,C.light,{outline:false});
 }else if(planId==='crab'){
  for(let i=0;i<3;i++){
   const y=14+i*2,o=i%2?step:-step;
   line([[6,y],[3,y-1],[2,y+2+o]],2,ink);line([[18,y],[21,y-1],[22,y+2-o]],2,ink);
  }
  claw(5,10,-1,1,C);claw(18,10,1,1,C);
  const [rx,ry]=H(8,6);
  /* カニの甲は横長で、左右の端が尖る */
  const shell=paint(profH(12-rx,12+rx,()=>14,
   x=>{const t=(x-12+rx)/Math.max(1,rx*2);
    return Math.max(0.9,ry*Math.pow(Math.sin(Math.PI*(0.08+0.86*t)),0.7))}),C);
  pattern(shell,bodyPattern);
  for(let i=0;i<3;i++)line([[8+i*4,10],[8+i*4,18]],1,C.dark,{outline:false});
  stalkEye(9,10,-1,-4);stalkEye(15,10,1,-4);
  mouth(12,16,'smile');cheeks(12,15,5);
 }else if(planId==='elephant'){
  /* 横向き。大きな体、垂れる大きな耳、下へ曲がる長い鼻、柱のような脚 */
  rect(7,15,3,6,C.dark);rect(14,15,3,6,C.dark);
  line([[4,10],[3,15]],1,C);dot(3,16,A.dark,2,2);
  /* 肩が高く隆起し、腰へ緩く下がる大きな胴 */
  const eleBody=paint(profH(4,18,
   x=>12-Math.sin(Math.PI*Math.pow((x-4)/14,1.4))*0.9,
   x=>{const t=(x-4)/14;return Math.max(2.2,5.5*Math.sin(Math.PI*(0.13+0.78*t))+0.6)}),C);
  pattern(eleBody,'speckle');
  rect(6,16,3,5,C);rect(13,16,3,5,C);
  rect(6,21,3,1,C.dark);rect(13,21,3,1,C.dark);
  ellipse(17,10,4,5,C);
  ellipse(15,10,3,4,C.dark);
  line([[20,11],[21,15],[19,18]],3,C);
  dot(20,13,C.dark,2,1);dot(20,16,C.dark,2,1);
  dot(19,18,C.dark,2,1);
  dot(6,21,white);dot(8,21,white);dot(13,21,white);dot(15,21,white);
  ellipse(15,10,2,3,C.light,{outline:false});
  tri(18,13,2,3,white,'down',{outline:false,shade:false});
  eye(18,9,.8);
 }else if(planId==='tiger'){
  decorX=16;decorY=4;
  quad({
   tail:'long',eyeX:17,eyeY:7,
   afterBody:()=>{
    for(let i=0;i<3;i++)dot(7+i*4,10,C.dark,2,4);
   },
   ear:()=>{ellipse(14,4,2,2,C);ellipse(14,4,1,1,pink,{outline:false,shade:false})},
   afterHead:()=>{
    dot(15,4,C.dark,1,3);dot(18,4,C.dark,1,3);dot(20,9,pink,2,1);
   }
  });
 }else if(planId==='monkey'){
  /* 横向き四足。長い尾は上へ巻き、長い腕と脚で歩く。
     頭は胴と同じ高さで、顔の無毛部と耳を出す */
  line([[6,13],[3,11],[3,7],[5,5]],2,C);
  line([[9,16],[8,19],[9,21]],2,C.dark);
  line([[14,16],[15,19],[14,21]],2,C.dark);
  const monkBody=paint(profH(5,17,()=>13,
   x=>{const t=(x-5)/12;return Math.max(1.3,3.6*Math.sin(Math.PI*(0.14+0.76*t))+0.4)}),C);
  pattern(monkBody,bodyPattern);
  ellipse(12,15,4,2,bellyCol,{outline:false});
  line([[8,15],[6,18],[7,21]],2,C);
  line([[15,15],[17,18],[16,21]],2,C);
  ellipse(18,11,4,4,C);
  ellipse(15,10,2,2,C);ellipse(15,10,1,1,pink,{outline:false,shade:false});
  ellipse(19,13,3,2,cream,{outline:false});
  eye(18,10,.9);dot(20,12,ink);mouth(19,14,'smile',2);
  decorX=16;decorY=5;
 }else if(planId==='lion'){
  decorX=16;decorY=4;
  quad({
   tail:'tuft',muzzle:true,eyeX:18,eyeY:8,
   beforeHead:()=>{
    ellipse(16,8,5,6,brown);
    for(let i=0;i<10;i++){
     const t=i/10*Math.PI*2;
     dot(Math.round(16+Math.cos(t)*4),Math.round(8+Math.sin(t)*5),brown.dark,2,2);
    }
   },
   afterHead:()=>{dot(20,10,pink,2,1)}
  });
 }else if(planId==='giraffe'){
  /* 横向き。長い首と長い脚、体の斑点、頭の小さな角（オシコーン） */
  rect(7,14,2,7,C.dark);rect(12,14,2,7,C.dark);
  line([[4,11],[3,15]],1,C);dot(3,16,A.dark,2,2);
  const girBody=paint(profH(4,16,
   x=>12-Math.sin(Math.PI*(x-4)/12)*0.5,
   x=>{const t=(x-4)/12;return Math.max(1.5,3.6*Math.sin(Math.PI*(0.14+0.76*t))+0.4)}),C);
  pattern(girBody,'spots');
  rect(6,14,2,7,C);rect(11,14,2,7,C);
  dot(6,21,ink,2,1);dot(11,21,ink,2,1);
  poly([[12,11],[17,3],[19,4],[15,12]],C);
  dot(13,9,A.dark);dot(14,7,A.dark);dot(15,5,A.dark);
  dot(15,8,A.base,2,2);dot(14,10,A.base,2,2);
  dot(6,17,C.dark);dot(11,17,C.dark);dot(7,17,C.dark);dot(12,17,C.dark);
  rect(16,1,1,2,A.dark);rect(19,1,1,2,A.dark);
  dot(16,1,A.dark,2,1);dot(19,1,A.dark,2,1);
  ellipse(19,4,3,2,C);
  rect(20,4,3,2,bellyCol,{outline:false,shade:false});
  dot(22,4,ink);
  eye(18,3,.8);
  ellipse(16,5,2,1,C);
 }else if(planId==='hippo'){
  /* 横向き。ずんぐりした大きな体、幅広い口の頭、短い脚 */
  rect(7,15,3,5,C.dark);rect(13,15,3,5,C.dark);
  line([[4,11],[3,13]],2,C);
  /* 樽形の胴: 中ほどが最も太く、両端は丸く収まる */
  const hipBody=paint(profH(4,16,()=>13,
   x=>{const t=(x-4)/12;return Math.max(2,4.6*Math.pow(Math.sin(Math.PI*(0.1+0.82*t)),0.7))}),C);
  pattern(hipBody,'speckle');
  rect(6,16,3,4,C);rect(12,16,3,4,C);
  round(14,9,8,8,2,C);
  line([[13,11],[13,16]],1,C.dark,{outline:false});
  line([[6,10],[6,15]],1,C.dark,{outline:false});
  ellipse(15,8,2,2,C);dot(15,8,C.dark);
  ellipse(17,7,1,1,C);
  eye(16,11,.8);
  dot(19,11,ink);dot(21,11,ink);
  line([[15,15],[21,15]],1,ink,{outline:false});
  rect(16,16,2,2,white,{outline:false,shade:false});
  rect(20,16,1,2,white,{outline:false,shade:false});
 }else if(planId==='bear'){
  decorX=16;decorY=4;
  quad({
   bodyX:4,bodyY:10,bodyW:13,bodyH:7,headCx:17,headCy:8,headRx:4,headRy:4,
   tail:'short',eyeX:17,eyeY:7,
   ear:()=>{ellipse(14,4,2,2,C);ellipse(14,4,1,1,A,{outline:false})},
   afterHead:()=>{dot(20,9,ink,2,1)}
  });
 }else if(planId==='rabbit'){
  decorX=16;decorY=5;
  quad({
   bodyX:5,bodyY:12,bodyW:11,bodyH:5,headCx:17,headCy:10,headRx:4,headRy:4,
   tail:'short',eyeX:17,eyeY:9,
   beforeBody:()=>ellipse(4,13,2,2,white),
   ear:()=>{
    ellipse(14,6,2,4,C);ellipse(14,6,1,3,pink,{outline:false,shade:false});
    ellipse(17,6,2,4,C);ellipse(17,6,1,3,pink,{outline:false,shade:false});
   },
   afterHead:()=>{
    dot(20,11,pink,2,1);
    rect(19,13,2,2,white,{outline:false,shade:false});
    dot(20,13,ink,1,2);
   }
  });
 }else if(planId==='shark'){
  /* 横向き。大きな尾ビレは左、背ビレと胸ビレ、鰓の裂け目、白い腹と鋭い歯 */
  poly([[7,12],[3,5+sway],[4,11],[3,19+sway],[7,14]],A);
  const body=paint(profH(6,20,()=>12,
   x=>{const sc=Math.sqrt(Math.max(0,1-Math.pow((x-13)/7.6,2)));
    let hh=5.6*Math.pow(sc,0.7);
    if(x>14)hh*=1-(x-14)/6*.3; else if(x<9)hh*=0.55+(x-6)/3*.45;
    return Math.max(1,hh)}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(14,15,5,3),body),bellyCol,{outline:false});
  tri(11,5,5,4,C,'up');
  fin(12,16,-1,.8,A);
  line([[16,8],[15,12],[16,16]],1,C.dark,{outline:false});
  line([[17,9],[17,15]],1,C.dark,{outline:false});
  eye(18,10);
  dot(20,13,ink,2,1);
  tri(18,14,2,2,white,'down',{outline:false,shade:false});
  tri(20,14,2,2,white,'down',{outline:false,shade:false});
  decorX=13;decorY=4;
 }else if(planId==='whale'){
  /* 横向き。巨大で丸い体、水平に広がる尾ビレ、小さな背ビレ、喉の溝 */
  poly([[7,11],[2,8+sway],[3,12],[2,16+sway],[7,13]],A);
  const body=paint(profH(6,20,()=>12,
   x=>{const t=(x-6)/14;return Math.max(1.6,6.2*Math.pow(Math.sin(Math.PI*(0.08+0.86*t)),0.65))}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(13,16,6,2),body),bellyCol,{outline:false});
  tri(8,6,4,3,C,'up');
  fin(13,17,-1,.9,A);
  line([[16,13],[16,17]],1,C.dark,{outline:false});
  line([[18,13],[18,16]],1,C.dark,{outline:false});
  line([[20,13],[20,15]],1,C.dark,{outline:false});
  eye(18,11,.9);
  line([[17,14],[20,14]],1,ink,{outline:false});
  decorX=12;decorY=4;
 }else if(planId==='dolphin'){
  /* 横向き。くちばし状の口、曲がった背ビレ、胸ビレと尾ビレ */
  poly([[7,11],[3,7+sway],[4,11],[3,16+sway],[7,13]],A);
  const body=paint(profH(6,19,()=>12,
   x=>{const sc=Math.sqrt(Math.max(0,1-Math.pow((x-12.5)/7,2)));
    return Math.max(1,5*Math.pow(sc,0.75))}),C);
  pattern(body,bodyPattern);
  paint(clipTo(mEllipse(13,15,5,3),body),bellyCol,{outline:false});
  poly([[11,7],[14,4],[15,8]],C);
  fin(12,16,-1,.8,A);
  poly([[17,10],[21,11],[21,13],[17,13]],C);
  eye(18,10,.9);
  dot(20,12,ink);
  decorX=12;decorY=4;
 }else if(planId==='seal'){
  /* 横向き。流線型の体、前ヒレと尾側の後ヒレ、丸い頭に長いひげ */
  poly([[6,11],[2,9],[3,13],[2,16],[6,14]],A);
  const body=paint(profH(5,17,()=>13,
   x=>{const t=(x-5)/12;return Math.max(1.4,4.6*Math.pow(Math.sin(Math.PI*(0.1+0.84*t)),0.7))}),C);
  pattern(body,bodyPattern);
  fin(11,16,-1,.8,A.dark);
  ellipse(18,11,4,4,C);
  eye(19,10,.9);
  dot(21,12,ink);
  dot(20,13,pink,1,1);
  dot(19,14,A.dark);dot(20,14,A.dark);dot(21,14,A.dark);
  decorX=14;decorY=5;
 }else if(planId==='starfish'){
  /* 上から見た5本腕。中心から太い腕が放射状に伸び、先端は丸く、腕の先に目点 */
  poly([[12,12],[10,4],[12,2],[14,4]],C);
  poly([[12,12],[18,5],[21,4],[20,9]],C);
  poly([[12,12],[19,14],[21,18],[16,16]],C);
  poly([[12,12],[8,17],[5,20],[4,15]],C);
  poly([[12,12],[5,9],[3,4],[8,5]],C);
  const core=ellipse(12,12,4,4,C);
  pattern(core,bodyPattern);
  dot(8,8,A.dark);dot(16,8,A.dark);dot(9,15,A.dark);dot(15,15,A.dark);
  dot(12,3,A.light);dot(20,5,A.light);dot(20,17,A.light);dot(5,19,A.light);dot(4,5,A.light);
  dot(11,11,A.base,2,2);dot(12,12,white);
  eye(12,10,.7);
  decorX=12;decorY=5;
 }else if(planId==='anglerfish'){
  /* 横向き。大きな頭と口、小さな尾。頭の誘引突起の先が光り、牙と発光器の列 */
  poly([[8,12],[4,8+sway],[5,12],[4,16+sway],[8,14]],A);
  const body=paint(profH(7,15,()=>13,
   x=>{const t=(x-7)/8;return Math.max(1.2,4.4*Math.sin(Math.PI*(0.12+0.8*t))+0.5)}),C);
  pattern(body,bodyPattern);
  const head=ellipse(17,12,5,6,C);
  pattern(head,bodyPattern==='spots'?'spots':'none');
  line([[14,7],[16,3],[19,3]],1,C.dark);
  glow(19,4,A.light);
  ellipse(19,14,3,2,ink,{outline:false,shade:false});
  tri(17,13,2,2,white,'down',{outline:false,shade:false});
  tri(20,13,2,2,white,'down',{outline:false,shade:false});
  fin(11,16,-1,.7,A);
  eye(18,9,1.0);
  dot(9,17,A.light);dot(11,17,A.light);dot(13,17,A.light);
  decorX=13;decorY=4;
 }else if(planId==='oarfish'){
  /* 横向き。帯のように長く薄いうねる体、背に沿う赤い房状の背ビレ、小さな頭 */
  const body=paint(profH(3,18,
   x=>12+Math.round(Math.sin(x/3+fr/22)),
   x=>1.6),C);
  pattern(body,bodyPattern);
  for(let x=4;x<=17;x++){
   const cy=12+Math.round(Math.sin(x/3+fr/22));
   dot(x,cy-3,A.base);dot(x,cy-2,A.dark);
  }
  ellipse(19,12,3,3,C);
  eye(20,11,.8);
  dot(21,13,ink);
  line([[17,14],[16,20]],1,A);
  line([[18,14],[18,20]],1,A.dark);
  decorX=11;decorY=6;
 }else if(planId==='coelacanth'){
  /* 横向き。肉厚の葉状ヒレ（脚のような付け根）、3つに分かれた尾ビレ、白い斑点 */
  line([[11,14],[10,18]],3,C.dark);dot(10,19,A.dark,3,2);
  line([[15,14],[15,18]],3,C.dark);dot(15,19,A.dark,3,2);
  poly([[7,12],[3,8+sway],[4,12],[3,15+sway],[7,13]],A);
  dot(4,12,A.dark,2,2);
  const body=paint(profH(6,20,()=>12,
   x=>{const sc=Math.sqrt(Math.max(0,1-Math.pow((x-13)/7.6,2)));
    return Math.max(1,5.2*Math.pow(sc,0.72))}),C);
  pattern(body,'spots');
  paint(clipTo(mEllipse(14,15,5,3),body),bellyCol,{outline:false});
  tri(10,5,5,4,A,'up');
  tri(14,6,4,3,A,'up');
  line([[16,8],[15,12],[16,16]],1,C.dark,{outline:false});
  eye(18,10);
  mouth(19,14,'o');
  decorX=13;decorY=4;
 }else if(planId==='nautilus'){
  /* 渦巻きの殻（左）と、殻口から伸びる多数の短い触手（右下）、大きな目 */
  for(let i=0;i<4;i++){
   const x=14+i*2,sg=i%2?step:-step;
   tentacle([[x,15],[x+sg,18],[x-sg,20]],i%2?C.dark:C,2,true);
  }
  spiral(10,11,7,C);
  line([[10,4],[10,7]],1,C.dark,{outline:false});
  line([[4,10],[7,11]],1,C.dark,{outline:false});
  line([[16,10],[13,11]],1,C.dark,{outline:false});
  ellipse(16,10,3,3,C);
  eye(17,9,1.1);
  decorX=10;decorY=3;
 }else if(planId==='tubeworm'){
  /* 海底に立つ白い管と、先端で花のように開く赤い鰓冠。管ごとゆっくり揺れる */
  rect(5,20,14,2,brown);
  dot(4,21,brown.dark,3,1);dot(17,21,brown.dark,3,1);
  const tube=paint(profV(9,20,()=>11+Math.round(Math.sin(fr/13)),
   y=>y>16?2.2:1.8),cream);
  pattern(tube,'stripes');
  for(let i=-2;i<=2;i++)petal(11,9,Math.PI*1.5+i*.32,6,2,i%2?A:A.light);
  dot(10,8,A.dark,2,2);
  decorX=11;decorY=3;
 }else if(planId==='plesiosaur'){
  /* 横向き。楕円の胴、4枚の大きなヒレ、長い首と小さな頭、短い尾 */
  line([[6,12],[3,13]],2,C);
  fin(8,15,-1,1.1,A);
  fin(8,10,-1,.8,A.dark);
  const body=ellipse(11,13,6,4,C);
  pattern(body,bodyPattern);
  fin(14,16,1,1,A);
  fin(15,10,1,.8,A.dark);
  poly([[15,11],[19,5],[21,5],[21,7],[18,12]],C);
  ellipse(20,6,2,2,C);
  eye(20,5,.7);
  dot(21,7,ink);
  decorX=11;decorY=6;
 }else if(planId==='mammoth'){
  /* 横向き。盛り上がった肩、長い毛、長い鼻と大きく曲がる牙 */
  rect(7,15,3,6,C.dark);rect(14,15,3,6,C.dark);
  line([[4,10],[3,15]],1,C);dot(3,16,A.dark,2,2);
  const body=paint(profH(4,18,
   x=>11-Math.sin(Math.PI*Math.pow((x-4)/14,1.2))*1.2,
   x=>{const t=(x-4)/14;return Math.max(2.2,5.8*Math.sin(Math.PI*(0.12+0.8*t))+0.6)}),C);
  pattern(body,'speckle');
  for(let x=5;x<=17;x+=2)dot(x,17,C.dark,1,2);
  rect(6,16,3,5,C);rect(13,16,3,5,C);
  ellipse(17,10,4,5,C);
  ellipse(15,10,2,3,C.dark);
  line([[20,11],[21,15],[20,18]],3,C);
  dot(20,13,C.dark,2,1);dot(20,16,C.dark,2,1);
  line([[19,14],[21,16],[20,19]],2,cream);
  line([[18,15],[19,18],[18,20]],2,cream);
  eye(18,9,.8);
  decorX=12;decorY=3;
 }else if(planId==='rhino'){
  decorX=16;decorY=4;
  quad({
   tail:'short',eyeX:17,eyeY:7,muzzleW:4,
   ear:()=>{ellipse(14,4,2,2,C);ellipse(14,4,1,1,A,{outline:false})},
   afterHead:()=>{
    tri(19,4,3,4,cream,'up');
    tri(16,5,2,3,cream,'up');
    dot(20,10,ink,2,1);
    line([[15,12],[15,15]],1,C.dark,{outline:false});
   }
  });
 }else if(planId==='moose'){
  decorX=16;decorY=4;
  quad({
   tail:'short',eyeX:17,eyeY:7,muzzleW:4,
   ear:()=>{
    poly([[14,5],[9,2],[12,2],[15,3]],brown);
    dot(10,3,brown.dark,2,1);dot(13,2,brown.dark,2,1);
    ellipse(15,6,2,2,C);
   },
   afterHead:()=>{
    dot(20,10,ink,2,1);
    dot(18,13,A.dark,1,2);
   }
  });
 }else if(planId==='camel'){
  decorX=16;decorY=4;
  quad({
   tail:'long',eyeX:18,eyeY:7,muzzleW:3,
   afterBody:()=>{
    ellipse(9,7,3,2,C);
    ellipse(14,7,3,2,C);
   },
   ear:()=>{ellipse(15,4,2,2,C);ellipse(15,4,1,1,A,{outline:false})},
   afterHead:()=>{
    dot(20,9,ink,2,1);
    dot(17,5,ink,2,1);
   }
  });
 }else if(planId==='wolf'){
  decorX=16;decorY=4;
  quad({
   tail:'long',eyeX:17,eyeY:7,muzzleW:4,
   ear:()=>{tri(13,2,4,4,C,'up');tri(14,3,2,2,A,'up',{outline:false})},
   afterHead:()=>{dot(20,9,ink,2,1)}
  });
 }else if(planId==='fox'){
  decorX=16;decorY=5;
  quad({
   tail:'fluffy',eyeX:17,eyeY:7,
   beforeBody:()=>{
    ellipse(4,10,3,5,A);
    ellipse(3,6,2,2,white,{outline:false,shade:false});
   },
   ear:()=>{tri(13,1,5,5,C,'up');tri(14,3,3,3,A,'up',{outline:false})},
   afterHead:()=>{
    dot(20,9,ink,2,1);
    paint(clipTo(mEllipse(19,11,2,2),mEllipse(19,11,2,2)),cream,{outline:false,shade:false});
   }
  });
 }else if(planId==='deer'){
  decorX=16;decorY=4;
  quad({
   tail:'short',eyeX:17,eyeY:7,
   ear:()=>{
    line([[14,4],[11,2]],2,brown);
    line([[12,3],[12,1]],1,brown);
    line([[13,3],[15,2]],1,brown);
    ellipse(15,5,2,2,C);ellipse(15,5,1,1,A,{outline:false});
   },
   afterHead:()=>{dot(20,9,ink,2,1)}
  });
 }else if(planId==='horse'){
  decorX=16;decorY=4;
  quad({
   tail:'long',eyeX:18,eyeY:7,muzzleW:4,
   beforeBody:()=>{line([[5,9],[3,14],[4,19]],3,A.dark)},
   ear:()=>{tri(14,2,3,4,C,'up');tri(15,3,1,2,A,'up',{outline:false})},
   afterBody:()=>{
    dot(13,6,A.dark,2,2);dot(14,5,A.dark,2,2);dot(15,5,A.dark,2,1);
   },
   afterHead:()=>{
    dot(20,9,ink,2,1);
    dot(16,4,A.dark,2,2);
   }
  });
 }else if(planId==='cheetah'){
  decorX=16;decorY=4;
  quad({
   bodyH:5,tail:'long',eyeX:17,eyeY:7,headPattern:true,
   ear:()=>{ellipse(14,4,2,2,C);ellipse(14,4,1,1,A,{outline:false})},
   afterHead:()=>{
    dot(20,9,pink,2,1);
    line([[18,9],[18,12]],1,C.dark,{outline:false});
   }
  });
 }else if(planId==='mantis'){
  /* 横向き。長い腹部（左）、胸部、鎌状の前脚、回る三角の頭（右） */
  const abdomen=paint(profH(3,11,()=>13,
   x=>{const t=(x-3)/8;return Math.max(1,3.2*Math.sin(Math.PI*(0.15+0.75*t)))}),C);
  pattern(abdomen,bodyPattern);
  line([[6,15],[5,19],[6,21]],1,ink);
  line([[9,15],[9,19],[10,21]],1,ink);
  line([[14,13],[17,15],[16,18]],2,C);
  line([[16,18],[18,18]],1,C.dark);
  line([[13,12],[15,10]],2,C);
  ellipse(13,12,3,3,C.dark);
  poly([[15,10],[21,7],[21,13],[16,13]],C);
  eye(19,9,1.2);eye(16,8,.7);
  antenna(20,7,2,-3,false);
  antenna(18,6,1,-3,false);
  dot(20,12,pink,1,1);
  decorX=12;decorY=4;
 }else if(planId==='stagbeetle'){
  /* 上から見た鞘翅と、頭から前方へ伸びる大きく枝分かれした大顎 */
  for(let i=0;i<3;i++){
   const y=12+i*3,o=i%2?step:-step;
   line([[7,y],[4,y+2+o]],2,ink);line([[17,y],[20,y+2-o]],2,ink);
  }
  const shell=paint(profV(10,20,()=>12,
   y=>{const t=(y-10)/10;return 5.2*Math.pow(Math.sin(Math.PI*(0.12+0.82*t)),0.8)+0.4}),C);
  pattern(shell,bodyPattern);
  line([[12,10],[12,20]],1,ink,{outline:false});
  paint(profH(8,16,()=>8,
   x=>{const t=(x-8)/8;return Math.max(1.2,3*Math.sin(Math.PI*(0.15+0.7*t))+0.6)}),C);
  line([[9,6],[6,2]],2,brown);
  line([[6,2],[8,3]],1,brown);
  line([[15,6],[18,2]],2,brown);
  line([[18,2],[16,3]],1,brown);
  dot(10,7,ink,2,2);dot(13,7,ink,2,2);
  face(12,8,3,11,'smile');
  decorY=4;
 }else if(planId==='grasshopper'){
  /* 横向き。大きく発達した後脚の腿、細長い体と翅の筋、長い触角 */
  const body=paint(profH(5,17,()=>12,
   x=>{const t=(x-5)/12;return Math.max(1.1,3.4*Math.sin(Math.PI*(0.12+0.8*t))+0.4)}),C);
  pattern(body,bodyPattern);
  line([[7,11],[17,10]],1,C.dark,{outline:false});
  ellipse(9,13,4,2,C.dark);
  line([[11,14],[13,19],[13,21]],1,ink);
  line([[7,14],[6,18],[7,21]],1,ink);
  ellipse(18,11,3,3,C);
  antenna(19,9,2,-4,false);
  antenna(20,10,1,-3,false);
  eye(19,10,1.1);
  dot(20,13,pink,1,1);
  decorX=12;decorY=5;
 }else if(planId==='bee'){
  /* 横向き。縞模様の丸い胴、透ける翅、触角と腹の針 */
  poly([[9,10],[5,4+flap],[8,5],[11,8]],A.light);
  poly([[13,9],[12,3+flap],[16,4],[15,8]],A.light);
  const body=ellipse(11,13,6,5,C);
  pattern(body,'stripes');
  ellipse(17,11,3,3,C);
  antenna(18,8,2,-3,true);
  antenna(19,9,2,-2,true);
  eye(18,10,1.0);
  tri(4,12,3,3,C.dark,'left');
  line([[9,17],[8,20]],1,ink);
  line([[13,17],[13,20]],1,ink);
  decorX=12;decorY=4;
 }else if(planId==='ant'){
  /* 横向き。大きな腹部（左）―細い柄―胸部―頭（右）の3節、6脚と肘状の触角 */
  for(let i=0;i<3;i++){
   const lx=11+i*2,o=i%2?step:-step;
   line([[lx,14],[lx-1,18],[lx-2+o,21]],1,ink);
  }
  const gaster=ellipse(7,12,4,4,C);
  pattern(gaster,bodyPattern);
  line([[11,12],[13,12]],1,C.dark);
  ellipse(14,12,2,2,C.dark);
  ellipse(18,11,3,3,C);
  antenna(19,8,1,-3,false);
  antenna(20,9,1,-2,false);
  eye(19,10,.9);
  dot(20,13,ink,2,1);
  decorX=12;decorY=5;
 }else if(planId==='eyeball'){
  /* 低い丸い体から複数の眼球茎が伸び、それぞれの先端に大きな目玉。
     茎は位相で揺れ、目は独立にこちらを見る */
  const stalk=(sx,topY,ph)=>{
   line([[sx,15],[sx+ph,topY+2]],2,C);
   ellipse(sx+ph,topY,2,2,white);
   eye(sx+ph,topY,.9);
  };
  stalk(8,7,sway);stalk(12,4,-sway);stalk(16,8,sway);
  const dome=ellipse(12,17,7,4,C);
  pattern(dome,bodyPattern);
  for(let i=0;i<5;i++){const x=6+i*3;tentacle([[x,19],[x-1,21]],C.dark,1)}
  mouth(12,18,'o');
  decorX=12;decorY=13;
 }else if(planId==='brain'){
  /* 膜に包まれた脳のような体。溝が走り、下に細い触手が垂れて漂う */
  for(let i=0;i<4;i++){const x=8+i*3;tentacle([[x,16],[x+sway,19],[x,21]],C.dark,1)}
  const cere=ellipse(12,10+bob,7,6,C);
  pattern(cere,'speckle');
  const groove=pts=>paint(clipTo(mLine(pts,1),cere),C.dark,{outline:false,shade:false});
  groove([[6,7+bob],[9,6+bob],[11,8+bob],[14,6+bob],[17,7+bob]]);
  groove([[6,11+bob],[9,12+bob],[12,10+bob],[15,12+bob],[18,11+bob]]);
  groove([[8,14+bob],[11,15+bob],[14,14+bob]]);
  dot(8,5+bob,A.light,2,1);dot(7,6+bob,A.light);
  eye(9,13+bob,.8);eye(15,13+bob,.8);
  mouth(12,15+bob,'line',2);
  decorX=12;decorY=3;
 }else if(planId==='ring'){
  /* ドーナツ状の環。転がって移動し、内側の縁が口になる */
  const outer=mEllipse(12,12,8,8),inner=mEllipse(12,12,3,3);
  const ringMask=new Set();
  outer.forEach(k=>{if(!inner.has(k))ringMask.add(k)});
  const ringBody=paint(ringMask,C);
  pattern(ringBody,bodyPattern);
  dot(10,14,ink,4,1);dot(11,15,ink,2,1);
  eye(9,6,.8);eye(15,6,.8);
  dot(8,20,C.dark,2,1);dot(14,20,C.dark,2,1);
  decorX=12;decorY=3;
 }else if(planId==='multihead'){
  /* 太い胴から3本の首が分かれ、3つの頭が別々の方向を見る */
  line([[4,15],[2,17],[2,20]],2,C.dark);
  const trunk=paint(profH(3,12,()=>14,
   x=>{const t=(x-3)/9;return Math.max(1.4,4.6*Math.sin(Math.PI*(0.1+0.85*t)))}),C);
  pattern(trunk,bodyPattern);
  poly([[10,13],[10,8],[12,7],[13,12]],C);
  poly([[11,11],[13,6],[15,6],[15,11]],C);
  poly([[11,12],[15,8],[17,8],[15,13]],C);
  ellipse(11,6,3,3,C);eye(12,5,.8);dot(13,7,ink,2,1);
  ellipse(14,5,3,3,C);eye(15,4,.8);dot(16,6,ink,2,1);
  ellipse(18,8,3,3,C);eye(19,7,.8);dot(20,9,ink,2,1);
  decorX=6;decorY=8;
 }else if(planId==='balloon'){
  /* 大きく膨らむ袋（上）と小さな本体（下）。袋の膨らみで浮き、触手が垂れる */
  for(let i=0;i<3;i++){const x=10+i*2;tentacle([[x,16+bob],[x+sway,19+bob]],A.dark,1)}
  const bag=ellipse(12,9+bob,7,6,C);
  pattern(bag,bodyPattern);
  paint(clipTo(mLine([[8,4+bob],[7,9+bob],[8,14+bob]],1),bag),C.dark,{outline:false,shade:false});
  paint(clipTo(mLine([[16,4+bob],[17,9+bob],[16,14+bob]],1),bag),C.dark,{outline:false,shade:false});
  ellipse(12,16+bob,3,2,A);
  eye(11,15+bob,.7);eye(13,15+bob,.7);
  decorX=18;decorY=8;
 }else if(planId==='mouthbelly'){
  /* 丸い体の前面が大きな口。縁に牙が並び、小さな目が上に2つ */
  rect(8,18,2,2,C.dark);rect(14,18,2,2,C.dark);
  const mb=ellipse(12,12,8,8,C);
  pattern(mb,bodyPattern);
  const mouthMask=paint(mEllipse(12,15,5,4),ink,{outline:false,shade:false});
  dot(9,17,pink,6,1);
  for(let i=0;i<4;i++)tri(8+i*2,12,2,2,white,'down',{outline:false,shade:false});
  for(let i=0;i<3;i++)tri(9+i*2,17,2,2,white,'up',{outline:false,shade:false});
  eye(9,6,.8);eye(15,6,.8);
  decorX=12;decorY=3;
 }else if(planId==='gloworgan'){
  /* 半透明の膜の体の中に、発光する臓器が透けて見える */
  for(let i=0;i<3;i++){const x=9+i*3;tentacle([[x,17],[x+sway,20]],C.dark,1)}
  const go=ellipse(12,11,7,7,C);
  pattern(go,bodyPattern);
  line([[10,10],[13,11],[15,13]],1,A.dark,{outline:false});
  glow(10,10,A.light);glow(15,13,A.base);glow(9,14,A.light);
  dot(13,8,A.light);dot(14,9,A.base);
  dot(7,6,'rgba(225,245,255,.5)',2,1);
  eye(10,5,.7);eye(14,5,.7);
  decorX=12;decorY=3;
 }else if(planId==='eyeburst'){
  /* 丸い体に大小の目が群生し、短い脚で這う */
  for(let i=0;i<4;i++){const x=7+i*3,o=i%2?step:-step;line([[x,17],[x-1+o,20]],1,ink)}
  const eb=ellipse(12,11,8,7,C);
  pattern(eb,bodyPattern);
  const manyEye=(x,y,s)=>{ellipse(x,y,s,s,white);eye(x,y,s>=2?.8:.55)};
  manyEye(8,7,2);manyEye(14,6,2);manyEye(17,10,2);manyEye(7,12,1);
  manyEye(12,10,2);manyEye(15,14,1);manyEye(9,15,1);
  mouth(12,17,'line',3);
  decorX=12;decorY=3;
 }else if(planId==='symbiont'){
  /* 大きな四足の背に、小さな別の生物が張り付いて暮らす二体一体 */
  decorX=16;decorY=4;
  quad({
   tail:'long',eyeX:17,eyeY:7,
   ear:()=>{ellipse(14,4,2,2,C);ellipse(14,4,1,1,A,{outline:false})},
   afterBody:()=>{
    ellipse(9,4,3,3,A);
    eye(10,3,.7);
    dot(8,6,A.dark,1,2);dot(11,6,A.dark,1,2);
    dot(10,5,pink);
   },
   afterHead:()=>{dot(20,9,ink,2,1)}
  });
 }else if(planId==='reversejoint'){
  /* 四足だが脚の関節が逆向きに曲がる。長い首と下向きの頭 */
  const legR=(x,col)=>{
   line([[x,13],[x-2,16]],2,col);
   line([[x-2,16],[x,20]],2,col);
   dot(x-1,20,ink,3,1);
   dot(x-2,16,col===C?C.dark:col);
  };
  legR(8,C.dark);legR(15,C.dark);
  line([[5,10],[3,7],[3,4]],2,C);
  const rj=paint(profH(5,16,()=>11,
   x=>{const t=(x-5)/11;return Math.max(1.4,4.4*Math.sin(Math.PI*(0.1+0.85*t)))}),C);
  pattern(rj,bodyPattern);
  legR(9,C);legR(16,C);
  poly([[14,9],[18,5],[19,5],[17,11]],C);
  ellipse(19,6,3,3,C);
  eye(20,6,.8);
  dot(20,8,ink,2,1);
  decorX=10;decorY=5;
 }else if(planId==='liquid'){
  /* 液体の不定形。波打つ表面から目が覗き、裾は水たまり状に広がる */
  ellipse(12,19,8,2,C.dark);
  const lq=paint(profV(6,19,()=>12+Math.round(Math.sin(fr/9)),
   y=>{const t=(y-6)/13;return Math.max(1,6.4*Math.sin(Math.PI*(0.06+0.9*t)))}),C);
  pattern(lq,bodyPattern);
  dot(5,15,C.base,1,3);dot(19,13,C.base,1,4);dot(19,17,C.light);
  dot(10,10,'rgba(225,245,255,.5)');dot(14,13,'rgba(225,245,255,.5)');dot(11,16,'rgba(225,245,255,.5)');
  dot(8,7,C.light,2,1);dot(7,8,C.light);
  eye(10,10,.9);eye(14,10,.9);
  mouth(12,13,'o');
  decorX=12;decorY=4;
 }else if(planId==='kangaroo'){
  /* 大きな後脚と太い尾、腹の袋から子が顔を出す */
  decorX=16;decorY=4;
  quad({
   tail:'long',eyeX:17,eyeY:7,muzzleW:4,
   ear:()=>{ellipse(14,3,2,3,C);ellipse(14,3,1,2,A,{outline:false})},
   afterBody:()=>{
    ellipse(13,14,2,2,cream);
    ellipse(13,12,1,1,C.dark);
    dot(13,11,ink);
   },
   afterHead:()=>{dot(20,9,ink,2,1)}
  });
 }else if(planId==='koala'){
  /* 大きな丸い耳と大きな鼻、木の上で眠る正面の姿 */
  front({headRx:7,headRy:6,headCy:9,eyeY:8,mouthY:14,
   beforeHead:()=>{
    ellipse(5,6,3,3,C);ellipse(19,6,3,3,C);
    ellipse(5,6,2,2,cream,{outline:false});ellipse(19,6,2,2,cream,{outline:false});
   },
   afterHead:()=>{
    ellipse(12,10,2,3,C.dark);
    dot(11,8,white);
   }});
  decorX=12;decorY=3;
 }else if(planId==='panda'){
  /* 白い体に黒い耳・目の周りの模様・手足。座って食事をする姿 */
  front({headRx:7,headRy:6,headCy:9,eyeY:8,mouthY:14,
   beforeHead:()=>{
    paint(mEllipse(6,4,2,2),ink,{outline:false,shade:false});
    paint(mEllipse(18,4,2,2),ink,{outline:false,shade:false});
   },
   afterHead:()=>{
    paint(mEllipse(9,8,1,2),ink,{outline:false,shade:false});
    paint(mEllipse(15,8,1,2),ink,{outline:false,shade:false});
    paint(mLine([[7,16],[4,19]],2),ink,{outline:false,shade:false});
    paint(mLine([[17,16],[20,19]],2),ink,{outline:false,shade:false});
    paint(mEllipse(8,20,3,1),ink,{outline:false,shade:false});
    paint(mEllipse(16,20,3,1),ink,{outline:false,shade:false});
    dot(12,11,ink,2,1);
   }});
  decorX=12;decorY=3;
 }else if(planId==='sloth'){
  /* 長い鉤爪の腕でぶら下がる。目の周りの帯模様と笑うような顔 */
  front({headRx:7,headRy:6,headCy:9,eyeY:9,mouthY:13,arms:false,feet:false,
   beforeBody:()=>{
    line([[6,12],[4,20]],2,C);line([[18,12],[20,20]],2,C);
    dot(4,21,cream);dot(20,21,cream);
   },
   afterHead:()=>{
    rect(6,8,13,3,C.dark,{outline:false,shade:false});
   }});
  decorX=12;decorY=3;
 }else if(planId==='armadillo'){
  /* 横向き。帯状の甲羅ドーム、低い頭、太く先細りの尾、短い脚 */
  poly([[7,13],[3,16],[2,18],[6,16]],C.dark);
  rect(8,17,2,3,C.dark);rect(15,17,2,3,C.dark);
  const shell=paint(profH(5,17,()=>12,
   x=>{const t=(x-5)/12;return Math.max(1.2,5*Math.sin(Math.PI*(0.08+0.86*t)))}),C);
  pattern(shell,bodyPattern);
  [8,11,14].forEach(x=>paint(clipTo(mLine([[x,6],[x,18]],1),shell),C.dark,{outline:false,shade:false}));
  ellipse(18,14,3,3,C);
  tri(16,10,3,3,C,'up');
  eye(19,13,.8);
  dot(20,15,ink,2,1);
  decorX=11;decorY=5;
 }else if(planId==='hedgehog'){
  /* 横向き。背中は針のドーム、顔は右下に小さく */
  rect(8,18,2,2,C.dark);rect(14,18,2,2,C.dark);
  const hb=paint(profH(4,16,()=>13,
   x=>{const t=(x-4)/12;return Math.max(1.4,5.4*Math.sin(Math.PI*(0.06+0.9*t)))}),C);
  pattern(hb,bodyPattern);
  for(let x=5;x<=15;x+=2){
   const topY=13-Math.round(5.4*Math.sin(Math.PI*(0.06+0.9*(x-4)/12)));
   tri(x,topY-2,2,3,C.dark,'up');
  }
  ellipse(17,15,3,3,A);
  eye(18,14,.8);
  dot(20,15,ink);
  dot(19,16,pink);
  decorX=10;decorY=4;
 }else if(planId==='mole'){
  /* 横向き。シャベルのような大きな前足、星型に近い鼻、目は毛に隠れて小さい */
  line([[5,15],[3,18]],2,C.dark);
  const mo=paint(profH(5,17,()=>14,
   x=>{const t=(x-5)/12;return Math.max(1.4,4.6*Math.sin(Math.PI*(0.1+0.84*t)))}),C);
  pattern(mo,bodyPattern);
  rect(8,17,2,2,C.dark);
  ellipse(16,18,3,2,A);
  dot(14,19,cream);dot(16,19,cream);dot(18,19,cream);
  ellipse(18,12,3,3,C);
  eye(18,10,.55);
  dot(19,11,pink);dot(21,11,pink);dot(19,14,pink);dot(21,14,pink);
  dot(20,12,pink,2,2);dot(21,12,ink);
  decorX=11;decorY=7;
 }else if(planId==='beaver'){
  /* 横向き。後ろに平たい大きな尾（格子模様）、大きな前歯 */
  const tailB=ellipse(4,17,3,3,A.dark);
  paint(clipTo(mLine([[3,14],[3,20]],1),tailB),A.base,{outline:false,shade:false});
  paint(clipTo(mLine([[1,16],[7,16]],1),tailB),A.base,{outline:false,shade:false});
  rect(9,17,2,3,C.dark);rect(15,17,2,3,C.dark);
  const bv=paint(profH(6,17,()=>13,
   x=>{const t=(x-6)/11;return Math.max(1.4,4.8*Math.sin(Math.PI*(0.1+0.84*t)))}),C);
  pattern(bv,bodyPattern);
  ellipse(18,11,4,4,C);
  ellipse(16,8,2,2,C);
  eye(19,10,.9);
  dot(21,11,ink,2,1);
  rect(19,13,3,2,white,{outline:false,shade:false});
  dot(20,13,ink,1,2);
  decorX=12;decorY=5;
 }else if(planId==='flamingo'){
  /* 一本脚立ち。長い脚、S字の首、曲がったくちばし */
  line([[11,15],[11,21]],1,C.dark);
  dot(10,21,C.dark,3,1);
  line([[13,15],[15,18],[14,21]],1,C.dark);
  dot(13,21,C.dark,3,1);
  const fl=ellipse(11,12,6,4,C);
  pattern(fl,bodyPattern);
  ellipse(10,12,4,3,A);
  tri(4,10,4,3,A,'left');
  poly([[14,10],[17,6],[18,6],[16,11]],C);
  ellipse(18,5,3,3,C);
  eye(19,4,.8);
  poly([[20,5],[22,6],[20,7]],cream);
  dot(21,7,ink,1,2);
  decorX=10;decorY=6;
 }else if(planId==='peacock'){
  /* 後ろに広がる扇状の飾り羽（目玉模様）、青い首と冠羽 */
  const fan=ellipse(9,8,6,6,A);
  pattern(fan,'speckle');
  [[6,5],[12,4],[9,8],[5,10],[13,9]].forEach(([x,y])=>{dot(x,y,gold,2,2);dot(x,y,C.base)});
  line([[13,16],[13,21]],1,ink);line([[15,16],[16,21]],1,ink);
  const pk=ellipse(14,14,5,4,C);
  pattern(pk,bodyPattern);
  poly([[16,12],[18,7],[19,7],[18,13]],C);
  ellipse(19,6,2,2,C);
  eye(19,5,.7);
  dot(18,3,C.base);dot(19,2,C.base);dot(20,3,C.base);
  dot(21,6,ink,2,1);
  decorX=14;decorY=9;
 }else if(planId==='ostrich'){
  /* 長い脚と長い首、ふさふさの体、2本指の足 */
  line([[10,14],[9,21]],2,C.dark);
  dot(8,21,ink,3,1);
  line([[14,14],[15,21]],2,C.dark);
  dot(14,21,ink,3,1);
  const os=ellipse(12,11,6,5,C);
  pattern(os,bodyPattern);
  tri(5,8,4,4,A,'left');tri(5,12,4,3,A.dark,'left');
  poly([[15,9],[18,4],[19,4],[17,10]],C);
  ellipse(19,4,2,2,C);
  eye(20,4,.7);
  dot(19,2,C.dark);dot(20,2,C.dark);
  dot(21,4,ink,2,1);
  decorX=11;decorY=4;
 }else if(planId==='wombat'){
  /* ずんぐりした正面の姿。幅広く平たい鼻と小さな耳 */
  front({headRx:7,headRy:5,headCy:9,bodyRx:6,bodyRy:4,bodyCy:17,eyeY:9,mouthY:13,
   beforeHead:()=>{ellipse(6,5,2,2,C);ellipse(18,5,2,2,C)},
   afterHead:()=>{
    round(10,10,5,3,1,C.dark);
    dot(11,11,ink);dot(13,11,ink);
   }});
  decorX=12;decorY=3;
 }else if(planId==='platypus'){
  /* 横向き低姿勢。平たい尾、アヒルのようなくちばし、水かき足 */
  poly([[8,14],[2,12],[2,17],[8,16]],A.dark);
  paint(clipTo(mLine([[4,12],[4,17]],1),mPoly([[8,14],[2,12],[2,17],[8,16]])),A.base,{outline:false,shade:false});
  rect(9,17,3,2,C.dark);rect(15,17,3,2,C.dark);
  const pl=paint(profH(6,18,()=>13,
   x=>{const t=(x-6)/12;return Math.max(1.2,3.6*Math.sin(Math.PI*(0.12+0.8*t)))}),C);
  pattern(pl,bodyPattern);
  ellipse(18,12,3,3,C);
  poly([[19,11],[21,12],[21,14],[19,14]],A);
  dot(20,12,ink);
  eye(18,10,.7);
  decorX=12;decorY=7;
 }else if(planId==='frilled'){
  /* 横向き。頭の後ろに大きく広がる襟巻き、細長い胴と長い尾 */
  line([[7,15],[3,16],[2,13]],2,C);
  line([[8,16],[7,20]],2,C.dark);line([[11,16],[11,20]],2,C.dark);
  line([[15,16],[15,20]],2,C);line([[18,15],[19,19]],2,C);
  const fb=paint(profH(6,17,()=>14,
   x=>{const t=(x-6)/11;return Math.max(1,3*Math.sin(Math.PI*(0.14+0.76*t)))}),C);
  pattern(fb,bodyPattern);
  const frill=ellipse(17,10,4,6,A);
  [[13,6],[15,4],[19,4],[21,6],[13,14],[21,14]].forEach(([x,y])=>{
   paint(clipTo(mLine([[17,10],[x,y]],1),frill),A.dark,{outline:false,shade:false});
  });
  ellipse(18,11,3,3,C);
  eye(20,10,.8);
  dot(20,13,ink,2,1);dot(21,12,pink);
  decorX=11;decorY=8;
 }else{
  front({});
 }

 /* 装飾パーツはランダムに重ねて個体差を大きく出す。角・触角・トサカ・ヒレ・葉・
    棘・房毛・星・輪・羽などを、型を問わず組み合わせる。
    パーツが増えても体のシルエットと構造は型のままなので、判別性は崩れない */
 const decorType=(parts.decor&&parts.decor!=='none')?parts.decor:
  ((genome.decor2&&genome.decor2!=='none')?genome.decor2:null);
 if(decorType)decor(decorType,decorX,decorY);
 /* --- Alien Creature Generator 追加層 ---
    既存の色・模様・パーツ・目・大きさのランダム仕様の上に、追加の付属器官・
    表面質感・生物発光の模様・追加の感覚器官・体節・器官を重ねる。
    追加器官は体の輪郭に接続して描き、基本型の同一性は保つ。
    色は体色・副色・腹側・付属器官・模様でそれぞれ独立にランダム化される */
 const alien=alienTraitsOf(sp,genome);
 const AP=creaturePalette(shiftHue(accentHex,alien.appendageHue,1.02,0));
 const GP=creaturePalette(shiftHue(baseHex,alien.appendageHue*.6+40,.9,.02));
 let bx0=99,by0=99,bx1=-1,by1=-1;
 cells.forEach((col,k)=>{const x=kx(k),y=ky(k);if(y>=22)return;
  bx0=Math.min(bx0,x);by0=Math.min(by0,y);bx1=Math.max(bx1,x);by1=Math.max(by1,y)});
 if(bx1>=0){
  const inBody=(x,y)=>{const c=get(x,y);return c===C.base||c===C.light||c===C.dark||c===C.hi||c===C.deep};
  const adot=(x,y,col,w,h)=>{x=Math.round(x);y=Math.round(y);
   if(x>=2&&x<=21&&y>=2&&y<=21)rect(x,y,w||1,h||1,col,{outline:false,shade:false})};
  /* 表面質感（鱗・毛・殻・キチン・半透明の膜・粗い皮膚・金属質の有機表面）。
     体色のセルだけを置き換えるので、シルエットは崩れない */
  const applyTexture=(kind,yFrom,yTo)=>{
   if(!kind||kind==='smooth')return;
   for(let y=yFrom;y<=yTo;y++)for(let x=bx0;x<=bx1;x++){
    if(!inBody(x,y))continue;
    const hsh=(x*31+y*17)%12;
    if(kind==='scales'){if(y%2===0&&x%4===0)set(x,y,C.dark);else if(y%2===1&&x%4===2)set(x,y,C.light)}
    else if(kind==='fur'){if(x%2===0&&(y+x)%3===0)set(x,y,C.dark)}
    else if(kind==='shell'){if(y%5===4)set(x,y,C.dark)}
    else if(kind==='chitin'){if(x%5===4||y%5===4)set(x,y,A.dark)}
    else if(kind==='membrane'){if(hsh===0)set(x,y,'rgba(225,245,255,.5)')}
    else if(kind==='rough'){if(hsh%5===0)set(x,y,C.dark);else if(hsh%7===0)set(x,y,C.light)}
    else if(kind==='metallic'){if(hsh%6===0)set(x,y,'#e9f4fa');else if(y<=by0+1)set(x,y,C.light)}
   }
  };
  applyTexture(alien.texture,by0,by1);
  /* 部位ごとに質感が違ってよい。下半分だけ別の質感を重ねる */
  if(alien.texture2&&alien.texture2!==alien.texture)
   applyTexture(alien.texture2,Math.round((by0+by1)/2),by1);
  /* 二次的な体節: 縦の分割帯 */
  if(alien.segment>0){
   for(let sgm=1;sgm<=alien.segment;sgm++){
    const x=Math.round(bx0+(bx1-bx0)*sgm/(alien.segment+1));
    for(let y=by0;y<=by1;y++)if(inBody(x,y))set(x,y,C.dark);
   }
  }
  /* 生物発光の模様 */
  if(alien.glowMark>0){
   const gg=rngFrom('alien8-glow:'+(sp.id||sp.speciesId||sp.name||''));
   const glowCol=['#39f5e6','#b6ff3d','#ffe93d','#ff5df2'][Math.floor(gg.r()*4)];
   const n=2+alien.glowMark*2;let placed=0,guard=0;
   while(placed<n&&guard++<60){
    const x=bx0+Math.floor(gg.r()*Math.max(1,bx1-bx0+1)),
     y=by0+Math.floor(gg.r()*Math.max(1,by1-by0+1));
    if(!inBody(x,y)&&get(x,y)!==A.base)continue;
    set(x,y,glowCol);dot(x,y,'#ffffff');
    placed++;
   }
  }
  /* 追加の付属器官（ヒレ・腕・触手・棘肢・小翼）。体の側面に接続して描く。
     左右非対称な配置もありうる。付属器官の色は体色・副色とは独立にずらす */
  const midY=Math.round((by0+by1)/2);
  const drawAppendage=(side)=>{
   const ax=side<0?bx0:bx1,dir=side;
   for(let i=0;i<alien.appendageCount;i++){
    const ay=midY+Math.round((i-(alien.appendageCount-1)/2)*3)+((fr>>2)%2&&i%2?1:0);
    if(alien.appendage==='fin'){
     adot(ax+dir,ay-1,AP.base);adot(ax+dir*2,ay,AP.base);
     adot(ax+dir,ay+1,AP.dark);adot(ax+dir*2,ay-1,AP.light);
    }else if(alien.appendage==='arm'){
     adot(ax+dir,ay,AP.base);adot(ax+dir*2,ay+1,AP.base);adot(ax+dir*2,ay+2,AP.dark);
     adot(ax+dir*3,ay+2,cream);adot(ax+dir*2,ay+3,cream);
    }else if(alien.appendage==='tentacle'){
     for(let s2=0;s2<4;s2++)adot(ax+dir*(s2%2),ay+s2,s2%2?AP.dark:AP.base);
    }else if(alien.appendage==='spikelimb'){
     adot(ax+dir,ay,AP.dark);adot(ax+dir*2,ay-1,AP.base);adot(ax+dir*3,ay-2,AP.light);
    }else if(alien.appendage==='winglet'){
     adot(ax+dir,ay-1,AP.light);adot(ax+dir*2,ay-2,AP.base);
     adot(ax+dir,ay-2,AP.base);adot(ax+dir*2,ay-3,AP.light);
    }
   }
  };
  if(alien.appendage&&alien.appendage!=='none'){
   if(alien.appendageSide!==2)drawAppendage(-1);
   if(alien.appendageSide!==1)drawAppendage(1);
  }
  /* 追加の感覚器官（眼柄・複眼・追加の目）と器官（嚢・背ビレ・感覚孔・発光核） */
  const topCx=Math.round((bx0+bx1)/2);
  if(alien.eyeLayout==='stalk'&&by0>=5){
   line([[topCx,by0],[topCx+sway,by0-2]],1,AP.dark);
   ellipse(topCx+sway,by0-3,2,2,white);eye(topCx+sway,by0-3,.7);
  }else if(alien.eyeLayout==='compound'){
   dot(bx1-2,by0+1,ink);dot(bx1-1,by0+2,ink);dot(bx1-2,by0+3,A.light);dot(bx1-3,by0+2,ink);
  }else if(alien.eyeLayout==='triple'||alien.eyeLayout==='single'){
   const big2=alien.eyeLayout==='single';
   ellipse(topCx,by0+1,big2?2:1,big2?2:1,white);
   eye(topCx,by0+1,big2?.9:.6);
  }
  if(alien.organ==='sac'){
   ellipse(topCx,by1,3,2,AP.light);dot(topCx,by1,AP.base,2,1);
  }else if(alien.organ==='crestfin'){
   for(let i=0;i<3;i++){adot(bx0+2+i*3,by0-1,i%2?AP.base:AP.light);adot(bx0+2+i*3,by0-2,i%2?AP.light:AP.base)}
  }else if(alien.organ==='sensorypit'){
   adot(bx0+2,midY,ink,2,2);adot(bx0+2,midY,'#39f5e6');
   adot(bx1-3,midY+1,ink,2,2);adot(bx1-3,midY+1,'#39f5e6');
  }else if(alien.organ==='glowcore'){
   dot(topCx,midY,GP.light,3,3);dot(topCx,midY,'#ffffff');
  }
  /* --- Base Anatomy and Randomized Mutations 追加層（v5.3.0） ---
     基本型の骨格・比率・シルエットは上の基本描画のまま一切変えない。
     ここでは追加特徴と突然変異だけを無制限にランダム化する。
     変異は「別々に付けた装飾」に見えないよう、付け根を体の色と輪郭色で
     体の輪郭に接続し、陰影も体のパレットで付けて視覚的に統合する。
     色は変異専用の色相シフトで、体色・副色・付属器官色とも独立に決まる */
  const MP=creaturePalette(shiftHue(baseHex,(alien.appendageHue||0)*.5+(alien.mutHue||0),1.05,.01));
  const sev=alien.mutSeverity||0;
  /* 付け根: 体の輪郭上に置き、変異が体から生えているように見せる */
  const root=(x,y)=>{adot(x,y,C.dark);adot(x,y,C.base)};
  const wave=((fr>>2)%2)?1:0;
  if(sev>0){
   /* 角・棘の房（数・形・左右の偏りはゲノムで決まる）。
      頭頂の弧に沿って付け根を輪郭に接続する */
   const hornN=Math.min(alien.mutHornCount||0,sev+2);
   for(let i=0;i<hornN;i++){
    const t=hornN===1?.5:i/(hornN-1);
    let hx=Math.round(bx0+1+(bx1-bx0-2)*t);
    if(alien.mutHornSide===1)hx=Math.round(bx0+1+(bx1-bx0-2)*t*.55);
    if(alien.mutHornSide===2)hx=Math.round(bx1-1-(bx1-bx0-2)*t*.55);
    if(by0<4)break;
    root(hx,by0);
    const hgt=alien.mutHornShape==='crystal'?3:2;
    for(let sgm=1;sgm<=hgt;sgm++)adot(hx,by0-sgm,sgm===hgt?MP.light:MP.base);
    if(alien.mutHornShape==='curved')adot(hx+1,by0-hgt,MP.base);
    else if(alien.mutHornShape==='branch'){adot(hx-1,by0-2,MP.dark);adot(hx+1,by0-3,MP.light)}
    else if(alien.mutHornShape==='bulb'){adot(hx,by0-hgt-1,GP.light);dot(hx,by0-hgt-1,'#ffffff')}
    else if(alien.mutHornShape==='crystal')adot(hx+1,by0-2,MP.light);
   }
   /* 追加の目（数・配置・非対称）。体の表面に直接置き、白目と瞳で統合する */
   const eyeN=Math.min(alien.mutEyeCount||0,sev+1);
   for(let i=0;i<eyeN;i++){
    let ex=topCx,ey=by0+2;
    if(alien.mutEyePlace==='side'){ex=(alien.mutEyeAsym||i%2===0)?bx0+1:bx1-2;ey=midY-1+i}
    else if(alien.mutEyePlace==='crown'){ex=topCx+(i-(eyeN-1)/2)*2;ey=by0+1}
    else if(alien.mutEyePlace==='stalk'){ex=topCx+(i-(eyeN-1)/2)*3;ey=by0-2;
     if(by0>=5){line([[ex,by0],[ex,by0-1]],1,MP.dark)}else{ey=by0+1}}
    else{ex=topCx+(i-(eyeN-1)/2)*2;ey=by0+2+((i%2)&&!alien.mutEyeAsym?1:0)}
    if(inBody(ex,ey)||alien.mutEyePlace==='stalk'){
     ellipse(ex,ey,1,1,white);eye(ex,ey,.55);
    }
   }
   /* 尾の変異。体の後端（左端）の輪郭から生やす。分岐・ヒレ化・触手化・輪化 */
   if(alien.mutTail&&alien.mutTail!=='none'&&bx0>=5){
    const ty=by1-1;
    root(bx0,ty);
    const tn=alien.mutTailCount||1;
    if(alien.mutTail==='extra'){
     for(let i=0;i<tn;i++){adot(bx0-1,ty-i,MP.base);adot(bx0-2,ty-i-1,MP.dark)}
    }else if(alien.mutTail==='forked'){
     adot(bx0-1,ty,MP.base);adot(bx0-2,ty-1,MP.base);adot(bx0-2,ty+1,MP.dark);
     adot(bx0-3,ty-2,MP.light);adot(bx0-3,ty+2,MP.base);
    }else if(alien.mutTail==='fintail'){
     adot(bx0-1,ty-1,MP.light);adot(bx0-1,ty,MP.base);adot(bx0-1,ty+1,MP.dark);
     adot(bx0-2,ty-2,MP.base);adot(bx0-2,ty+2,MP.base);adot(bx0-2,ty,MP.light);
    }else if(alien.mutTail==='tentacletail'){
     for(let sgm=0;sgm<4;sgm++)adot(bx0-1-(sgm%2),ty+sgm,sgm%2?MP.dark:MP.base);
     adot(bx0-1,ty+4,GP.light);
    }else if(alien.mutTail==='ringtail'){
     adot(bx0-1,ty,MP.base);adot(bx0-2,ty-1,MP.dark);adot(bx0-3,ty-1,MP.base);
     adot(bx0-3,ty,MP.light);adot(bx0-2,ty+1,MP.dark);
    }
   }
   /* 膜の変異。体の下端・上端の輪郭に沿って付け、輪郭と同化させる */
   if(alien.mutMembrane&&alien.mutMembrane!=='none'){
    if(alien.mutMembrane==='veil'){
     for(let x=bx0+1;x<bx1;x+=2)if(inBody(x,by1))adot(x,by1+1,'rgba(225,245,255,.45)');
    }else if(alien.mutMembrane==='frill'){
     for(let x=bx0+1;x<bx1;x++)if(inBody(x,by0))adot(x,by0-1,((x+wave)%2)?MP.light:MP.base);
    }else if(alien.mutMembrane==='sail'){
     for(let i=0;i<4&&by0>=4;i++){adot(bx0+2+i,by0-1,MP.base);if(i>0&&i<3)adot(bx0+2+i,by0-2,MP.light)}
    }else if(alien.mutMembrane==='web'){
     for(let x=bx0+2;x<bx1-1;x+=3)if(inBody(x,by1))adot(x,by1+1,MP.dark);
    }
   }
   /* 左右で種類も数も違う付属器官（非対称変異）。
      既存の付属器官と同じ描き方を土台に、爪と触角を追加した */
   const drawMutApp=(side,type,count)=>{
    if(!type||type==='none'||!count)return;
    const ax=side<0?bx0:bx1,dir=side;
    for(let i=0;i<count;i++){
     const ay=midY+Math.round((i-(count-1)/2)*3)+((fr>>2)%2&&i%2?1:0);
     root(ax,ay);
     if(type==='fin'){
      adot(ax+dir,ay-1,MP.base);adot(ax+dir*2,ay,MP.base);adot(ax+dir,ay+1,MP.dark);
     }else if(type==='arm'){
      adot(ax+dir,ay,MP.base);adot(ax+dir*2,ay+1,MP.base);adot(ax+dir*2,ay+2,cream);
     }else if(type==='tentacle'){
      for(let sgm=0;sgm<4;sgm++)adot(ax+dir*(sgm%2),ay+sgm,sgm%2?MP.dark:MP.base);
     }else if(type==='spikelimb'){
      adot(ax+dir,ay,MP.dark);adot(ax+dir*2,ay-1,MP.base);adot(ax+dir*3,ay-2,MP.light);
     }else if(type==='winglet'){
      adot(ax+dir,ay-1,MP.light);adot(ax+dir*2,ay-2,MP.base);adot(ax+dir,ay-2+wave,MP.base);
     }else if(type==='claw'){
      adot(ax+dir,ay,MP.base);adot(ax+dir*2,ay-1,cream);adot(ax+dir*2,ay+1,cream);adot(ax+dir*3,ay,MP.dark);
     }else if(type==='antenna'){
      adot(ax+dir,ay-1,MP.dark);adot(ax+dir*2,ay-2,MP.dark);adot(ax+dir*2,ay-3,GP.light);
     }
    }
   };
   drawMutApp(-1,alien.mutAppL,alien.mutAppCountL);
   drawMutApp(1,alien.mutAppR,alien.mutAppCountR);
   /* 第2の器官: 背の双棘と目の冠。輪郭に接続して置く */
   if(alien.mutOrgan==='twinspine'&&by0>=4){
    root(bx0+2,by0);root(bx1-3,by0);
    adot(bx0+2,by0-1,MP.base);adot(bx0+2,by0-2,MP.light);
    adot(bx1-3,by0-1,MP.dark);adot(bx1-3,by0-2,MP.base);
   }else if(alien.mutOrgan==='eyecrown'&&by0>=4){
    for(let i=-1;i<=1;i++){root(topCx+i*2,by0);adot(topCx+i*2,by0-1,MP.base)}
    ellipse(topCx,by0-2,1,1,white);eye(topCx,by0-2,.55);
   }else if(alien.mutOrgan&&alien.mutOrgan!=='none'&&alien.mutOrgan!=='twinspine'&&alien.mutOrgan!=='eyecrown'){
    /* 既存の器官（嚢・背ビレ・感覚孔・発光核）を変異色でもう1つ重ねる */
    if(alien.mutOrgan==='glowcore'){dot(bx0+2,by1-1,GP.light,2,2)}
    else if(alien.mutOrgan==='sensorypit'){adot(bx1-3,by1-2,ink,2,2);adot(bx1-3,by1-2,'#b6ff3d')}
    else if(alien.mutOrgan==='sac'){ellipse(bx0+2,by1,2,2,MP.light)}
    else if(alien.mutOrgan==='crestfin'&&by0>=3){adot(topCx+3,by0-1,MP.light);adot(topCx+3,by0-2,MP.base)}
   }
  }
 }
 /* --- Realistic Shape and Form 仕上げ（v5.5.0） ---
    リアルさは物理的な形と体積感だけに集中させる。全ての層を描いた後に、
    体色ファミリーのセルへ統一方向の光と影を通し、パーツごとに付いた陰影を
    1つの立体としてそろえる。接続した構造同士の移行を自然に見せるため、
    上面は光を受ける面として明るくし（上部はハイライトまで上げる）、
    下面と体の下部は接地の影として暗くし、最下部は最暗段にする。
    変異・付属器官・色・模様には触れず、形の単純化もしない */
 {
  const fam=new Set([C.base,C.hi,C.light,C.dark,C.deep]);
  const pos=new Set();
  cells.forEach((col,k)=>{if(fam.has(col))pos.add(k)});
  if(pos.size>=12){
   let fy0=99,fy1=-1;
   pos.forEach(k=>{const y=ky(k);fy0=Math.min(fy0,y);fy1=Math.max(fy1,y)});
   const hasF=(x,y)=>pos.has(K(x,y)),updates=[];
   pos.forEach(k=>{
    const x=kx(k),y=ky(k),col=cells.get(k);
    const top=!hasF(x,y-1),bottom=!hasF(x,y+1);
    if(top&&bottom)return;
    if(bottom){
     if(y>=fy0+(fy1-fy0)*.7&&(col===C.base||col===C.light||col===C.dark))updates.push([k,C.deep]);
     else if(col===C.base||col===C.light)updates.push([k,C.dark]);
    }else if(top){
     if(y<=fy0+(fy1-fy0)*.34&&col===C.light)updates.push([k,C.hi]);
     else if(col===C.base)updates.push([k,C.light]);
    }
   });
   updates.forEach(([k,c])=>cells.set(k,c));
  }
 }
 /* 動きは1ドット単位でずらす。最終スプライトは上下左右1ドット以上の余白を確保する */
 let dx=clamp(sway,-1,1),dy=clamp(bob,-1,1);
 let x0=99,y0=99,x1=-1,y1=-1;
 cells.forEach((col,k)=>{
  const x=kx(k),y=ky(k);
  x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
 });
 const lo=1,hi=CREATURE_SPRITE_SIZE-2;
 dx=clamp(dx,lo-x0,hi-x1);dy=clamp(dy,lo-y0,hi-y1);
 if(x1-x0>hi-lo)dx=Math.round((lo+hi-x0-x1)/2);
 if(y1-y0>hi-lo)dy=Math.round((lo+hi-y0-y1)/2);
 const out=new Map();
 cells.forEach((col,k)=>{
  const x=kx(k)+dx,y=ky(k)+dy;
  /* 極端な組み合わせでも余白を守る。はみ出すのは最外周の輪郭だけ */
  if(x>=lo&&y>=lo&&x<=hi&&y<=hi)out.set(y*CREATURE_SPRITE_SIZE+x,col);
 });
 return out;
}
const CREATURE_SPRITE_CACHE=new Map();
function buildCreatureSprite(sp,frame){
 ensureBodyPlan(sp);
 const fr=frame||0,bucket=Math.floor(fr/6)%16,blink=(fr%96)>90;
 const key=[sp.id||sp.speciesId||sp.name||'',sp.bodyPlan,sp.color,sp.accent,
  sp.motion||'',JSON.stringify(sp.parts||{}),JSON.stringify(sp.genome||{}),bucket,blink?1:0].join('|');
 const hit=CREATURE_SPRITE_CACHE.get(key);
 if(hit)return hit;
 const sprite=buildCreatureSpriteUncached(sp,blink?92:bucket*6);
 if(CREATURE_SPRITE_CACHE.size>=768)CREATURE_SPRITE_CACHE.delete(CREATURE_SPRITE_CACHE.keys().next().value);
 CREATURE_SPRITE_CACHE.set(key,sprite);
 return sprite;
}
function drawCreature(ctx,sp,frame,w,h,opts){
 opts=opts||{};
 const sprite=buildCreatureSprite(sp,frame);
 const effScale=opts.scale!=null?clamp(opts.scale,.3,1.05):creatureDisplayScale(sp);
 const fit=Math.min(w,h)*.98;
 let cell=Math.max(1,Math.floor(fit*effScale/CREATURE_SPRITE_SIZE));
 cell=Math.min(cell,Math.max(1,Math.floor(fit/CREATURE_SPRITE_SIZE)));
 const size=cell*CREATURE_SPRITE_SIZE;
 const ox=Math.round((w-size)/2),oy=Math.round((h-size)/2);
 ctx.clearRect(0,0,w,h);
 ctx.save();ctx.imageSmoothingEnabled=false;
 sprite.forEach((col,k)=>{
  const x=k%CREATURE_SPRITE_SIZE,y=Math.floor(k/CREATURE_SPRITE_SIZE);
  ctx.fillStyle=col;ctx.fillRect(ox+x*cell,oy+y*cell,cell,cell);
 });
 ctx.restore();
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
 ctx.fillText((creature.bodyPlanName||''),400,620);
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
  const bp=bodyBase(sp.bodyPlan);
  const yBase=(bp==='bird'||bp==='bat'||bp==='butterfly')?54:(bp==='jelly'||bp==='crystal'||bp==='tentacle'||bp==='manta')?58:
   sp.motion==='fly'?58:(bp==='fish'||bp==='octopus'||bp==='seahorse')?78:bp==='amphibian'?74:76;
  return{sp,x:16.7+i*33.3+g.rf(-0.6,0.6),y:yBase+g.rf(-2,2),phase:g.rf(0,6.28),id:sp.id+'-'+i};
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
 const layout=solarLayout(system);
 /* 名前ラベルと現在地バッジは、惑星本体・中心の恒星・他のラベルと重ならない向きを選ぶ。
    候補は中心から見た外向きを優先し、重なり面積が最小の向きに置く */
 const HP=8.2,LH=5.4;
 const overlap=(a,b)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*
  Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));
 const planetRects=layout.map(({x,y})=>({x0:x-HP,y0:y-HP,x1:x+HP,y1:y+HP}));
 const sunRect={x0:39,y0:43,x1:61,y1:57},placed=[];
 const planets=layout.map(({planet:p,index:i,x,y})=>{
  const t=typeById(p.typeId),req=planetReqLevel(p),locked=req>state.level;
  const isCurrent=state.currentPlanet&&state.currentPlanet.id===p.id;
  const visited=!isCurrent&&state.visited[p.id];
  const size=78+i*4;
  const nameChars=Array.from(p.name);
  const labelName=nameChars.length>6?nameChars.slice(0,6).join('')+'…':p.name;
  const labelText=labelName+(visited?'・訪問済み':'');
  const lw=Math.max(20,Array.from(labelText).length*3.6+8);
  const rectAt=(dir,w,h,extra)=>{
   const ex=extra||0;
   const cx=dir==='R'?x+HP+ex+w/2+1:dir==='L'?x-HP-ex-w/2-1:x;
   const cy=dir==='D'?y+HP+ex+h/2+1:dir==='U'?y-HP-ex-h/2-1:y;
   return {x0:cx-w/2,y0:cy-h/2,x1:cx+w/2,y1:cy+h/2};
  };
  /* 現在地バッジは惑星に接する位置に置き、名前ラベルはその外側に置く。
     「惑星→現在地→名前」の一列にすることで、隣の惑星のラベルに見えない */
  const badgeRectAt=dir=>rectAt(dir,16,LH);
  const labelRectAt=(dir,cur)=>rectAt(dir,lw,LH,cur?LH+2:0);
  const opp={D:'U',U:'D',L:'R',R:'L'};
  const dxn=x-50,dyn=y-50;
  const outward=Math.abs(dxn)>=Math.abs(dyn)?(dxn>=0?'R':'L'):(dyn>=0?'D':'U');
  const order=[outward,'D','U','R','L'].filter((v,ix,a)=>a.indexOf(v)===ix);
  let bestDir=order[0],bestScore=Infinity;
  order.forEach(dir=>{
   const r=labelRectAt(dir,isCurrent);
   let score=overlap(r,sunRect)*2;
   planetRects.forEach((pr,pi)=>{if(pi!==i)score+=overlap(r,pr)*3});
   placed.forEach(pr=>{score+=overlap(r,pr)*3});
   score+=Math.max(0,1-r.x0)*30+Math.max(0,r.x1-99)*30+
    Math.max(0,1-r.y0)*30+Math.max(0,r.y1-99)*30;
   if(isCurrent){
    const br=badgeRectAt(dir);
    score+=overlap(br,sunRect)*2;
    planetRects.forEach((pr,pi)=>{if(pi!==i)score+=overlap(br,pr)*3});
    placed.forEach(pr=>{score+=overlap(br,pr)*3});
   }
   if(score<bestScore){bestScore=score;bestDir=dir}
  });
  placed.push(labelRectAt(bestDir,isCurrent));
  if(isCurrent)placed.push(badgeRectAt(bestDir));
  const tagClass=(bestDir==='U'?' tagUp':bestDir==='L'?' tagLeft':bestDir==='R'?' tagRight':'')+
   (isCurrent?' tagStack':'');
  const badgeClass=isCurrent?(bestDir==='U'?' hereBadgeAbove':bestDir==='L'?' hereBadgeLeftStack':
   bestDir==='R'?' hereBadgeRightStack':' hereBadgeBelow'):'';
  return '<button class="orbitPlanet'+(locked?' locked':'')+(isCurrent?' current':'')+(visited?' visited':'')+'"'+
  ' data-act="planetPreview" data-id="'+p.id+'" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--ps:'+size+'px"'+
  ' aria-label="'+esc(p.name)+'（'+esc(planetKindName(p))+'）">'+
  '<canvas class="orbitPlanetCv" width="160" height="160" data-planet="'+i+'"></canvas>'+
  (isCurrent?'<span class="hereBadge'+badgeClass+'">現在地</span>':'')+
  '<span class="tag'+tagClass+'">'+esc(labelText)+'</span></button>';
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
  left+='<div class="captureHead"><h3>'+esc(sp.bodyPlanName||'生物')+'</h3>'+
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
  '<button class="creatureBtn '+(selected===i?'selected':'')+'" data-act="selectCreature" data-i="'+i+'" style="left:'+sc.x+'%;top:'+sc.y+'%" aria-label="'+esc(sc.sp.bodyPlanName||'生物')+'">'+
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
  const yBase=(bp==='bird'||bp==='bat'||bp==='butterfly')?66:(bp==='jelly'||bp==='crystal'||bp==='tentacle'||bp==='manta')?68:
   c.motion==='fly'?68:(bp==='fish'||bp==='octopus'||bp==='seahorse')?74:(bp==='plant'||bp==='fungus')?86:84;
  const x=14+(i%5)*18+(c.perch||0)*2,y=yBase-Math.floor(i/5)*20;
  return '<button class="creatureBtn" data-act="creatureCard" data-id="'+c.id+'" data-x="'+clamp(x,13,89)+'" data-y="'+clamp(y,64,88)+'" style="left:'+clamp(x,13,89)+'%;top:'+clamp(y,64,88)+'%" aria-label="'+esc(c.name)+'（'+esc(c.bodyPlanName||'')+'）">'+
  '<canvas class="shipCreature" width="128" height="128" data-id="'+c.id+'"></canvas><span class="tag">'+esc(c.name)+'</span></button>';
 }).join('');
 const list=inRoom.length?'<div class="list">'+inRoom.map(c=>
  '<button class="listRow creatureListRow" data-act="creatureCard" data-id="'+c.id+'"><canvas class="thumbCreature" width="140" height="140" data-id="'+c.id+'"></canvas><span class="grow"><b>'+esc(c.name)+'</b><br>'+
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
   '<span class="grow"><b>'+esc(sp.name)+'</b>'+'<br>'+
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
  '<h2>捕まえた</h2><div class="muted">'+esc(m.sp.bodyPlanName||'')+'</div>'+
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
  '<div><span>船の生物</span><b>'+state.creatures.length+'匹'+'</b></div>'+
  '<div><span>訪れた惑星</span><b>'+metrics.planets+'</b></div>'+
  '<div><span>訪れた星系</span><b>'+metrics.systems+'</b></div></div>'+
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
  '<h2>'+esc(sp.name)+'</h2>'+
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
  '<h2>'+esc(c.name)+'</h2><div class="muted">'+esc(c.bodyPlanName||'')+' ／ '+esc(c.rarityName)+'</div>'+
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
  '<button class="danger" data-act="release" data-id="'+c.id+'">惑星へ帰す</button>'+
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
 drawCreature(tmp.getContext('2d'),m.sp,frame,220,220,{});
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
  drawCreature(sel.getContext('2d'),sc.sp,animFrame,300,300,{})}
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
/* 宇宙マップのラベル・現在地バッジが実測でマップ外へ出る場合は、内側へ寄せて見切れを防ぐ */
function fixupUniverseLabels(){
 const wrap=document.querySelector('.solarWrap');
 if(!wrap)return;
 const wr=wrap.getBoundingClientRect();
 wrap.querySelectorAll('.orbitPlanet .tag,.orbitPlanet .hereBadge').forEach(el=>{
  const side=el.classList.contains('tagLeft')||el.classList.contains('tagRight')||
   el.classList.contains('hereBadgeRight')||el.classList.contains('hereBadgeLeft')||
   el.classList.contains('hereBadgeLeftStack')||el.classList.contains('hereBadgeRightStack');
  const base=side?'translateY(-50%)':'translateX(-50%)';
  el.style.transform=base;
  const tr=el.getBoundingClientRect();
  let dx=0,dy=0;
  if(tr.left<wr.left+2)dx=wr.left+2-tr.left;
  else if(tr.right>wr.right-2)dx=wr.right-2-tr.right;
  if(tr.top<wr.top+2)dy=wr.top+2-tr.top;
  else if(tr.bottom>wr.bottom-2)dy=wr.bottom-2-tr.bottom;
  if(dx||dy)el.style.transform=base+' translate('+Math.round(dx)+'px,'+Math.round(dy)+'px)';
 });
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
   ctx=>drawSolarSystem(ctx,system,920,920)),0,0);
  fixupUniverseLabels()}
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
   cv.getContext('2d').drawImage(cachedCanvas('thumb:'+c.id+':'+c.bodyPlan+':'+c.color,140,140,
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
   const sm=sc.sp.motion||'walk';
   const sAmp=sm==='swim'?[6,2,38]:sm==='fly'?[5,4,30]:sm==='dart'?[6,1,11]:
    sm==='hop'?[2,1,44]:sm==='drift'||sm==='hover'?[3,3,80]:sm==='glide'?[4,2,60]:
    sm==='sway'||sm==='sleepy'?[1,1,90]:sm==='scuttle'?[4,1,26]:[3,1,55];
   const dx=Math.sin(animFrame/sAmp[2]+sc.phase)*sAmp[0];
   const dy=sm==='hop'?-Math.abs(Math.sin(animFrame/22+sc.phase))*4:
    Math.cos(animFrame/(sAmp[2]+15)+sc.phase)*sAmp[1];
   btn.style.transform='';
   cv.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
   if(drawNow)drawCreature(cv.getContext('2d'),sc.sp,animFrame+sc.phase*10,128,128,{});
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
     const yRange=bp==='bird'||c.motion==='fly'?[64,76]:
      bp==='jelly'||bp==='crystal'?[66,80]:
      bp==='fish'||c.room==='aquarium'?[64,85]:
      bp==='plant'?[80,87]:[72,87];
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
    const speed=c.motion==='dart'?.05:
     c.motion==='fly'?.032:
     c.motion==='scuttle'?.03:
     c.motion==='hop'?.026:
     c.motion==='sleepy'||c.motion==='sway'?.006:
     c.motion==='glide'?.012:
     c.motion==='crawl'?.016:
     c.motion==='swim'||c.motion==='drift'||c.motion==='hover'?.014:.02;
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
    pos.x=clamp(pos.x,11,91);pos.y=clamp(pos.y,64,88);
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
  /* 大きさは drawCreature 内の型ごとの自然サイズで調整されるので、ここでは掛けない */
  const size=Math.round(pos.size);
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
  makeIndividual(sc.sp,{planetName:p.name,areaName:p.areas[state.areaIndex].name}):null;
 const trapModal={kind:'trap',sp:sc.sp,bait:result.bait,trap:result.trap,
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
 registerPlanet,registerEncounter,isPlayerNamed,namedSpeciesDexEntries,registerNamedCreature,BADGE_DEFS,BADGE_TIERS,PLAN_BADGE_DEFS,SPECIAL_BADGE_DEFS,LEVEL_BADGE_TARGETS,PLANET_BADGE_TARGETS,PLAN_BADGE_TARGET,roomUnlocked,unlockedRooms,assignUnlockedRoom,fallbackRoomFor,badgeMetrics,badgeProgress,syncBadges,bodyPlanSpeciesCounts,badgeLevelForCount,visitedPlanetCount,visitedSystemNames,recordVisitedSystem,gainXp,levelFromXp,xpForLevel,cumulativeXpForLevel,unlocksForLevel,unlockLabels,nextUnlock,xpToNextLevel,unlockPlanetSummary,BASE_PLANET_TYPES,MAX_UNLOCK_LEVEL,UNLOCKS,migrateV9,exportState,importState,normalizeState,defaultState,makeDexCardImage,makeRoomImage,roomImageLayout,roomPhotoLayout,bodyBase,BASE_BODY_PLAN_IDS,PLAN_ORDER,LEGACY_BODY_PLANS,CREATURE_ART_IDS:BODY_PLAN_IDS.slice(),CREATURE_SPRITE_SIZE,buildCreatureSprite,drawCreature,creatureDisplayScale,naturalScaleOf,PLAN_NATURAL_SCALE,NATURAL_COLORS,PLAN_PATTERNS,PLAN_MOTIONS,shiftColor,planetParams,planetWithParams,typeById,planetKindFor,planetKind,planetKindName,planetReqLevel,planetPalette,creatureGenome,shiftHue,planetName,EARTH_MESSAGE_SENDERS,EARTH_MESSAGES,randomEarthMessage};
}
