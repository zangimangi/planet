'use strict';
/* RETURN WINDOW v6 - イベント選択で生き延びる生存ローグライク */
const SAVE_KEY='return-window-v6';
const OLD_KEYS=['return-window-v5','return-window-v4','return-window-v3','return-window-v2','return-window-v1'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ---------- 惑星タイプ（12種） ---------- */
/* ranges: oxygen%, food, water, gravity, tempC, toxicity, radiation, storm */
const PLANET_TYPES=[
 {id:'jungle',name:'密林惑星',pal:{sky:'#06281c',sky2:'#0d4a30',ground:'#14532d',accent:'#4ade80',accent2:'#facc15'},
  oxy:[18,27],food:[50,80],water:[50,80],grav:[0.9,1.2],temp:[22,34],tox:[20,50],rad:[0,20],storm:[25,55],
  warn:'食料と水は豊富だが、病気と毒性植物が多い。医療と採集の知識が役立つ。'},
 {id:'desert',name:'砂漠惑星',pal:{sky:'#2a1608',sky2:'#7c3f12',ground:'#b45309',accent:'#fbbf24',accent2:'#f97316'},
  oxy:[16,24],food:[10,35],water:[5,25],grav:[0.8,1.1],temp:[32,48],tox:[5,25],rad:[20,50],storm:[20,50],
  warn:'水と食料が乏しく、昼は灼熱、夜は冷える。水の確保と体温管理が命綱。'},
 {id:'ice',name:'氷結惑星',pal:{sky:'#081a2e',sky2:'#164e7a',ground:'#bae6fd',accent:'#e0f2fe',accent2:'#38bdf8'},
  oxy:[15,23],food:[15,40],water:[40,70],grav:[0.9,1.3],temp:[-30,-8],tox:[0,15],rad:[5,30],storm:[30,65],
  warn:'極寒が体力と電力を削る。暖房の燃料と断熱がなければ長くは持たない。'},
 {id:'volcano',name:'火山惑星',pal:{sky:'#1a0505',sky2:'#571111',ground:'#292524',accent:'#f97316',accent2:'#ef4444'},
  oxy:[12,20],food:[15,38],water:[20,48],grav:[1.0,1.4],temp:[30,45],tox:[30,58],rad:[15,45],storm:[15,40],
  warn:'高温と有毒ガス、噴火の危険。遮蔽とろ過、そして早めの信号修理を。'},
 {id:'crystal',name:'結晶惑星',pal:{sky:'#160a2e',sky2:'#3b1470',ground:'#4c1d95',accent:'#c084fc',accent2:'#67e8f9'},
  oxy:[12,20],food:[20,45],water:[25,55],grav:[0.7,1.0],temp:[-5,18],tox:[10,35],rad:[25,60],storm:[10,35],
  warn:'結晶が信号を増幅する反面、放射線と鋭い地形が牙をむく。'},
 {id:'wetland',name:'湿地惑星',pal:{sky:'#0a2018',sky2:'#14532d',ground:'#365314',accent:'#a3e635',accent2:'#2dd4bf'},
  oxy:[18,26],food:[55,85],water:[70,95],grav:[0.9,1.15],temp:[18,30],tox:[30,60],rad:[0,15],storm:[35,65],
  warn:'水と食料は多いが、毒と病原菌も多い。浄水と医療が鍵になる。'},
 {id:'radiation',name:'放射線惑星',pal:{sky:'#141a05',sky2:'#3f4d0a',ground:'#3f3f1a',accent:'#bef264',accent2:'#facc15'},
  oxy:[14,22],food:[25,55],water:[30,60],grav:[0.9,1.2],temp:[5,25],tox:[20,45],rad:[65,95],storm:[15,45],
  warn:'放射線が常に降り注ぐ。遮蔽と医薬品なしでは体が持たない。'},
 {id:'ocean',name:'海洋惑星',pal:{sky:'#041c33',sky2:'#0b4a73',ground:'#0369a1',accent:'#38bdf8',accent2:'#fde68a'},
  oxy:[20,28],food:[30,60],water:[15,40],grav:[0.9,1.1],temp:[12,28],tox:[5,25],rad:[0,20],storm:[45,80],
  warn:'陸地はほぼなく、船と筏が拠点。海水は無限だが真水と食料は別問題。嵐と波に注意。'},
 {id:'gas',name:'ガス惑星',pal:{sky:'#241233',sky2:'#5b2a6e',ground:'#7e57a8',accent:'#e9d5ff',accent2:'#f9a8d4'},
  oxy:[10,18],food:[20,48],water:[25,55],grav:[0.5,0.8],temp:[-12,10],tox:[45,78],rad:[10,40],storm:[40,75],
  warn:'濃いガスに包まれた浮遊拠点。酸素は薄く毒性は高い。視界も悪く、嵐が頻繁に来る。'},
 {id:'rock',name:'岩石惑星',pal:{sky:'#101014',sky2:'#2e2e38',ground:'#57534e',accent:'#d6d3d1',accent2:'#fb923c'},
  oxy:[10,18],food:[10,30],water:[10,35],grav:[1.1,1.5],temp:[-10,22],tox:[5,25],rad:[20,50],storm:[10,35],
  warn:'岩と鉱物ばかりの星。物資は乏しいが、金属と部品には困らない。重力も強い。'},
 {id:'fungal',name:'菌類惑星',pal:{sky:'#160b24',sky2:'#3d1657',ground:'#4a2566',accent:'#f0abfc',accent2:'#5eead4'},
  oxy:[16,24],food:[60,90],water:[50,80],grav:[0.8,1.05],temp:[14,26],tox:[40,75],rad:[5,25],storm:[20,45],
  warn:'巨大な菌類が食料にも毒にもなる。胞子による幻覚と病気に注意。'},
 {id:'storm',name:'嵐惑星',pal:{sky:'#0a1226',sky2:'#1e3a5f',ground:'#334155',accent:'#93c5fd',accent2:'#fde047'},
  oxy:[18,26],food:[30,60],water:[45,75],grav:[0.9,1.2],temp:[2,20],tox:[10,30],rad:[10,35],storm:[70,95],
  warn:'嵐が日常の星。船体の補強と電力管理を怠ると一夜で崩れる。'},
];
const NAME_A=['ロギ','ケプラ','ヴェガ','ノクス','アストラ','ミラ','セレス','オルフェ','タリ','ゼノ','ルーメ','カイロ','セレス','アオ','シオン'];
const NAME_B=['ティ','オン','ア','イス','エラ','ウム','オス','イナ','エク','アラ','マーレ','ネフ'];

/* ---------- スキル（18種） ---------- */
const SKILLS=[
 {id:'engineering',name:'工学',desc:'「完全修理」等の選択肢が増え、修理の結果が良くなる'},
 {id:'foraging',name:'採集',desc:'毒のある植物も安全に食べられ、食料の入手量が増える'},
 {id:'medicine',name:'医療',desc:'病気・怪我イベントの被害が減り、回復量が増える'},
 {id:'signal',name:'信号',desc:'信号修理の進捗が増え、救助が早まる'},
 {id:'endurance',name:'耐久',desc:'食料・水の消費が減り、無理が利く'},
 {id:'scavenging',name:'漁り',desc:'残骸や遺跡から得る物資が増える'},
 {id:'insulation',name:'断熱',desc:'寒さ・暑さによる被害が減る'},
 {id:'filtration',name:'ろ過',desc:'酸素の消費と毒性の被害が減る'},
 {id:'cooking',name:'調理',desc:'食料の効果が上がり、保存が利く'},
 {id:'navigation',name:'探知',desc:'危険な選択の成功率が上がる'},
 {id:'mental',name:'精神',desc:'士気の低下が減り、孤独に強くなる'},
 {id:'power',name:'電力',desc:'電力の消費が減り、発電の結果が良くなる'},
 {id:'shielding',name:'遮蔽',desc:'放射線と嵐の被害が減る'},
 {id:'seamanship',name:'航海',desc:'海と波のイベントで有利になる'},
 {id:'climbing',name:'登攀',desc:'岩場・遺跡・高所のイベントで有利になる'},
 {id:'chemistry',name:'化学',desc:'浄水・解毒の選択肢が増える'},
 {id:'botany',name:'植物',desc:'密林・菌類・湿地のイベントで有利になる'},
 {id:'intuition',name:'直感',desc:'失敗しそうな選択を回避しやすくなる'},
];
const SKILL_NAME=Object.fromEntries(SKILLS.map(s=>[s.id,s.name]));
const KITS=[
 {id:'engineer',name:'技術者キット',desc:'電力と船体に余裕があり、工学Lv1で開始',skill:'engineering',stats:{power:85,hull:80}},
 {id:'forager',name:'採集者キット',desc:'食料と水が多く、採集Lv1で開始',skill:'foraging',stats:{food:8,water:7}},
 {id:'survivor',name:'救命士キット',desc:'医薬品を持ち、医療Lv1で開始。体力も高い',skill:'medicine',stats:{hp:115,med:3}},
];
const STAT_DEFS=[
 {id:'hp',name:'体力',max:120,color:'#f87171'},
 {id:'oxy',name:'酸素',max:100,color:'#67e8f9'},
 {id:'food',name:'食料',max:15,color:'#fbbf24'},
 {id:'water',name:'水',max:15,color:'#38bdf8'},
 {id:'power',name:'電力',max:100,color:'#fde047'},
 {id:'hull',name:'船体',max:100,color:'#cbd5e1'},
 {id:'morale',name:'士気',max:100,color:'#c084fc'},
];
const STAT_NAME=Object.fromEntries(STAT_DEFS.map(s=>[s.id,s.name]).concat([['med','医薬品'],['signal','信号'],['xp','経験値']]));
const SIGNAL_STAGES=['未着手','アンテナ修理','座標送信','救助船誘導','信号完成'];

/* ---------- イベント ---------- */
function C(label,eff,result,opts){return Object.assign({label,eff:eff||{},result},opts||{})}
function E(id,scene,title,text,tags,choices,cond){return{id,scene,title,text,tags:tags||[],choices,cond:cond||null}}
const EVENTS=[
/* --- 船内・設備 --- */
E('filter-clog','ship','酸素フィルターの詰まり','酸素フィルターが異星の塵で詰まり、警告音が鳴っている。',['ship','gas'],[
 C('無理に外して掃除する',{oxy:14,hp:-4,xp:2},'フィルターは通ったが、塵を吸って咳が止まらない。',{chance:.8,fail:{oxy:-8,hp:-8},failText:'外した拍子に塵が噴き出し、酸素が大きく減った。'}),
 C('電力を増やして回す',{oxy:10,power:-14},'電力と引き換えに、空気は澄んだ。'),
 C('今日は節約して寝る',{oxy:-10,morale:-4},'息苦しい夜だった。フィルターはまだ詰まっている。',{rest:true}),
 C('フィルターを分解して完全洗浄する',{oxy:24,xp:4},'新品同様になった。しばらく酸素の心配はない。',{skill:'filtration'})]),
E('hull-crack','ship','船体の亀裂','船体の外板に亀裂が走り、空気が少しずつ漏れている。',['ship'],[
 C('応急パッチを貼る',{hull:10,oxy:-4,xp:2},'漏れは止まった。ただし応急処置だ。',{after:{d:3,ev:'patch-fail'}}),
 C('外に出て溶接する',{hull:18,hp:-6,xp:3},'しっかり直った。外の環境は体に堪えた。',{chance:.75,fail:{hull:4,hp:-14},failText:'溶接中に足を滑らせ、怪我をした。亀裂も半分しか塞げなかった。',danger:true}),
 C('亀裂のある区画を封鎖する',{hull:4,morale:-6,oxy:4},'使える部屋は減ったが、漏れは止まった。'),
 C('構造材から完全修理する',{hull:30,xp:5},'新造時と変わらない強度に戻った。',{skill:'engineering'})]),
E('patch-fail','ship','応急パッチが剥がれた','数日前の応急パッチが剥がれ、空気が漏れ始めた。',['ship','chain'],[
 C('今度はしっかり溶接する',{hull:16,hp:-5,xp:3},'二度手間になったが、今度は大丈夫だ。'),
 C('物資で塞ぐ',{hull:10,food:-1},'保存食の容器を潰して塞いだ。腹は減るが命が先だ。'),
 C('封鎖して諦める',{hull:2,morale:-8,oxy:-6},'区画を一つ失った。船が少し狭くなった。')]),
E('power-drop','ship','電力の低下','蓄電池の電圧が下がっている。このままでは夜の暖房も照明も危ない。',['ship'],[
 C('太陽光パネルを掃除する',{power:20,xp:2},'塵を払うと発電量が戻った。'),
 C('不要な系統を切る',{power:8,morale:-6},'暗く静かな船内。電力は持つが気が滅入る。'),
 C('燃料を燃やして発電する',{power:26,hp:-3},'煙たいが、電力は十分に回復した。',{req:{fuel:1},eff2:{fuel:-1}}),
 C('回路を組み替えて効率化する',{power:24,xp:4},'同じ発電量で倍長く持つようになった。',{skill:'power'})]),
E('water-leak','ship','水タンクの漏れ','水タンクの継ぎ目から水が滴っている。',['ship'],[
 C('継ぎ目を締め直す',{water:1,xp:2},'漏れは止まった。失った分は少しだけだ。',{chance:.85,fail:{water:-2},failText:'締めすぎて継ぎ目が割れ、水が流れ出た。'}),
 C('漏れた水を容器に受ける',{water:2,morale:-3},'一滴も無駄にしない。生活は少し不便になった。'),
 C('放置する',{water:-2},'床に水たまりが広がっていく。',{rest:true})]),
E('food-spoil','ship','保存食の異変','保存食の一部が変色している。食べられるかどうか分からない。',['ship','jungle','wetland','fungal'],[
 C('匂いを嗅いで選別する',{food:1,xp:2},'大丈夫なものだけ残した。少し減ったが安全だ。',{chance:.8,fail:{hp:-10,food:-1},failText:'選別を誤り、腹を壊した。'}),
 C('全部捨てる',{food:-2,morale:-4},'安全第一。だが食料は減った。'),
 C('加熱して食べる',{food:2,hp:-3},'味は悪いが腹は膨れた。'),
 C('発酵させて保存食に作り替える',{food:3,xp:4},'むしろ長持ちする保存食になった。',{skill:'cooking'})]),
E('antenna','tower','アンテナの残骸','墜落時に折れたアンテナの残骸が、船の脇に転がっている。',['signal'],[
 C('アンテナを立て直す',{signal:22,power:-8,xp:4},'信号修理が進んだ。空へ向けて骨組みが伸びる。'),
 C('部品だけ回収する',{power:10,hull:6,xp:2},'使える部品を船の修理に回した。'),
 C('後回しにする',{morale:-3},'いつかやらなければ。だが今日ではない。',{rest:true}),
 C('結晶を共振体に組み込む',{signal:34,power:-6,xp:5},'信号が驚くほど強くなった。',{skill:'signal'})],r=>r.signal<100),
E('signal-test','tower','信号のテスト送信','修理した送信機でテスト送信ができる。電力はかなり食う。',['signal'],[
 C('フルパワーで送信する',{signal:26,power:-20,xp:4},'信号は宇宙へ飛んだ。返信はまだない。'),
 C('短いパルスだけ送る',{signal:12,power:-8,xp:2},'控えめな送信。確実に届いたはずだ。'),
 C('電力を温存する',{power:6},'送信は後回し。電力は守られた。',{rest:true})],r=>r.signal>=20&&r.signal<100),
E('signal-reply','tower','かすかな返信','ノイズの向こうから、規則的な信号が返ってきた。救助船かもしれない。',['signal'],[
 C('座標を繰り返し送信する',{signal:30,power:-16,morale:12,xp:5},'返信が強くなった。確かに誰かが聞いている。'),
 C('音声メッセージを録る',{signal:18,morale:8,xp:3},'自分の声を宇宙へ送った。少し救われた気がする。'),
 C('罠かもしれないと様子を見る',{morale:-5,xp:2},'信号はやがて途絶えた。あれは何だったのか。',{after:{d:4,ev:'signal-truth'}})],r=>r.signal>=45&&r.signal<100),
E('signal-truth','tower','信号の正体','あの規則的な信号が再び届いた。解析すると、救助船の自動応答だった。',['signal','chain'],[
 C('応答に合わせて送信する',{signal:26,power:-10,morale:10,xp:4},'自動応答が座標を受理した。救助は近い。'),
 C('記録だけ残す',{morale:4,xp:3},'希望はある。だが送信の好機を逃した。')]),
E('beacon-parts','ruin','信号部品の発見','遺跡の奥に、使えそうな信号部品が眠っている。',['signal','ruin','rock','crystal'],[
 C('慎重に取り外す',{signal:20,xp:4},'部品は無事だった。信号修理が大きく進む。'),
 C('急いで引き抜く',{signal:14,hp:-8,xp:3},'部品は取れたが、崩れた瓦礫で怪我をした。',{danger:true,chance:.7,fail:{hp:-16},failText:'瓦礫が崩れ、部品も埋もれてしまった。'}),
 C('場所だけ記録して帰る',{morale:3,xp:2},'また来ればいい。今日は無理をしない。')]),
/* --- 食料・水・採集 --- */
E('fruit-tree','forest','実のなる木','色鮮やかな実を付けた異星の木を見つけた。食べられるかは分からない。',['food','jungle','fungal','wetland'],[
 C('少しだけ食べて様子を見る',{food:2,xp:3},'甘くて美味い。安全な実だ。',{chance:.75,fail:{hp:-12,morale:-5},failText:'強い毒だった。しばらく動けなかった。',danger:true}),
 C('持ち帰って加熱する',{food:2,xp:2},'加熱すれば安全だった。保存もできる。'),
 C('手を出さない',{morale:-2},'腹は減るが、毒のリスクは避けた。',{rest:true}),
 C('毒の有無を見分けて収穫する',{food:4,xp:4},'安全な実だけを大量に収穫した。',{skill:'foraging'})]),
E('spring','camp','澄んだ泉','岩陰に澄んだ泉が湧いている。',['water','jungle','wetland','rock','crystal'],[
 C('水筒いっぱいに汲む',{water:4,xp:2},'冷たくて美味い水だ。'),
 C('その場でがぶ飲みする',{water:2,hp:6,morale:5},'生き返る心地がした。'),
 C('水質を調べてから汲む',{water:3,xp:3},'安全を確認して汲んだ。少し時間はかかった。')]),
E('muddy-water','camp','濁った水たまり','濁った水たまりがある。飲めば腹を壊すかもしれない。',['water','desert','wetland','gas'],[
 C('布で濾して飲む',{water:3,xp:2},'なんとか飲めた。'),
 C('そのまま飲む',{water:3,hp:-6},'腹がゴロゴロするが、水分は補給できた。',{chance:.7,fail:{hp:-14,water:1},failText:'ひどい下痢になった。水分はむしろ失われた。',danger:true}),
 C('我慢して先へ進む',{water:-1,morale:-4},'喉は渇くが、安全を選んだ。'),
 C('薬品で浄水する',{water:5,xp:4},'完全に安全な水になった。',{skill:'chemistry'})]),
E('hunt-trap','forest','罠にかかった小動物','仕掛けた罠に小さな異星生物がかかっている。怯えた目でこちらを見ている。',['food','jungle','wetland','fungal','rock'],[
 C('食料にする',{food:3,morale:-6,xp:2},'命をいただいた。腹は膨れたが、気分は重い。',{after:{d:4,ev:'creature-gift2'},flag:'spared-creature-off'}),
 C('逃がしてやる',{morale:8,xp:3},'生物は森へ消えた。何か良いことがあるかもしれない。',{flag:'spared-creature',after:{d:3,ev:'creature-gift'}}),
 C('観察して記録する',{xp:5,morale:4},'生態の記録が取れた。知識は力だ。')]),
E('creature-gift','forest','生物の恩返し','あの小動物が、木の実を咥えて船の前に現れた。',['food','chain'],[
 C('木の実を受け取る',{food:3,morale:10,xp:3},'恩返しだった。心が温かくなった。',{}),
 C('そっと見守る',{morale:12,xp:3},'生物は実を置いて去った。孤独が少し和らいだ。')],r=>!!r.flags['spared-creature']),
E('creature-gift2','forest','生物の群れ','罠の生物の仲間らしき群れが、遠くからこちらを警戒している。',['chain'],[
 C('食料を置いて離れる',{food:-1,morale:5},'群れは食料を咥えて去った。敵意は消えたようだ。'),
 C('追い払う',{morale:-4,hp:-3},'石を投げて追い払った。後味が悪い。')],r=>!!r.flags['spared-creature-off']),
E('mushroom','forest','光るキノコ','淡く光るキノコが群生している。食料にも薬にもなりそうだ。',['food','fungal','jungle','wetland','crystal'],[
 C('収穫して食べる',{food:3,xp:3},'不思議な味だが、腹は膨れた。',{chance:.8,fail:{hp:-8,morale:6},failText:'幻覚を見た。美しかったが、半日を失った。'}),
 C('薬として持ち帰る',{med:2,xp:3},'薬効のある成分を抽出できそうだ。'),
 C('胞子を避けて通り過ぎる',{morale:-2},'安全を選んだ。'),
 C('種類を見分けて大量収穫する',{food:4,med:1,xp:4},'食用と薬用を完璧に見分けた。',{skill:'botany'})]),
E('desert-oasis','desert','蜃気楼かオアシスか','遠くに水面のような光が見える。蜃気楼かもしれない。',['water','desert','rock'],[
 C('信じて歩く',{water:4,hp:-5,xp:3},'本物のオアシスだった。水を補給できた。',{chance:.65,fail:{hp:-10,water:-2,morale:-8},failText:'蜃気楼だった。体力と水を無駄にした。',danger:true}),
 C('無視して船に戻る',{morale:-3},'幻に惑わされなかった。だが喉は渇く。'),
 C('地形から水脈を読む',{water:4,xp:4},'読み通り、水脈に当たった。',{skill:'navigation'})]),
E('ice-melt','snow','氷を溶かす','周囲は氷ばかり。溶かせば水になるが、燃料が要る。',['water','ice'],[
 C('燃料で氷を溶かす',{water:4,power:-10},'たっぷりの水が得られた。電力は減った。'),
 C('体温で少しずつ溶かす',{water:2,hp:-6},'手がかじかんだが、水は得られた。'),
 C('雪をそのまま食べる',{water:1,hp:-4,morale:-3},'体が冷えた。あまり効率は良くない。')]),
E('fish','sea','魚群の影','筏の周りに魚の群れが集まっている。',['food','ocean'],[
 C('網で捕る',{food:4,xp:3},'大漁だ。しばらく食料に困らない。',{chance:.8,fail:{food:1,hp:-4},failText:'網が破れ、少ししか捕れなかった。'}),
 C('釣り糸を垂らす',{food:2,morale:6,xp:2},'のんびり釣れた。心も休まった。'),
 C('見送る',{morale:-2},'魚群は去っていった。',{rest:true}),
 C('潮の流れを読んで一網打尽にする',{food:6,xp:4},'船倉いっぱいの魚だ。',{skill:'seamanship'})]),
E('desalination','sea','真水の確保','海水は無限にある。だが飲める水は残り少ない。',['water','ocean'],[
 C('蒸留装置を回す',{water:4,power:-12,xp:3},'真水が得られた。電力はかなり使った。'),
 C('雨水を溜める工夫をする',{water:2,xp:2},'帆布で雨水を集めた。少しずつ増える。'),
 C('海水を少しずつ飲む',{water:1,hp:-8,morale:-5},'喉はさらに渇いた。やはり無理だ。',{danger:true}),
 C('膜フィルターを自作する',{water:5,power:-4,xp:4},'効率よく真水化できるようになった。',{skill:'chemistry'})]),
E('seaweed','sea','海藻の漂着','食用になりそうな海藻が筏に絡まっている。',['food','ocean','wetland'],[
 C('干して保存食にする',{food:3,xp:3},'保存の利く食料になった。'),
 C('そのまま食べる',{food:2,hp:-2},'磯の味がした。腹は膨れた。'),
 C('捨てる',{morale:-2},'得体の知れないものは避けた。')]),
E('gas-berries','forest','浮遊する実','ガスの中を、風船のような実が漂っている。',['food','gas'],[
 C('網で捕まえる',{food:3,xp:3},'中は甘い果汁だった。',{chance:.75,fail:{hp:-8,oxy:-8},failText:'実が破裂し、刺激性のガスを浴びた。',danger:true}),
 C('ガスを集めて燃料にする',{power:16,xp:3},'可燃ガスだった。発電に使える。'),
 C('眺めるだけにする',{morale:4},'幻想的な光景だった。',{rest:true})]),
E('oxygen-plant','forest','酸素を出す植物','大きな葉の植物が、周囲の空気を澄ませている。',['oxy','jungle','fungal','wetland','gas'],[
 C('葉陰で深呼吸する',{oxy:20,morale:6,xp:2},'肺いっぱいに澄んだ空気が入った。'),
 C('苗を船に持ち帰る',{oxy:12,xp:4},'船内の酸素が少しずつ増えるようになった。',{flag:'oxy-plant'}),
 C('葉を食料にする',{food:2,oxy:6},'苦いが食べられた。')]),
E('crystal-oxygen','crystal','酸素結晶','結晶の内部に酸素が封じ込められているらしい。',['oxy','crystal','rock','gas'],[
 C('結晶を割って酸素を得る',{oxy:22,xp:3},'澄んだ酸素が噴き出した。',{chance:.85,fail:{hp:-8,oxy:6},failText:'破片で手を切った。酸素は少しだけ得られた。'}),
 C('結晶を信号部品に使う',{signal:16,xp:4},'共振体として優秀だ。'),
 C('持ち帰って解析する',{xp:6,oxy:8},'結晶の性質が分かった。知識が増えた。')]),
/* --- 環境・天候 --- */
E('storm-coming','storm','嵐の接近','空が暗くなり、風が強まってきた。嵐が来る。',['storm','ocean','gas','ice','wetland'],[
 C('船体を補強して耐える',{hull:-6,power:-8,xp:3},'嵐は過ぎた。被害は最小限だ。'),
 C('物資を守ることに集中する',{hull:-14,food:1,water:1},'船体は傷んだが、物資は守れた。'),
 C('嵐の前に遠出する',{food:3,water:2,hp:-10},'物資は得たが、嵐に巻き込まれて傷だらけだ。',{danger:true,chance:.6,fail:{hp:-20,morale:-8},failText:'嵐に叩きのめされ、何も得られずに帰った。'}),
 C('遮蔽板を展開する',{hull:-2,xp:4},'嵐はほぼ無害に過ぎ去った。',{skill:'shielding'})]),
E('cold-wave','snow','寒波','気温が急降下している。今夜は凍えるだろう。',['cold','ice','rock','gas'],[
 C('暖房を最大にする',{power:-18,morale:4},'暖かく眠れた。電力は大きく減った。'),
 C('毛布にくるまって耐える',{hp:-8,morale:-6},'震えながら夜を越した。'),
 C('焚き火を焚く',{hp:-2,morale:8,food:-1},'火の温もりが心まで温めた。保存食を少し燃やした。'),
 C('断熱材を船体に張る',{hp:2,xp:4},'寒さが和らいだ。今後も効くだろう。',{skill:'insulation',flag:'insulated'})]),
E('heat-wave','desert','熱波','灼熱の風が吹き付け、水分が奪われていく。',['heat','desert','volcano'],[
 C('日陰で休む',{water:-1,morale:-3},'やり過ごした。水は少し減った。',{rest:true}),
 C('水をかぶって冷やす',{water:-2,hp:6,morale:5},'体は楽になった。水は貴重だが仕方ない。'),
 C('無理に作業を続ける',{hp:-12,signal:10,xp:3},'信号修理は進んだが、熱中症寸前だ。',{danger:true}),
 C('冷却ベストを自作する',{hp:4,xp:4},'暑さがかなり楽になった。',{skill:'insulation'})]),
E('toxic-fog','camp','毒性霧','黄色い霧が漂ってきた。吸えば体に悪い。',['tox','gas','wetland','fungal','volcano'],[
 C('船内にこもる',{oxy:-8,morale:-5},'霧が晴れるまで耐えた。'),
 C('マスクをして外で作業する',{hp:-6,food:2,xp:3},'物資は得たが、喉が痛い。',{chance:.75,fail:{hp:-16},failText:'マスクがずれ、毒霧を吸ってしまった。'}),
 C('霧の成分を採取する',{xp:6,hp:-3},'貴重なデータが得られた。'),
 C('フィルター付きマスクを改良する',{oxy:10,xp:4},'霧の中でも平気になった。',{skill:'filtration'})]),
E('radiation-flare','crystal','放射線フレア','放射線量が急上昇している。遮蔽が必要だ。',['rad','radiation','crystal','rock'],[
 C('船体の奥に隠れる',{morale:-6,hp:-3},'フレアは過ぎた。少し被曝したかもしれない。'),
 C('医薬品を予防投与する',{hp:2,xp:2},'被害は抑えられた。',{req:{med:1},eff2:{med:-1}}),
 C('気にせず作業する',{hp:-16,signal:12,xp:3},'信号は進んだが、体が重い。',{danger:true}),
 C('遮蔽シールドを展開する',{hp:2,xp:4},'放射線はほぼ遮断できた。',{skill:'shielding'})]),
E('quake','rock','地震','地面が大きく揺れた。船が傾いている。',['rock','volcano','crystal'],[
 C('船を固定し直す',{hull:-8,xp:3},'傾きは直った。被害は軽微だ。'),
 C('物資の散乱を片付ける',{food:-1,water:-1,morale:-4},'いくつか物資が壊れた。'),
 C('揺れの原因を調べる',{xp:6,hp:-5},'地殻活動のデータが得られた。危険も伴った。')]),
E('eruption','volcano','噴火の予兆','山が唸り、灰が降り始めた。',['volcano'],[
 C('船を灰から守る',{hull:-6,power:-6,xp:3},'灰は払えた。船は無事だ。'),
 C('温泉で体を休める',{hp:14,morale:8,water:-1},'火山の恵みで回復した。'),
 C('噴火口に近づく',{xp:8,hp:-14,signal:8},'貴重な鉱物とデータ。だが危険すぎた。',{danger:true,chance:.6,fail:{hp:-24},failText:'噴石に当たって大怪我をした。'})]),
E('big-wave','sea','大波','うねりが大きくなり、筏が大きく揺れている。',['ocean'],[
 C('帆を畳んで波に乗る',{hull:-8,xp:3},'なんとか乗り切った。'),
 C('物資をロープで固定する',{hull:-14,morale:-4},'船体は傷んだが物資は無事だ。'),
 C('波に乗って遠くへ進む',{signal:14,hp:-8,xp:4},'信号塔のある島に近づいた。だが体はボロボロだ。',{danger:true,chance:.65,fail:{hp:-18,food:-2},failText:'波に翻弄され、物資を流された。'}),
 C('波の周期を読んで操船する',{hull:-2,signal:10,xp:4},'見事に波を乗りこなした。',{skill:'seamanship'})]),
E('gas-storm','gas','ガスの嵐','ガスの渦が浮遊拠点を揺らしている。視界はほぼゼロだ。',['gas'],[
 C('アンカーを下ろして耐える',{hull:-8,oxy:-6,xp:3},'嵐は過ぎた。拠点は無事だ。'),
 C('渦に乗って移動する',{signal:16,hp:-10,oxy:-10},'信号の届く場所に近づいた。だが危険だった。',{danger:true,chance:.6,fail:{hp:-18,hull:-14},failText:'渦に揉まれ、拠点が大きく傷んだ。'}),
 C('ガスを採取して燃料にする',{power:20,xp:4},'嵐のガスは高濃度の燃料だった。')]),
E('spore-cloud','forest','胞子の雲','菌類の胞子が雲のように漂っている。',['fungal','jungle','wetland'],[
 C('息を止めて通り抜ける',{hp:-4,xp:2},'なんとか抜けた。目が痒い。'),
 C('胞子を集めて培養する',{food:3,xp:4},'食用菌の培養に成功した。',{chance:.7,fail:{hp:-12,morale:8},failText:'幻覚性の胞子だった。奇妙な夢を見た。'}),
 C('遠回りする',{morale:-3,water:-1},'時間と水を失ったが安全だった。'),
 C('胞子の種類を見分ける',{food:4,med:1,xp:4},'食用と薬用を選り分けた。',{skill:'botany'})]),
/* --- 探索・遺跡・残骸 --- */
E('wreck','ruin','別の残骸','自分とは別の、古い宇宙船の残骸を見つけた。',['explore','rock','desert','ocean','gas'],[
 C('内部を漁る',{food:2,water:2,med:1,xp:4},'保存食と医薬品が残っていた。',{chance:.8,fail:{hp:-12},failText:'崩れた天井に挟まれ、怪我をした。'}),
 C('航行記録を調べる',{xp:7,morale:5},'この星の記録が残っていた。知識が増えた。'),
 C('信号部品を探す',{signal:18,xp:4},'使える送信部品があった。'),
 C('徹底的に漁り尽くす',{food:3,water:3,med:2,power:14,xp:5},'残らず回収した。',{skill:'scavenging'})]),
E('ruin-door','ruin','古代遺跡の扉','石造りの扉に、未知の文字が刻まれている。',['explore','crystal','rock','jungle'],[
 C('扉をこじ開ける',{xp:6,signal:12,hp:-6},'中には古代の装置があった。信号に応用できる。',{chance:.7,fail:{hp:-16},failText:'罠が作動し、怪我をした。',danger:true}),
 C('文字を解読する',{xp:8,morale:6},'この星の文明の記録だった。胸が熱くなった。'),
 C('引き返す',{morale:-2},'危険は冒さなかった。',{rest:true}),
 C('壁を登って上から入る',{xp:7,food:2,signal:10},'罠を避けて宝物庫に入れた。',{skill:'climbing'})]),
E('cave','cave','洞窟の入口','涼しい風が吹き出す洞窟がある。中は暗い。',['explore','rock','crystal','ice'],[
 C('奥まで探検する',{water:3,med:1,xp:5},'地下水と薬草があった。',{chance:.75,fail:{hp:-14,morale:-6},failText:'迷って半日彷徨い、傷だらけで戻った。',danger:true}),
 C('入口付近だけ調べる',{water:2,xp:3},'安全に水を確保できた。'),
 C('入らない',{morale:-2},'暗闇は避けた。',{rest:true})]),
E('signal-tower-ruin','tower','朽ちた信号塔','古代の信号塔が立っている。まだ使えるかもしれない。',['signal','explore'],[
 C('塔を修理して使う',{signal:28,power:-12,xp:5},'古代の塔が再び信号を放ち始めた。',{chance:.8,fail:{signal:8,hp:-10},failText:'修理中に感電した。進捗は少しだけだ。'}),
 C('部品だけ外す',{signal:16,xp:3},'確実に使える部品を確保した。'),
 C('塔の上から景色を見る',{morale:10,xp:3},'この星の全景が見えた。生き延びる意欲が湧いた。')]),
E('strange-light','camp','遠くの光','夜、遠くで光が明滅している。誰かいるのか。',['explore'],[
 C('調べに行く',{xp:6,morale:4,hp:-5},'発光生物の群れだった。美しく、少し寂しかった。',{chance:.7,fail:{hp:-14,morale:-8},failText:'暗闇で転倒し、怪我をして戻った。',danger:true}),
 C('信号を送る',{signal:10,power:-8,morale:4},'光は応答しなかった。だが信号は強くなった。'),
 C('無視して寝る',{morale:-4,hp:6},'体は休まった。光の正体は分からないまま。',{rest:true,after:{d:3,ev:'light-truth'}})]),
E('light-truth','camp','光の正体','あの光が近づいてきた。救助船の探査ドローンだった。',['chain','signal'],[
 C('ドローンに座標を渡す',{signal:30,morale:14,xp:5},'ドローンは空へ帰っていった。救助は確実に近い。'),
 C('ドローンを捕まえて部品にする',{signal:14,power:16,morale:-4},'部品は得たが、救助の手がかりを一つ失った。')]),
E('abandoned-camp','camp','放棄されたキャンプ','誰かが使っていたキャンプ跡がある。',['explore','desert','ice','jungle'],[
 C('物資を漁る',{food:2,water:2,power:10,xp:3},'使える物資が残っていた。'),
 C('日誌を読む',{xp:6,morale:-4},'先人の記録。最後のページは途中で途切れていた。',{after:{d:4,ev:'camp-diary'}}),
 C('そのまま休む',{hp:10,morale:4},'シェルターで体を休めた。',{rest:true})]),
E('camp-diary','camp','日誌の続き','日誌の隠しページを見つけた。先人は救助されたらしい。',['chain'],[
 C('救助地点の情報を得る',{signal:22,morale:12,xp:5},'救助船が来る場所と条件が分かった。'),
 C('先人の工夫を学ぶ',{xp:7,food:2},'生存の知恵が詰まっていた。')]),
/* --- 体調・精神 --- */
E('sick','ship','体調不良','熱っぽく、体がだるい。病気かもしれない。',['health','jungle','wetland','fungal'],[
 C('医薬品を飲んで寝る',{hp:12,morale:3},'薬が効いた。熱は下がった。',{req:{med:1},eff2:{med:-1}}),
 C('水を飲んで耐える',{hp:-6,water:-1},'なんとか持ち直したが、体力は削れた。',{chance:.7,fail:{hp:-18},failText:'高熱で一日寝込んだ。'}),
 C('無理に作業する',{hp:-14,signal:10,xp:3},'信号は進んだが、体は限界に近い。',{danger:true}),
 C('症状から的確に処置する',{hp:16,xp:4},'最小限の薬で完治した。',{skill:'medicine'})]),
E('injury','camp','怪我','作業中に足を切ってしまった。血が止まらない。',['health'],[
 C('応急処置をする',{hp:-4,xp:3},'止血できた。しばらく安静が必要だ。'),
 C('医薬品で治療する',{hp:8},'傷はきれいに塞がった。',{req:{med:1},eff2:{med:-1}}),
 C('布を巻いて作業を続ける',{hp:-12,signal:8},'信号は進んだが、傷が悪化した。',{danger:true})]),
E('loneliness','ship','孤独な夜','誰とも話していない日々が続く。静寂が重い。',['mental'],[
 C('日誌に思いを書く',{morale:10,xp:3},'書くことで心が整理できた。'),
 C('地球の音楽を聴く',{morale:12,power:-6},'懐かしい旋律に涙が出た。明日も頑張れる。'),
 C('ひたすら寝る',{morale:-6,hp:8},'体は休まったが、心は晴れない。',{rest:true}),
 C('瞑想して心を整える',{morale:16,xp:3},'静寂が味方になった。',{skill:'mental'})]),
E('dream','ship','地球の夢','地球の夢を見た。目覚めると、異星の空が広がっていた。',['mental'],[
 C('夢を糧に作業する',{morale:8,signal:10,xp:3},'帰る理由を思い出した。手が進む。'),
 C('しばらくぼんやりする',{morale:-4,hp:5},'現実に戻るのに時間がかかった。',{rest:true})]),
E('hallucination','forest','幻覚','疲労のせいか、人の声が聞こえる気がする。',['mental','fungal','gas'],[
 C('声のする方へ行く',{hp:-8,morale:-8,xp:3},'誰もいなかった。疲れている証拠だ。',{danger:true}),
 C('休んで頭を冷やす',{hp:8,morale:4,water:-1},'幻覚は消えた。休息は大事だ。',{rest:true}),
 C('記録して分析する',{xp:6,morale:2},'胞子と疲労の影響らしい。知識になった。')]),
E('good-sleep','ship','よく眠れた','久しぶりにぐっすり眠れた。体が軽い。',['health'],[
 C('朝から作業に励む',{signal:12,xp:3,morale:6},'効率よく信号修理が進んだ。'),
 C('物資の整理をする',{food:1,water:1,xp:2},'忘れていた保存食が見つかった。'),
 C('二度寝する',{hp:12,morale:6},'贅沢な朝だった。',{rest:true})]),
/* --- 惑星別 --- */
E('sandstorm','desert','砂嵐','砂の壁が迫ってくる。視界が奪われる。',['desert'],[
 C('船にこもって耐える',{hull:-8,morale:-5},'砂嵐は過ぎた。船は砂まみれだ。'),
 C('砂に埋もれた物資を掘る',{food:2,power:10,hp:-6},'嵐が運んできた物資があった。'),
 C('水の確保を優先する',{water:3,hp:-5},'砂嵐の中、水源まで辿り着いた。')]),
E('blizzard','snow','吹雪','吹雪で一寸先も見えない。船に戻れるか。',['ice'],[
 C('ロープを伝って戻る',{hp:-6,xp:3},'なんとか帰還した。手足が凍えている。'),
 C('雪洞を掘って凌ぐ',{hp:-3,morale:-4,xp:4},'雪洞は意外と暖かかった。'),
 C('吹雪の中を進む',{hp:-16,food:3},'食料は得たが、凍傷寸前だ。',{danger:true,chance:.6,fail:{hp:-24},failText:'吹雪に巻かれ、意識を失いかけた。'})]),
E('lava-flow','volcano','溶岩流','溶岩がゆっくりと迫っている。船の位置が危ない。',['volcano'],[
 C('溝を掘って逸らす',{hull:-5,hp:-8,xp:4},'溶岩は逸れた。重労働だった。'),
 C('物資を高台へ運ぶ',{food:-1,water:-1,morale:-5},'一部物資を失ったが、船は無事だ。'),
 C('溶岩の熱で発電する',{power:26,hp:-6,xp:4},'地熱発電に成功した。電力は潤沢だ。')]),
E('crystal-resonance','crystal','結晶の共鳴','結晶群が信号に共鳴して光っている。',['crystal'],[
 C('共鳴を利用して送信する',{signal:30,power:-8,xp:5},'信号が何倍にも増幅された。'),
 C('結晶を採掘する',{power:14,xp:3,hp:-4},'エネルギー結晶が得られた。'),
 C('共鳴音に耳を澄ます',{morale:12,xp:4},'美しい音色だった。心が洗われた。')]),
E('swamp-gas','camp','湿地のガス','湿地から可燃ガスが噴き出している。',['wetland'],[
 C('ガスを集めて燃料にする',{power:22,xp:4},'上質な燃料になった。'),
 C('火気厳禁で通り過ぎる',{morale:-3},'安全に抜けた。'),
 C('ガスで調理する',{food:3,morale:6,xp:3},'温かい食事が作れた。')]),
E('rad-rain','storm','放射性雨','放射性物質を含んだ雨が降り始めた。',['radiation'],[
 C('船内で雨をやり過ごす',{morale:-5,oxy:-4},'雨は止んだ。外は汚染されている。'),
 C('雨水を遮蔽して集める',{water:3,hp:-6},'水は得たが、少し被曝した。'),
 C('除染装置を組み立てる',{water:4,xp:5},'安全な水が得られるようになった。',{skill:'shielding'})]),
E('kelp-forest','sea','海藻の森','筏の下に海藻の森が広がっている。',['ocean'],[
 C('潜って収穫する',{food:4,hp:-6,xp:4},'大量の海藻と貝が得られた。',{chance:.75,fail:{hp:-14,oxy:-14},failText:'海藻に絡まり、危うく溺れかけた。',danger:true}),
 C('釣り針を落とす',{food:2,morale:5},'魚が釣れた。穏やかな時間だった。'),
 C('海藻を筏の補強に使う',{hull:14,xp:3},'筏が丈夫になった。')]),
E('floating-island','gas','浮遊島','ガスの海に浮かぶ小さな島が近づいてきた。',['gas'],[
 C('島に乗り移って探索する',{food:3,water:2,xp:5},'島には植物と水があった。',{chance:.75,fail:{hp:-14,oxy:-10},failText:'島が崩れ、ガスの中に落ちかけた。',danger:true}),
 C('ロープで固定して物資を取る',{food:2,xp:3},'安全に物資を確保した。'),
 C('島に拠点を移す計画を立てる',{morale:8,xp:4},'希望が見えた。だが実行はまだ先だ。')]),
E('rockfall','rock','落石','崖から岩が崩れ落ちてきた。',['rock','crystal','volcano'],[
 C('物陰に隠れる',{hp:-4,xp:2},'かすり傷で済んだ。'),
 C('船を守る',{hull:-12,hp:-6},'船は守れたが、体が痛い。'),
 C('崩れた岩から鉱物を取る',{power:12,signal:8,xp:4},'貴重な鉱物が露出していた。')]),
E('fungal-giant','forest','巨大菌類','家ほどもある巨大なキノコが聳えている。',['fungal'],[
 C('内部を住処にする',{morale:10,hp:8,xp:4},'暖かく安全な住処になった。'),
 C('傘の部分を食料にする',{food:5,xp:3},'しばらく食料に困らない。',{chance:.8,fail:{hp:-12},failText:'毒のある部分を食べてしまった。'}),
 C('胞子を信号に使う実験をする',{signal:14,xp:5},'胞子が電波を反射した。面白い発見だ。')]),
E('jungle-beast','forest','獣の気配','茂みの向こうで何かが動いている。大きな生物の気配だ。',['jungle','wetland','fungal'],[
 C('静かに離れる',{morale:-3,xp:2},'生物は去った。心臓が跳ねている。'),
 C('食料を置いて様子を見る',{food:-1,morale:5,xp:3},'生物は食料を咥えて消えた。敵意はなさそうだ。',{after:{d:3,ev:'beast-return'},flag:'fed-beast'}),
 C('音を立てて追い払う',{hp:-6,morale:2},'生物は逃げたが、こちらも消耗した。',{chance:.7,fail:{hp:-18},failText:'生物が突進してきて、吹き飛ばされた。',danger:true})]),
E('beast-return','forest','獣の再訪','あの生物が、果実を咥えて戻ってきた。',['chain'],[
 C('果実を受け取る',{food:4,morale:12,xp:3},'信頼関係が築けたようだ。'),
 C('一緒に森を歩く',{food:3,water:2,xp:5,morale:10},'生物が水場と果樹を案内してくれた。')],r=>!!r.flags['fed-beast']),
E('thin-air','camp','薄い空気','今日は特に空気が薄く感じる。頭が痛い。',['gas','rock','volcano','crystal'],[
 C('酸素を節約して休む',{oxy:-4,hp:6},'やり過ごした。',{rest:true}),
 C('酸素ボンベを使う',{oxy:18},'呼吸が楽になった。',{req:{oxyTank:1},eff2:{oxyTank:-1}}),
 C('無理に作業する',{oxy:-14,hp:-8,signal:10},'信号は進んだが、頭痛がひどい。',{danger:true})]),
E('solar-flare','storm','太陽フレア','強烈な太陽フレアが通信と電力を乱している。',['storm','radiation','desert'],[
 C('電子機器を守る',{power:-10,xp:3},'被害は最小限に抑えられた。'),
 C('フレアのエネルギーで充電する',{power:30,hp:-6,xp:4},'蓄電池が満タンになった。体は少し焼けた。',{chance:.7,fail:{power:-16,hull:-10},failText:'過充電で回路が焼けた。',danger:true}),
 C('信号をフレアに乗せる',{signal:24,power:-6,xp:5},'信号が遠くまで届いた。')]),
/* --- 日常・補給 --- */
E('ration-choice','ship','食料の配分','食料の残りを見ながら、今日の食事を考える。',['daily'],[
 C('しっかり食べる',{food:-1,hp:10,morale:8},'腹が膨れ、力が湧いた。'),
 C('半分だけ食べる',{hp:3,morale:-3},'節約できた。少し物足りない。'),
 C('食べずに我慢する',{hp:-6,morale:-8},'腹が鳴る。集中できない。',{rest:true}),
 C('保存食を工夫して増やす',{food:1,hp:6,morale:6,xp:3},'少量で満足できる食事になった。',{skill:'cooking'})]),
E('water-choice','ship','水の配分','水の残量を確認する。今日はどう使うか。',['daily'],[
 C('たっぷり飲む',{water:-1,hp:8,morale:6},'喉の渇きが癒えた。'),
 C('少しずつ飲む',{hp:2,morale:-2},'節約できた。'),
 C('体を洗う',{water:-1,morale:12,hp:3},'久しぶりにさっぱりした。心が軽い。')]),
E('exercise','ship','体を動かす','狭い船内でも、体を動かすことはできる。',['daily'],[
 C('筋トレをする',{hp:8,morale:6,food:-1},'体が引き締まった。腹は減った。'),
 C('ストレッチをする',{hp:5,morale:5},'体がほぐれた。'),
 C('何もしない',{morale:-4},'体が鈍っていく気がする。',{rest:true})]),
E('maintenance','ship','定期点検','船の各部を点検する時間だ。',['daily','ship'],[
 C('徹底的に点検する',{hull:8,power:6,xp:3},'小さな不具合をいくつか直した。'),
 C('気になる所だけ見る',{hull:4,xp:2},'大きな問題はなさそうだ。'),
 C('点検をサボる',{morale:3},'楽だった。だが不安が残る。',{rest:true,after:{d:3,ev:'breakdown'}})]),
E('breakdown','ship','故障','点検をサボった箇所が故障した。',['chain','ship'],[
 C('慌てて修理する',{hull:-6,power:-10,xp:3},'なんとか直った。代償は大きかった。'),
 C('応急処置で凌ぐ',{hull:-10,oxy:-8},'凌いだが、船は確実に傷んでいる。')]),
E('supply-cache','camp','物資の隠し場所','岩陰に、誰かが隠した物資を見つけた。',['explore'],[
 C('ありがたくいただく',{food:2,water:2,med:1,xp:3},'先人の置き土産だ。助かった。'),
 C('半分だけ取る',{food:1,water:1,morale:6},'次の誰かのために残した。'),
 C('罠かもしれないと離れる',{morale:-3},'安全を選んだ。物資はそのまま。')]),
E('rain','storm','雨','久しぶりの雨だ。水を集める好機でもある。',['water','jungle','wetland','ocean','storm'],[
 C('容器いっぱいに集める',{water:5,xp:3},'たっぷりの水が得られた。'),
 C('雨に打たれて体を洗う',{morale:12,hp:4,water:2},'生き返る心地がした。'),
 C('船内で雨音を聞く',{morale:6,hp:6},'穏やかな時間だった。',{rest:true})]),
E('clear-night','camp','晴れた夜','雲一つない夜空に、無数の星が瞬いている。',['mental'],[
 C('星を眺めて明日を思う',{morale:14,xp:3},'帰る日を思い描いた。希望が湧いた。'),
 C('星の位置から座標を計算する',{signal:14,xp:5},'正確な座標が割り出せた。'),
 C('早めに寝る',{hp:10,morale:4},'よく眠れた。',{rest:true})]),
E('workshop','ship','工作の時間','材料が少しある。何か作れそうだ。',['daily','ship'],[
 C('酸素ボンベを作る',{oxyTank:1,xp:3},'非常用の酸素ボンベができた。'),
 C('保存食を作る',{food:2,xp:3},'保存の利く食料が増えた。'),
 C('医薬品を調合する',{med:1,xp:3},'薬草から医薬品ができた。'),
 C('信号増幅器を作る',{signal:16,xp:4},'信号が強くなった。',{skill:'engineering'})]),
E('fuel-find','ruin','燃料の発見','残骸の中に燃料タンクが残っていた。',['explore','rock','desert'],[
 C('燃料を回収する',{fuel:2,xp:3},'発電や暖房に使える。'),
 C('その場で発電する',{power:28,xp:3},'電力が潤沢になった。'),
 C('危険なので触らない',{morale:-2},'安全を選んだ。')]),
];
const EVENT_MAP=Object.fromEntries(EVENTS.map(e=>[e.id,e]));

/* ---------- ラン生成 ---------- */
function rngOf(run){if(!run._rng)run._rng=mulberry(run.rngState||run.seed);return run._rng}
function rnd(run){const r=rngOf(run)();run.rngState=(run.rngState+0x6D2B79F5)>>>0;return r}
function ri(run,a,b){return a+Math.floor(rnd(run)*(b-a+1))}
function rf(run,a,b){return a+rnd(run)*(b-a)}
function pick(run,arr){return arr[Math.floor(rnd(run)*arr.length)]}
function shuffle(run,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(run)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function skillLv(run,id){return run.skills[id]||0}
function log(run,text,kind){run.log.push({day:Math.floor(run.day)+1,text,kind:kind||'info'});if(run.log.length>120)run.log.splice(0,run.log.length-120)}
function genPlanet(run,stage){
  const type=pick(run,PLANET_TYPES);
  const R=range=>Math.round(rf(run,range[0],range[1]));
  const p={name:pick(run,NAME_A)+pick(run,NAME_B)+'-'+ri(run,11,99),
    type:type.id,typeName:type.name,pal:type.pal,warn:type.warn,
    oxygen:R(type.oxy),food:R(type.food),water:R(type.water),
    gravity:Math.round(rf(run,type.grav[0],type.grav[1])*100)/100,
    temp:R(type.temp),toxicity:R(type.tox),radiation:R(type.rad),storm:R(type.storm),
    targetDays:10+ri(run,0,3)+Math.min(2,stage-1),seed:ri(run,1,999999)};
  p.hazard=Math.round(clamp((p.toxicity+p.radiation+p.storm)/3+Math.abs(p.temp-18)*.6+Math.max(0,16-p.oxygen)*1.4+(stage-1)*6,5,100));
  p.multiplier=Math.round((1+p.hazard/100)*100)/100;
  return p;
}
function newRun(seed,kitId){
  const kit=KITS.find(k=>k.id===kitId)||KITS[0];
  const run={v:6,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:1,day:0,totalDays:0,choices:0,
    phase:'popup',popupSeen:false,kit:kit.id,
    stats:{hp:95,oxy:70,food:5,water:5,power:60,hull:55,morale:65,med:1,fuel:1,oxyTank:0},
    signal:0,level:1,xp:0,pendingLevels:0,skills:{},flags:{},scheduled:[],recent:[],
    event:null,result:null,log:[],ended:null,returnChoice:false,extended:0,
    statsCount:{events:0,skillsTaken:0,planetsCleared:0}};
  run.rngState=run.seed>>>0;
  run.skills[kit.skill]=1;
  Object.assign(run.stats,kit.stats);
  setupPlanet(run,true);
  log(run,'不時着した。船はシェルターとして使える。救助信号を完成させ、帰還ウィンドウまで生き延びる。','warn');
  return run;
}
function setupPlanet(run,first){
  run.planet=genPlanet(run,run.stage);
  run.day=0;run.popupSeen=false;run.phase='popup';run.event=null;run.result=null;run.returnChoice=false;run.extended=0;
  run.signal=first?0:Math.max(0,run.signal-40);
  run.recent=[];run.scheduled=run.scheduled.filter(s=>s.at>run.totalDays+30);
  if(!first){
    const s=run.stats;
    s.hp=clamp(s.hp+25,1,120);s.oxy=80;s.morale=clamp(s.morale+10,0,100);
    s.food=Math.max(s.food,4);s.water=Math.max(s.water,4);s.hull=clamp(s.hull-15,25,100);
    log(run,'宇宙の歪みに再び捕まり、新たな惑星へ不時着した。','warn');
  }
}
function signalStage(run){return run.signal>=100?4:run.signal>=75?3:run.signal>=50?2:run.signal>=25?1:0}
function daysLeft(run){return Math.max(0,Math.ceil(run.planet.targetDays-run.day))}
function scoreOf(run){
  const s=run.stats;
  const parts=[
    ['生存日数',Math.floor(run.totalDays)*800],
    ['到達惑星',(run.stage-1)*5000+run.statsCount.planetsCleared*4000],
    ['信号修理',Math.round(run.signal)*30],
    ['残り物資',Math.round((s.food+s.water)*120+s.med*200+s.hp*8+s.morale*5)],
    ['レベル',run.level*600],
  ];
  const base=parts.reduce((a,p)=>a+p[1],0);
  return{parts,base,multiplier:run.planet.multiplier,total:Math.round(base*run.planet.multiplier)};
}

/* ---------- イベント抽選 ---------- */
function eventWeight(run,e){
  const p=run.planet,s=run.stats;
  let w=10;
  if(e.tags.includes(p.type))w+=34;
  if(e.tags.includes('signal'))w+=run.signal<100?9:-60;
  if(e.tags.includes('food'))w+=s.food<=3?14:s.food<=5?6:-4;
  if(e.tags.includes('water'))w+=s.water<=3?14:s.water<=5?6:-4;
  if(e.tags.includes('oxy'))w+=s.oxy<40?24:0;
  if(e.tags.includes('ship'))w+=(s.hull<45||s.power<35)?16:4;
  if(e.tags.includes('health'))w+=s.hp<55?14:2;
  if(e.tags.includes('mental'))w+=s.morale<45?18:2;
  if(e.tags.includes('daily'))w+=6;
  if(e.tags.includes('explore'))w+=8;
  if(p.storm>60&&e.tags.includes('storm'))w+=18;
  if(p.temp<-10&&e.tags.includes('cold'))w+=20;
  if(p.temp>34&&e.tags.includes('heat'))w+=20;
  if(p.toxicity>55&&e.tags.includes('tox'))w+=18;
  if(p.radiation>55&&e.tags.includes('rad'))w+=18;
  const idx=run.recent.lastIndexOf(e.id);
  if(idx>=0)w-=Math.max(0,26-(run.recent.length-idx)*6);
  return Math.max(0,w);
}
function drawEvent(run){
  // 連鎖イベント優先
  const due=run.scheduled.filter(x=>x.at<=run.day);
  for(const d of due){
    const e=EVENT_MAP[d.ev];
    run.scheduled.splice(run.scheduled.indexOf(d),1);
    if(e&&(!e.cond||e.cond(run)))return e;
  }
  let pool=EVENTS.filter(e=>!e.tags.includes('chain')&&(!e.cond||e.cond(run)));
  if(!pool.length)pool=EVENTS.filter(e=>!e.cond||e.cond(run));
  let total=0;const weights=pool.map(e=>{const w=eventWeight(run,e);total+=w;return w});
  let r=rnd(run)*total;
  for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i]}
  return pool[pool.length-1];
}
function visibleChoices(run,e){
  return e.choices.filter(c=>{
    if(c.skill&&skillLv(run,c.skill)<=0)return false;
    if(c.req&&Object.entries(c.req).some(([k,v])=>(run.stats[k]||0)<v))return false;
    return true;
  });
}
function startEvent(run){
  const e=drawEvent(run);
  run.event={id:e.id,seed:ri(run,1,999999)};
  run.recent.push(e.id);if(run.recent.length>14)run.recent.shift();
  run.phase='event';run.result=null;
  return e;
}

/* ---------- 効果適用 ---------- */
function applyEffects(run,eff,srcChoice){
  const s=run.stats,p=run.planet,changes={};
  const add=(k,v)=>{if(!v)return;changes[k]=(changes[k]||0)+v};
  for(const[k,raw]of Object.entries(eff||{})){
    let v=raw;
    if(k==='signal'){v=Math.round(v*.85*(1+skillLv(run,'signal')*.18+(srcChoice&&srcChoice.skill==='engineering'?.15:0)));run.signal=clamp(run.signal+v,0,100);add('signal',v);continue}
    if(k==='xp'){gainXP(run,v);add('xp',v);continue}
    if(v>0){
      if(k==='food')v=Math.max(1,Math.round(v*.75))+Math.floor(skillLv(run,'foraging')*.6)+Math.floor(skillLv(run,'cooking')*.4);
      if(k==='water')v=Math.max(1,Math.round(v*.75))+Math.floor(skillLv(run,'chemistry')*.5);
      if(k==='med')v+=Math.floor(skillLv(run,'medicine')*.4);
      if(k==='power')v=Math.round(v*(1+skillLv(run,'power')*.15));
      if(k==='hull')v=Math.round(v*(1+skillLv(run,'engineering')*.15));
      if(k==='hp')v=Math.round(v*(1+skillLv(run,'medicine')*.12));
      if(k==='oxy')v=Math.round(v*(1+skillLv(run,'filtration')*.15));
    }else if(v<0){
      if(k==='hp'){
        let red=skillLv(run,'endurance')*.08;
        if(p.temp<-8||p.temp>34)red+=skillLv(run,'insulation')*.12;
        if(p.radiation>55)red+=skillLv(run,'shielding')*.12;
        if(p.toxicity>50)red+=skillLv(run,'filtration')*.1;
        v=Math.round(v*(1-clamp(red,0,.55)));
      }
      if(k==='morale')v=Math.round(v*(1-clamp(skillLv(run,'mental')*.18,0,.6)));
      if(k==='hull')v=Math.round(v*(1-clamp(skillLv(run,'shielding')*.12+skillLv(run,'engineering')*.06,0,.5)));
      if(k==='oxy')v=Math.round(v*(1-clamp(skillLv(run,'filtration')*.15,0,.5)));
      if(k==='power')v=Math.round(v*(1-clamp(skillLv(run,'power')*.15,0,.5)));
    }
    const def=STAT_DEFS.find(d=>d.id===k);
    const max=def?def.max:99;
    const before=s[k]||0;
    s[k]=clamp(before+v,0,max);
    add(k,Math.round((s[k]-before)*10)/10);
  }
  return changes;
}
function gainXP(run,n){
  run.xp+=n;
  while(run.xp>=run.level*14){run.xp-=run.level*14;run.level++;run.pendingLevels++}
}
function timePass(run,hours){
  const s=run.stats,p=run.planet,changes={};
  const add=(k,v)=>{if(v)changes[k]=(changes[k]||0)+Math.round(v*10)/10};
  const prevDay=Math.floor(run.day);
  run.day+=hours/24;run.totalDays+=hours/24;run.choices++;
  // 酸素: 惑星濃度とフィルターで増減
  let oxyRate=(p.oxygen-19)*.18-1.9+skillLv(run,'filtration')*.35+(run.flags['oxy-plant']?.8:0);
  if(s.power<=0)oxyRate-=2.2;
  const oxyBefore=s.oxy;s.oxy=clamp(s.oxy+oxyRate*hours/8,0,100);add('oxy',s.oxy-oxyBefore);
  // 電力
  const pwBefore=s.power;
  s.power=clamp(s.power-(3.8-skillLv(run,'power')*.5)*hours/8+(p.type==='desert'?1.2:0),0,100);
  add('power',s.power-pwBefore);
  // 環境圧
  if(p.temp<-12&&!run.flags.insulated){const d=Math.round(((-p.temp)-10)*.12*(1-skillLv(run,'insulation')*.2));if(d>0){s.hp=clamp(s.hp-d,0,120);add('hp',-d)}}
  if(p.temp>38){const d=Math.round((p.temp-36)*.14*(1-skillLv(run,'insulation')*.2));if(d>0){s.hp=clamp(s.hp-d,0,120);add('hp',-d)}}
  if(p.radiation>65){const d=Math.round((p.radiation-60)*.06*(1-skillLv(run,'shielding')*.25));if(d>0){s.hp=clamp(s.hp-d,0,120);add('hp',-d)}}
  if(p.toxicity>65){const d=Math.round((p.toxicity-60)*.05*(1-skillLv(run,'filtration')*.25));if(d>0){s.hp=clamp(s.hp-d,0,120);add('hp',-d)}}
  if(s.oxy<=0){s.hp=clamp(s.hp-9,0,120);add('hp',-9);log(run,'酸素が尽き、意識が遠のく。','err')}
  if(s.morale<=0){s.hp=clamp(s.hp-4,0,120);add('hp',-4);log(run,'心が折れかけている。','err')}
  if(p.storm>65){const d=1.3*(1-skillLv(run,'shielding')*.2);s.hull=clamp(s.hull-d,0,100);add('hull',-d)}
  if(s.hull<=0){s.hp=clamp(s.hp-5,0,120);s.oxy=clamp(s.oxy-6,0,100);add('hp',-5);add('oxy',-6)}
  // 日替わり消費
  const newDay=Math.floor(run.day);
  for(let d=prevDay;d<newDay;d++){
    const saveFood=skillLv(run,'endurance')>0&&rnd(run)<skillLv(run,'endurance')*.22;
    const saveWater=skillLv(run,'endurance')>0&&rnd(run)<skillLv(run,'endurance')*.18;
    if(!saveFood){if(s.food>0){s.food--;add('food',-1)}else{s.hp=clamp(s.hp-10,0,120);s.morale=clamp(s.morale-8,0,100);add('hp',-10);log(run,'食料が尽きた。飢えが体を蝕む。','err')}}
    if(rnd(run)<.28+(p.temp>34?.3:0)){if(s.water>0){s.water--;add('water',-1)}}
    if(rnd(run)<.22){if(s.food>0){s.food--;add('food',-1)}}
    if(!saveWater){if(s.water>0){s.water--;add('water',-1)}else{s.hp=clamp(s.hp-13,0,120);s.morale=clamp(s.morale-8,0,100);add('hp',-13);log(run,'水が尽きた。脱水が進む。','err')}}
    log(run,'DAY '+(d+2)+' 帰還まであと'+daysLeft(run)+'日。信号修理 '+Math.round(run.signal)+'%。','info');
  }
  return changes;
}
function checkEnd(run){
  const s=run.stats;
  if(s.hp<=0){
    run.ended={type:'dead',cause:s.oxy<=0?'酸素欠乏':s.food<=0?'飢餓':s.water<=0?'脱水':'力尽きた'};
    run.phase='ended';log(run,'主人公は倒れた。'+run.ended.cause+'。','err');return true;
  }
  if(run.day>=run.planet.targetDays){
    if(run.signal>=100){
      run.returnChoice=true;run.phase='return';
      log(run,'帰還ウィンドウが開いた。救助船が接近している。','good');return true;
    }
    // 信号未完成: 救助が遅れる
    run.extended++;
    run.planet.targetDays+=3;
    s.morale=clamp(s.morale-10,0,100);
    log(run,'帰還ウィンドウが開いたが、信号が未完成のため救助船は位置を特定できない。あと3日、信号を完成させなければ。','err');
  }
  return false;
}
function choose(run,choiceIdx){
  if(run.phase!=='event'||!run.event)return null;
  const e=EVENT_MAP[run.event.id];
  const choices=visibleChoices(run,e);
  const c=choices[choiceIdx];
  if(!c)return null;
  run.statsCount.events++;
  let success=true,resultText=c.result;
  if(c.chance!=null){
    let chance=c.chance-.06+skillLv(run,'navigation')*.05+skillLv(run,'intuition')*.04;
    if(c.skillBonus)chance+=skillLv(run,c.skillBonus)*.08;
    if(run.planet.type==='ocean')chance+=skillLv(run,'seamanship')*.06;
    if(run.planet.type==='fungal'||run.planet.type==='jungle')chance+=skillLv(run,'botany')*.05;
    success=rnd(run)<clamp(chance,.05,.97);
    if(!success&&c.failText)resultText=c.failText;
  }
  const eff=Object.assign({},success?c.eff:(c.fail||{}),c.eff2||{});
  if(c.flag)run.flags[c.flag]=true;
  if(c.after)run.scheduled.push({at:run.day+c.after.d,ev:c.after.ev});
  const changes=applyEffects(run,eff,c);
  const timeChanges=timePass(run,c.h||9);
  for(const[k,v]of Object.entries(timeChanges))changes[k]=Math.round(((changes[k]||0)+v)*10)/10;
  gainXP(run,2);
  log(run,e.title+': '+c.label+' → '+resultText,success?'info':'warn');
  run.result={eventId:e.id,choiceLabel:c.label,text:resultText,changes,success};
  run.phase='result';
  checkEnd(run);
  if(run.phase==='result'&&run.pendingLevels>0)run.phase='level';
  return run.result;
}
function continueAfterResult(run){
  if(run.phase==='level')return; // レベルアップ選択待ち
  if(run.phase!=='result')return;
  if(checkEnd(run))return;
  startEvent(run);
}
function levelChoices(run){
  const pool=shuffle(run,SKILLS.filter(s=>skillLv(run,s.id)<3));
  return pool.slice(0,3).map(s=>s.id);
}
function takeSkill(run,id){
  if(run.pendingLevels<=0)return false;
  run.skills[id]=skillLv(run,id)+1;
  run.pendingLevels--;run.statsCount.skillsTaken++;
  log(run,'スキル取得: '+SKILL_NAME[id]+' Lv'+run.skills[id],'good');
  if(run.pendingLevels<=0&&run.phase==='level')run.phase='result';
  return true;
}
function chooseReturn(run,next){
  if(next){
    run.statsCount.planetsCleared++;run.stage++;
    gainXP(run,15);
    setupPlanet(run,false);
    log(run,'次の惑星へ跳んだ。帰還を先延ばしにして、スコアを伸ばす。','warn');
  }else{
    run.statsCount.planetsCleared++;
    run.ended={type:'return',cause:'救助船に回収された'};
    run.phase='ended';
    log(run,'救助船に回収された。帰還成功。','good');
  }
}
/* 自動プレイ（バランス検証用） */
function choiceScore(run,c,policy){
  const s=run.stats;
  if(policy==='first')return 0;
  if(policy==='rest')return c.rest?100:-Math.abs(Object.values(c.eff).reduce((a,v)=>a+v,0));
  if(policy==='reckless')return (c.danger?100:0)+(c.chance!=null?(1-c.chance)*60:0)+Object.values(c.eff).reduce((a,v)=>a+Math.max(0,v),0);
  // sensible: 不足を補い、危険を避け、信号を進める
  const need={hp:s.hp<55?2.2:0.7,oxy:s.oxy<45?2.0:0.5,food:s.food<=3?3.2:s.food<=5?1.6:0.5,
    water:s.water<=3?3.2:s.water<=5?1.6:0.5,power:s.power<35?1.5:0.4,hull:s.hull<45?1.6:0.4,
    morale:s.morale<45?1.4:0.4,signal:run.signal<100?1.7:0,med:1.2,fuel:0.8,oxyTank:0.8,xp:0.25};
  let score=0;
  const effs=c.chance!=null?[{e:c.eff,p:c.chance},{e:c.fail||{},p:1-c.chance}]:[{e:c.eff,p:1}];
  for(const{e,p}of effs)for(const[k,v]of Object.entries(e))score+=p*v*(need[k]||0.5);
  if(c.eff2)for(const[k,v]of Object.entries(c.eff2))score+=v*(need[k]||0.5);
  if(c.danger)score-=6;
  if(c.skill)score+=4;
  return score;
}
function autoPlay(seed,policy,kitId){
  const run=newRun(seed,kitId||'engineer');
  run.popupSeen=true;run.phase='event';startEvent(run);
  let guard=0;
  while(guard++<300){
    if(run.phase==='return')return{clear:true,run};
    if(run.phase==='ended')return{clear:false,run};
    if(run.phase==='level'){
      const opts=levelChoices(run);
      const pref=['signal','engineering','foraging','endurance','filtration','medicine','insulation','shielding','power','scavenging'];
      opts.sort((a,b)=>pref.indexOf(a)-pref.indexOf(b));
      takeSkill(run,policy==='reckless'?opts[opts.length-1]:opts[0]);
      continue;
    }
    if(run.phase==='result'){continueAfterResult(run);continue}
    if(run.phase!=='event')break;
    const e=EVENT_MAP[run.event.id];
    const choices=visibleChoices(run,e);
    let idx=0,best=-1e9;
    choices.forEach((c,i)=>{const sc=choiceScore(run,c,policy);if(sc>best){best=sc;idx=i}});
    choose(run,idx);
  }
  return{clear:false,run};
}
if(typeof module!=='undefined'&&module.exports){
  module.exports={PLANET_TYPES,SKILLS,KITS,EVENTS,EVENT_MAP,newRun,setupPlanet,drawEvent,startEvent,visibleChoices,choose,continueAfterResult,levelChoices,takeSkill,chooseReturn,autoPlay,scoreOf,signalStage,daysLeft,skillLv,eventWeight};
}

/* ---------- ブラウザUI ---------- */
if(typeof document!=='undefined'){
const app=document.getElementById('app');
let save={best:0,run:null,oldNotice:false};
let screen='title'; // title | kit | game
let modal=null; // popup | planet | build | level | return | ended
let levelOpts=null;
let showResultFirst=false;
function loadSave(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(raw){const data=JSON.parse(raw);
      if(data&&typeof data==='object'){save.best=data.best||0;save.run=data.run||null;save.oldNotice=!!data.oldNotice}}
  }catch(e){save={best:0,run:null,oldNotice:false}}
  let oldBest=0,hadOld=false;
  for(const key of OLD_KEYS){
    try{const raw=localStorage.getItem(key);if(!raw)continue;hadOld=true;
      const data=JSON.parse(raw);if(data&&data.best)oldBest=Math.max(oldBest,data.best);
    }catch(e){hadOld=true}
  }
  if(oldBest>save.best)save.best=oldBest;
  if(hadOld&&!save.oldNotice)save.oldNotice=true;
  if(save.run&&(!save.run.planet||!save.run.stats||save.run.v!==6))save.run=null;
}
function persist(){
  try{const r=save.run;let runCopy=null;
  if(r){runCopy=Object.assign({},r);delete runCopy._rng}
  localStorage.setItem(SAVE_KEY,JSON.stringify({best:save.best,run:runCopy,oldNotice:save.oldNotice}))}catch(e){}
}
function run(){return save.run}
function updateBest(){
  const r=run();if(!r)return;
  const sc=scoreOf(r);
  if(sc.total>save.best)save.best=sc.total;
}
/* --- bit絵シーン --- */
function drawScene(canvas,scene,planet,seed,big){
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const W=canvas.width,H=canvas.height;
  const pal=planet?planet.pal:{sky:'#05070f',sky2:'#12233f',ground:'#1e293b',accent:'#67e8f9',accent2:'#facc15'};
  const rng=mulberry(seed||12345);
  const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  // 空（段状グラデーション）
  for(let i=0;i<8;i++)px(0,H*i/8,W,H/8+1,i<4?pal.sky:pal.sky2);
  // 星
  for(let i=0;i<90;i++){const x=rng()*W,y=rng()*H*.55,s=rng()<.12?3:2;px(x,y,s,s,rng()<.2?pal.accent2:'#e2e8f0')}
  // 空の惑星
  const gx=W*.78,gy=H*.24,gr=big?86:52;
  for(let y=-gr;y<gr;y+=6){const w=Math.sqrt(Math.max(0,gr*gr-y*y));px(gx-w,gy+y,w*2,6,pal.accent)}
  for(let i=0;i<14;i++){const x=gx-gr+rng()*gr*2,y=gy-gr*.7+rng()*gr*1.4;px(x,y,10+rng()*22,6,pal.ground)}
  px(gx-gr*1.5,gy+gr*.25,gr*3,5,'rgba(226,232,240,.55)');
  // 山並み
  ctx.fillStyle=pal.ground;
  for(let layer=0;layer<2;layer++){
    const base=H*(.62+layer*.1);ctx.globalAlpha=layer?.95:.55;ctx.beginPath();ctx.moveTo(0,base);
    for(let x=0;x<=W;x+=48)ctx.lineTo(x,base-20-rng()*(layer?36:70));
    ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  }
  ctx.globalAlpha=1;
  const groundY=H*.82;
  const isSea=planet&&planet.type==='ocean';
  const isGas=planet&&planet.type==='gas';
  if(isSea){
    px(0,groundY,W,H-groundY,'#075985');
    for(let i=0;i<40;i++)px(rng()*W,groundY+6+rng()*(H-groundY-12),18+rng()*30,3,'#7dd3fc');
  }else if(isGas){
    for(let i=0;i<26;i++){const y=groundY-30+rng()*(H-groundY+20);px(rng()*W,y,60+rng()*130,12,'rgba(233,213,255,.35)')}
    px(0,groundY+26,W,H-groundY,'rgba(126,87,168,.5)');
  }else{
    px(0,groundY,W,H-groundY,pal.ground);
    for(let i=0;i<50;i++)px(rng()*W,groundY+rng()*(H-groundY),8+rng()*20,4,pal.accent);
  }
  const cx=W*.5;
  const ship=(x,y,s)=>{
    px(x-70*s,y-26*s,140*s,26*s,'#94a3b8');px(x-46*s,y-48*s,72*s,24*s,'#cbd5e1');
    px(x-30*s,y-42*s,20*s,14*s,'#67e8f9');px(x+8*s,y-42*s,20*s,14*s,'#67e8f9');
    px(x+52*s,y-62*s,10*s,38*s,'#e2e8f0');px(x+48*s,y-70*s,18*s,10*s,pal.accent2);
    px(x-84*s,y-14*s,18*s,14*s,'#64748b');px(x+66*s,y-14*s,18*s,14*s,'#64748b');
  };
  const tree=(x,y,s,c)=>{px(x-4*s,y-44*s,8*s,44*s,'#57351f');px(x-26*s,y-92*s,52*s,52*s,c||pal.accent);px(x-16*s,y-108*s,32*s,22*s,c||pal.accent)};
  const crystal=(x,y,s)=>{px(x-8*s,y-56*s,16*s,56*s,pal.accent);px(x+8*s,y-36*s,12*s,36*s,pal.accent2);px(x-24*s,y-28*s,12*s,28*s,pal.accent)};
  const ruin=(x,y,s)=>{px(x-70*s,y-90*s,16*s,90*s,'#78716c');px(x+54*s,y-70*s,16*s,70*s,'#78716c');px(x-78*s,y-104*s,156*s,16*s,'#a8a29e');px(x-14*s,y-58*s,28*s,58*s,'#292524')};
  const tower=(x,y,s)=>{px(x-6*s,y-150*s,12*s,150*s,'#cbd5e1');px(x-34*s,y-118*s,68*s,8*s,'#94a3b8');px(x-24*s,y-84*s,48*s,8*s,'#94a3b8');px(x-14*s,y-172*s,28*s,24*s,pal.accent2);px(x-3*s,y-196*s,6*s,26*s,'#e2e8f0')};
  const hero=(x,y,s)=>{
    px(x-9*s,y-44*s,18*s,20*s,'#f8fafc'); // ヘルメット
    px(x-6*s,y-40*s,12*s,10*s,'#164e63');
    px(x-11*s,y-24*s,22*s,24*s,'#f97316'); // スーツ
    px(x-18*s,y-22*s,7*s,20*s,'#ea580c');px(x+11*s,y-22*s,7*s,20*s,'#ea580c');
    px(x-10*s,y,8*s,18*s,'#334155');px(x+3*s,y,8*s,18*s,'#334155');
    px(x+14*s,y-28*s,10*s,18*s,'#94a3b8'); // パック
  };
  if(scene==='ship'){ship(cx-40,groundY,1.5);hero(cx+150,groundY-18,1.2)}
  else if(scene==='forest'){for(let i=0;i<7;i++)tree(W*(.08+i*.14),groundY+8,.8+rng()*.7);ship(cx-190,groundY,.62);hero(cx+40,groundY-18,1.05)}
  else if(scene==='ruin'){ruin(cx,groundY,1.15);crystal(cx+170,groundY,.8);hero(cx-30,groundY-18,1.05)}
  else if(scene==='tower'){tower(cx+80,groundY,1);ship(cx-170,groundY,.7);hero(cx-40,groundY-18,1.05)}
  else if(scene==='sea'){ship(cx,groundY+8,.95);px(cx-130,groundY+16,260,10,'#92400e');hero(cx+96,groundY-10,1)}
  else if(scene==='gas'){px(cx-150,groundY+6,300,14,'#a78bfa');ship(cx-60,groundY,.75);hero(cx+92,groundY-12,1)}
  else if(scene==='cave'){px(cx-190,groundY-170,380,170,'#1c1917');px(cx-62,groundY-128,124,128,'#000');crystal(cx+150,groundY,.9);hero(cx,groundY-18,1.05)}
  else if(scene==='crystal'){for(let i=0;i<6;i++)crystal(W*(.12+i*.15),groundY,.7+rng()*.8);hero(cx,groundY-18,1.05)}
  else if(scene==='desert'){px(cx+150,groundY-70,16,70,'#16a34a');px(cx+128,groundY-52,22,12,'#16a34a');px(cx+166,groundY-60,22,12,'#16a34a');ship(cx-150,groundY,.7);hero(cx+30,groundY-18,1.05)}
  else if(scene==='snow'){for(let i=0;i<5;i++)tree(W*(.1+i*.2),groundY+6,.9,'#e0f2fe');ship(cx-120,groundY,.75);hero(cx+70,groundY-18,1.05)}
  else if(scene==='volcano'){ctx.fillStyle='#292524';ctx.beginPath();ctx.moveTo(cx-220,groundY);ctx.lineTo(cx,groundY-190);ctx.lineTo(cx+220,groundY);ctx.fill();px(cx-24,groundY-196,48,14,'#f97316');px(cx-8,groundY-182,16,120,'#ef4444');hero(cx+150,groundY-18,1)}
  else if(scene==='storm'){ship(cx-90,groundY,.9);for(let i=0;i<46;i++)px(rng()*W,rng()*H*.8,3,18,'rgba(147,197,253,.8)');px(cx+150,60,8,70,'#fde047');px(cx+138,122,32,8,'#fde047');hero(cx+70,groundY-18,1)}
  else if(scene==='creature'){tree(cx-180,groundY,1);tree(cx+190,groundY,.9);px(cx+58,groundY-52,74,42,'#334155');px(cx+118,groundY-68,34,30,'#475569');px(cx+140,groundY-58,7,7,pal.accent2);px(cx+70,groundY-12,10,14,'#1e293b');px(cx+112,groundY-12,10,14,'#1e293b');hero(cx-40,groundY-18,1.05)}
  else{ship(cx-140,groundY,1.05);tree(cx+190,groundY,1);hero(cx+40,groundY-18,1.2)} // camp他
}
/* --- 共通部品 --- */
function statBar(def,val){
  const pct=clamp(val/def.max*100,0,100);
  const low=(def.id==='hp'&&val<35)||(def.id==='oxy'&&val<30)||((def.id==='food'||def.id==='water')&&val<=2)||(def.id==='power'&&val<25)||(def.id==='hull'&&val<30)||(def.id==='morale'&&val<30);
  return '<div class="stat'+(low?' low':'')+'"><span class="stat-name">'+def.name+'</span>'+
    '<span class="stat-bar"><i style="width:'+pct+'%;background:'+def.color+'"></i></span>'+
    '<span class="stat-val">'+Math.round(val)+'</span></div>';
}
function hudHtml(r){
  const p=r.planet;
  return '<header class="hud"><div class="hud-top">'+
    '<div class="hud-planet">'+esc(p.name)+' <span>'+esc(p.typeName)+'</span></div>'+
    '<div class="hud-day">DAY '+(Math.floor(r.day)+1)+' / 帰還まであと'+daysLeft(r)+'日</div>'+
    '<div class="hud-btns"><button data-act="planet">惑星情報</button><button data-act="build">ビルド Lv'+r.level+'</button></div></div>'+
    '<div class="stats">'+STAT_DEFS.map(d=>statBar(d,r.stats[d.id])).join('')+'</div>'+
    '<div class="signal-row"><span>信号修理 '+Math.round(r.signal)+'%（'+SIGNAL_STAGES[signalStage(r)]+'）</span>'+
    '<span class="signal-bar"><i style="width:'+clamp(r.signal,0,100)+'%"></i></span>'+
    '<span class="inv">医薬品'+r.stats.med+' 燃料'+r.stats.fuel+' 酸素ボンベ'+r.stats.oxyTank+'</span></div></header>';
}
function logHtml(r){
  const lines=r.log.slice(-5).map(l=>'<div class="log-line '+l.kind+'">[DAY '+l.day+'] '+esc(l.text)+'</div>').join('');
  return '<section class="console"><div class="console-head">LOG</div>'+lines+'</section>';
}
function changesHtml(changes){
  const items=Object.entries(changes||{}).filter(([,v])=>v!==0).map(([k,v])=>{
    const name=STAT_NAME[k]||k;
    return '<span class="chip '+(v>0?'plus':'minus')+'">'+name+' '+(v>0?'+':'')+v+'</span>';
  }).join('');
  return items?'<div class="chips">'+items+'</div>':'';
}
function planetStatsHtml(p){
  const q=(v,labels)=>v<25?labels[0]:v<50?labels[1]:v<75?labels[2]:labels[3];
  const rows=[
    ['酸素',p.oxygen+'%',q(p.oxygen,['薄い','やや薄い','普通','豊富'])],
    ['食物',p.food,q(p.food,['乏しい','少ない','普通','豊富'])],
    ['水',p.water,q(p.water,['乏しい','少ない','普通','豊富'])],
    ['重力',p.gravity.toFixed(2)+'G',p.gravity<0.8?'軽い':p.gravity>1.25?'重い':'普通'],
    ['気温',p.temp+'℃',p.temp<-10?'極寒':p.temp<5?'寒い':p.temp>34?'灼熱':'穏やか'],
    ['大気毒性',p.toxicity,q(p.toxicity,['低い','中程度','高い','危険'])],
    ['放射線',p.radiation,q(p.radiation,['低い','中程度','高い','危険'])],
    ['嵐頻度',p.storm,q(p.storm,['少ない','時々','多い','頻繁'])],
  ];
  return '<div class="planet-grid">'+rows.map(r=>'<div class="planet-cell"><span>'+r[0]+'</span><strong>'+r[1]+'</strong><em>'+r[2]+'</em></div>').join('')+'</div>';
}
function scoreHtml(r){
  const sc=scoreOf(r);
  return '<div class="score">'+sc.parts.map(p=>'<div><span>'+p[0]+'</span><strong>'+p[1].toLocaleString()+'</strong></div>').join('')+
    '<div><span>惑星危険度倍率</span><strong>×'+sc.multiplier.toFixed(2)+'</strong></div>'+
    '<div class="score-total"><span>スコア</span><strong>'+sc.total.toLocaleString()+'</strong></div></div>';
}
/* --- 画面 --- */
function renderTitle(){
  screen='title';modal=null;
  const r=run();
  app.innerHTML='<main class="title-screen"><canvas id="title-canvas" width="960" height="420"></canvas>'+
    '<h1>RETURN WINDOW</h1><p class="title-sub">異星で選択を重ね、信号を完成させて帰還せよ</p>'+
    (save.best?'<div class="title-best">BEST '+save.best.toLocaleString()+'</div>':'')+
    (save.oldNotice?'<p class="notice">旧バージョンの進行中データは仕様変更のため破棄されました。自己ベストは保持されています。</p>':'')+
    '<div class="title-btns">'+(r?'<button class="primary" data-act="continue">続きから</button>':'')+
    '<button class="'+(r?'':'primary')+'" data-act="new">新規開始</button></div></main>';
  const planet=PLANET_TYPES[Math.floor(Math.random()*PLANET_TYPES.length)];
  drawScene(document.getElementById('title-canvas'),'camp',{pal:planet.pal,type:planet.id},777,true);
}
function renderKit(){
  screen='kit';modal=null;
  app.innerHTML='<main class="panel-screen"><h2>持ち出すキット</h2><div class="kit-grid">'+
    KITS.map(k=>'<button class="kit-card" data-kit="'+k.id+'"><strong>'+k.name+'</strong><span>'+k.desc+'</span></button>').join('')+
    '</div><button class="ghost" data-act="title">戻る</button></main>';
}
function renderGame(){
  screen='game';
  const r=run();if(!r){renderTitle();return}
  const e=r.event?EVENT_MAP[r.event.id]:null;
  let body='';
  if(r.phase==='event'&&e){
    const choices=visibleChoices(r,e);
    body='<section class="event-card"><div class="event-title">'+esc(e.title)+'</div>'+
      '<p class="event-text">'+esc(e.text)+'</p><div class="choices">'+
      choices.map((c,i)=>'<button class="choice" data-choice="'+i+'">'+
        (c.skill?'<span class="skill-badge">'+SKILL_NAME[c.skill]+'</span>':'')+esc(c.label)+'</button>').join('')+
      '</div></section>';
  }else if(r.result&&(r.phase==='result'||showResultFirst)){
    body='<section class="event-card"><div class="event-title">'+esc(r.result.choiceLabel)+'</div>'+
      '<p class="event-text">'+esc(r.result.text)+'</p>'+changesHtml(r.result.changes)+
      '<div class="choices"><button class="choice primary" data-act="next">次へ</button></div></section>';
  }else{
    body='<section class="event-card"><p class="event-text">…</p></section>';
  }
  app.innerHTML='<main class="game-screen">'+hudHtml(r)+
    '<canvas id="scene" width="960" height="420"></canvas>'+body+logHtml(r)+'</main>'+modalHtml(r);
  drawScene(document.getElementById('scene'),e?e.scene:'camp',r.planet,r.event?r.event.seed:r.planet.seed,false);
  const pc=document.getElementById('planet-canvas');
  if(pc)drawScene(pc,'camp',r.planet,r.planet.seed,true);
}
function modalHtml(r){
  if(!modal)return'';
  const p=r.planet;
  if(modal==='popup'||modal==='planet'){
    return '<div class="modal-back"><section class="modal"><canvas id="planet-canvas" width="960" height="360"></canvas>'+
      '<h2>'+esc(p.name)+'</h2><p class="modal-sub">'+esc(p.typeName)+' ／ 帰還ウィンドウまで'+p.targetDays+'日 ／ 危険度 ×'+p.multiplier.toFixed(2)+'</p>'+
      planetStatsHtml(p)+'<p class="warn-text">'+esc(p.warn)+'</p>'+
      '<p class="objective">目的：信号修理を完成させ、'+p.targetDays+'日生き延びて帰還する</p>'+
      '<button class="primary wide" data-act="close-modal">'+(modal==='popup'?'探索開始':'閉じる')+'</button></section></div>';
  }
  if(modal==='build'){
    const owned=SKILLS.filter(s=>skillLv(r,s.id)>0);
    return '<div class="modal-back"><section class="modal"><h2>ビルド Lv'+r.level+'</h2>'+
      '<p class="modal-sub">キット：'+esc((KITS.find(k=>k.id===r.kit)||{}).name||'')+' ／ 経験値 '+r.xp+' / '+(r.level*14)+'</p>'+
      (owned.length?'<div class="skill-list">'+owned.map(s=>'<div class="skill-row"><strong>'+s.name+' Lv'+skillLv(r,s.id)+'</strong><span>'+s.desc+'</span></div>').join('')+'</div>'
        :'<p class="event-text">スキルはまだない</p>')+
      '<button class="primary wide" data-act="close-modal">閉じる</button></section></div>';
  }
  if(modal==='level'){
    if(!levelOpts)levelOpts=levelChoices(r);
    return '<div class="modal-back"><section class="modal"><h2>レベルアップ Lv'+r.level+'</h2>'+
      '<p class="modal-sub">スキルを1つ選ぶ（残り'+r.pendingLevels+'回）</p><div class="kit-grid">'+
      levelOpts.map(id=>{const s=SKILLS.find(x=>x.id===id);
        return '<button class="kit-card" data-skill="'+id+'"><strong>'+s.name+(skillLv(r,id)?' Lv'+skillLv(r,id)+'→'+(skillLv(r,id)+1):'')+'</strong><span>'+s.desc+'</span></button>'}).join('')+
      '</div></section></div>';
  }
  if(modal==='return'){
    return '<div class="modal-back"><section class="modal"><h2>帰還ウィンドウ開放</h2>'+
      '<p class="modal-sub">'+esc(p.name)+'で'+Math.floor(r.totalDays)+'日生存し、信号を完成させた</p>'+scoreHtml(r)+
      '<div class="choices"><button class="choice primary" data-act="return-home">帰還して記録確定</button>'+
      '<button class="choice" data-act="next-planet">次の惑星へ進む</button></div></section></div>';
  }
  if(modal==='ended'){
    const dead=r.ended&&r.ended.type==='dead';
    return '<div class="modal-back"><section class="modal"><h2>'+(dead?'ゲームオーバー':'帰還成功')+'</h2>'+
      '<p class="modal-sub">'+esc(r.ended?r.ended.cause:'')+' ／ '+Math.floor(r.totalDays)+'日生存 ／ 選択'+r.choices+'回</p>'+scoreHtml(r)+
      '<p class="modal-sub">自己ベスト '+save.best.toLocaleString()+'</p>'+
      '<button class="primary wide" data-act="title">タイトルへ</button></section></div>';
  }
  return'';
}
function syncModal(){
  const r=run();if(!r){modal=null;return}
  if(r.phase==='popup'&&!r.popupSeen)modal='popup';
  else if(r.phase==='return'&&!showResultFirst)modal='return';
  else if(r.phase==='ended'&&!showResultFirst)modal='ended';
  else if(r.phase==='level'&&!showResultFirst)modal='level';
  else if(modal==='popup'||modal==='return'||modal==='ended'||modal==='level')modal=null;
}
function render(){
  if(screen==='title')renderTitle();
  else if(screen==='kit')renderKit();
  else{syncModal();renderGame()}
}
app.addEventListener('click',ev=>{
  const btn=ev.target.closest('button');if(!btn)return;
  const act=btn.dataset.act;
  if(btn.dataset.kit){
    save.run=newRun(null,btn.dataset.kit);
    showResultFirst=false;levelOpts=null;persist();screen='game';render();return;
  }
  if(btn.dataset.choice!=null){
    const r=run();if(!r)return;
    choose(r,Number(btn.dataset.choice));
    showResultFirst=true;
    if(r.phase==='return'||r.phase==='ended')updateBest();
    persist();render();return;
  }
  if(btn.dataset.skill){
    const r=run();if(!r)return;
    takeSkill(r,btn.dataset.skill);levelOpts=null;
    if(r.pendingLevels<=0){modal=null;showResultFirst=false;continueAfterResult(r)}
    persist();render();return;
  }
  if(act==='new'){renderKit();return}
  if(act==='title'){save.run=save.run&&save.run.phase==='ended'?null:save.run;persist();renderTitle();return}
  if(act==='continue'){screen='game';showResultFirst=!!(run()&&run().result&&run().phase!=='event');render();return}
  const r=run();if(!r)return;
  if(act==='planet'){modal='planet';renderGame();return}
  if(act==='build'){modal='build';renderGame();return}
  if(act==='close-modal'){
    if(modal==='popup'){r.popupSeen=true;r.phase='event';startEvent(r)}
    modal=null;persist();render();return;
  }
  if(act==='next'){
    showResultFirst=false;
    if(r.phase==='level'){modal='level'}
    else if(r.phase==='return'){modal='return'}
    else if(r.phase==='ended'){modal='ended'}
    else continueAfterResult(r);
    persist();render();return;
  }
  if(act==='return-home'){chooseReturn(r,false);updateBest();save.run=r;persist();modal='ended';renderGame();return}
  if(act==='next-planet'){chooseReturn(r,true);showResultFirst=false;persist();screen='game';render();return}
});
loadSave();
renderTitle();
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js?v=6').catch(()=>{})});
}
window.RETURN_WINDOW={getSave:()=>save,newRun,autoPlay,EVENT_MAP,visibleChoices};
}
