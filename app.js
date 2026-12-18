'use strict';
/* RETURN WINDOW v4 — solo survival + strategy build */
const SAVE_KEY='return-window-v4';
const OLD_KEYS=['return-window-v2','return-window-v1'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

const PLANET_TYPES=[
 {id:'ice',name:'氷結惑星',pal:['#0b2a4a','#7fd4ff','#dff6ff','#3f8fd2'],temp:[-46,-8],oxy:[8,20],food:[15,45],water:[35,75],grav:[.7,1.2],tox:[5,30],rad:[5,35],storm:[25,60],creature:[20,55],resource:[35,70]},
 {id:'desert',name:'砂漠惑星',pal:['#3a1c05','#e8a34d','#ffe3ae','#b45f22'],temp:[18,52],oxy:[10,22],food:[10,40],water:[5,35],grav:[.8,1.3],tox:[10,40],rad:[25,65],storm:[35,75],creature:[25,60],resource:[40,80]},
 {id:'ocean',name:'海洋惑星',pal:['#04263d','#1f9db8','#b8f4ff','#0d5f86'],temp:[2,30],oxy:[16,30],food:[45,85],water:[80,100],grav:[.8,1.2],tox:[5,35],rad:[0,25],storm:[45,85],creature:[35,75],resource:[30,65]},
 {id:'jungle',name:'密林惑星',pal:['#062b16','#2fae5f','#d8ffb0','#14663a'],temp:[14,38],oxy:[20,34],food:[60,100],water:[55,95],grav:[.9,1.4],tox:[35,80],rad:[0,30],storm:[30,70],creature:[55,95],resource:[35,75]},
 {id:'volcano',name:'火山惑星',pal:['#2b0705','#e8542f','#ffd23f','#7a1d12'],temp:[28,64],oxy:[5,16],food:[5,35],water:[10,45],grav:[1,1.6],tox:[45,90],rad:[20,60],storm:[20,55],creature:[30,70],resource:[60,100]},
 {id:'crystal',name:'結晶惑星',pal:['#1d0b3d','#8a5cff','#e3d4ff','#4d2a9e'],temp:[-18,18],oxy:[10,24],food:[20,55],water:[25,65],grav:[.6,1.1],tox:[15,50],rad:[35,80],storm:[15,50],creature:[25,65],resource:[55,95]},
 {id:'rad',name:'放射線汚染惑星',pal:['#1c2b05','#9ed62f','#f2ffb0','#4d6b12'],temp:[-6,32],oxy:[8,20],food:[15,50],water:[20,60],grav:[.8,1.3],tox:[40,85],rad:[65,100],storm:[25,65],creature:[40,85],resource:[45,90]},
];
const NAME_A=['ロギ','ケプラ','ヴェガ','ノクス','アストラ','ミラ','セレス','オルフェ','タリ','ゼノ','ルーメ','カイロ'];
const NAME_B=['ティ','オン','ア','イス','エラ','ウム','オス','イナ','エク','アラ'];
const RESOURCES=[
 {id:'food',name:'食料',color:'#ffb347'},{id:'water',name:'水',color:'#3fd8ff'},
 {id:'med',name:'医薬品',color:'#7dff8a'},{id:'metal',name:'金属',color:'#c9d6e8'},
 {id:'elec',name:'電子部品',color:'#ffe28a'},{id:'fuel',name:'燃料',color:'#ff7a59'},
 {id:'seed',name:'種子',color:'#2fe8c8'},{id:'sample',name:'サンプル',color:'#c792ff'},
];
const RES_NAME=Object.fromEntries(RESOURCES.map(r=>[r.id,r.name]));
const RES_COLOR=Object.fromEntries(RESOURCES.map(r=>[r.id,r.color]));
const EQUIPMENT=[
 {id:'insulation',slot:'suit',name:'断熱スーツ',desc:'寒波・熱波と極端な気温の被害を防ぐ',cost:{metal:2,fuel:1}},
 {id:'stealth',slot:'suit',name:'隠密スーツ',desc:'生物遭遇と夜の襲撃を受けにくい',cost:{metal:1,elec:1}},
 {id:'armor',slot:'suit',name:'防護スーツ',desc:'怪我と体力ダメージを軽減',cost:{metal:3}},
 {id:'oxyTank',slot:'suit',name:'酸素タンク',desc:'酸素不足と毒性大気の影響を防ぐ',cost:{metal:2,elec:1}},
 {id:'pack',slot:'tool',name:'大容量パック',desc:'持ち帰り上限+2。遠征の疲労が少し増える',cost:{metal:2}},
 {id:'toolkit',slot:'tool',name:'工具キット',desc:'建設・信号修理・船体修理が進みやすい',cost:{metal:2,elec:1}},
 {id:'medkit',slot:'tool',name:'医療キット',desc:'休息・治療の回復量UP',cost:{med:1,elec:1}},
 {id:'scope',slot:'tool',name:'解析スコープ',desc:'遠征先の正確な収穫と危険率を表示',cost:{elec:2}},
 {id:'analysis',slot:'drone',name:'解析ドローン',desc:'遠征先の正確な収穫・危険率と危機の詳細を表示',cost:{elec:3,metal:1}},
 {id:'collector',slot:'drone',name:'自動採集ドローン',desc:'毎夜ランダムな物資+1。電力-6',cost:{elec:2,metal:2}},
 {id:'guard',slot:'drone',name:'警戒ドローン',desc:'夜の生物・嵐の船体被害を軽減',cost:{elec:2,metal:1}},
 {id:'generator',slot:'drone',name:'発電ドローン',desc:'毎夜 電力+12',cost:{elec:2}},
];
const EQ_NAME=Object.fromEntries(EQUIPMENT.map(e=>[e.id,e.name]));
const SLOT_NAME={suit:'スーツ',tool:'道具',drone:'ドローン'};
const SALVAGE_POOL=[
 {id:'food2',name:'食料 ×2',desc:'保存食',give:{food:2}},
 {id:'water2',name:'水 ×2',desc:'浄水パック',give:{water:2}},
 {id:'med2',name:'医薬品 ×2',desc:'病気と怪我に',give:{med:2}},
 {id:'metal3',name:'金属 ×3',desc:'施設と装備の材料',give:{metal:3}},
 {id:'elec3',name:'電子部品 ×3',desc:'信号修理とドローンの材料',give:{elec:3}},
 {id:'fuel2',name:'燃料 ×2',desc:'発電と暖房に',give:{fuel:2}},
 {id:'seeds',name:'種子 ×2',desc:'温室の材料',give:{seed:2}},
 {id:'eq_insulation',name:'断熱スーツ',desc:'装備: 寒波・熱波に強い',give:{},equip:'insulation'},
 {id:'eq_pack',name:'大容量パック',desc:'装備: 持ち帰り上限+2',give:{},equip:'pack'},
 {id:'eq_analysis',name:'解析ドローン',desc:'装備: 遠征先の詳細情報',give:{},equip:'analysis'},
 {id:'eq_armor',name:'防護スーツ',desc:'装備: 怪我を軽減',give:{},equip:'armor'},
 {id:'eq_toolkit',name:'工具キット',desc:'装備: 建設・修理が進む',give:{},equip:'toolkit'},
];
const LOCATIONS=[
 {id:'forest',name:'異星植物群',yield:{food:3,seed:1},danger:2,desc:'食べられる植物が多い'},
 {id:'lake',name:'水源',yield:{water:4},danger:1,desc:'水を汲める'},
 {id:'wreck',name:'船の残骸',yield:{metal:3,elec:2},danger:2,desc:'部品が残っている'},
 {id:'cave',name:'洞窟',yield:{metal:2,sample:1},danger:3,desc:'鉱物と未知の痕跡'},
 {id:'ruin',name:'古代遺跡',yield:{elec:2,sample:2},danger:4,desc:'装備が眠る。危険'},
 {id:'nest',name:'生物の巣',yield:{food:4,sample:1},danger:5,desc:'卵や獲物。非常に危険'},
 {id:'field',name:'鉱脈',yield:{metal:4,fuel:1},danger:2,desc:'金属資源が豊富'},
 {id:'spring',name:'温泉',yield:{water:2,med:1},danger:1,desc:'傷を癒す成分がある'},
 {id:'tower',name:'観測塔',yield:{elec:3,sample:1},danger:3,desc:'信号部品が残る'},
 {id:'swamp',name:'湿地',yield:{food:2,water:2,med:1},danger:3,desc:'薬草と水。病気のリスク'},
];
const FACILITY_SLOTS=4;
const FACILITIES=[
 {id:'purifier',name:'浄水装置',cost:{metal:3,elec:1},work:2,desc:'毎夜 水+1。水不足の惑星で重要'},
 {id:'greenhouse',name:'温室',cost:{metal:2,seed:2,elec:1},work:3,desc:'2日ごとに 食料+2。食物不足に'},
 {id:'heater',name:'暖房',cost:{metal:3,fuel:1},work:2,desc:'極寒・寒波の被害を防ぐ（電力必要）'},
 {id:'filter',name:'空気フィルター',cost:{metal:2,elec:2},work:2,desc:'酸素不足・毒性の影響を防ぐ（電力必要）'},
 {id:'medbay',name:'医療ベッド',cost:{metal:2,elec:1,med:1},work:2,desc:'休息の回復量UP、病気・怪我が治りやすい'},
 {id:'solar',name:'太陽光パネル',cost:{metal:2,elec:2},work:2,desc:'毎夜 電力+12'},
 {id:'shield',name:'遮蔽板',cost:{metal:4,elec:1},work:3,desc:'放射線・嵐の被害を軽減'},
 {id:'wall',name:'防壁',cost:{metal:4},work:2,desc:'生物の夜襲と大移動の被害を軽減'},
 {id:'antenna',name:'アンテナ',cost:{metal:2,elec:3},work:3,desc:'信号修理が進みやすく、危機の詳細が分かる'},
];
const SKILL_BRANCHES=[
 {id:'gather',name:'採集',nodes:[
  ['採集の目','遠征の発見物資+1'],
  ['軽い足取り','遠征の疲労DOWN、生物遭遇を回避しやすい'],
  ['希少物資','危険地点でサンプル・装備を見つけやすい'],
  ['完全な採集','持ち帰り上限+2。奥へ進むリスクDOWN']]},
 {id:'craft',name:'工学',nodes:[
  ['工具の達人','建設・信号修理が進みやすい'],
  ['省エネ設計','施設の金属コスト-1、電力消費DOWN'],
  ['自動修理','毎夜 船体+3'],
  ['多重システム','浄水・温室・発電の効果UP']]},
 {id:'medical',name:'医療・耐久',nodes:[
  ['応急処置','休息・治療の回復量UP'],
  ['少食適応','半分配給でも翌日のAPが減らない'],
  ['消毒と耐性','病気・怪我の悪化DOWN、環境被害を軽減'],
  ['野戦医療','休息で病気・怪我が治りやすく、回復量大幅UP']]},
 {id:'signal',name:'信号',nodes:[
  ['信号解析','遠征先と危機の詳細情報を表示'],
  ['効率送信','信号修理が進みやすく、電子部品コスト-1'],
  ['救助誘導','信号第2段階で救助がさらに1日早まる'],
  ['帰還の道標','救助がさらに1日早まり、良いイベントが増える']]},
];
const SKILLS=[];
SKILL_BRANCHES.forEach(b=>b.nodes.forEach((n,i)=>SKILLS.push({id:b.id+(i+1),branch:b.id,branchName:b.name,tier:i,name:n[0],desc:n[1],pre:i?b.id+i:null})));
const SIGNAL_STAGES=[
 {name:'アンテナ修理',cost:{metal:1,elec:2},work:2,desc:'救助信号を送れるようになる'},
 {name:'座標送信',cost:{elec:2,fuel:1},work:2,desc:'救助が1日早まる'},
 {name:'救助船誘導',cost:{elec:3},work:2,desc:'救助がさらに1日早まる'},
];
function ev(title,text,choices,cond){return{title,text,choices,cond:cond||null}}
/* choice: [label, effects, result, req] req: res id or 'equip:id'/'fac:id'/'skill:id' */
const EVENTS=[
 ev('船外の音','夜中、船の外壁を何かが引っ掻く音がした。',[['照明を点けて追い払う',{power:-6},'光に驚いて逃げていった。'],['静かにやり過ごす',{fatigue:8},'音は止んだが、眠れない夜になった。'],['食料を外に置く',{food:-1},'朝には食料だけが消えていた。','food'],['警戒ドローンを出す',{sample:1},'生物の姿を記録し、追い払った。','equip:guard']]),
 ev('別の生存者の信号','弱い救難信号を受信した。近くに生存者がいるかもしれない。',[['応答して位置を交換する',{sample:1},'座標と地形情報を交換できた。'],['警戒して応答しない',{fatigue:4},'信号は途絶えた。'],['物資を置いて合図する',{food:-1,water:-1,elec:2},'翌朝、電子部品が置かれていた。','food']]),
 ev('幻聴','地球からの通信が聞こえる気がする。疲れているのかもしれない。',[['休んで様子を見る',{heal:5,fatigue:-10},'落ち着いて眠った。'],['通信を全て確認する',{power:-5,sample:1},'何もなかったが、記録は残った。'],['無視して作業する',{sick:1},'不安が残った。']]),
 ev('水の異臭','貯水タンクから変な臭いがする。',[['捨てて洗浄する',{water:-2},'安全を優先した。'],['沸かして使う',{fuel:-1,water:1},'問題なく使えた。','fuel'],['そのまま使う',{sick:2},'腹を壊した。'],['浄水装置で処理する',{water:1},'きれいな水になった。','fac:purifier']]),
 ev('病気の兆候','咳が止まらない。熱もあるようだ。',[['医薬品を使う',{med:-1,heal:8,sick:-1},'症状は落ち着いた。','med'],['休んで様子を見る',{heal:3,fatigue:-8},'悪化はしなかった。'],['様子を見る',{sick:2},'症状が悪化した。']],'sick'),
 ev('怪我の悪化','傷口が腫れてきた。',[['医薬品で処置する',{med:-1,heal:10,injury:-1},'回復に向かった。','med'],['清潔な布で巻き直す',{heal:4},'少し良くなった。'],['我慢する',{hp:-8},'痛みで眠れなかった。'],['医療ベッドで処置する',{heal:8,injury:-1},'しっかり治療できた。','fac:medbay']],'injured'),
 ev('物資の盗難','物資庫の食料が減っている。生物が入り込んだのか。',[['痕跡を調べる',{sample:1},'生物の足跡を記録した。'],['鍵を強化する',{metal:-1},'もう盗まれないだろう。','metal'],['見なかったことにする',{food:-1},'仕方がない。'],['防壁を点検する',{metal:1},'侵入経路を塞ぎ、金属片を回収した。','fac:wall']]),
 ev('光る植物','船の近くで淡く光る植物が群生している。',[['サンプルを採取する',{sample:2},'貴重なサンプルを得た。'],['食べてみる',{food:2,sick:1},'味は悪くないが、腹が鳴る。'],['近づかない',{},'安全第一だ。'],['採集の目で選別する',{food:2,sample:1},'食べられる部分だけを収穫した。','skill:gather1']]),
 ev('電力の異常','発電機の出力が不安定になっている。',[['部品で整備する',{elec:-1,power:16},'安定した。','elec'],['出力を落として使う',{power:-6},'だましだまし使う。'],['無視する',{power:-16,hull:-4},'停電が起きた。'],['工具キットで直す',{power:12},'手早く修理できた。','equip:toolkit']]),
 ev('未知の足跡','船の周りに大きな足跡が一周している。',[['罠を仕掛ける',{metal:-1},'今夜は近づかないだろう。','metal'],['見張りをする',{fatigue:12},'眠いが安全だ。'],['気にしない',{hull:-6},'夜中に船が揺れた。'],['隠密スーツで痕跡を消す',{sample:1},'匂いを消し、足跡を記録した。','equip:stealth']],'creature'),
 ev('雨','久しぶりの雨だ。水を集める好機かもしれない。',[['タンクに集める',{water:3},'たっぷり集まった。'],['船体を洗う',{hull:3},'少し綺麗になった。'],['中で休む',{fatigue:-8},'雨音が心地よい。']]),
 ev('通信ノイズ','通信機から規則的なノイズが聞こえる。人工的な信号か？',[['解析する',{sample:1,sp:1},'未知のパターンを記録した。'],['電源を切る',{power:4},'静かになった。'],['信号解析で解読する',{sample:2,sp:1},'古代の航行信号だった。','skill:signal1']]),
 ev('食料の腐敗','保存食の一部が傷んでいる。',[['傷んだ分を捨てる',{food:-2},'残りは安全だ。'],['加熱して食べる',{food:1,sick:1},'何とか食べられた。'],['全部捨てる',{food:-3},'安全だが痛い損失だ。']],'lowFood'),
 ev('船体のきしみ','船体から不穏なきしみ音がする。',[['金属で補強する',{metal:-1,hull:9},'問題箇所を直した。','metal'],['様子を見る',{hull:-7},'損傷が広がった。'],['自動修理に任せる',{hull:5},'修復ドローンが働いた。','skill:craft3']]),
 ev('流星群','夜空に流星群が流れている。',[['眺めて休む',{fatigue:-10,heal:3},'心が落ち着いた。'],['落下地点を記録する',{sample:1},'後で回収できるかもしれない。']]),
 ev('地下水脈','センサーが地下水脈の反応を捉えた。',[['掘削を試みる',{water:3,fatigue:8},'水が湧き出た。'],['位置だけ記録する',{sample:1},'後で使える情報だ。']]),
 ev('金属片の落下','空から金属片が落ちてきた。船の破片か、隕石か。',[['回収する',{metal:2},'使える金属だった。'],['危険なので放置する',{},'安全を取った。']]),
 ev('謎の振動','地面が微かに振動している。地下で何かが動いている。',[['センサーで調べる',{sample:1,power:-3},'巨大な生物の気配を記録した。'],['船を補強する',{hull:4},'備えはできた。'],['気にしない',{fatigue:6},'不安な夜になった。']]),
 ev('保存食の発見','船の奥から忘れていた保存食が見つかった。',[['今食べる',{food:1,heal:5},'元気が出た。'],['備蓄に回す',{food:3},'将来のために取っておく。']]),
 ev('医薬品の期限','医薬品の一部が期限切れに近い。',[['今のうちに使う',{heal:7},'無駄にならなかった。'],['処分する',{med:-1},'安全第一だ。','med']],'med'),
 ev('生物の子供','小さな異星生物が船の近くで震えている。',[['食料を分ける',{food:-1,sample:1},'懐いてついてくる。','food'],['追い払う',{},'親が来る前に離れた。'],['観察だけする',{sample:1},'生態を記録した。']]),
 ev('工具の故障','大事な工具が壊れてしまった。',[['部品で修理する',{elec:-1},'直った。','elec'],['代用品を作る',{metal:-1},'何とか使える。','metal'],['諦める',{fatigue:6},'作業効率が落ちる。']]),
 ev('静かな夜','何も起きない、穏やかな夜だ。',[['星空を眺める',{fatigue:-12,heal:3},'心が落ち着いた。'],['早めに寝る',{heal:5,fatigue:-8},'よく眠れた。']]),
 ev('通信の断片','救助船からの通信が断片的に届いた。「…あと少し…」',[['返信を送り続ける',{power:-5},'希望が繋がった。'],['記録して休む',{fatigue:-6},'励みになった。'],['アンテナで増幅する',{sp:1},'救助船の位置を特定できた。','fac:antenna']]),
 ev('種子の発芽','持ち込んだ種子が芽を出した。',[['大切に育てる',{food:1},'希望の芽だ。'],['サンプルとして記録する',{sample:1},'成長データを得た。']],'greenhouse'),
 ev('遺跡の共鳴','遠くの遺跡から低い音が響いてくる。',[['記録する',{sample:2},'未知の信号を記録した。'],['耳を塞いで休む',{fatigue:-6},'音は止んだ。'],['希少物資の知識で探る',{sample:1,elec:1},'共鳴源の部品を見つけた。','skill:gather3']]),
];

/* ---------- core ---------- */
function rngOf(run){ if(!run._rng) run._rng=mulberry(run.rngState||run.seed); return run._rng; }
function rnd(run){ const r=rngOf(run)(); run.rngState=(run.rngState+0x6D2B79F5)>>>0; return r; }
function ri(run,a,b){ return a+Math.floor(rnd(run)*(b-a+1)); }
function rf(run,a,b){ return a+rnd(run)*(b-a); }
function pick(run,arr){ return arr[Math.floor(rnd(run)*arr.length)]; }
function shuffle(run,arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(run)*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function hasSkill(run,id){ return run.skills.includes(id); }
function hasEquip(run,id){ return run.equipped.suit===id||run.equipped.tool===id||run.equipped.drone===id; }
function log(run,text,kind){
  run.log.push({day:run.day,text,kind:kind||'info'});
  if(run.log.length>240)run.log=run.log.slice(-240);
}
function genPlanet(run,stage){
  const type=pick(run,PLANET_TYPES);
  const R=(range)=>Math.round(rf(run,range[0],range[1]));
  const tempMin=R(type.temp), tempMax=tempMin+ri(run,12,26);
  const p={
    name:pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99),
    type:type.id,typeName:type.name,pal:type.pal,
    tempMin,tempMax,temp:Math.round((tempMin+tempMax)/2),
    oxygen:R(type.oxy),food:R(type.food),water:R(type.water),
    gravity:Math.round(rf(run,type.grav[0],type.grav[1])*10)/10,
    toxicity:R(type.tox),radiation:R(type.rad),storm:R(type.storm),
    creature:R(type.creature),resource:R(type.resource),
    targetDays:12+stage+ri(run,0,2),
    seed:ri(run,1,999999),
  };
  p.hazard=Math.round(clamp(
    (p.creature+p.toxicity+p.radiation+p.storm)/4 + Math.abs(p.temp-18)*.5 + Math.max(0,16-p.oxygen)*1.2 + (stage-1)*6,5,100));
  p.multiplier=Math.round((1+p.hazard/100)*100)/100;
  return p;
}
function planetWarnings(p){
  const w=[];
  if(p.oxygen<14) w.push('酸素が薄い。空気フィルターか酸素タンクが命綱になる');
  if(p.food<35) w.push('食物が乏しい。温室と採集装備を優先したい');
  if(p.water<35) w.push('水が少ない。浄水装置か水源の確保が必要');
  if(p.temp<0) w.push('極寒。暖房か断熱スーツなしでは体力が削られる');
  if(p.temp>38) w.push('高温。水の消費が激しく熱中症に注意');
  if(p.toxicity>55) w.push('大気毒性が高い。空気フィルターか酸素タンクを');
  if(p.radiation>55) w.push('放射線が強い。遮蔽板があると安全');
  if(p.creature>65) w.push('生物危険度が高い。防壁と隠密装備が有効');
  if(p.gravity>1.3) w.push('重力が強い。遠征の疲労が大きい');
  if(p.storm>60) w.push('嵐が多い。遮蔽板と船体の補強を');
  if(!w.length) w.push('比較的穏やかな惑星。信号修理と備蓄を進めやすい');
  return w;
}
const CRISIS_TYPES={
  storm:{name:'大嵐',counter:'遮蔽板／船体'},
  cold:{name:'寒波',counter:'暖房／断熱スーツ'},
  heat:{name:'熱波',counter:'断熱スーツ／水'},
  creature:{name:'生物の大移動',counter:'防壁／警戒ドローン'},
  radiation:{name:'放射線フレア',counter:'遮蔽板'},
  toxic:{name:'毒性霧',counter:'空気フィルター／酸素タンク'},
};
function genCrises(run){
  const p=run.planet;
  const scored=[
    ['storm',p.storm],['creature',p.creature],['radiation',p.radiation],['toxic',p.toxicity],
    ['cold',p.temp<5?70-p.temp:0],['heat',p.temp>30?(p.temp-20)*2:0],
  ].filter(x=>x[1]>25).sort((a,b)=>b[1]-a[1]);
  const days=[3,6,9].filter(d=>d<p.targetDays);
  return days.map((d,i)=>{
    const type=scored.length?scored[i%scored.length][0]:'storm';
    return {day:d,type,name:CRISIS_TYPES[type].name,counter:CRISIS_TYPES[type].counter,done:false};
  });
}
function genLocations(run){
  const types=shuffle(run,LOCATIONS).slice(0,9);
  if(!types.some(t=>t.yield.food)) types[0]=LOCATIONS[0];
  if(!types.some(t=>t.yield.water)) types[1]=LOCATIONS[1];
  return types.map((t,i)=>({
    id:'loc'+i,type:t.id,name:t.name,desc:t.desc,yield:t.yield,
    danger:clamp(t.danger+ri(run,-1,1)+(run.stage>2?1:0),1,5),
    distance:ri(run,1,3),x:ri(run,8,92),y:ri(run,12,88),
    stock:ri(run,2,4),visits:0,
  }));
}
function newRun(seed){
  const run={v:4,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:1,day:1,totalDays:0,
    phase:'salvage',popupSeen:false,
    player:{hp:100,maxHp:100,satiety:68,thirst:68,fatigue:15,sick:0,injury:0,seed:12345},
    res:{food:1,water:1,med:1,metal:1,elec:1,fuel:1,seed:0,sample:0},
    ship:{hull:74,power:40},facilities:{},buildProject:null,
    equipment:[],equipped:{suit:null,tool:null,drone:null},
    skills:[],sp:0,research:0,researchSP:0,
    signal:{stage:0,progress:0,paid:false},
    ap:3,apPenalty:false,ration:{food:'full',water:'full'},
    planet:null,locations:[],crises:[],weather:'晴天',forecast:'晴天',
    expedition:null,event:null,log:[],
    stats:{expeditions:0,built:0,events:0,signalStages:0,planetsCleared:0,crafted:0,deep:0},
    milestones:{},ended:null,returnChoice:false};
  run.rngState=run.seed>>>0;
  run.player.seed=ri(run,1,99999);
  setupPlanet(run,true);
  log(run,'不時着した。船体は損傷しているが、シェルターとして使える。','warn');
  log(run,'生存者は自分だけだ。帰還ウィンドウまで生き延びる。','info');
  return run;
}
function setupPlanet(run,first){
  run.planet=genPlanet(run,run.stage);
  run.locations=genLocations(run);
  run.crises=genCrises(run);
  run.day=1; run.popupSeen=false; run.phase='salvage'; run.event=null; run.expedition=null; run.returnChoice=false;
  run.signal={stage:0,progress:0,paid:false};
  run.ap=3; run.apPenalty=false; run.ration={food:'full',water:'full'};
  run.researchSP=0;
  run.weather=pickWeather(run); run.forecast=pickWeather(run);
  const picks=first?5:3;
  run.salvage={left:picks,total:picks,pool:shuffle(run,SALVAGE_POOL).slice(0,10).map(s=>s.id),taken:[]};
  if(!first){
    run.ship.hull=clamp(run.ship.hull-18,25,100);
    const pl=run.player;
    pl.hp=clamp(pl.hp+14,1,pl.maxHp); pl.satiety=clamp(pl.satiety,45,100); pl.thirst=clamp(pl.thirst,45,100); pl.fatigue=35;
    log(run,'宇宙の歪みに再び捕まり、新たな惑星へ不時着した。','warn');
  }
}
function pickWeather(run){
  const p=run.planet; const r=rnd(run)*100;
  if(r<p.storm*.45) return '嵐';
  if(r<p.storm*.45+18) return p.temp<0?'雪':'雨';
  if(r<p.storm*.45+30) return '曇り';
  return '晴天';
}
function effectiveTarget(run){
  let t=run.planet.targetDays;
  if(run.signal.stage>=2)t-=1;
  if(run.signal.stage>=3)t-=1;
  if(run.signal.stage>=2&&hasSkill(run,'signal3'))t-=1;
  if(hasSkill(run,'signal4'))t-=1;
  return Math.max(5,t);
}
function objectiveText(run){
  const left=Math.max(0,effectiveTarget(run)-run.day+1);
  const warns=[];
  if(run.res.food<1)warns.push('食料なし');
  if(run.res.water<1)warns.push('水なし');
  if(run.ship.hull<35)warns.push('船体が危険');
  if(run.player.sick>=2||run.player.injury>=2)warns.push('病気/怪我が重い');
  const crisis=run.crises.find(c=>!c.done&&c.day>=run.day);
  if(crisis&&crisis.day===run.day)warns.push('今夜: '+crisis.name);
  else if(crisis)warns.push(crisis.day+'日目: '+crisis.name);
  if(run.returnChoice)return {main:'帰還ウィンドウ開放中',warn:''};
  return {main:'あと'+left+'日生存して帰還する（信号 '+run.signal.stage+'/3）',warn:warns.join(' ／ ')};
}
function scoreOf(run){
  const alive=run.player.hp>0?1:0;
  const resValue=Object.entries(run.res).reduce((s,[k,v])=>s+v*(k==='sample'?60:25),0);
  const parts=[
    ['生存日数',run.totalDays*1000],
    ['帰還',((run.returnChoice||run.ended)&&alive)?3000:0],
    ['到達惑星',(run.stage-1)*6000+run.stats.planetsCleared*4000],
    ['信号修理',run.stats.signalStages*900],
    ['遠征・施設・製作',(run.stats.expeditions*120)+(run.stats.built*500)+(run.stats.crafted*250)],
    ['残存物資',resValue],
  ];
  const base=parts.reduce((s,p)=>s+p[1],0);
  const total=Math.round(base*run.planet.multiplier);
  return {parts,base,multiplier:run.planet.multiplier,total,alive};
}
function gainSP(run,n,why){
  run.sp+=n; log(run,'スキルポイント +'+n+'（'+why+'）','good');
}
function milestone(run,key,why){
  if(run.milestones[key])return;
  run.milestones[key]=true; gainSP(run,1,why);
}
function hurt(run,amount,cause){
  const pl=run.player;
  let amt=amount;
  if(amt>0&&hasEquip(run,'armor'))amt=Math.max(1,Math.round(amt*.7));
  if(amt>0&&hasSkill(run,'medical3'))amt=Math.max(1,Math.round(amt*.85));
  pl.hp=clamp(pl.hp-amt,0,pl.maxHp);
  if(pl.hp<=0&&!run.ended){
    run.ended={type:'dead',cause:cause+'で命を落とした'};
    run.phase='ended';
    log(run,'意識が遠のいていく…','err');
  }
  return amt;
}
function checkEnd(run){ return !!run.ended; }
function costText(cost){ return Object.entries(cost).map(([k,v])=>RES_NAME[k]+v).join('・'); }
function canPay(run,cost){ return Object.entries(cost).every(([k,v])=>(run.res[k]||0)>=v); }
function pay(run,cost){ Object.entries(cost).forEach(([k,v])=>run.res[k]-=v); }
function facilityCost(run,f){
  const c={...f.cost};
  if(hasSkill(run,'craft2')&&c.metal)c.metal=Math.max(1,c.metal-1);
  return c;
}
function signalCost(run){
  const s=SIGNAL_STAGES[run.signal.stage]; if(!s)return null;
  const c={...s.cost};
  if(hasSkill(run,'signal2')&&c.elec)c.elec=Math.max(1,c.elec-1);
  return c;
}
function facilityCount(run){
  return Object.keys(run.facilities).filter(k=>run.facilities[k]).length+(run.buildProject?1:0);
}
function carryCap(run){
  let cap=4;
  if(hasEquip(run,'pack'))cap+=2;
  if(hasSkill(run,'gather4'))cap+=2;
  return cap;
}
function infoLevel(run){
  if(hasEquip(run,'analysis')||hasEquip(run,'scope')||hasSkill(run,'signal1'))return 2;
  if(run.facilities.antenna)return 1;
  return 0;
}
function takeSalvage(run,id){
  if(run.phase!=='salvage'||run.salvage.left<=0) return false;
  const item=SALVAGE_POOL.find(s=>s.id===id);
  if(!item||run.salvage.taken.includes(id)) return false;
  run.salvage.taken.push(id); run.salvage.left--;
  Object.entries(item.give).forEach(([k,v])=>run.res[k]=(run.res[k]||0)+v);
  if(item.equip)gainEquipment(run,item.equip,true);
  log(run,'回収: '+item.name,'good');
  if(run.salvage.left<=0){ run.phase='day'; run.ap=3; log(run,'回収を終え、船をシェルターとして封鎖した。','info'); }
  return true;
}
function gainEquipment(run,id,autoEquip){
  if(!run.equipment.includes(id))run.equipment.push(id);
  const eq=EQUIPMENT.find(e=>e.id===id);
  if(eq&&autoEquip&&!run.equipped[eq.slot])run.equipped[eq.slot]=id;
  log(run,'装備入手: '+EQ_NAME[id],'good');
}
function equipItem(run,id){
  const eq=EQUIPMENT.find(e=>e.id===id);
  if(!eq||!run.equipment.includes(id))return false;
  run.equipped[eq.slot]=run.equipped[eq.slot]===id?null:id;
  log(run,(run.equipped[eq.slot]?'装備: ':'装備解除: ')+eq.name,'info');
  return true;
}
function setRation(run,kind,level){
  if(!['full','half','none'].includes(level))return false;
  run.ration[kind]=level; return true;
}
function spendAP(run,n){ run.ap=Math.max(0,run.ap-n); }
function maybeEndDay(run){
  if(run.ended||run.phase!=='day')return;
  if(run.ap>0)return;
  const e=drawEvent(run);
  if(e){run.event=e;run.phase='event';}
  else resolveNight(run);
}

/* ---------- actions ---------- */
function workBonus(run,kind){
  let bonus=0;
  if(hasEquip(run,'toolkit')&&rnd(run)<.45)bonus++;
  if(kind==='build'&&hasSkill(run,'craft1')&&rnd(run)<.4)bonus++;
  if(kind==='signal'&&(hasSkill(run,'signal2')||run.facilities.antenna)&&rnd(run)<.4)bonus++;
  if(run.player.fatigue>85)bonus=0;
  return bonus;
}
function buildFacility(run,id){
  if(run.phase!=='day'||run.ap<1)return false;
  if(run.buildProject&&run.buildProject.id!==id)return false;
  const f=FACILITIES.find(x=>x.id===id);
  if(!f||run.facilities[id])return false;
  if(!run.buildProject){
    if(facilityCount(run)>=FACILITY_SLOTS){log(run,'施設の設置枠（'+FACILITY_SLOTS+'）が埋まっている。','warn');return false;}
    const cost=facilityCost(run,f);
    if(!canPay(run,cost)){log(run,f.name+'の材料が足りない（'+costText(cost)+'）。','warn');return false;}
    pay(run,cost);
    run.buildProject={id,progress:0,work:f.work};
    log(run,f.name+'の建設を開始した。','info');
  }
  spendAP(run,1);
  run.player.fatigue=clamp(run.player.fatigue+14,0,100);
  run.buildProject.progress+=1+workBonus(run,'build');
  if(run.buildProject.progress>=run.buildProject.work){
    run.facilities[f.id]=1; run.buildProject=null; run.stats.built++;
    log(run,f.name+'が完成した。'+f.desc,'good');
    milestone(run,'built1','施設完成');
    if(run.stats.built>=3)milestone(run,'built3','施設3基完成');
  }else{
    log(run,f.name+'を建設中（'+run.buildProject.progress+'/'+run.buildProject.work+'）。','info');
  }
  maybeEndDay(run);
  return true;
}
function signalAction(run){
  if(run.phase!=='day'||run.ap<1)return false;
  const stage=SIGNAL_STAGES[run.signal.stage];
  if(!stage){log(run,'信号修理は完了している。','info');return false;}
  if(!run.signal.paid){
    const cost=signalCost(run);
    if(!canPay(run,cost)){log(run,stage.name+'の材料が足りない（'+costText(cost)+'）。','warn');return false;}
    pay(run,cost); run.signal.paid=true;
    log(run,stage.name+'を開始した。','info');
  }
  spendAP(run,1);
  run.player.fatigue=clamp(run.player.fatigue+10,0,100);
  run.signal.progress+=1+workBonus(run,'signal');
  if(run.signal.progress>=stage.work){
    run.signal.stage++; run.signal.progress=0; run.signal.paid=false; run.stats.signalStages++;
    log(run,'信号修理完了: '+stage.name+'。'+stage.desc,'good');
    milestone(run,'signal'+run.signal.stage,'信号修理');
    if(run.day>=effectiveTarget(run)&&run.signal.stage>=2){
      log(run,'救助船が予定より早く接近している。','good');
    }
  }else{
    log(run,stage.name+'を進めた（'+run.signal.progress+'/'+stage.work+'）。','info');
  }
  maybeEndDay(run);
  return true;
}
function craftEquipment(run,id){
  if(run.phase!=='day'||run.ap<1)return false;
  const eq=EQUIPMENT.find(e=>e.id===id);
  if(!eq||run.equipment.includes(id))return false;
  if(!canPay(run,eq.cost)){log(run,eq.name+'の材料が足りない（'+costText(eq.cost)+'）。','warn');return false;}
  pay(run,eq.cost); spendAP(run,1);
  run.player.fatigue=clamp(run.player.fatigue+12,0,100);
  run.stats.crafted++;
  gainEquipment(run,id,true);
  log(run,eq.name+'を製作した。','good');
  maybeEndDay(run);
  return true;
}
function simpleAction(run,action){
  if(run.phase!=='day'||run.ap<1)return false;
  const pl=run.player;
  if(action==='rest'){
    spendAP(run,1);
    let heal=ri(run,5,9)+(hasSkill(run,'medical1')?4:0)+(hasEquip(run,'medkit')?5:0)
      +(run.facilities.medbay?6:0)+(hasSkill(run,'medical4')?6:0);
    pl.hp=clamp(pl.hp+heal,0,pl.maxHp);
    pl.fatigue=clamp(pl.fatigue-46,0,100);
    if(pl.injury>0&&rnd(run)<(hasSkill(run,'medical4')?.65:run.facilities.medbay?.5:.3))pl.injury--;
    if(pl.sick>0&&rnd(run)<(hasSkill(run,'medical4')?.55:run.facilities.medbay?.4:.2))pl.sick--;
    log(run,'休息した（体力+'+heal+'）。','info');
  }else if(action==='treat'){
    spendAP(run,1);
    let heal=ri(run,7,12)+(hasSkill(run,'medical1')?4:0)+(hasEquip(run,'medkit')?5:0);
    if(run.res.med>0&&(pl.sick>0||pl.injury>0)){
      run.res.med--; if(pl.sick>0)pl.sick--; if(pl.injury>0)pl.injury--;
      log(run,'医薬品で治療した（体力+'+heal+'）。','good');
    }else{
      if(pl.sick>0&&rnd(run)<.5)pl.sick--;
      if(pl.injury>0&&rnd(run)<.5)pl.injury--;
      log(run,'応急処置をした（体力+'+heal+'）。','info');
    }
    pl.hp=clamp(pl.hp+heal,0,pl.maxHp);
    pl.fatigue=clamp(pl.fatigue+6,0,100);
  }else if(action==='repair'){
    spendAP(run,1);
    let amt=ri(run,8,14)+(hasEquip(run,'toolkit')?5:0)+(hasSkill(run,'craft1')?4:0);
    if(pl.fatigue>85)amt=Math.round(amt/2);
    run.ship.hull=clamp(run.ship.hull+amt,0,100);
    pl.fatigue=clamp(pl.fatigue+14,0,100);
    log(run,'船体を修理した（+'+amt+'）。','good');
  }else if(action==='research'){
    spendAP(run,1);
    run.research+=1+(run.res.sample>0&&rnd(run)<.4?1:0);
    pl.fatigue=clamp(pl.fatigue+10,0,100);
    log(run,'惑星データを解析した（研究 '+run.research+'/3）。','info');
    while(run.research>=3){
      run.research-=3;
      if(run.researchSP<2){run.researchSP++;gainSP(run,1,'研究成果');}
      else log(run,'研究は進んだが、新しい知見は得られなかった。','info');
    }
  }else return false;
  maybeEndDay(run);
  return true;
}
function expeditionCost(loc){ return loc.distance>=3?2:1; }
function encounterChance(run,loc){
  const p=run.planet;
  let chance=loc.danger*7+p.creature*.2+(run.weather==='嵐'?8:0);
  if(hasEquip(run,'stealth'))chance-=12;
  if(hasEquip(run,'guard'))chance-=6;
  if(hasSkill(run,'gather2'))chance-=8;
  if(run.player.fatigue>80)chance+=10;
  return clamp(Math.round(chance),3,85);
}
function lootPoolFor(run,loc,deep){
  const p=run.planet;
  const pool=[];
  let mult=loc.stock<=0?.45:1;
  if(deep)mult*=1.1;
  Object.entries(loc.yield).forEach(([k,v])=>{
    let amt=v*mult*rf(run,.75,1.25);
    if(k==='food')amt*=0.42+p.food/125;
    if(k==='water')amt*=0.42+p.water/125;
    if(k==='metal'||k==='elec')amt*=0.65+p.resource/130;
    amt=Math.max(0,Math.round(amt));
    for(let i=0;i<amt;i++)pool.push({res:k});
  });
  if(hasSkill(run,'gather1')&&pool.length)pool.push({res:pool[0].res});
  if(loc.danger>=4&&hasSkill(run,'gather3')&&rnd(run)<.6)pool.push({res:'sample'});
  if(deep){
    const extras=shuffle(run,['food','water','metal','elec','med','sample','fuel']);
    pool.push({res:extras[0]},{res:extras[1]});
    if(rnd(run)<.5)pool.push({res:extras[2]});
  }
  // equipment discovery in ruins / towers / caves
  const eqChance=(loc.type==='ruin'?.45:loc.type==='tower'?.3:loc.type==='cave'?.22:0)
    +(hasSkill(run,'gather3')?.15:0)+(deep?.15:0);
  if(eqChance>0&&rnd(run)<eqChance){
    const candidates=EQUIPMENT.filter(e=>!run.equipment.includes(e.id));
    if(candidates.length)pool.push({equip:pick(run,candidates).id});
  }
  return shuffle(run,pool);
}
function startExpedition(run,locId){
  if(run.phase!=='day')return false;
  const loc=run.locations.find(l=>l.id===locId);
  if(!loc)return false;
  const cost=expeditionCost(loc);
  if(run.ap<cost){log(run,'遠征にはAP'+cost+'が必要だ。','warn');return false;}
  spendAP(run,cost);
  run.stats.expeditions++;
  loc.visits++;
  if(loc.stock>0)loc.stock--;
  const p=run.planet, pl=run.player;
  let fatigue=12+loc.distance*6+Math.max(0,(p.gravity-1)*16)
    +(hasEquip(run,'pack')?4:0)-(hasSkill(run,'gather2')?7:0);
  pl.fatigue=clamp(pl.fatigue+fatigue,0,100);
  pl.satiety=clamp(pl.satiety-5,0,100);
  pl.thirst=clamp(pl.thirst-6,0,100);
  run.expedition={locId:loc.id,locName:loc.name,locType:loc.type,danger:loc.danger,
    pool:lootPoolFor(run,loc,false),selected:[],deep:false,encounter:false};
  log(run,loc.name+'へ遠征した。','info');
  if(loc.type==='ruin')milestone(run,'ruin','遺跡探索');
  if(run.stats.expeditions>=3)milestone(run,'exp3','遠征の経験');
  if(rnd(run)*100<encounterChance(run,loc)){
    run.expedition.encounter=true;
    run.phase='encounter';
    log(run,loc.name+'で異星生物に遭遇した。','warn');
  }else{
    run.phase='loot';
  }
  return true;
}
function resolveEncounter(run,idx){
  const ex=run.expedition;
  if(run.phase!=='encounter'||!ex)return false;
  const pl=run.player;
  const choices=['flee','distract','food','hide','fight'];
  const c=choices[idx];
  if(!c)return false;
  if(c==='flee'){
    pl.fatigue=clamp(pl.fatigue+12,0,100);
    if(rnd(run)<.3&&!hasEquip(run,'stealth')){pl.injury=clamp(pl.injury+1,0,3);log(run,'逃げる途中で傷を負った。','warn');}
    else log(run,'息を殺して離れた。','info');
    ex.pool=ex.pool.slice(0,Math.max(1,ex.pool.length-2));
  }else if(c==='distract'){
    log(run,'音を立てて注意を逸らし、逃げ切った。','good');
  }else if(c==='food'){
    if(run.res.food<1)return false;
    run.res.food--; log(run,'食料を置いて退いた。生物は食料に夢中だ。','info');
  }else if(c==='hide'){
    pl.fatigue=clamp(pl.fatigue+16,0,100);
    log(run,'隠れてやり過ごした。長い時間が過ぎた。','info');
  }else if(c==='fight'){
    const dmg=hurt(run,ri(run,8,16),'異星生物との戦闘');
    if(rnd(run)<.45)pl.injury=clamp(pl.injury+1,0,3);
    ex.pool.push({res:'sample'});
    log(run,'やむを得ず戦い、追い払った（体力-'+dmg+'）。サンプルを得た。','warn');
    if(checkEnd(run))return true;
  }
  ex.encounter=false;
  run.phase='loot';
  return true;
}
function toggleLoot(run,i){
  const ex=run.expedition;
  if(run.phase!=='loot'||!ex||!ex.pool[i])return false;
  const at=ex.selected.indexOf(i);
  if(at>=0)ex.selected.splice(at,1);
  else{
    if(ex.selected.length>=carryCap(run))return false;
    ex.selected.push(i);
  }
  return true;
}
function goDeeper(run){
  const ex=run.expedition;
  if(run.phase!=='loot'||!ex||ex.deep)return false;
  ex.deep=true; run.stats.deep++;
  const loc=run.locations.find(l=>l.id===ex.locId);
  const extra=lootPoolFor(run,loc,true).slice(0,3);
  ex.pool=ex.pool.concat(extra);
  const pl=run.player;
  pl.fatigue=clamp(pl.fatigue+14,0,100);
  let risk=.38-(hasSkill(run,'gather4')?.14:0)-(hasEquip(run,'stealth')?.08:0);
  if(rnd(run)<risk){
    const dmg=hurt(run,ri(run,5,12),'奥地での事故');
    if(rnd(run)<.5)pl.injury=clamp(pl.injury+1,0,3);
    log(run,'奥へ進んで事故に遭った（体力-'+dmg+'）。','warn');
    if(checkEnd(run))return true;
  }else{
    log(run,'奥へ進み、追加の物資を発見した。','good');
  }
  return true;
}
function confirmLoot(run){
  const ex=run.expedition;
  if(run.phase!=='loot'||!ex)return false;
  const got={};
  ex.selected.forEach(i=>{
    const item=ex.pool[i]; if(!item)return;
    if(item.equip)gainEquipment(run,item.equip,true);
    else{run.res[item.res]=(run.res[item.res]||0)+1;got[item.res]=(got[item.res]||0)+1;}
  });
  const gotText=Object.entries(got).map(([k,v])=>RES_NAME[k]+'+'+v).join(' ');
  log(run,ex.locName+'から帰還。'+(gotText||'持ち帰りなし')+'。',gotText?'good':'warn');
  // environmental exposure on expedition
  const p=run.planet, pl=run.player;
  if(p.toxicity>55&&!run.facilities.filter&&!hasEquip(run,'oxyTank')&&rnd(run)<.2){
    pl.sick=clamp(pl.sick+1,0,3);log(run,'毒性大気で体調を崩した。','warn');
  }
  if(ex.danger>=4&&rnd(run)<.14&&!hasEquip(run,'armor')){
    pl.injury=clamp(pl.injury+1,0,3);log(run,'遠征で怪我をした。','warn');
  }
  run.expedition=null;
  run.phase='day';
  maybeEndDay(run);
  return true;
}
/* ---------- events ---------- */
function reqOk(run,req){
  if(!req)return true;
  if(req.startsWith('equip:'))return hasEquip(run,req.slice(6));
  if(req.startsWith('fac:'))return !!run.facilities[req.slice(4)];
  if(req.startsWith('skill:'))return hasSkill(run,req.slice(6));
  return (run.res[req]||0)>0;
}
function reqText(req){
  if(!req)return '';
  if(req.startsWith('equip:'))return '必要: '+EQ_NAME[req.slice(6)];
  if(req.startsWith('fac:')){const f=FACILITIES.find(x=>x.id===req.slice(4));return '必要: '+(f?f.name:req);}
  if(req.startsWith('skill:')){const s=SKILLS.find(x=>x.id===req.slice(6));return '必要: '+(s?s.name:req);}
  return '必要: '+RES_NAME[req]+'1';
}
function eventCondOk(run,cond){
  if(!cond)return true;
  const p=run.planet, pl=run.player;
  switch(cond){
    case 'sick': return pl.sick>0;
    case 'injured': return pl.injury>0;
    case 'lowFood': return run.res.food<=3;
    case 'creature': return p.creature>45;
    case 'greenhouse': return !!run.facilities.greenhouse;
    case 'antenna': return !!run.facilities.antenna;
    case 'med': return run.res.med>0;
    default: return true;
  }
}
function drawEvent(run){
  const pool=EVENTS.filter(e=>eventCondOk(run,e.cond));
  if(!pool.length)return null;
  if(rnd(run)>(hasSkill(run,'signal4')?.78:.68)&&run.day>1) return null;
  const e=pick(run,pool);
  return {title:e.title,text:e.text,choices:e.choices};
}
function applyEffects(run,eff){
  const pl=run.player;
  Object.entries(eff||{}).forEach(([k,v])=>{
    if(RES_NAME[k])run.res[k]=Math.max(0,(run.res[k]||0)+v);
    else if(k==='hp')hurt(run,-v,'イベント');
    else if(k==='heal')pl.hp=clamp(pl.hp+v,0,pl.maxHp);
    else if(k==='sick')pl.sick=clamp(pl.sick+v,0,3);
    else if(k==='injury')pl.injury=clamp(pl.injury+v,0,3);
    else if(k==='fatigue')pl.fatigue=clamp(pl.fatigue+v,0,100);
    else if(k==='hull')run.ship.hull=clamp(run.ship.hull+v,0,100);
    else if(k==='power')run.ship.power=clamp(run.ship.power+v,0,100);
    else if(k==='sp')gainSP(run,v,'イベント');
  });
}
function resolveEvent(run,idx){
  const e=run.event; if(!e)return false;
  const choice=e.choices[idx]; if(!choice)return false;
  if(!reqOk(run,choice[3]))return false;
  applyEffects(run,choice[1]);
  log(run,e.title+': '+choice[2],'info');
  run.stats.events++;
  run.event=null;
  if(checkEnd(run))return true;
  resolveNight(run);
  return true;
}
/* ---------- night ---------- */
function resolveNight(run){
  const p=run.planet, pl=run.player;
  run.totalDays++;
  const powered=run.ship.power>0;
  // facilities & drones
  if(run.facilities.purifier){const amt=hasSkill(run,'craft4')&&run.day%2===0?2:1;run.res.water+=amt;log(run,'浄水装置が水を生成した（水+'+amt+'）。','good');}
  if(run.facilities.greenhouse&&run.day%2===0){const amt=hasSkill(run,'craft4')?3:2;run.res.food+=amt;log(run,'温室で収穫があった（食料+'+amt+'）。','good');}
  if(hasSkill(run,'craft3'))run.ship.hull=clamp(run.ship.hull+3,0,100);
  if(hasEquip(run,'collector')&&run.ship.power>=6){
    const got=pick(run,['food','water','metal','elec','med','seed','fuel']);
    run.res[got]++; run.ship.power-=6;
    log(run,'自動採集ドローンが'+RES_NAME[got]+'を持ち帰った。','good');
  }
  // power balance
  let gen=4+(run.facilities.solar?12:0)+(hasEquip(run,'generator')?12:0)
    +(run.weather==='晴天'?5:run.weather==='嵐'?-5:0);
  let use=Object.keys(run.facilities).filter(k=>run.facilities[k]).length*3;
  if(hasSkill(run,'craft2'))use=Math.max(0,use-3);
  run.ship.power=clamp(run.ship.power+gen-use,0,100);
  // ration
  let penalty=false;
  const eat=(kind,resId,stat,fullGain)=>{
    const level=run.ration[kind];
    let gain=0;
    if(level==='full'&&run.res[resId]>=1){run.res[resId]--;gain=fullGain;}
    else if(level==='half'&&run.res[resId]>=0.5){run.res[resId]-=0.5;gain=Math.round(fullGain*.48);penalty=true;}
    else if(level!=='none'){penalty=true;}
    else penalty=true;
    pl[stat]=clamp(pl[stat]+gain,0,100);
    return gain;
  };
  eat('food','food','satiety',38);
  eat('water','water','thirst',40);
  run.res.food=Math.round(run.res.food*2)/2;
  run.res.water=Math.round(run.res.water*2)/2;
  // daily drain
  pl.satiety=clamp(pl.satiety-38,0,100);
  pl.thirst=clamp(pl.thirst-(40+(p.temp>34?8:0)),0,100);
  const fatigueRecovery=penalty&&!hasSkill(run,'medical2')?20:32;
  pl.fatigue=clamp(pl.fatigue-fatigueRecovery,0,100);
  run.apPenalty=penalty&&!hasSkill(run,'medical2');
  if(penalty)log(run,'配給が足りず、体が重い。','warn');
  // environment pressure
  const coldProtected=(run.facilities.heater&&powered)||hasEquip(run,'insulation');
  const airProtected=(run.facilities.filter&&powered)||hasEquip(run,'oxyTank');
  if(p.temp<0&&!coldProtected){const d=hurt(run,ri(run,6,11),'凍傷');log(run,'極寒で体力を削られた（-'+d+'）。暖房か断熱スーツが必要だ。','warn');}
  if(p.temp>38&&!hasEquip(run,'insulation')){const d=hurt(run,ri(run,5,9),'熱中症');log(run,'高温で体力を削られた（-'+d+'）。','warn');}
  if(p.oxygen<14&&!airProtected){const d=hurt(run,ri(run,5,9),'酸素不足');log(run,'酸素不足で息苦しい（体力-'+d+'）。','warn');}
  if(p.toxicity>55&&!airProtected&&rnd(run)<.3){pl.sick=clamp(pl.sick+1,0,3);log(run,'毒性大気で体調を崩した。','warn');}
  if(p.radiation>55&&!run.facilities.shield&&rnd(run)<.28){pl.sick=clamp(pl.sick+1,0,3);log(run,'放射線の影響で体調を崩した。','warn');}
  // hunger / thirst
  if(pl.satiety<=0){const d=hurt(run,ri(run,14,20),'飢餓');log(run,'空腹で衰弱している（体力-'+d+'）。','err');}
  if(pl.thirst<=0){const d=hurt(run,ri(run,18,25),'脱水');log(run,'脱水で衰弱している（体力-'+d+'）。','err');}
  // sick / injury progression
  if(pl.sick>0){hurt(run,pl.sick*5,'病気');if(rnd(run)<(hasSkill(run,'medical3')?.45:.24))pl.sick--;}
  if(pl.injury>0){hurt(run,pl.injury*4,'怪我');if(rnd(run)<(hasSkill(run,'medical3')?.45:.28))pl.injury--;}
  if(pl.hp>0&&pl.satiety>35&&pl.thirst>35&&pl.sick===0)pl.hp=clamp(pl.hp+1,0,pl.maxHp);
  // weather / creatures
  if(run.weather==='嵐'){
    let dmg=ri(run,4,10);
    if(run.facilities.shield)dmg=Math.round(dmg/2);
    if(hasEquip(run,'guard'))dmg=Math.max(1,dmg-2);
    run.ship.hull=clamp(run.ship.hull-dmg,0,100);
    log(run,'嵐が船を叩いた。船体-'+dmg+'。','warn');
  }
  if(p.creature>55&&rnd(run)<(hasEquip(run,'stealth')?.12:.3)){
    let dmg=ri(run,2,7);
    if(run.facilities.wall)dmg=Math.max(0,dmg-4);
    if(hasEquip(run,'guard'))dmg=Math.max(0,dmg-2);
    run.ship.hull=clamp(run.ship.hull-dmg,0,100);
    log(run,'夜、生物が船の周りをうろついた。船体-'+dmg+'。','warn');
  }
  // crisis
  const crisis=run.crises.find(c=>!c.done&&c.day===run.day);
  if(crisis){
    crisis.done=true;
    resolveCrisis(run,crisis,powered);
  }
  if(run.ship.hull<=0){
    run.ship.hull=0;
    hurt(run,ri(run,10,18),'船体崩壊');
    log(run,'船体が限界に達した。シェルターが崩壊しつつある。','err');
  }
  if(checkEnd(run))return;
  // milestones
  if(run.totalDays===3)milestone(run,'day3','3日生存');
  if(run.totalDays===6)milestone(run,'day6','6日生存');
  if(run.totalDays===9)milestone(run,'day9','9日生存');
  // return window
  if(run.day>=effectiveTarget(run)){
    run.returnChoice=true; run.phase='return';
    log(run,'帰還ウィンドウが開いた。救助船が接近している。','good');
    return;
  }
  run.day++;
  run.weather=run.forecast; run.forecast=pickWeather(run);
  run.ap=run.apPenalty?2:3;
  run.ration={food:run.res.food>=1?'full':run.res.food>=0.5?'half':'none',
              water:run.res.water>=1?'full':run.res.water>=0.5?'half':'none'};
  run.phase='day';
  const next=run.crises.find(c=>!c.done);
  log(run,'DAY '+run.day+' 朝。天候は'+run.weather+'。帰還まであと'+(effectiveTarget(run)-run.day+1)+'日'
    +(next?'。'+next.day+'日目に'+next.name+'の予報。':'。'),'info');
}
function resolveCrisis(run,crisis,powered){
  const pl=run.player;
  log(run,'危機: '+crisis.name+'が襲った。','err');
  if(crisis.type==='storm'){
    let dmg=ri(run,12,21);
    if(run.facilities.shield)dmg=Math.round(dmg/2);
    if(hasEquip(run,'guard'))dmg=Math.max(1,dmg-3);
    run.ship.hull=clamp(run.ship.hull-dmg,0,100);
    log(run,'大嵐で船体-'+dmg+'。'+(run.facilities.shield?'遮蔽板が被害を抑えた。':''),'warn');
  }else if(crisis.type==='cold'){
    if((run.facilities.heater&&powered)||hasEquip(run,'insulation'))log(run,'暖房と装備で寒波をしのいだ。','good');
    else{const d=hurt(run,ri(run,12,19),'寒波');pl.fatigue=clamp(pl.fatigue+18,0,100);log(run,'寒波で凍えた（体力-'+d+'）。','warn');}
  }else if(crisis.type==='heat'){
    if(hasEquip(run,'insulation'))log(run,'断熱スーツで熱波をしのいだ。','good');
    else{const d=hurt(run,ri(run,10,17),'熱波');pl.thirst=clamp(pl.thirst-22,0,100);log(run,'熱波で脱水が進んだ（体力-'+d+'）。','warn');}
  }else if(crisis.type==='creature'){
    let dmg=ri(run,10,18);
    if(run.facilities.wall)dmg=Math.max(0,dmg-8);
    if(hasEquip(run,'guard'))dmg=Math.max(0,dmg-4);
    if(hasEquip(run,'stealth'))dmg=Math.max(0,dmg-4);
    run.ship.hull=clamp(run.ship.hull-dmg,0,100);
    if(dmg>6&&rnd(run)<.5){pl.injury=clamp(pl.injury+1,0,3);}
    log(run,'生物の大移動が船を襲った。船体-'+dmg+'。'+(run.facilities.wall?'防壁が守ってくれた。':''),'warn');
  }else if(crisis.type==='radiation'){
    if(run.facilities.shield)log(run,'遮蔽板で放射線フレアをしのいだ。','good');
    else{pl.sick=clamp(pl.sick+2,0,3);const d=hurt(run,ri(run,7,13),'放射線フレア');log(run,'放射線を浴びた（体力-'+d+'、病気悪化）。','warn');}
  }else if(crisis.type==='toxic'){
    if((run.facilities.filter&&powered)||hasEquip(run,'oxyTank'))log(run,'フィルターで毒性霧をしのいだ。','good');
    else{pl.sick=clamp(pl.sick+2,0,3);log(run,'毒性霧を吸い込んだ。病気が悪化した。','warn');}
  }
}
function chooseReturn(run,next){
  if(next){
    run.stats.planetsCleared++; run.stage++;
    gainSP(run,2,'惑星を生き延びた');
    setupPlanet(run,false);
    log(run,'次の惑星へ跳んだ。帰還を先延ばしにして、スコアを伸ばす。','warn');
  }else{
    run.stats.planetsCleared++;
    run.ended={type:'return',cause:'帰還ウィンドウで救助された'};
    run.phase='ended';
    log(run,'救助船に回収された。帰還成功。','good');
  }
}
function buySkill(run,id){
  const s=SKILLS.find(x=>x.id===id); if(!s)return false;
  if(run.skills.includes(id)||run.sp<1)return false;
  if(s.pre&&!run.skills.includes(s.pre))return false;
  run.sp--; run.skills.push(id);
  log(run,'スキル取得: '+s.name+'（'+s.desc+'）','good');
  return true;
}

/* ---------- auto policy for balance simulation ---------- */
function desiredFacilities(run){
  const p=run.planet, list=[];
  if(p.temp<0)list.push('heater');
  if(p.oxygen<14||p.toxicity>55)list.push('filter');
  if(p.radiation>55||p.storm>62)list.push('shield');
  if(p.creature>65)list.push('wall');
  if(p.water<38)list.push('purifier');
  if(p.food<38)list.push('greenhouse');
  list.push('medbay','solar','antenna','purifier','greenhouse','wall','shield','heater','filter');
  return [...new Set(list)].filter(id=>!run.facilities[id]);
}
function autoSalvage(run,policy){
  const p=run.planet;
  const score=id=>{
    if(policy==='neglect')return Math.random();
    let s=0;
    if(id==='food2')s=5; if(id==='water2')s=5;
    if(id==='elec3')s=4; if(id==='metal3')s=4;
    if(id==='med2')s=3; if(id==='fuel2')s=2.5;
    if(id==='seeds')s=p.food<38?4:1.5;
    if(id==='eq_insulation')s=(p.temp<0||p.temp>38)?6:1;
    if(id==='eq_pack')s=policy==='gather'?6:3.5;
    if(id==='eq_analysis')s=3;
    if(id==='eq_armor')s=p.creature>60?5:2.5;
    if(id==='eq_toolkit')s=policy==='facility'||policy==='signal'?5:3;
    return s;
  };
  const pool=run.salvage.pool.filter(id=>!run.salvage.taken.includes(id))
    .sort((a,b)=>score(b)-score(a));
  if(pool.length)takeSalvage(run,pool[0]);
}
function autoBuySkills(run,policy){
  const orders={
    sensible:['gather1','craft1','medical1','signal1','gather2','craft2','medical2','signal2','gather3','craft3','medical3','signal3','gather4','craft4','medical4','signal4'],
    gather:['gather1','gather2','gather3','gather4','medical1','medical2','craft1','signal1'],
    facility:['craft1','craft2','craft3','craft4','gather1','signal1','medical1','medical2'],
    signal:['signal1','signal2','signal3','signal4','craft1','gather1','medical1','medical2'],
    endurance:['medical1','medical2','medical3','medical4','gather1','gather2','craft1','signal1'],
    reckless:['gather1','gather2','gather3','gather4'],
    neglect:[],
  };
  const order=orders[policy]||orders.sensible;
  let guard=0;
  while(run.sp>0&&guard++<20){
    const next=order.find(id=>!run.skills.includes(id));
    if(!next||!buySkill(run,next))break;
  }
}
function autoLoot(run,policy){
  const ex=run.expedition; if(!ex)return;
  if(policy==='reckless'&&!ex.deep)goDeeper(run);
  if(run.phase!=='loot')return;
  const daysLeft=Math.max(1,effectiveTarget(run)-run.day+1);
  const prio=item=>{
    if(item.equip)return 90;
    const need={food:run.res.food<daysLeft?80:30,water:run.res.water<daysLeft?80:30,
      med:55,elec:run.signal.stage<3?65:35,metal:60,sample:45,seed:40,fuel:40};
    return need[item.res]||10;
  };
  const idx=ex.pool.map((item,i)=>i).sort((a,b)=>prio(ex.pool[b])-prio(ex.pool[a]));
  ex.selected=[];
  idx.slice(0,carryCap(run)).forEach(i=>toggleLoot(run,i));
  confirmLoot(run);
}
function autoDayAction(run,policy){
  const pl=run.player, p=run.planet;
  const daysLeft=Math.max(1,effectiveTarget(run)-run.day+1);
  if(policy==='neglect'){simpleAction(run,'rest');return;}
  if(pl.hp<32||pl.sick>=2||pl.injury>=2){simpleAction(run,run.res.med>0?'treat':'rest');return;}
  if(policy==='gather'&&(pl.hp<55||pl.sick>=1||pl.injury>=1)){simpleAction(run,run.res.med>0&&(pl.sick>0||pl.injury>0)?'treat':'rest');return;}
  if(pl.fatigue>88){simpleAction(run,'rest');return;}
  if(policy==='gather'&&!run.equipment.includes('pack')&&canPay(run,{metal:2})){craftEquipment(run,'pack');return;}
  if(run.buildProject){buildFacility(run,run.buildProject.id);return;}
  const desired=desiredFacilities(run);
  const buildFirst=policy!=='reckless'&&policy!=='neglect';
  if(buildFirst&&facilityCount(run)<FACILITY_SLOTS){
    for(const fid of desired){
      const f=FACILITIES.find(x=>x.id===fid);
      const urgent=(fid==='heater'&&p.temp<0)||(fid==='filter'&&(p.oxygen<14||p.toxicity>55))
        ||(fid==='shield'&&p.radiation>55)||(fid==='wall'&&p.creature>65)
        ||(fid==='purifier'&&p.water<38)||(fid==='greenhouse'&&p.food<38);
      if((urgent||policy==='facility')&&canPay(run,facilityCost(run,f))){
        if(buildFacility(run,fid))return;
      }
    }
  }
  if(policy==='signal'||(policy==='sensible'&&run.day>=3)){
    if(run.signal.stage<3&&(run.signal.paid||canPay(run,signalCost(run)))){
      if(signalAction(run))return;
    }
  }
  // expedition for the scarcest need
  const needs=[];
  if(run.res.food<daysLeft*.85)needs.push('food');
  if(run.res.water<daysLeft*.85)needs.push('water');
  const nextFacility=desired.map(id=>FACILITIES.find(f=>f.id===id))
    .find(f=>f&&facilityCount(run)<FACILITY_SLOTS);
  if(nextFacility){
    Object.entries(facilityCost(run,nextFacility)).forEach(([k,v])=>{
      if((run.res[k]||0)<v)needs.push(k);
    });
  }
  if(run.signal.stage<3&&!run.signal.paid){
    Object.entries(signalCost(run)).forEach(([k,v])=>{
      if((run.res[k]||0)<v)needs.push(k);
    });
  }
  if(policy==='gather'||needs.length||run.res.food<daysLeft||run.res.water<daysLeft){
    const want=needs[0]||(run.res.food<=run.res.water?'food':'water');
    const candidates=run.locations
      .filter(l=>expeditionCost(l)<=run.ap&&(l.yield[want]||policy==='gather'))
      .sort((a,b)=>((b.stock>0)-(a.stock>0))||(a.danger-b.danger)||(a.distance-b.distance));
    if(candidates.length&&startExpedition(run,candidates[0].id))return;
  }
  if(run.ship.hull<45){simpleAction(run,'repair');return;}
  if(policy==='facility'&&facilityCount(run)<FACILITY_SLOTS){
    for(const fid of desired){
      const f=FACILITIES.find(x=>x.id===fid);
      if(canPay(run,facilityCost(run,f))&&buildFacility(run,fid))return;
    }
  }
  if(run.signal.stage<3&&(run.signal.paid||canPay(run,signalCost(run)))){
    if(signalAction(run))return;
  }
  if(pl.hp<70){simpleAction(run,'rest');return;}
  simpleAction(run,'research');
}
function autoPlay(seed,policy){
  policy=policy||'sensible';
  const run=newRun(seed);
  run.popupSeen=true;
  let guard=0;
  while(guard++<600){
    if(run.phase==='ended')break;
    if(run.phase==='return'){chooseReturn(run,false);break;}
    if(run.phase==='salvage'){autoSalvage(run,policy);continue;}
    if(run.phase==='encounter'){
      resolveEncounter(run,policy==='reckless'?4:1);
      continue;
    }
    if(run.phase==='loot'){autoLoot(run,policy);continue;}
    if(run.phase==='event'){
      const e=run.event;
      let idx=e.choices.findIndex(ch=>reqOk(run,ch[3]));
      if(idx<0)idx=0;
      resolveEvent(run,idx);
      continue;
    }
    if(run.phase==='day'){
      autoBuySkills(run,policy);
      const daysLeft=Math.max(1,effectiveTarget(run)-run.day+1);
      if(policy==='neglect')run.ration={food:'none',water:'none'};
      else{
        const lvl=(res,stat)=>{
          if(run.res[res]>=1){
            if(policy==='endurance'&&run.res[res]<daysLeft*.7&&run.player[stat]>48)return 'half';
            return 'full';
          }
          return run.res[res]>=0.5?'half':'none';
        };
        run.ration={food:lvl('food','satiety'),water:lvl('water','thirst')};
      }
      if(policy==='reckless'){
        const loc=run.locations.filter(l=>expeditionCost(l)<=run.ap)
          .sort((a,b)=>b.danger-a.danger)[0];
        if(loc&&startExpedition(run,loc.id))continue;
        simpleAction(run,'rest');continue;
      }
      autoDayAction(run,policy);
      continue;
    }
    break;
  }
  return {cleared:!!(run.ended&&run.ended.type==='return'),days:run.totalDays,
    hp:Math.round(run.player.hp),score:scoreOf(run).total,run};
}

/* ---------- UI ---------- */
let G={run:null,best:null,screen:'title',modal:null,oldRunDiscarded:false,tab:'action'};
function save(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({run:G.run,best:G.best}));}catch(e){}
}
function load(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(raw){const d=JSON.parse(raw); if(d&&typeof d==='object'){G.best=d.best||null;
      if(d.run&&d.run.v===4&&d.run.player&&d.run.planet)G.run=d.run;}}
    if(!G.best||!G.run){
      for(const key of OLD_KEYS){
        const old=localStorage.getItem(key);
        if(!old)continue;
        try{const d=JSON.parse(old); if(d){if(!G.best&&d.best)G.best=d.best;
          if(d.run&&!G.run)G.oldRunDiscarded=true;}}catch(e){}
      }
    }
  }catch(e){G.run=null;}
  if(G.run&&G.run.ended)G.screen='game';
}
function updateBest(){
  if(!G.run)return;
  const s=scoreOf(G.run);
  const rec={score:s.total,days:G.run.totalDays,planets:G.run.stage,alive:s.alive};
  if(!G.best||rec.score>G.best.score)G.best=rec;
}
function bar(label,val,max,cls){
  const pct=clamp(Math.round(val/max*100),0,100);
  return '<div class="stat"><div class="lab"><span>'+label+'</span><b>'+Math.round(val)+'</b></div><div class="bar '+cls+(pct<=28?' low':'')+'"><i style="width:'+pct+'%"></i></div></div>';
}
function playerState(pl){
  const bits=[];
  if(pl.hp<=0)bits.push('死亡');
  if(pl.sick>0)bits.push('病気'+pl.sick);
  if(pl.injury>0)bits.push('怪我'+pl.injury);
  if(pl.satiety<=15)bits.push('飢餓');
  if(pl.thirst<=15)bits.push('脱水');
  if(pl.fatigue>=85)bits.push('疲労限界');
  if(!bits.length)bits.push('安定');
  return '<span class="crew-state'+(bits[0]!=='安定'?' bad':'')+'">'+bits.join('・')+'</span>';
}
function playerCard(run){
  const pl=run.player;
  const eq=['suit','tool','drone'].map(slot=>{
    const id=run.equipped[slot];
    return '<span class="facility-chip'+(id?' on':'')+'">'+SLOT_NAME[slot]+': '+(id?EQ_NAME[id]:'なし')+'</span>';
  }).join('');
  return '<div class="crew-card"><div class="crew-head">'
    +'<div class="avatar"><canvas class="pixel" data-avatar="'+pl.seed+'" width="24" height="24"></canvas></div>'
    +'<div><div class="crew-name">主人公</div><div class="crew-sub">唯一の生存者</div></div>'
    +playerState(pl)+'</div>'
    +'<div class="stat-grid">'
    +bar('体力',pl.hp,pl.maxHp,'hp')+bar('満腹',pl.satiety,100,'food')+bar('水分',pl.thirst,100,'water')
    +bar('疲労',pl.fatigue,100,'fatigue')
    +'<div class="stat"><div class="lab"><span>病気/怪我</span><b>'+pl.sick+'/'+pl.injury+'</b></div><div class="bar '+(pl.sick+pl.injury>=3?'low':'')+'"><i style="width:'+clamp((pl.sick+pl.injury)/6*100,0,100)+'%"></i></div></div>'
    +'<div class="stat"><div class="lab"><span>AP</span><b>'+run.ap+'</b></div><div class="bar"><i style="width:'+(run.ap/3*100)+'%"></i></div></div>'
    +'</div><div class="facility-row">'+eq+'</div></div>';
}
function resRow(run){
  return '<div class="res-row">'+RESOURCES.map(r=>{
    const v=run.res[r.id]||0;
    const low=(r.id==='food'||r.id==='water')&&v<1;
    return '<span class="res'+(low?' low':'')+'"><i style="background:'+r.color+'"></i>'+r.name+' '+v+'</span>';
  }).join('')
  +'<span class="res'+(run.ship.hull<35?' low':'')+'"><i style="background:#c9d6e8"></i>船体 '+Math.round(run.ship.hull)+'</span>'
  +'<span class="res'+(run.ship.power<20?' low':'')+'"><i style="background:#ffe28a"></i>電力 '+Math.round(run.ship.power)+'</span>'
  +'<span class="res"><i style="background:#ffb347"></i>SP '+run.sp+'</span></div>';
}
function logHtml(run){
  const lines=run.log.slice(-60).map(l=>
    '<div class="log-line '+l.kind+'"><span class="time">[DAY '+l.day+']</span> '+esc(l.text)+'</div>').join('');
  return '<div class="console-log"><div class="log-head">LOG</div>'
    +'<div class="log-body" id="logBody">'+lines+'</div></div>';
}
function shelterHtml(run){
  const chips=FACILITIES.filter(f=>run.facilities[f.id]||(run.buildProject&&run.buildProject.id===f.id)).map(f=>{
    const on=run.facilities[f.id];
    const building=run.buildProject&&run.buildProject.id===f.id;
    return '<span class="facility-chip'+(on?' on':' building')+'">'+f.name+(on?' ●':' '+run.buildProject.progress+'/'+run.buildProject.work)+'</span>';
  }).join('');
  return '<div class="frame panel"><div class="shelter-box"><canvas class="pixel" id="shelterCanvas" width="320" height="164"></canvas>'
    +'<div class="shelter-tag">SHELTER — 不時着船（施設 '+facilityCount(run)+'/'+FACILITY_SLOTS+'）</div></div>'
    +(chips?'<div class="facility-row">'+chips+'</div>':'')+'</div>';
}
function rationHtml(run){
  const lvlBtn=(kind,level,label)=>{
    const res=kind;
    const disabled=(level==='full'&&run.res[res]<1)||(level==='half'&&run.res[res]<0.5);
    return '<button class="toggle'+(run.ration[kind]===level?' on':'')+'" data-act="ration" data-kind="'+kind+'" data-level="'+level+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  };
  return '<h3>今夜の配給</h3><div class="meta">通常は食料・水を1つずつ消費。半分だと翌日のAPが2になる（少食適応で無効）。</div>'
    +'<div class="toggle-row"><span class="meta" style="align-self:center">食料</span>'
    +lvlBtn('food','full','通常 1')+lvlBtn('food','half','半分 0.5')+lvlBtn('food','none','なし')+'</div>'
    +'<div class="toggle-row"><span class="meta" style="align-self:center">水</span>'
    +lvlBtn('water','full','通常 1')+lvlBtn('water','half','半分 0.5')+lvlBtn('water','none','なし')+'</div>';
}
function signalHtml(run){
  const stages=SIGNAL_STAGES.map((s,i)=>{
    const state=i<run.signal.stage?'done':i===run.signal.stage?'current':'';
    const prog=i===run.signal.stage&&run.signal.paid?' '+run.signal.progress+'/'+s.work:'';
    return '<div class="signal-stage '+state+'"><span class="t">'+(i+1)+'. '+s.name+prog+'</span><span class="d">'+s.desc+' ／ 材料 '+costText(i===run.signal.stage?signalCost(run):s.cost)+'</span></div>';
  }).join('');
  const stage=SIGNAL_STAGES[run.signal.stage];
  return '<h3>帰還信号（'+run.signal.stage+'/3）</h3><div class="signal-list">'+stages+'</div>'
    +(stage?'<button class="btn primary wide" style="margin-top:8px" data-act="signal" '+(run.ap<1||(!run.signal.paid&&!canPay(run,signalCost(run)))?'disabled':'')+'>信号修理 AP1'+(run.signal.paid?'':'（材料 '+costText(signalCost(run))+'）')+'</button>'
      :'<div class="ok-box">信号修理完了。救助が早まっている。</div>');
}
function crisisHtml(run){
  if(!run.crises.length)return '';
  const info=infoLevel(run);
  const rows=run.crises.map(c=>{
    const when=c.done?'終了':c.day===run.day?'今夜':c.day+'日目';
    return '<span class="facility-chip'+(c.done?'':c.day===run.day?' building':' on')+'">'+when+': '+c.name+(info>=1&&!c.done?'（対策: '+c.counter+'）':'')+'</span>';
  }).join('');
  return '<h3>危機予報</h3><div class="facility-row">'+rows+'</div>';
}
function dayPanel(run){
  const p=run.planet;
  const tabs=[['action','行動'],['expedition','遠征'],['build','施設'],['craft','製作・装備']];
  const tabHtml='<div class="tab-row">'+tabs.map(([id,name])=>
    '<button class="tab'+(G.tab===id?' sel':'')+'" data-act="tab" data-id="'+id+'">'+name+'</button>').join('')+'</div>';
  const apPips='<span class="ap-pips">'+[0,1,2].map(i=>'<i class="'+(i<run.ap?'on':'')+'"></i>').join('')+'</span>';
  let body='';
  if(G.tab==='action'){
    const acts=[
      ['rest','休息','体力・疲労回復'],
      ['treat','治療','医薬品があれば病気・怪我を治す'],
      ['repair','船体修理','船体を回復'],
      ['research','研究','3回でSP+1（1惑星2回まで）'],
    ];
    body='<div class="choice-grid">'+acts.map(([id,name,desc])=>
      '<button class="choice" data-act="simple" data-id="'+id+'" '+(run.ap<1?'disabled':'')+'><span class="t">'+name+' AP1</span><span class="d">'+desc+'</span></button>').join('')+'</div>'
      +signalHtml(run)+rationHtml(run);
  }else if(G.tab==='expedition'){
    const info=infoLevel(run);
    const dests=run.locations.map(l=>{
      const cost=expeditionCost(l);
      const main=Object.entries(l.yield).sort((a,b)=>b[1]-a[1])[0];
      const yieldText=info>=2
        ?Object.entries(l.yield).map(([k,v])=>RES_NAME[k]+v).join('・')+' ／ 遭遇率'+encounterChance(run,l)+'%'
        :'主な収穫: '+RES_NAME[main[0]];
      return '<button class="dest" data-act="expedition" data-id="'+l.id+'" '+(run.ap<cost?'disabled':'')+'>'
        +'<span><span class="t">'+l.name+'</span><br><span class="d">'+l.desc+' ／ '+yieldText+(l.stock<=0?' ／ 枯渇気味':' ／ 在庫'+l.stock)+'</span></span>'
        +'<span class="right"><span class="danger-dots">'+'●'.repeat(l.danger)+'</span><br>距離'+l.distance+' AP'+cost+'</span></button>';
    }).join('');
    body='<div class="meta">持ち帰り上限 <b>'+carryCap(run)+'</b>。発見した物資から選んで持ち帰る。'+(info<2?'解析装備や信号解析で詳細が見える。':'')+'</div>'
      +'<div class="map-mini"><canvas class="pixel" data-map="1" width="320" height="140"></canvas>'
      +run.locations.map(l=>'<span class="map-node'+(l.stock<=0?' depleted':'')+'" style="left:'+l.x+'%;top:'+l.y+'%"></span>').join('')
      +'<span class="map-node home" style="left:50%;top:50%"></span></div>'
      +'<div class="dest-list">'+dests+'</div>';
  }else if(G.tab==='build'){
    const opts=FACILITIES.map(f=>{
      const built=run.facilities[f.id];
      const building=run.buildProject&&run.buildProject.id===f.id;
      const cost=facilityCost(run,f);
      const disabled=built||run.ap<1||(run.buildProject&&!building)
        ||(!building&&facilityCount(run)>=FACILITY_SLOTS)||(!building&&!canPay(run,cost));
      return '<button class="dest'+(built?' sel':'')+'" data-act="build" data-id="'+f.id+'" '+(disabled?'disabled':'')+'>'
        +'<span><span class="t">'+f.name+(built?' ✓':building?' 建設中 '+run.buildProject.progress+'/'+run.buildProject.work:'')+'</span><br><span class="d">'+f.desc+'</span></span>'
        +'<span class="right">'+costText(cost)+'<br>作業'+f.work+' AP</span></button>';
    }).join('');
    body='<div class="meta">設置枠 <b>'+facilityCount(run)+'/'+FACILITY_SLOTS+'</b>。惑星の弱点に合わせて選ぶ。建設は1APごとに進む。</div>'
      +'<div class="dest-list">'+opts+'</div>';
  }else if(G.tab==='craft'){
    const crafts=EQUIPMENT.map(eq=>{
      const owned=run.equipment.includes(eq.id);
      const equipped=run.equipped[eq.slot]===eq.id;
      if(owned){
        return '<button class="dest'+(equipped?' sel':'')+'" data-act="equip" data-id="'+eq.id+'">'
          +'<span><span class="t">'+eq.name+(equipped?' 装備中':'')+'</span><br><span class="d">'+SLOT_NAME[eq.slot]+' ／ '+eq.desc+'</span></span>'
          +'<span class="right">'+(equipped?'外す':'装備')+'</span></button>';
      }
      const disabled=run.ap<1||!canPay(run,eq.cost);
      return '<button class="dest" data-act="craft" data-id="'+eq.id+'" '+(disabled?'disabled':'')+'>'
        +'<span><span class="t">'+eq.name+'</span><br><span class="d">'+SLOT_NAME[eq.slot]+' ／ '+eq.desc+'</span></span>'
        +'<span class="right">'+costText(eq.cost)+'<br>製作 AP1</span></button>';
    }).join('');
    body='<div class="meta">装備枠はスーツ／道具／ドローン各1つ。付け替えは無料。遺跡でも入手できる。</div>'
      +'<div class="dest-list">'+crafts+'</div>';
  }
  return '<div class="frame panel"><div class="phase-step">DAY '+run.day+' — 天候 '+run.weather+' ／ 明日 '+run.forecast+'</div>'
    +'<h2>今日の行動 '+apPips+' <span style="font-size:15px;color:var(--cyan)">AP '+run.ap+'/3</span></h2>'
    +crisisHtml(run)+tabHtml+body+'</div>';
}
function phasePanel(run){
  if(run.phase==='salvage'){
    const cards=run.salvage.pool.map(id=>{
      const s=SALVAGE_POOL.find(x=>x.id===id);
      const taken=run.salvage.taken.includes(id);
      return '<button class="choice'+(taken?' sel':'')+'" data-act="salvage" data-id="'+id+'" '+(taken||run.salvage.left<=0?'disabled':'')+'>'
        +'<span class="t">'+s.name+(taken?' ✓':'')+'</span><span class="d">'+s.desc+'</span></button>';
    }).join('');
    return '<div class="frame panel pop"><div class="phase-step">物資回収</div><h2>船から何を持ち出す？</h2>'
      +'<div class="meta">炎上する船から持ち出せるのはあと <b>'+run.salvage.left+'個</b>。惑星の弱点に合わせた選択が序盤を決める。</div>'
      +'<div class="choice-grid">'+cards+'</div></div>';
  }
  if(run.phase==='day')return dayPanel(run);
  if(run.phase==='encounter'&&run.expedition){
    const choices=[
      ['静かに逃げる','発見物資が少し減る。疲労+'],
      ['音を立てて逸らす','安全に離れる'],
      ['食料を置いて退く','食料-1'],
      ['隠れてやり過ごす','疲労が大きく増える'],
      ['やむを得ず戦う','傷を負うがサンプルを得る'],
    ];
    return '<div class="frame panel pop"><div class="phase-step">遭遇</div><h2>異星生物との遭遇</h2>'
      +'<div class="meta" style="font-size:15px;color:var(--text)">'+esc(run.expedition.locName)+'で異星生物に遭遇した。こちらに気づいている。どうする？</div>'
      +'<div class="choice-grid">'+choices.map(([t,d],i)=>
        '<button class="choice" data-act="encounter" data-i="'+i+'" '+((i===2&&run.res.food<1)?'disabled':'')+'><span class="t">'+t+'</span><span class="d">'+d+'</span></button>').join('')+'</div></div>';
  }
  if(run.phase==='loot'&&run.expedition){
    const ex=run.expedition;
    const items=ex.pool.map((item,i)=>{
      const sel=ex.selected.includes(i);
      const name=item.equip?EQ_NAME[item.equip]:RES_NAME[item.res];
      const color=item.equip?'#c792ff':RES_COLOR[item.res];
      return '<button class="loot-item'+(sel?' sel':'')+'" data-act="loot" data-i="'+i+'"><i style="background:'+color+'"></i>'+name+(item.equip?'（装備）':'')+(sel?' ✓':'')+'</button>';
    }).join('');
    return '<div class="frame panel pop"><div class="phase-step">遠征 — '+esc(ex.locName)+'</div><h2>何を持ち帰る？</h2>'
      +'<div class="meta">発見 '+ex.pool.length+'個 ／ 持ち帰り <b>'+ex.selected.length+'/'+carryCap(run)+'</b>。選ばなかった物資は置いていく。</div>'
      +'<div class="loot-grid">'+(items||'<div class="meta">発見物資なし。</div>')+'</div>'
      +(!ex.deep?'<button class="btn warn wide" style="margin-top:10px" data-act="deeper">奥へ進む（追加発見・疲労と事故のリスク）</button>':'')
      +'<button class="btn primary wide next-btn" data-act="confirm-loot">持ち帰って帰還する</button></div>';
  }
  if(run.phase==='event'&&run.event){
    const e=run.event;
    const choices=e.choices.map((ch,i)=>{
      const disabled=!reqOk(run,ch[3]);
      return '<button class="choice" data-act="event" data-i="'+i+'" '+(disabled?'disabled':'')+'>'
        +'<span class="t">'+esc(ch[0])+'</span>'
        +(ch[3]?'<span class="cost">'+reqText(ch[3])+'</span>':'')
        +'</button>';
    }).join('');
    return '<div class="frame panel pop"><div class="phase-step">EVENT</div><h2>'+esc(e.title)+'</h2>'
      +'<div class="meta" style="font-size:15px;color:var(--text)">'+esc(e.text)+'</div>'
      +'<div class="choice-grid">'+choices+'</div></div>';
  }
  if(run.phase==='return'){
    return '<div class="frame panel pop"><div class="phase-step">RETURN WINDOW</div><h2>帰還ウィンドウが開いた</h2>'
      +'<div class="meta">救助船が接近している。帰還して記録を確定するか、次の惑星へ跳んでスコアを伸ばすか。施設・装備・スキルは引き継がれる。</div>'
      +'<div class="choice-grid"><button class="choice sel" data-act="return-home"><span class="t">帰還する</span><span class="d">記録を確定して終了</span></button>'
      +'<button class="choice" data-act="return-next"><span class="t">次の惑星へ</span><span class="d">危険度とスコア倍率が上がる</span></button></div></div>';
  }
  return '<div class="frame panel"><h2>待機中</h2></div>';
}
function planetStatsHtml(run){
  const p=run.planet;
  const item=(k,v,cls)=>'<div class="pstat"><div class="k">'+k+'</div><div class="v '+cls+'">'+v+'</div></div>';
  const oxy=p.oxygen<12?'不足':p.oxygen<18?'薄い':p.oxygen<26?'十分':'豊富';
  const food=p.food<30?'乏しい':p.food<55?'普通':p.food<80?'豊富':'非常に豊富';
  const water=p.water<30?'乏しい':p.water<60?'普通':'豊富';
  const grav=p.gravity<.85?'軽い':p.gravity<=1.2?'標準':'重い';
  return '<div class="planet-stats">'
    +item('酸素状態',p.oxygen+'%（'+oxy+'）',p.oxygen<14?'bad':p.oxygen<18?'mid':'good')
    +item('食物状態',food+'（'+p.food+'）',p.food<35?'bad':p.food<55?'mid':'good')
    +item('水',water+'（'+p.water+'）',p.water<35?'bad':'good')
    +item('重力',p.gravity.toFixed(1)+'G（'+grav+'）',p.gravity>1.3?'mid':'good')
    +item('気温',p.tempMin+'〜'+p.tempMax+'℃',p.temp<0||p.temp>38?'bad':'good')
    +item('大気毒性',p.toxicity,p.toxicity>55?'bad':p.toxicity>35?'mid':'good')
    +item('放射線',p.radiation,p.radiation>55?'bad':p.radiation>35?'mid':'good')
    +item('嵐頻度',p.storm,p.storm>60?'bad':'mid')
    +item('生物危険度',p.creature,p.creature>65?'bad':p.creature>45?'mid':'good')
    +item('資源豊富度',p.resource,p.resource>60?'good':'mid')
    +item('生存目標',effectiveTarget(run)+'日','mid')
    +item('危険度倍率','×'+p.multiplier.toFixed(2),'mid')
    +'</div>';
}
function planetModal(run,first){
  const p=run.planet;
  const warns=planetWarnings(p).slice(0,3).map(w=>'<div>・'+esc(w)+'</div>').join('');
  const crises=run.crises.map(c=>c.day+'日目 '+c.name).join(' ／ ');
  return '<div class="modal-back"><div class="modal frame pop"><div class="phase-step">'+(first?'着陸スキャン':'惑星情報')+'</div>'
    +'<h2>'+esc(p.name)+' <span style="font-size:15px;color:var(--accent)">'+esc(p.typeName)+'</span></h2>'
    +'<div class="planet-visual"><canvas class="pixel" id="planetCanvas" width="320" height="160"></canvas></div>'
    +planetStatsHtml(run)
    +'<div class="warn-box"><b>注意点と最初の目的</b>'+warns
    +(crises?'<div>・危機予報: '+esc(crises)+'</div>':'')
    +'<div>・まず物資を回収し、'+effectiveTarget(run)+'日間生き延びて帰還する。信号修理で救助を早められる</div></div>'
    +'<div class="close-row"><button class="btn primary" data-act="close-modal">'+(first?'探索開始':'閉じる')+'</button></div></div></div>';
}
function skillsModal(run){
  const branches=SKILL_BRANCHES.map(b=>{
    const nodes=SKILLS.filter(s=>s.branch===b.id).map(s=>{
      const owned=run.skills.includes(s.id);
      const avail=!owned&&run.sp>=1&&(!s.pre||run.skills.includes(s.pre));
      return '<button class="skill-node'+(owned?' owned':avail?' avail':'')+'" data-act="skill" data-id="'+s.id+'" '+((owned||!avail)?'disabled':'')+'>'
        +'<span class="t">'+(owned?'✓ ':'')+s.name+'</span> <span class="cost">'+(owned?'取得済み':'SP1')+'</span><br><span class="d">'+s.desc+'</span></button>';
    }).join('');
    return '<div class="skill-branch"><h3>'+b.name+'</h3>'+nodes+'</div>';
  }).join('');
  return '<div class="modal-back"><div class="modal frame"><div class="phase-step">SKILL TREE</div><h2>スキル（SP '+run.sp+'）</h2>'
    +'<div class="meta">SPは生存マイルストーン、信号修理、施設完成、遺跡探索、研究で獲得。前提スキルから順に取得する。</div>'
    +'<div class="skill-branches">'+branches+'</div>'
    +'<div class="close-row"><button class="btn primary" data-act="close-modal">閉じる</button></div></div></div>';
}
function equipmentModal(run){
  const slots=['suit','tool','drone'].map(slot=>{
    const id=run.equipped[slot];
    return '<div class="pstat"><div class="k">'+SLOT_NAME[slot]+'</div><div class="v '+(id?'good':'mid')+'">'+(id?EQ_NAME[id]:'なし')+'</div></div>';
  }).join('');
  const owned=run.equipment.map(id=>{
    const eq=EQUIPMENT.find(e=>e.id===id);
    const equipped=run.equipped[eq.slot]===id;
    return '<button class="dest'+(equipped?' sel':'')+'" data-act="equip" data-id="'+id+'">'
      +'<span><span class="t">'+eq.name+(equipped?' 装備中':'')+'</span><br><span class="d">'+SLOT_NAME[eq.slot]+' ／ '+eq.desc+'</span></span>'
      +'<span class="right">'+(equipped?'外す':'装備')+'</span></button>';
  }).join('');
  return '<div class="modal-back"><div class="modal frame"><div class="phase-step">EQUIPMENT</div><h2>装備</h2>'
    +'<div class="planet-stats" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+slots+'</div>'
    +'<div class="dest-list">'+(owned||'<div class="meta">所持装備なし。製作タブか遺跡で入手できる。</div>')+'</div>'
    +'<div class="close-row"><button class="btn primary" data-act="close-modal">閉じる</button></div></div></div>';
}
function helpModal(){
  return '<div class="modal-back"><div class="modal frame"><h2>遊び方</h2><div class="meta" style="font-size:14px">'
    +'1. 着陸ポップアップで惑星の弱点と危機予報を確認する<br>'
    +'2. 物資回収で持ち出す物を選ぶ<br>'
    +'3. 1日AP3を、遠征・施設建設・信号修理・製作・休息などに使う<br>'
    +'4. 遠征では発見物資から持ち帰る物を選ぶ。奥へ進むと追加発見とリスク<br>'
    +'5. 食料と水は毎夜1つずつ消費。半分配給は翌日のAPが減る<br>'
    +'6. 施設は4基まで。装備はスーツ／道具／ドローン各1つ<br><br>'
    +'目標日数を生き延びれば帰還できる。信号修理で救助を早められる。死亡でゲームオーバー。</div>'
    +'<div class="close-row"><button class="btn primary" data-act="close-modal">閉じる</button></div></div></div>';
}
function render(){
  const app=document.getElementById('app'); if(!app)return;
  if(G.screen==='title'||!G.run){
    const best=G.best?'<div class="best-line">BEST '+G.best.score.toLocaleString()+' ／ '+G.best.days+'日 ／ '+G.best.planets+'惑星</div>':'<div class="best-line"></div>';
    app.innerHTML='<div class="title-wrap"><div class="title-scene"><canvas class="pixel" id="titleCanvas" width="320" height="200"></canvas>'
      +'<div class="title-text"><h1>RETURN WINDOW</h1></div></div>'
      +'<div class="title-menu">'+best
      +(G.run?'<button class="btn primary" data-act="continue">続きから</button>':'')
      +'<button class="btn '+(G.run?'':'primary')+'" data-act="new">新規開始</button>'
      +'<button class="btn" data-act="help">遊び方</button>'
      +(G.oldRunDiscarded?'<div class="note-line">旧バージョンの進行中データは仕様変更のため破棄されました。自己ベストは保持されています。</div>':'')
      +'</div></div>'+(G.modal==='help'?helpModal():'');
    drawTitle(); return;
  }
  const run=G.run;
  if(run.phase==='ended'){
    const s=scoreOf(run); const e=run.ended||{type:'dead',cause:''};
    app.innerHTML='<div class="end-wrap"><div class="frame panel pop">'
      +'<div class="big-result">'+(e.type==='return'?'帰還成功':'GAME OVER')+'</div>'
      +'<div class="meta" style="text-align:center">'+esc(e.cause)+' ／ 生存 '+run.totalDays+'日 ／ 到達 '+run.stage+'惑星目 ／ 信号 '+run.signal.stage+'/3</div>'
      +'<table class="score-table">'+s.parts.map(p=>'<tr><td>'+p[0]+'</td><td>'+p[1].toLocaleString()+'</td></tr>').join('')
      +'<tr><td>惑星危険度倍率</td><td>×'+s.multiplier.toFixed(2)+'</td></tr></table>'
      +'<div class="score-total">'+s.total.toLocaleString()+'</div>'
      +(G.best?'<div class="best-line">BEST '+G.best.score.toLocaleString()+'</div>':'')
      +'<button class="btn primary wide next-btn" data-act="new">もう一度挑戦</button>'
      +'<button class="btn wide" style="margin-top:8px" data-act="title">タイトルへ</button>'
      +'</div><div style="margin-top:8px">'+logHtml(run)+'</div></div>';
    scrollLog(); return;
  }
  const obj=objectiveText(run);
  let modal='';
  if(!run.popupSeen) modal=planetModal(run,true);
  else if(G.modal==='planet') modal=planetModal(run,false);
  else if(G.modal==='skills') modal=skillsModal(run);
  else if(G.modal==='equipment') modal=equipmentModal(run);
  else if(G.modal==='help') modal=helpModal();
  app.innerHTML=
    '<div class="hud frame"><span class="planet">'+esc(run.planet.name)+'</span><span class="ptype">'+esc(run.planet.typeName)+'</span>'
    +'<span class="day">DAY '+run.day+'/'+effectiveTarget(run)+'</span><span class="day">'+run.stage+'惑星目</span>'
    +'<span class="score">SCORE '+scoreOf(run).total.toLocaleString()+'</span></div>'
    +'<div class="objective"><span class="tag">目的</span><span>'+esc(obj.main)+(obj.warn?' <span class="warn-text">／ '+esc(obj.warn)+'</span>':'')+'</span></div>'
    +'<div class="sys-actions">'
    +'<button class="btn" data-act="open-planet">惑星情報</button>'
    +'<button class="btn" data-act="open-skills">スキル'+(run.sp>0?'<span class="badge">'+run.sp+'</span>':'')+'</button>'
    +'<button class="btn" data-act="open-equipment">装備</button>'
    +'<button class="btn" data-act="title">タイトル</button></div>'
    +'<div class="game-grid"><div class="col">'
    +phasePanel(run)
    +shelterHtml(run)
    +'</div><div class="col">'
    +'<div class="frame panel"><h2 style="font-size:17px">物資</h2>'+resRow(run)+'</div>'
    +'<div class="frame panel"><h2 style="font-size:17px">生存者</h2>'+playerCard(run)+'</div>'
    +logHtml(run)
    +'</div></div>'+modal;
  drawShelter(run);
  document.querySelectorAll('[data-avatar]').forEach(cv=>drawAvatar(cv,+cv.dataset.avatar));
  document.querySelectorAll('[data-map]').forEach(cv=>drawMap(cv,run));
  const pc=document.getElementById('planetCanvas'); if(pc)drawPlanet(pc,run.planet);
  scrollLog();
}
function scrollLog(){ const t=document.getElementById('logBody'); if(t)t.scrollTop=t.scrollHeight; }

/* ---------- pixel drawing ---------- */
function px(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x|0,y|0,w|0,h|0);}
function drawStars(ctx,w,h,seed,n){
  const r=mulberry(seed);
  for(let i=0;i<n;i++){const x=r()*w,y=r()*h,s=r()<.12?2:1;
    px(ctx,x,y,s,s,r()<.2?'#9fd8ff':'#ffffff');}
}
function drawPlanetShape(ctx,cx,cy,rad,pal,seed){
  const r=mulberry(seed);
  const blobs=[];for(let i=0;i<26;i++)blobs.push([r()*2-1,r()*2-1,.12+r()*.3]);
  for(let y=-rad;y<rad;y+=3)for(let x=-rad;x<rad;x+=3){
    const d=(x*x+y*y)/(rad*rad); if(d>1)continue;
    let c=pal[1];
    for(const b of blobs){const dx=x/rad-b[0],dy=y/rad-b[1];if(dx*dx+dy*dy<b[2]*b[2])c=pal[3];}
    if(d>.72)c=pal[0];
    if(x<-rad*.55&&y<-rad*.55&&d>.3)c=pal[2];
    px(ctx,cx+x,cy+y,3,3,c);
  }
  ctx.strokeStyle='rgba(199,146,255,.8)';ctx.lineWidth=2;ctx.setLineDash([5,4]);
  ctx.beginPath();ctx.ellipse(cx,cy,rad*1.45,rad*.34,-.35,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
}
function drawTitle(){
  const cv=document.getElementById('titleCanvas');if(!cv)return;
  const ctx=cv.getContext('2d');const W=cv.width,H=cv.height;
  px(ctx,0,0,W,H,'#02030a');drawStars(ctx,W,H,42,170);
  const r=mulberry(7);
  for(let i=0;i<40;i++)px(ctx,r()*W,r()*H*.6,8+r()*26,3,'rgba(90,60,180,.16)');
  drawPlanetShape(ctx,W*.68,H*.42,58,['#0b2a4a','#2f8fd2','#dff6ff','#14663a'],99);
  drawPlanetShape(ctx,W*.16,H*.2,18,['#3a1c05','#e8a34d','#ffe3ae','#b45f22'],55);
  const x=W*.3,y=H*.58;
  px(ctx,x,y,10,34,'#e8f2ff');px(ctx,x+2,y-10,6,10,'#ff5a6e');px(ctx,x-7,y+24,7,12,'#ffb347');px(ctx,x+10,y+24,7,12,'#ffb347');
  px(ctx,x+3,y+8,4,6,'#3fd8ff');px(ctx,x+2,y+34,6,10,'#ffe28a');px(ctx,x+3,y+44,4,8,'#ff7a59');
  for(let gx=0;gx<W;gx+=6){const gh=8+Math.sin(gx*.05)*4;px(ctx,gx,H-gh,6,gh,'#0d2b3d');}
}
function drawPlanet(cv,p){
  const ctx=cv.getContext('2d');const W=cv.width,H=cv.height;
  px(ctx,0,0,W,H,'#02030a');drawStars(ctx,W,H,p.seed,130);
  const r=mulberry(p.seed+3);
  for(let i=0;i<26;i++)px(ctx,r()*W,r()*H*.55,10+r()*30,3,'rgba(90,60,180,.15)');
  drawPlanetShape(ctx,W*.5,H*.52,58,p.pal,p.seed);
  const x=W*.16,y=H*.24;
  px(ctx,x,y,7,22,'#e8f2ff');px(ctx,x+1,y-7,5,7,'#ff5a6e');px(ctx,x-5,y+15,5,8,'#ffb347');px(ctx,x+7,y+15,5,8,'#ffb347');px(ctx,x+2,y+5,3,4,'#3fd8ff');
}
function drawAvatar(cv,seed){
  const ctx=cv.getContext('2d');const r=mulberry(seed);
  px(ctx,0,0,24,24,'#07101f');
  const suit=['#3fd8ff','#ffb347','#7dff8a','#c792ff','#ff8b98'][Math.floor(r()*5)];
  px(ctx,7,3,10,10,'#f2c79b');px(ctx,7,3,10,3,'#2b2b3a');
  px(ctx,9,8,2,2,'#111');px(ctx,14,8,2,2,'#111');px(ctx,10,11,5,1,'#8a5a3b');
  px(ctx,5,14,14,10,suit);px(ctx,10,16,4,4,'#eaf7ff');
}
function drawMap(cv,run){
  const ctx=cv.getContext('2d');const W=cv.width,H=cv.height,p=run.planet;
  px(ctx,0,0,W,H,p.pal[0]);
  const r=mulberry(p.seed+11);
  for(let i=0;i<260;i++)px(ctx,r()*W,r()*H,4,3,r()<.5?p.pal[1]:p.pal[3]);
  ctx.strokeStyle='rgba(230,245,255,.35)';ctx.lineWidth=1;ctx.setLineDash([3,3]);
  run.locations.forEach(l=>{ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(l.x/100*W,l.y/100*H);ctx.stroke();});
  ctx.setLineDash([]);
}
function drawShelter(run){
  const cv=document.getElementById('shelterCanvas');if(!cv)return;
  const ctx=cv.getContext('2d');const W=cv.width,H=cv.height,p=run.planet;
  px(ctx,0,0,W,H,'#030612');drawStars(ctx,W,H,p.seed+21,70);
  drawPlanetShape(ctx,W*.9,H*.17,21,p.pal,p.seed);
  const r=mulberry(p.seed+31);
  for(let x=0;x<W;x+=6){const gh=16+Math.sin(x*.04+p.seed)*5+r()*4;px(ctx,x,H-gh,6,gh,p.pal[0]);px(ctx,x,H-gh,6,3,p.pal[1]);}
  const sx=38,sy=52,sw=238,sh=86;
  px(ctx,sx,sy,sw,sh,'#13233d');
  px(ctx,sx,sy,sw,6,'#c9d6e8');px(ctx,sx,sy+sh-6,sw,6,'#5a6f8a');
  px(ctx,sx-14,sy+22,14,42,'#8fa8c4');
  px(ctx,sx+sw,sy+10,16,26,'#ffb347');px(ctx,sx+sw,sy+50,16,26,'#ff7a59');
  const rooms=[['操縦',sx+8],['物資',sx+62],['医療',sx+116],['機関',sx+170]];
  rooms.forEach(([name,x],i)=>{
    px(ctx,x,sy+12,48,62,'#0a1526');ctx.strokeStyle='#2f6296';ctx.strokeRect(x+.5,sy+12.5,48,62);
    ctx.fillStyle='#849dbc';ctx.font='9px sans-serif';ctx.fillText(name,x+4,sy+22);
    if(i===0){px(ctx,x+8,sy+34,32,14,'#0b3d4a');px(ctx,x+11,sy+37,8,3,'#2fe8c8');px(ctx,x+23,sy+37,8,3,'#3fd8ff');}
    if(i===1){for(let b=0;b<4;b++)px(ctx,x+7+(b%2)*20,sy+34+Math.floor(b/2)*18,16,14,b%2?'#ffb347':'#3fd8ff');}
    if(i===2){px(ctx,x+6,sy+52,36,8,'#e8f2ff');px(ctx,x+20,sy+30,8,8,'#ff5a6e');px(ctx,x+23,sy+27,2,14,'#ff5a6e');}
    if(i===3){px(ctx,x+10,sy+32,26,30,'#26395c');px(ctx,x+16,sy+38,14,14,'#ffe28a');}
  });
  const f=run.facilities;
  if(f.solar){px(ctx,sx+30,sy-18,54,12,'#123a6e');for(let i=0;i<5;i++)px(ctx,sx+34+i*11,sy-16,8,8,'#3fd8ff');px(ctx,sx+54,sy-6,4,6,'#c9d6e8');}
  if(f.antenna||run.signal.stage>0){px(ctx,sx+210,sy-30,3,30,'#c9d6e8');ctx.strokeStyle='#2fe8c8';ctx.beginPath();ctx.arc(sx+212,sy-32,12,Math.PI*1.15,Math.PI*1.85);ctx.stroke();px(ctx,sx+209,sy-36,6,6,run.signal.stage>=3?'#7dff8a':'#ff5a6e');}
  if(f.greenhouse){px(ctx,sx+96,sy-16,44,16,'rgba(47,232,200,.25)');for(let i=0;i<5;i++){px(ctx,sx+101+i*8,sy-10,3,8,'#2fae5f');px(ctx,sx+99+i*8,sy-13,7,4,'#7dff8a');}}
  if(f.shield){ctx.strokeStyle='rgba(63,216,255,.55)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(sx+sw/2,sy+sh/2,sw*.58,sh*.78,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
  if(f.wall){for(let i=0;i<9;i++)px(ctx,8+i*36,H-30,20,14,'#5a6f8a');for(let i=0;i<9;i++)px(ctx,12+i*36,H-36,12,6,'#8fa8c4');}
  if(f.purifier)px(ctx,sx+70,sy+58,12,14,'#3fd8ff');
  if(f.heater)px(ctx,sx+124,sy+58,12,14,'#ff7a59');
  if(f.filter)px(ctx,sx+178,sy+58,12,14,'#7dff8a');
  if(f.medbay)px(ctx,sx+132,sy+40,20,6,'#ffffff');
  // solo figure + drone
  const pl=run.player;
  if(pl.hp>0){
    const x=sx+96,y=sy+52;
    px(ctx,x,y-14,8,8,'#f2c79b');px(ctx,x-2,y-6,12,14,'#3fd8ff');px(ctx,x-1,y+8,4,8,'#223');px(ctx,x+6,y+8,4,8,'#223');
    if(pl.sick>0||pl.injury>0)px(ctx,x+10,y-16,4,4,'#ff5a6e');
  }
  if(run.equipped.drone){px(ctx,sx+150,sy+18,12,6,'#c9d6e8');px(ctx,sx+146,sy+14,4,3,'#3fd8ff');px(ctx,sx+162,sy+14,4,3,'#3fd8ff');px(ctx,sx+154,sy+24,4,3,'#ffe28a');}
  if(run.ship.hull<55){ctx.strokeStyle='#ff5a6e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx+40,sy+8);ctx.lineTo(sx+58,sy+30);ctx.lineTo(sx+48,sy+48);ctx.stroke();}
  if(run.weather==='嵐'){const rr=mulberry(run.day*77);for(let i=0;i<70;i++)px(ctx,rr()*W,rr()*H,2,7,'rgba(160,210,255,.7)');}
}
/* ---------- actions ---------- */
function afterAction(){
  if(G.run)updateBest();
  save(); render();
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'); if(!el||el.disabled)return;
  const act=el.dataset.act, run=G.run;
  if(act==='new'){
    if(run&&!run.ended&&!confirm('進行中のランを破棄して新規開始しますか？'))return;
    G.run=newRun(); G.screen='game'; G.modal=null; G.tab='action'; G.oldRunDiscarded=false; afterAction(); return;
  }
  if(act==='continue'){G.screen='game';render();return;}
  if(act==='title'){if(run&&run.ended){G.run=null;save();}G.screen='title';G.modal=null;render();return;}
  if(act==='help'){G.modal='help';render();return;}
  if(!run)return;
  if(act==='close-modal'){
    if(!run.popupSeen){run.popupSeen=true;log(run,'探索開始。'+run.planet.name+'での生存が始まる。','info');}
    G.modal=null; afterAction(); return;
  }
  if(act==='open-planet'){G.modal='planet';render();return;}
  if(act==='open-skills'){G.modal='skills';render();return;}
  if(act==='open-equipment'){G.modal='equipment';render();return;}
  if(act==='skill'){if(buySkill(run,el.dataset.id))afterAction();return;}
  if(act==='salvage'){if(takeSalvage(run,el.dataset.id))afterAction();return;}
  if(act==='tab'){G.tab=el.dataset.id;render();return;}
  if(act==='ration'){setRation(run,el.dataset.kind,el.dataset.level);save();render();return;}
  if(act==='simple'){if(simpleAction(run,el.dataset.id))afterAction();return;}
  if(act==='signal'){if(signalAction(run))afterAction();return;}
  if(act==='build'){if(buildFacility(run,el.dataset.id))afterAction();return;}
  if(act==='craft'){if(craftEquipment(run,el.dataset.id))afterAction();return;}
  if(act==='equip'){if(equipItem(run,el.dataset.id))afterAction();return;}
  if(act==='expedition'){if(startExpedition(run,el.dataset.id))afterAction();return;}
  if(act==='encounter'){if(resolveEncounter(run,+el.dataset.i))afterAction();return;}
  if(act==='loot'){toggleLoot(run,+el.dataset.i);save();render();return;}
  if(act==='deeper'){if(goDeeper(run))afterAction();return;}
  if(act==='confirm-loot'){if(confirmLoot(run))afterAction();return;}
  if(act==='event'){if(resolveEvent(run,+el.dataset.i))afterAction();return;}
  if(act==='return-home'){chooseReturn(run,false);afterAction();return;}
  if(act==='return-next'){chooseReturn(run,true);G.modal=null;G.tab='action';afterAction();return;}
});
if(typeof document!=='undefined'&&document.getElementById('app')){
  load(); render();
  if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js?v=4').catch(()=>{});
  }
}
if(typeof module!=='undefined'&&module.exports){
  module.exports={newRun,takeSalvage,setRation,simpleAction,buildFacility,signalAction,craftEquipment,equipItem,
    startExpedition,resolveEncounter,toggleLoot,goDeeper,confirmLoot,resolveEvent,resolveNight,chooseReturn,
    buySkill,scoreOf,autoPlay,genPlanet,effectiveTarget,carryCap,facilityCount,hasEquip,hasSkill,
    SKILLS,EVENTS,FACILITIES,EQUIPMENT,FACILITY_SLOTS};
}
