'use strict';
/* RETURN WINDOW v2 — survival main */
const SAVE_KEY='return-window-v2';
const OLD_KEY='return-window-v1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
const PROFESSIONS=[
 {id:'doctor',name:'医師',desc:'治療が得意',hp:82},
 {id:'engineer',name:'整備士',desc:'修理・製作が得意',hp:92},
 {id:'botanist',name:'植物学者',desc:'食物の毒を見分ける',hp:88},
 {id:'soldier',name:'軍人',desc:'遠征の危険に強い',hp:108},
 {id:'pilot',name:'操縦士',desc:'遠征が速く疲れにくい',hp:94},
 {id:'researcher',name:'研究者',desc:'研究と信号解析が得意',hp:86},
];
const TRAITS=[
 {id:'timid',name:'臆病',desc:'危険で士気が下がりやすい'},
 {id:'optimist',name:'楽観的',desc:'士気が下がりにくい'},
 {id:'glutton',name:'食いしん坊',desc:'空腹が速いが食事で士気回復'},
 {id:'careful',name:'几帳面',desc:'病気・怪我に気づきやすい'},
 {id:'tough',name:'頑丈',desc:'体力が高く倒れにくい'},
 {id:'loner',name:'一匹狼',desc:'遠征向きだが対立しやすい'},
];
const CREW_NAMES=['アオイ','レン','ミオ','カイト','ユナ','ソラ','ハル','リオ','ナギ','ツバサ','エマ','ジン'];
const RESOURCES=[
 {id:'food',name:'食料',color:'#ffb347'},{id:'water',name:'水',color:'#3fd8ff'},
 {id:'med',name:'医薬品',color:'#7dff8a'},{id:'metal',name:'金属',color:'#c9d6e8'},
 {id:'elec',name:'電子部品',color:'#ffe28a'},{id:'fuel',name:'燃料',color:'#ff7a59'},
 {id:'seed',name:'種子',color:'#2fe8c8'},{id:'sample',name:'サンプル',color:'#c792ff'},
];
const RES_NAME=Object.fromEntries(RESOURCES.map(r=>[r.id,r.name]));
const SALVAGE_POOL=[
 {id:'food3',name:'食料 ×2',desc:'数日分の保存食',give:{food:2}},
 {id:'water3',name:'水 ×2',desc:'浄水パック',give:{water:2}},
 {id:'med2',name:'医薬品 ×2',desc:'病気と怪我に',give:{med:2}},
 {id:'tools',name:'工具セット',desc:'金属+3・修理効率UP',give:{metal:3},flag:'tools'},
 {id:'armor',name:'防護スーツ',desc:'遠征の怪我を軽減',give:{},flag:'armor'},
 {id:'comms',name:'通信部品',desc:'電子部品+3・アンテナ材料',give:{elec:3}},
 {id:'fuel2',name:'燃料 ×2',desc:'発電と暖房に',give:{fuel:2}},
 {id:'seeds',name:'種子 ×2',desc:'温室の材料',give:{seed:2}},
 {id:'filter',name:'予備フィルター',desc:'酸素不足に強い',give:{},flag:'filter'},
 {id:'lamp',name:'照明キット',desc:'夜の士気を守る',give:{elec:1},flag:'lamp'},
 {id:'food2',name:'非常食 ×2',desc:'軽いが腹にたまる',give:{food:2}},
 {id:'water2',name:'水タンク ×2',desc:'重いが命綱',give:{water:2}},
];
const LOCATIONS=[
 {id:'forest',name:'異星植物群',yield:{food:3,seed:1},danger:2,desc:'食べられる植物が多い'},
 {id:'lake',name:'水源',yield:{water:4},danger:1,desc:'水を汲める'},
 {id:'wreck',name:'船の残骸',yield:{metal:3,elec:2},danger:2,desc:'部品が残っている'},
 {id:'cave',name:'洞窟',yield:{metal:2,sample:1},danger:3,desc:'鉱物と未知の痕跡'},
 {id:'ruin',name:'古代遺跡',yield:{elec:2,sample:2},danger:4,desc:'高価値だが危険'},
 {id:'nest',name:'生物の巣',yield:{food:4,sample:1},danger:5,desc:'卵や獲物。非常に危険'},
 {id:'field',name:'鉱脈',yield:{metal:4,fuel:1},danger:2,desc:'金属資源が豊富'},
 {id:'spring',name:'温泉',yield:{water:2,med:1},danger:1,desc:'傷を癒す成分がある'},
 {id:'tower',name:'観測塔',yield:{elec:3,sample:1},danger:3,desc:'信号部品が残る'},
 {id:'swamp',name:'湿地',yield:{food:2,water:2,med:1},danger:3,desc:'薬草と水。病気のリスク'},
];
const FACILITIES=[
 {id:'purifier',name:'浄水装置',cost:{metal:3,elec:1},work:2,desc:'毎日 水+1。水不足の惑星で重要'},
 {id:'greenhouse',name:'温室',cost:{metal:2,seed:2,elec:1},work:3,desc:'2日ごとに 食料+2。食物不足に'},
 {id:'heater',name:'暖房',cost:{metal:3,fuel:1},work:2,desc:'寒冷時の体力・士気低下を防ぐ'},
 {id:'filter',name:'空気フィルター',cost:{metal:2,elec:2},work:2,desc:'酸素不足・毒性の影響を軽減'},
 {id:'medbay',name:'医療ベッド',cost:{metal:2,elec:1,med:1},work:2,desc:'休息・治療の回復量UP'},
 {id:'antenna',name:'アンテナ',cost:{metal:2,elec:3},work:3,desc:'救助信号とイベント情報が良くなる'},
 {id:'solar',name:'太陽光パネル',cost:{metal:2,elec:2},work:2,desc:'電力配分の上限+2、発電量UP'},
 {id:'storage',name:'物資庫',cost:{metal:4},work:2,desc:'遠征の持ち帰り量UP、盗難防止'},
 {id:'shield',name:'遮蔽板',cost:{metal:4,elec:1},work:3,desc:'放射線・嵐・生物接近の被害軽減'},
];
const SKILL_BRANCHES=[
 {id:'ration',name:'配給',nodes:[
  ['節約配給','少量配給でも士気低下が小さい'],['保存技術','食料・水の腐敗/漏れイベントを防ぐ'],
  ['温室効率','温室の収穫量UP'],['配給の公平','配給差による対立が起きにくい'],
  ['異星食の調理','遠征食料の入手量UP、中毒軽減'],['完全な備蓄','毎日わずかに物資を節約できる']]},
 {id:'medical',name:'医療',nodes:[
  ['早期発見','病気の兆候を早く知らせる'],['応急処置','治療の回復量UP'],
  ['消毒習慣','病気の発生率DOWN'],['リハビリ','怪我の回復が速い'],
  ['精神ケア','士気の回復量UP'],['野戦病院','医療ベッドの効果が大幅UP']]},
 {id:'craft',name:'工作',nodes:[
  ['工具の達人','修理・増設の作業量UP'],['省電力','電力消費DOWN'],
  ['補強構造','船の損傷を受けにくい'],['自動修理','毎日わずかに船が直る'],
  ['効率発電','発電量UP'],['多重システム','施設の効果が全体的にUP']]},
 {id:'explore',name:'探索',nodes:[
  ['地形把握','遠征の疲労DOWN'],['危険察知','生物遭遇を回避しやすい'],
  ['大容量パック','持ち帰り量UP'],['信号解析','天候予報とイベント情報が正確に'],
  ['夜間行動','危険地点の報酬UP'],['帰還の道標','遠征の怪我・病気リスクDOWN']]},
];
const SKILLS=[];
SKILL_BRANCHES.forEach(b=>b.nodes.forEach((n,i)=>SKILLS.push({id:b.id+(i+1),branch:b.id,branchName:b.name,tier:i,name:n[0],desc:n[1],pre:i?b.id+i:null})));
const ACTIONS=[
 {id:'expedition',name:'遠征',desc:'物資を持ち帰る'},
 {id:'repair',name:'修理',desc:'船体を直す'},
 {id:'treat',name:'治療',desc:'最も重いクルーを治療'},
 {id:'rest',name:'休息',desc:'体力・士気・疲労回復'},
 {id:'research',name:'研究',desc:'スキルポイントを稼ぐ'},
 {id:'build',name:'増設',desc:'施設を作る'},
];
function ev(title,text,choices,cond){return{title,text,choices,cond:cond||null}}
/* choice: [label, effects, result, reqRes] effects keys: res ids, morale, hp, sick, heal, ship, power, sp, sample */
const EVENTS=[
 ev('船外の音','夜中、船の外壁を何かが引っ掻く音がした。クルーが目を覚ます。',[['照明を点けて追い払う',{power:-6,morale:3},'光に驚いて逃げていった。'],['静かにやり過ごす',{morale:-5},'音は止んだが、眠れない夜になった。'],['食料を外に置く',{food:-1,morale:2},'朝には食料だけが消えていた。','food']]),
 ev('配給への不満','「あいつばかり多くもらっている」不満の声が上がった。',[['全員で話し合う',{morale:4},'不満は収まった。'],['規則だと突き放す',{morale:-7},'空気が悪くなった。'],['追加で配る',{food:-1,morale:6},'笑顔が戻った。','food']]),
 ev('別の生存者の信号','弱い救難信号を受信した。近くに生存者がいるかもしれない。',[['応答して位置を交換する',{morale:6,sample:1},'座標と地形情報を交換できた。'],['警戒して応答しない',{morale:-3},'信号は途絶えた。'],['物資を置いて合図する',{food:-1,water:-1,morale:8,elec:1},'翌朝、電子部品が置かれていた。','food']]),
 ev('幻聴','クルーの一人が「地球からの通信が聞こえる」と言い張る。',[['休ませて様子を見る',{morale:3,heal:4},'落ち着いて眠った。'],['通信を全て確認する',{power:-5,morale:5},'何もなかったが、納得したようだ。'],['気のせいだと流す',{morale:-6,sick:1},'不安が広がった。']]),
 ev('水の異臭','貯水タンクから変な臭いがする。',[['捨てて洗浄する',{water:-2},'安全を優先した。'],['沸かして使う',{fuel:-1,water:1},'問題なく使えた。','fuel'],['そのまま使う',{sick:2},'腹を壊す者が出た。']]),
 ev('嵐の接近','地平線に巨大な嵐が見える。今夜直撃しそうだ。',[['船を補強する',{ship:6,morale:2},'被害は最小限だった。'],['電力を遮断して耐える',{power:-8,ship:3},'嵐は過ぎ去った。'],['何もしない',{ship:-10,morale:-5},'外壁が大きく損傷した。']],'storm'),
 ev('病気の兆候','クルーの一人が咳をしている。熱もあるようだ。',[['医薬品を使う',{med:-1,heal:8},'症状は落ち着いた。','med'],['隔離して休ませる',{morale:-2,heal:3},'悪化はしなかった。'],['様子を見る',{sick:2},'症状が悪化した。']],'sick'),
 ev('怪我の悪化','怪我をしたクルーの傷口が腫れてきた。',[['医薬品で処置する',{med:-1,heal:10},'回復に向かった。','med'],['清潔な布で巻き直す',{heal:4},'少し良くなった。'],['我慢してもらう',{hp:-8,morale:-4},'痛みで眠れなかった。']],'injured'),
 ev('物資の盗難','物資庫の食料が減っている。誰かが隠れて食べたのか、生物か。',[['全員で確認する',{morale:-2},'犯人は分からなかった。'],['鍵を強化する',{metal:-1,morale:3},'もう盗まれないだろう。','metal'],['見なかったことにする',{food:-1,morale:2},'空腹は誰のせいでもない。']],'lowFood'),
 ev('救助の遅延','救助船から「到着が遅れる」と短い通信が入った。',[['全員に正直に伝える',{morale:-4},'落胆したが、覚悟が決まった。'],['伏せておく',{morale:2},'今は希望が必要だ。'],['通信で励まし合う',{power:-4,morale:7},'地球の声が力になった。']]),
 ev('光る植物','船の近くで淡く光る植物が群生している。',[['サンプルを採取する',{sample:2},'貴重なサンプルを得た。'],['食べてみる',{food:2,sick:1},'味は悪くないが、腹が鳴る。'],['近づかない',{morale:1},'安全第一だ。']]),
 ev('クルーの対立','小さな言い争いが大きな喧嘩になりかけている。',[['間に入って仲裁する',{morale:5},'仲直りした。'],['別々に作業させる',{morale:1},'距離を置くのが一番だ。'],['放っておく',{morale:-8,hp:-4},'殴り合いになった。']]),
 ev('電力の異常','発電機の出力が不安定になっている。',[['整備して直す',{elec:-1,power:14},'安定した。','elec'],['出力を落として使う',{power:-6},'だましだまし使う。'],['無視する',{power:-14,ship:-4},'停電が起きた。']]),
 ev('夢の話','クルーが地球の夢を見たと話す。みんな静かに聞いている。',[['一緒に故郷の話をする',{morale:8},'帰る理由を思い出した。'],['現実に戻ろうと言う',{morale:-3},'空気が冷えた。']]),
 ev('未知の足跡','船の周りに大きな足跡が一周している。',[['罠を仕掛ける',{metal:-1,morale:4},'今夜は近づかないだろう。','metal'],['見張りを立てる',{morale:-3},'眠いが安全だ。'],['気にしない',{morale:-5,ship:-5},'夜中に船が揺れた。']],'creature'),
 ev('雨','久しぶりの雨だ。水を集める好機かもしれない。',[['タンクに集める',{water:3},'たっぷり集まった。'],['船体を洗う',{ship:3,morale:3},'少し綺麗になった。'],['中で休む',{morale:2},'雨音が心地よい。']]),
 ev('通信ノイズ','通信機から規則的なノイズが聞こえる。人工的な信号か？',[['解析する',{sample:1,sp:1},'未知のパターンを記録した。'],['電源を切る',{power:4},'静かになった。']]),
 ev('食料の腐敗','保存食の一部が傷んでいる。',[['傷んだ分を捨てる',{food:-2},'残りは安全だ。'],['加熱して食べる',{food:1,sick:1},'何とか食べられた。'],['全部捨てる',{food:-3,morale:2},'安全だが痛い損失だ。']],'lowFood'),
 ev('クルーの誕生日','今日はクルーの一人の誕生日らしい。本人は忘れていた。',[['ささやかに祝う',{food:-1,morale:10},'久しぶりの笑顔だ。','food'],['言葉だけで祝う',{morale:5},'気持ちが伝わった。']]),
 ev('船体のきしみ','船体から不穏なきしみ音がする。',[['点検して補強する',{metal:-1,ship:8},'問題箇所を直した。','metal'],['様子を見る',{ship:-6},'損傷が広がった。']]),
 ev('流星群','夜空に流星群。クルーが外を見上げている。',[['一緒に眺める',{morale:7},'宇宙は広い。'],['サンプル採取の好機と記録する',{sample:1,morale:3},'落下地点を記録した。']]),
 ev('寒波','急激な冷え込みが来る。暖房がなければ危険だ。',[['燃料で暖める',{fuel:-1,morale:3},'暖かく眠れた。','fuel'],['全員で固まって寝る',{morale:4,hp:-3},'寒いが心は暖かい。'],['我慢する',{hp:-8,morale:-6},'凍える夜だった。']],'cold'),
 ev('熱波','灼熱の風が吹き荒れている。水の消費が激しい。',[['水を多めに配る',{water:-2,morale:3},'何とか乗り切った。','water'],['日陰で休む',{morale:-2},'暑さに耐えた。'],['通常通り過ごす',{hp:-7,sick:1},'熱中症の症状が出た。']],'hot'),
 ev('放射線フレア','恒星フレアで放射線量が跳ね上がった。',[['船の奥に避難する',{morale:-3},'被曝を避けた。'],['遮蔽を増やす',{metal:-1,morale:2},'安全になった。','metal'],['外で作業を続ける',{sick:2,hp:-6},'体調を崩した。']],'rad'),
 ev('種子の発芽','持ち込んだ種子が芽を出した。',[['大切に育てる',{food:1,morale:6},'希望の芽だ。'],['サンプルとして記録する',{sample:1},'成長データを得た。']],'greenhouse'),
 ev('アンテナの受信','アンテナが地球のニュース放送を拾った。',[['全員で聞く',{morale:8},'地球はまだそこにある。'],['救助情報を探す',{sp:1,morale:4},'有用な情報を得た。']],'antenna'),
 ev('生物の子供','小さな異星生物が船の近くで震えている。',[['食料を分ける',{food:-1,morale:7,sample:1},'懐いてついてくる。','food'],['追い払う',{morale:-4},'親が来る前に離れた。'],['観察だけする',{sample:1},'生態を記録した。']]),
 ev('工具の故障','大事な工具が壊れてしまった。',[['部品で修理する',{elec:-1,morale:2},'直った。','elec'],['代用品を作る',{metal:-1},'何とか使える。','metal'],['諦める',{morale:-3},'作業効率が落ちる。']]),
 ev('クルーの告白','クルーが「もう限界かもしれない」と漏らした。',[['じっくり話を聞く',{morale:8},'少し楽になったようだ。'],['休暇を与える',{morale:5},'休息が必要だった。'],['弱音を吐くなと言う',{morale:-9},'心を閉ざしてしまった。']]),
 ev('地下水脈','センサーが地下水脈の反応を捉えた。',[['掘削を試みる',{water:3,morale:3},'水が湧き出た。'],['位置だけ記録する',{sample:1},'後で使える情報だ。']]),
 ev('金属片の落下','空から金属片が落ちてきた。船の破片か、隕石か。',[['回収する',{metal:2},'使える金属だった。'],['危険なので放置する',{morale:1},'安全を取った。']]),
 ev('クルーの特技','クルーが意外な特技を披露した。場が和む。',[['もっと見せてもらう',{morale:7},'笑い声が響いた。'],['作業に戻る',{morale:1},'息抜きは終わりだ。']]),
 ev('謎の振動','地面が微かに振動している。地下で何かが動いている。',[['センサーで調べる',{sample:1,power:-3},'巨大な生物の気配を記録した。'],['船を補強する',{ship:4,morale:2},'備えはできた。'],['気にしない',{morale:-4},'不安な夜になった。']]),
 ev('保存食の発見','船の奥から忘れていた保存食が見つかった。',[['全員で分ける',{food:2,morale:5},'嬉しい発見だ。'],['備蓄に回す',{food:3},'将来のために取っておく。']]),
 ev('医薬品の期限','医薬品の一部が期限切れに近い。',[['今のうちに使う',{heal:6},'無駄にならなかった。'],['処分する',{med:-1,morale:1},'安全第一だ。','med']],'med'),
 ev('クルーの研究','クルーが惑星の生態について熱く語り始めた。',[['一緒に考察する',{sp:1,morale:4},'新しい知見を得た。'],['ほどほどにと言う',{morale:-2},'しょんぼりした。']]),
 ev('船外作業の事故','船外で作業中、小さな事故が起きた。',[['すぐ治療する',{med:-1,heal:5},'大事に至らなかった。','med'],['応急処置で済ませる',{hp:-5},'痛みが残った。']]),
 ev('静かな夜','何も起きない、穏やかな夜だ。',[['星空を眺める',{morale:6},'心が落ち着いた。'],['早めに寝る',{heal:4,morale:2},'よく眠れた。']]),
 ev('通信の断片','救助船からの通信が断片的に届いた。「…あと少し…」',[['返信を送り続ける',{power:-5,morale:9},'希望が繋がった。'],['記録して共有する',{morale:6},'全員の励みになった。']]),
 ev('クルーの手紙','クルーが地球の家族への手紙を書いている。',[['一緒に書く',{morale:7},'帰ったら渡そう。'],['そっとしておく',{morale:3},'静かな時間が流れた。']]),
];

/* ---------- core ---------- */
function rngOf(run){ if(!run._rng) run._rng=mulberry(run.rngState||run.seed); return run._rng; }
function rnd(run){ const r=rngOf(run)(); run.rngState=(run.rngState+0x6D2B79F5)>>>0; return r; }
function ri(run,a,b){ return a+Math.floor(rnd(run)*(b-a+1)); }
function rf(run,a,b){ return a+rnd(run)*(b-a); }
function pick(run,arr){ return arr[Math.floor(rnd(run)*arr.length)]; }
function shuffle(run,arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(run)*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function hasSkill(run,id){ return run.skills.includes(id); }
function aliveCrew(run){ return run.crew.filter(c=>c.alive); }
function log(run,text,kind){
  run.log.push({day:run.day,text,kind:kind||''});
  if(run.log.length>240) run.log=run.log.slice(-240);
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
    targetDays:9+stage+ri(run,0,2),
    seed:ri(run,1,999999),
  };
  p.hazard=Math.round(clamp(
    (p.creature+p.toxicity+p.radiation+p.storm)/4 + Math.abs(p.temp-18)*.5 + Math.max(0,16-p.oxygen)*1.2 + (stage-1)*6,5,100));
  p.multiplier=Math.round((1+p.hazard/100)*100)/100;
  return p;
}
function planetWarnings(p){
  const w=[];
  if(p.oxygen<14) w.push('酸素が薄い。空気フィルターと電力配分が命綱になる');
  if(p.food<35) w.push('食物が乏しい。温室と遠征での食料確保を優先したい');
  if(p.water<35) w.push('水が少ない。浄水装置か水源の確保が必要');
  if(p.temp<0) w.push('極寒。暖房なしでは体力と士気が削られる');
  if(p.temp>38) w.push('高温。水の消費が激しく熱中症に注意');
  if(p.toxicity>55) w.push('大気毒性が高い。遠征と病気に注意');
  if(p.radiation>55) w.push('放射線が強い。遮蔽板があると安全');
  if(p.creature>65) w.push('生物危険度が高い。遠征は慎重に');
  if(p.gravity>1.3) w.push('重力が強い。遠征の疲労が大きい');
  if(p.storm>60) w.push('嵐が多い。船体の補強と備蓄を');
  if(!w.length) w.push('比較的穏やかな惑星。備蓄と増設を進めやすい');
  return w;
}
function genLocations(run){
  const types=shuffle(run,LOCATIONS).slice(0,9);
  // guarantee food + water sources
  if(!types.some(t=>t.yield.food)) types[0]=LOCATIONS[0];
  if(!types.some(t=>t.yield.water)) types[1]=LOCATIONS[1];
  return types.map((t,i)=>({
    id:'loc'+i,type:t.id,name:t.name,desc:t.desc,yield:t.yield,
    danger:clamp(t.danger+ri(run,-1,1)+(run.stage>2?1:0),1,5),
    distance:ri(run,1,3),x:ri(run,8,92),y:ri(run,12,88),
    stock:ri(run,2,4),visits:0,
  }));
}
function genCrew(run){
  const profs=shuffle(run,PROFESSIONS);
  const traits=shuffle(run,TRAITS);
  const names=shuffle(run,CREW_NAMES);
  return [0,1,2].map(i=>{
    const prof=profs[i], trait=traits[i];
    let hp=prof.hp+ri(run,-6,8); if(trait.id==='tough') hp+=14;
    return {id:'c'+i,name:names[i],leader:i===0,prof:prof.id,profName:prof.name,profDesc:prof.desc,
      trait:trait.id,traitName:trait.name,traitDesc:trait.desc,alive:true,
      hp:clamp(hp,60,120),maxHp:clamp(hp,60,120),satiety:ri(run,56,72),thirst:ri(run,56,72),
      morale:ri(run,58,78),fatigue:ri(run,8,24),sick:0,injury:0,seed:ri(run,1,99999)};
  });
}
function newRun(seed){
  const run={v:2,seed:seed||((Math.random()*1e9)|0),rngState:0,stage:1,day:1,totalDays:0,
    phase:'salvage',popupSeen:false,crew:[],res:{food:1,water:1,med:1,metal:1,elec:1,fuel:1,seed:0,sample:0},
    ship:{hull:72,power:62},facilities:{},buildProject:null,skills:[],sp:0,research:0,
    flags:{},log:[],weather:'晴天',forecast:'晴天',event:null,encounter:null,
    stats:{expeditions:0,built:0,events:0,deaths:0,planetsCleared:0},
    milestones:{},ended:null,returnChoice:false};
  run.rngState=run.seed>>>0;
  run.crew=genCrew(run);
  setupPlanet(run,true);
  log(run,'不時着した。船体は損傷しているが、シェルターとして使える。','warn');
  log(run,'クルー全員の生存を確認。帰還ウィンドウまで生き延びる。','info');
  return run;
}
function setupPlanet(run,first){
  run.planet=genPlanet(run,run.stage);
  run.locations=genLocations(run);
  run.day=1; run.popupSeen=false; run.phase='salvage'; run.event=null; run.encounter=null; run.returnChoice=false;
  run.weather=pickWeather(run); run.forecast=pickWeather(run);
  const picks=first?6:3;
  run.salvage={left:picks,total:picks,pool:shuffle(run,SALVAGE_POOL).slice(0,10).map(s=>s.id),taken:[]};
  run.ration=defaultRation(run);
  run.assignments={};
  if(!first){
    run.ship.hull=clamp(run.ship.hull-18,25,100);
    aliveCrew(run).forEach(c=>{c.hp=clamp(c.hp+12,1,c.maxHp);c.satiety=clamp(c.satiety,45,100);c.thirst=clamp(c.thirst,45,100);c.fatigue=35;});
    log(run,'宇宙の歪みに再び捕まり、新たな惑星へ不時着した。','warn');
  }
}
function pickWeather(run){
  const p=run.planet; const r=rnd(run)*100;
  if(r<p.storm*.45) return '嵐';
  if(r<p.storm*.45+18) return p.temp<0?'雪':'雨';
  if(r<p.storm*.45+30) return '曇天';
  return '晴天';
}
function defaultRation(run){
  const ration={crew:{},power:{heat:1,oxygen:1,light:1,comms:1}};
  run.crew.forEach(c=>{ration.crew[c.id]={food:true,water:true,med:false};});
  return ration;
}
function powerCapacity(run){ return 4+(run.facilities.solar?2:0); }
function powerUsed(run){ const p=run.ration.power; return p.heat+p.oxygen+p.light+p.comms; }
function objectiveText(run){
  const p=run.planet, alive=aliveCrew(run).length;
  const left=Math.max(0,p.targetDays-run.day+1);
  const warns=[];
  if(run.res.food<alive) warns.push('食料が不足');
  if(run.res.water<alive) warns.push('水が不足');
  if(run.ship.hull<35) warns.push('船体が危険');
  if(aliveCrew(run).some(c=>c.sick>=2||c.injury>=2)) warns.push('重い病気/怪我のクルーがいる');
  if(run.weather==='嵐') warns.push('今日は嵐');
  if(run.returnChoice)return {main:'帰還ウィンドウ開放中（'+alive+'名生存中）',warn:''};
  return {main:'あと'+left+'日生存して帰還する（'+alive+'名生存中）',warn:warns.join(' ／ ')};
}
function scoreOf(run){
  const alive=aliveCrew(run).length;
  const resValue=Object.entries(run.res).reduce((s,[k,v])=>s+v*(k==='sample'?60:25),0);
  const parts=[
    ['生存日数',run.totalDays*1000],
    ['帰還クルー',(run.returnChoice||run.ended)?alive*2500:0],
    ['到達惑星',(run.stage-1)*6000+run.stats.planetsCleared*4000],
    ['残存物資',resValue],
    ['遠征・増設',(run.stats.expeditions*120)+(run.stats.built*500)],
  ];
  const base=parts.reduce((s,p)=>s+p[1],0);
  const total=Math.round(base*run.planet.multiplier);
  return {parts,base,multiplier:run.planet.multiplier,total,alive};
}
function gainSP(run,n,why){
  run.sp+=n; log(run,'スキルポイント +'+n+'（'+why+'）','good');
}
function milestone(run,key,why){
  if(run.milestones[key]) return; run.milestones[key]=true; gainSP(run,1,why);
}
function hurtCrew(run,c,amount,cause){
  if(!c.alive) return;
  c.hp-=amount;
  if(c.hp<=0){ c.hp=0; c.alive=false; run.stats.deaths++;
    log(run,c.name+'が死亡した（'+cause+'）。','err');
    aliveCrew(run).forEach(o=>{o.morale=clamp(o.morale-18,0,100);});
  }
}
function checkEnd(run){
  if(aliveCrew(run).length===0 && !run.ended){
    run.ended={type:'dead',cause:'クルー全員が死亡した'};
    run.phase='ended';
    log(run,'生存者はいなくなった。','err');
    return true;
  }
  return false;
}
/* salvage */
function takeSalvage(run,id){
  if(run.phase!=='salvage'||run.salvage.left<=0) return false;
  const item=SALVAGE_POOL.find(s=>s.id===id);
  if(!item||run.salvage.taken.includes(id)) return false;
  run.salvage.taken.push(id); run.salvage.left--;
  Object.entries(item.give||{}).forEach(([k,v])=>{run.res[k]=(run.res[k]||0)+v;});
  if(item.flag) run.flags[item.flag]=true;
  log(run,'物資回収: '+item.name,'good');
  if(run.salvage.left<=0){ run.phase='morning'; log(run,'回収を終え、船をシェルターとして封鎖した。','info'); }
  return true;
}
/* ration */
function applyRation(run){
  const alive=aliveCrew(run);
  let foodUsed=0,waterUsed=0,medUsed=0;
  alive.forEach(c=>{
    const r=run.ration.crew[c.id]||{};
    if(r.food&&run.res.food>foodUsed){foodUsed++;c.satiety=clamp(c.satiety+36,0,100);if(c.trait==='glutton')c.morale=clamp(c.morale+5,0,100);}
    if(r.water&&run.res.water>waterUsed){waterUsed++;c.thirst=clamp(c.thirst+38,0,100);}
    if(r.med&&run.res.med>medUsed&&(c.sick>0||c.injury>0)){medUsed++;
      if(c.sick>0)c.sick--; if(c.injury>0)c.injury--; c.hp=clamp(c.hp+8,0,c.maxHp);
      log(run,c.name+'に医薬品を投与した。','good');}
    if(!r.food&&c.satiety<45){c.morale=clamp(c.morale-(hasSkill(run,'ration1')?2:6),0,100);}
    if(!r.water&&c.thirst<45){c.morale=clamp(c.morale-5,0,100);}
  });
  // fairness: some fed, some not
  const fed=alive.filter(c=>(run.ration.crew[c.id]||{}).food).length;
  if(fed>0&&fed<alive.length&&!hasSkill(run,'ration4')){
    alive.forEach(c=>{if(!(run.ration.crew[c.id]||{}).food)c.morale=clamp(c.morale-5,0,100);});
    log(run,'配給の差に不満の声が上がった。','warn');
  }
  run.res.food-=foodUsed; run.res.water-=waterUsed; run.res.med-=medUsed;
  log(run,'配給完了: 食料'+foodUsed+' / 水'+waterUsed+(medUsed?' / 医薬品'+medUsed:''),'info');
  run.phase='assign';
  run.assignments={};
}
/* assignments */
function assignValid(run){
  return aliveCrew(run).every(c=>{
    const a=run.assignments[c.id]; if(!a||!a.action) return false;
    if(a.action==='expedition'&&!a.dest) return false;
    if(a.action==='build'&&!a.facility&&!run.buildProject) return false;
    return true;
  });
}
function facilityCostPaid(run,f){
  return Object.entries(f.cost).every(([k,v])=>(run.res[k]||0)>=v);
}
function resolveAssignments(run){
  const notes=[];
  // start build project if requested
  const builder=aliveCrew(run).find(c=>(run.assignments[c.id]||{}).action==='build');
  if(builder&&!run.buildProject){
    const fid=run.assignments[builder.id].facility;
    const f=FACILITIES.find(x=>x.id===fid);
    if(f&&!run.facilities[fid]&&facilityCostPaid(run,f)){
      Object.entries(f.cost).forEach(([k,v])=>run.res[k]-=v);
      run.buildProject={id:fid,progress:0,work:f.work};
      log(run,f.name+'の増設を開始した。','info');
    }else if(f){
      log(run,f.name+'の材料が足りず、増設できなかった。','warn');
    }
  }
  aliveCrew(run).forEach(c=>{
    const a=run.assignments[c.id]||{action:'rest'};
    const tired=c.fatigue>75;
    if(a.action==='expedition') doExpedition(run,c,a.dest,notes);
    else if(a.action==='repair'){
      let amt=ri(run,7,13)+(c.prof==='engineer'?7:0)+(hasSkill(run,'craft1')?3:0)+(run.flags.tools?3:0);
      if(tired)amt=Math.round(amt/2);
      run.ship.hull=clamp(run.ship.hull+amt,0,100); c.fatigue=clamp(c.fatigue+16,0,100);
      log(run,c.name+'が船体を修理した（+'+amt+'）。','good');
    }else if(a.action==='treat'){
      const targets=aliveCrew(run).filter(o=>o.sick>0||o.injury>0||o.hp<o.maxHp*.7)
        .sort((x,y)=>(y.sick+y.injury)-(x.sick+x.injury));
      const t=targets[0];
      if(t){
        let heal=ri(run,7,13)+(c.prof==='doctor'?9:0)+(hasSkill(run,'medical2')?5:0)+(run.facilities.medbay?6:0);
        if(run.res.med>0&&(t.sick>=2||t.injury>=2)){run.res.med--; if(t.sick>0)t.sick--; if(t.injury>0)t.injury--; log(run,t.name+'に医薬品を使った。','good');}
        else { if(t.sick>0&&rnd(run)<.55)t.sick--; if(t.injury>0&&rnd(run)<.55)t.injury--; }
        t.hp=clamp(t.hp+heal,0,t.maxHp); t.morale=clamp(t.morale+4,0,100);
        log(run,c.name+'が'+t.name+'を治療した（体力+'+heal+'）。','good');
      }else log(run,c.name+'はクルーの健康状態を確認した。異常なし。','info');
      c.fatigue=clamp(c.fatigue+10,0,100);
    }else if(a.action==='rest'){
      let heal=ri(run,5,10)+(run.facilities.medbay?6:0)+(hasSkill(run,'medical6')&&run.facilities.medbay?6:0);
      c.hp=clamp(c.hp+heal,0,c.maxHp); c.fatigue=clamp(c.fatigue-42,0,100);
      c.morale=clamp(c.morale+7+(hasSkill(run,'medical5')?4:0),0,100);
      if(c.injury>0&&rnd(run)<(hasSkill(run,'medical4')?.6:.35))c.injury--;
      log(run,c.name+'は休息した。','info');
    }else if(a.action==='research'){
      let pts=1+(c.prof==='researcher'?1:0);
      run.research+=pts; c.fatigue=clamp(c.fatigue+12,0,100);
      log(run,c.name+'が惑星データを解析した。','info');
      while(run.research>=3){run.research-=3;gainSP(run,1,'研究成果');}
    }else if(a.action==='build'){
      if(run.buildProject){
        let work=1+((c.prof==='engineer'&&rnd(run)<.6)?1:0)+(hasSkill(run,'craft1')&&rnd(run)<.4?1:0);
        if(tired)work=1;
        run.buildProject.progress+=work; c.fatigue=clamp(c.fatigue+18,0,100);
        const f=FACILITIES.find(x=>x.id===run.buildProject.id);
        log(run,c.name+'が'+f.name+'を増設中（'+run.buildProject.progress+'/'+run.buildProject.work+'）。','info');
        if(run.buildProject.progress>=run.buildProject.work){
          run.facilities[f.id]=1; run.buildProject=null; run.stats.built++;
          log(run,f.name+'が完成した。'+f.desc,'good');
          milestone(run,'built'+run.stats.built,'増設完成');
        }
      }else{
        c.fatigue=clamp(c.fatigue+8,0,100);
        log(run,c.name+'は増設の準備をした。','info');
      }
    }
  });
  run.stats.expeditions+=aliveCrew(run).filter(c=>(run.assignments[c.id]||{}).action==='expedition').length;
  if(run.stats.expeditions>=3) milestone(run,'exp3','遠征の経験');
  if(checkEnd(run)) return;
  // encounter first, else daily event
  if(run.encounter){ run.phase='event'; return; }
  run.event=drawEvent(run);
  run.phase=run.event?'event':'night';
  if(run.phase==='night') resolveNight(run);
}
function doExpedition(run,c,destId,notes){
  const loc=run.locations.find(l=>l.id===destId);
  if(!loc){log(run,c.name+'の遠征先が見つからなかった。','warn');return;}
  loc.visits++;
  const p=run.planet;
  let fatigue=10+loc.distance*6+Math.max(0,(p.gravity-1)*14)-(c.prof==='pilot'?7:0)-(hasSkill(run,'explore1')?6:0);
  c.fatigue=clamp(c.fatigue+fatigue,0,100);
  c.satiety=clamp(c.satiety-6,0,100); c.thirst=clamp(c.thirst-7,0,100);
  let lootMult=1;
  if(loc.stock<=0) lootMult=.25;
  else loc.stock--;
  if(c.prof==='botanist'&&loc.yield.food) lootMult+=.35;
  if(hasSkill(run,'explore3')) lootMult+=.25;
  if(run.facilities.storage) lootMult+=.2;
  if(hasSkill(run,'explore5')&&loc.danger>=4) lootMult+=.4;
  if(hasSkill(run,'ration5')&&loc.yield.food) lootMult+=.2;
  const got={};
  Object.entries(loc.yield).forEach(([k,v])=>{
    let amt=Math.round(v*lootMult*rf(run,.7,1.3));
    if(k==='food') amt=Math.round(amt*(0.45+p.food/115));
    if(k==='water') amt=Math.round(amt*(0.45+p.water/115));
    if(k==='metal'||k==='elec') amt=Math.round(amt*(0.6+p.resource/120));
    if(amt>0){got[k]=amt;run.res[k]=(run.res[k]||0)+amt;}
  });
  const gotText=Object.entries(got).map(([k,v])=>RES_NAME[k]+'+'+v).join(' ');
  log(run,c.name+'が'+loc.name+'から帰還。'+(gotText||'収穫なし')+'。',gotText?'good':'warn');
  // risks
  let danger=loc.danger*7+p.creature*.22+(run.weather==='嵐'?10:0);
  if(c.prof==='soldier')danger-=10;
  if(c.trait==='loner')danger-=4;
  if(hasSkill(run,'explore2'))danger-=8;
  if(hasSkill(run,'explore6'))danger-=6;
  if(run.flags.armor)danger-=6;
  if(c.fatigue>80)danger+=10;
  const roll=rnd(run)*100;
  if(roll<danger*.55){
    // creature encounter choice (only first per day becomes interactive)
    if(!run.encounter){
      run.encounter={crewId:c.id,locName:loc.name,danger:loc.danger};
      run.event={title:'異星生物との遭遇',encounter:true,
        text:c.name+'が'+loc.name+'で異星生物に遭遇した。こちらに気づいている。どうする？',
        choices:[
          ['静かに逃げる',{morale:-2},c.name+'は息を殺して離れた。'],
          ['音を立てて逸らす',{morale:2},'遠くへ注意を逸らして逃げ切った。'],
          ['食料を置いて退く',{food:-1,morale:3},'生物は食料に夢中になった。','food'],
          ['隠れてやり過ごす',{morale:-4},'長い時間が過ぎ、生物は去った。'],
          ['やむを得ず戦う',{hp:-10,sample:1,morale:3},'追い払ったが、傷を負った。サンプルを得た。'],
        ]};
    }else{
      hurtCrew(run,c,ri(run,4,10),'遠征中の事故');
      log(run,c.name+'が遠征中に傷を負った。','warn');
    }
  }else if(roll<danger*.55+12){
    if(rnd(run)<.5){c.injury=clamp(c.injury+1,0,3);log(run,c.name+'が遠征で怪我をした。','warn');}
    else{c.sick=clamp(c.sick+1,0,3);log(run,c.name+'が遠征後に体調を崩した。','warn');}
  }
  if(p.toxicity>55&&rnd(run)<.18&&!run.facilities.filter){
    c.sick=clamp(c.sick+1,0,3);log(run,c.name+'が毒性大気で体調を崩した。','warn');
  }
}
function eventCondOk(run,cond){
  if(!cond)return true;
  const p=run.planet;
  switch(cond){
    case 'lowFood':return run.res.food<=3;
    case 'sick':return aliveCrew(run).some(c=>c.sick>0);
    case 'injured':return aliveCrew(run).some(c=>c.injury>0);
    case 'storm':return run.weather==='嵐'||p.storm>55;
    case 'creature':return p.creature>45;
    case 'cold':return p.temp<2;
    case 'hot':return p.temp>34;
    case 'rad':return p.radiation>50;
    case 'greenhouse':return !!run.facilities.greenhouse;
    case 'antenna':return !!run.facilities.antenna;
    case 'med':return run.res.med>0;
    default:return true;
  }
}
function drawEvent(run){
  const pool=EVENTS.filter(e=>eventCondOk(run,e.cond));
  if(!pool.length)return null;
  // most days an event; antenna/comms improves odds of good info events (just frequency)
  if(rnd(run)>.88&&run.day>1) return null;
  const e=pick(run,pool);
  return {title:e.title,text:e.text,choices:e.choices};
}
function applyEffects(run,eff,crewId){
  const alive=aliveCrew(run);
  const target=crewId?run.crew.find(c=>c.id===crewId):pick(run,alive);
  Object.entries(eff||{}).forEach(([k,v])=>{
    if(RES_NAME[k]){run.res[k]=Math.max(0,(run.res[k]||0)+v);}
    else if(k==='morale')alive.forEach(c=>c.morale=clamp(c.morale+v+(c.trait==='optimist'&&v<0?3:0),0,100));
    else if(k==='hp'&&target)hurtCrew(run,target,-v,'イベント');
    else if(k==='heal'&&target){target.hp=clamp(target.hp+v,0,target.maxHp);if(target.sick>0&&v>=8)target.sick--;}
    else if(k==='sick'&&target)target.sick=clamp(target.sick+v,0,3);
    else if(k==='ship')run.ship.hull=clamp(run.ship.hull+v,0,100);
    else if(k==='power')run.ship.power=clamp(run.ship.power+v,0,100);
    else if(k==='sp')gainSP(run,v,'イベント');
  });
}
function resolveEvent(run,idx){
  const e=run.event; if(!e)return;
  const choice=e.choices[idx]; if(!choice)return;
  const crewId=run.encounter?run.encounter.crewId:null;
  // soldier/timid adjustments for fight/flee flavor
  applyEffects(run,choice[1],crewId);
  log(run,e.title+': '+choice[2],'info');
  run.stats.events++;
  run.event=null; run.encounter=null;
  if(checkEnd(run))return;
  resolveNight(run);
}
function resolveNight(run){
  const p=run.planet, alive=aliveCrew(run);
  run.totalDays++;
  // facilities daily
  if(run.facilities.purifier){run.res.water+=1;log(run,'浄水装置が水を生成した（水+1）。','good');}
  if(run.facilities.greenhouse&&run.day%2===0){const amt=hasSkill(run,'ration3')?3:2;run.res.food+=amt;log(run,'温室で収穫があった（食料+'+amt+'）。','good');}
  if(hasSkill(run,'craft4'))run.ship.hull=clamp(run.ship.hull+2,0,100);
  if(hasSkill(run,'ration6')&&rnd(run)<.4){run.res.food+=1;log(run,'備蓄の工夫で食料を節約できた。','good');}
  // power generation / allocation effects
  let gen=10+(run.facilities.solar?10:0)+(hasSkill(run,'craft5')?6:0)+(run.weather==='晴天'?6:run.weather==='嵐'?-6:0);
  let use=powerUsed(run)*4-(hasSkill(run,'craft2')?4:0);
  run.ship.power=clamp(run.ship.power+gen-use,0,100);
  const pw=run.ration.power;
  const powered=run.ship.power>0;
  alive.forEach(c=>{
    let satDrop=32+(c.trait==='glutton'?7:0);
    let thiDrop=35+(p.temp>34?8:0);
    c.satiety=clamp(c.satiety-satDrop,0,100);
    c.thirst=clamp(c.thirst-thiDrop,0,100);
    c.fatigue=clamp(c.fatigue-26,0,100);
    // environment pressure
    if(p.temp<0&&!(run.facilities.heater&&pw.heat>0&&powered)){hurtCrew(run,c,ri(run,3,7),'凍傷');c.morale=clamp(c.morale-5,0,100);}
    if(p.temp>40&&pw.heat===0){/* heat handled by thirst */}
    if(p.oxygen<14&&!(run.facilities.filter||run.flags.filter)&&pw.oxygen===0){hurtCrew(run,c,ri(run,2,6),'酸素不足');}
    if(p.toxicity>60&&!run.facilities.filter&&rnd(run)<.16)c.sick=clamp(c.sick+1,0,3);
    if(p.radiation>60&&!run.facilities.shield&&rnd(run)<.14)c.sick=clamp(c.sick+1,0,3);
    if(pw.light===0&&!run.flags.lamp)c.morale=clamp(c.morale-4,0,100);
    if(pw.comms>=2)c.morale=clamp(c.morale+3,0,100);
    // hunger/thirst damage
    if(c.satiety<=0){hurtCrew(run,c,ri(run,7,12),'飢餓');c.morale=clamp(c.morale-8,0,100);log(run,c.name+'は空腹で衰弱している。','err');}
    if(c.thirst<=0){hurtCrew(run,c,ri(run,10,16),'脱水');c.morale=clamp(c.morale-8,0,100);log(run,c.name+'は脱水で衰弱している。','err');}
    // sick/injury progression
    if(c.sick>0){hurtCrew(run,c,c.sick*5,'病気');if(rnd(run)<(hasSkill(run,'medical3')?.4:.22))c.sick--;}
    if(c.injury>0){hurtCrew(run,c,c.injury*4,'怪我');if(rnd(run)<.3)c.injury--;}
    // recovery when fed
    if(c.alive&&c.satiety>35&&c.thirst>35&&c.sick===0)c.hp=clamp(c.hp+2,0,c.maxHp);
    if(c.morale<=5&&rnd(run)<.25){c.morale=18;log(run,c.name+'は精神的に限界に近い。休息と配給が必要だ。','err');}
  });
  // weather / creature night pressure
  if(run.weather==='嵐'){
    let dmg=ri(run,4,11); if(run.facilities.shield)dmg=Math.round(dmg/2); if(hasSkill(run,'craft3'))dmg=Math.round(dmg*.7);
    run.ship.hull=clamp(run.ship.hull-dmg,0,100);
    log(run,'嵐が船を叩いた。船体-'+dmg+'。','warn');
  }
  if(p.creature>55&&rnd(run)<.3){
    let dmg=ri(run,2,7); if(run.facilities.shield)dmg=Math.round(dmg/2);
    run.ship.hull=clamp(run.ship.hull-dmg,0,100);
    log(run,'夜、生物が船の周りをうろついた。船体-'+dmg+'。','warn');
  }
  if(run.ship.hull<=0){
    run.ship.hull=0;
    aliveCrew(run).forEach(c=>hurtCrew(run,c,ri(run,10,20),'船体崩壊'));
    log(run,'船体が限界に達した。シェルターが崩壊しつつある。','err');
  }
  if(checkEnd(run))return;
  // milestones
  if(run.totalDays===3)milestone(run,'day3','3日生存');
  if(run.totalDays===7)milestone(run,'day7','7日生存');
  if(run.totalDays===14)milestone(run,'day14','14日生存');
  // return window
  if(run.day>=p.targetDays){
    run.returnChoice=true; run.phase='return';
    log(run,'帰還ウィンドウが開いた。救助船が接近している。','good');
    return;
  }
  run.day++;
  run.weather=run.forecast; run.forecast=pickWeather(run);
  if(hasSkill(run,'explore4')&&rnd(run)<.5)run.forecast=run.weather;
  run.ration=defaultRation(run);
  run.assignments={};
  run.phase='morning';
  log(run,'DAY '+run.day+' 朝。天候は'+run.weather+'。帰還まであと'+(p.targetDays-run.day+1)+'日。','info');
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
/* auto policy for balance simulation */
function autoPlay(seed,policy){
  const run=newRun(seed);
  run.popupSeen=true;
  // salvage greedy: food/water/med first
  const prio=['food3','water3','med2','tools','comms','fuel2','seeds','filter','armor','lamp','food2','water2'];
  while(run.phase==='salvage'){
    const id=prio.find(x=>run.salvage.pool.includes(x)&&!run.salvage.taken.includes(x))||run.salvage.pool.find(x=>!run.salvage.taken.includes(x));
    if(policy==='reckless'){ const any=run.salvage.pool.find(x=>!run.salvage.taken.includes(x)); takeSalvage(run,any); }
    else takeSalvage(run,id);
  }
  let guard=0;
  while(!run.ended&&!run.returnChoice&&guard++<80){
    if(run.phase==='morning'){run.phase='ration';continue;}
    if(run.phase==='ration'){
      if(policy==='neglect'){
        aliveCrew(run).forEach(c=>{run.ration.crew[c.id]={food:false,water:false,med:false};});
        run.ration.power={heat:0,oxygen:0,light:0,comms:0};
      }else{
        let f=run.res.food,w=run.res.water;
        aliveCrew(run).slice().sort((a,b)=>a.satiety-b.satiety).forEach(c=>{
          run.ration.crew[c.id].food=f>0&&(c.satiety<78||run.res.food>aliveCrew(run).length*2); if(run.ration.crew[c.id].food)f--;
          run.ration.crew[c.id].water=w>0&&(c.thirst<78||run.res.water>aliveCrew(run).length*2); if(run.ration.crew[c.id].water)w--;
          run.ration.crew[c.id].med=(c.sick>=1||c.injury>=1);
        });
        run.ration.power={heat:run.planet.temp<5?2:0,oxygen:run.planet.oxygen<15?2:1,light:1,comms:0};
        while(powerUsed(run)>powerCapacity(run)){ if(run.ration.power.light>0)run.ration.power.light--; else if(run.ration.power.oxygen>0)run.ration.power.oxygen--; else break; }
      }
      applyRation(run); continue;
    }
    if(run.phase==='assign'){
      const alive=aliveCrew(run);
      alive.forEach((c,i)=>{
        if(policy==='neglect'){run.assignments[c.id]={action:'rest'};return;}
        if(policy==='reckless'){
          const dest=run.locations.slice().sort((a,b)=>b.danger-a.danger)[0];
          run.assignments[c.id]={action:'expedition',dest:dest.id};return;
        }
        const needFood=run.res.food<alive.length*2, needWater=run.res.water<alive.length*2;
        const sick=alive.some(o=>o.sick>0||o.injury>0);
        if(c.hp<45||c.fatigue>82)run.assignments[c.id]={action:'rest'};
        else if(sick&&(c.prof==='doctor'||i===alive.length-1))run.assignments[c.id]={action:'treat'};
        else if(run.ship.hull<45&&(c.prof==='engineer'||i===1))run.assignments[c.id]={action:'repair'};
        else if(i===0||needFood||needWater){
          const dest=run.locations.filter(l=>l.stock>0).sort((a,b)=>{
            const score=l=>(needFood?(l.yield.food||0)*3:0)+(needWater?(l.yield.water||0)*3:0)+((l.yield.metal||0)+(l.yield.elec||0))-(l.danger*1.6)-l.distance;
            return score(b)-score(a);
          })[0]||run.locations[0];
          run.assignments[c.id]={action:'expedition',dest:dest.id};
        }
        else if(!run.buildProject){
          const want=['filter','heater','purifier','greenhouse','solar','medbay','antenna','shield','storage']
            .map(id=>FACILITIES.find(f=>f.id===id)).find(f=>f&&!run.facilities[f.id]&&facilityCostPaid(run,f));
          if(want)run.assignments[c.id]={action:'build',facility:want.id};
          else run.assignments[c.id]={action:'research'};
        }
        else run.assignments[c.id]={action:'build'};
      });
      resolveAssignments(run); continue;
    }
    if(run.phase==='event'){
      const choices=run.event.choices;
      let idx=0;
      if(policy!=='neglect'){
        idx=choices.findIndex(ch=>!ch[3]||run.res[ch[3]]>0);
        // prefer choices without hp/sick damage
        const safe=choices.findIndex(ch=>(!ch[3]||run.res[ch[3]]>0)&&!(ch[1].hp<0)&&!(ch[1].sick>0));
        if(safe>=0)idx=safe;
      }
      resolveEvent(run,idx<0?0:idx); continue;
    }
    if(run.phase==='night'){resolveNight(run);continue;}
    break;
  }
  return {cleared:!!run.returnChoice,dead:!!run.ended&&run.ended.type==='dead',days:run.totalDays,alive:aliveCrew(run).length,score:scoreOf(run).total};
}

/* ---------- UI ---------- */
let G={run:null,best:null,screen:'title',modal:null,oldRunDiscarded:false};
function save(){
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({run:G.run,best:G.best}));}catch(e){}
}
function load(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(raw){const d=JSON.parse(raw); if(d&&typeof d==='object'){G.best=d.best||null; if(d.run&&d.run.v===2)G.run=d.run;}}
    if(!G.best){
      const old=localStorage.getItem(OLD_KEY);
      if(old){const d=JSON.parse(old); if(d){G.best=d.best||null; if(d.run)G.oldRunDiscarded=true;}}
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
function crewState(c){
  if(!c.alive)return '<span class="crew-state bad">死亡</span>';
  const bits=[];
  if(c.sick>0)bits.push('病気'+c.sick);
  if(c.injury>0)bits.push('怪我'+c.injury);
  if(c.satiety<=15)bits.push('飢餓');
  if(c.thirst<=15)bits.push('脱水');
  if(c.morale<=20)bits.push('限界');
  if(!bits.length)bits.push('安定');
  return '<span class="crew-state'+(bits[0]!=='安定'?' bad':'')+'">'+bits.join('・')+'</span>';
}
function crewCard(c,extra){
  return '<div class="crew-card'+(c.alive?'':' dead')+'"><div class="crew-head">'
    +'<div class="avatar"><canvas class="pixel" data-avatar="'+c.seed+'" width="24" height="24"></canvas></div>'
    +'<div><div class="crew-name">'+esc(c.name)+(c.leader?'（主人公）':'')+'</div>'
    +'<div class="crew-sub">'+esc(c.profName)+'・'+esc(c.traitName)+' — '+esc(c.profDesc)+'</div></div>'
    +crewState(c)+'</div>'
    +'<div class="stat-grid">'
    +bar('体力',c.hp,c.maxHp,'hp')+bar('満腹',c.satiety,100,'food')+bar('水分',c.thirst,100,'water')
    +bar('士気',c.morale,100,'morale')+bar('疲労',c.fatigue,100,'fatigue')
    +'<div class="stat"><div class="lab"><span>病気/怪我</span><b>'+c.sick+'/'+c.injury+'</b></div><div class="bar '+(c.sick+c.injury>=3?'low':'')+'"><i style="width:'+clamp((c.sick+c.injury)/6*100,0,100)+'%"></i></div></div>'
    +'</div>'+(extra||'')+'</div>';
}
function resRow(run){
  return '<div class="res-row">'+RESOURCES.map(r=>{
    const v=run.res[r.id]||0;
    const low=(r.id==='food'||r.id==='water')&&v<aliveCrew(run).length;
    return '<span class="res'+(low?' low':'')+'"><i style="background:'+r.color+'"></i>'+r.name+' '+v+'</span>';
  }).join('')
  +'<span class="res'+(run.ship.hull<35?' low':'')+'"><i style="background:#c9d6e8"></i>船体 '+Math.round(run.ship.hull)+'</span>'
  +'<span class="res'+(run.ship.power<20?' low':'')+'"><i style="background:#ffe28a"></i>電力 '+Math.round(run.ship.power)+'</span>'
  +'<span class="res"><i style="background:#ffb347"></i>SP '+run.sp+'</span></div>';
}
function terminalHtml(run){
  const lines=run.log.slice(-60).map(l=>
    '<div class="term-line '+l.kind+'"><span class="time">[DAY '+l.day+']</span> '+esc(l.text)+'</div>').join('');
  return '<div class="terminal"><div class="term-bar"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span>'
    +'<div class="term-title">crew@return-window: ~/shelter — '+esc(run.planet.name)+'</div></div>'
    +'<div class="term-body" id="termBody"><div class="term-line"><span class="prompt">crew@return-window:~$</span> tail -f survival.log</div>'
    +lines+'<div class="term-line"><span class="prompt">crew@return-window:~$</span> <span class="term-cursor"></span></div></div></div>';
}
function shelterHtml(run){
  const chips=FACILITIES.map(f=>{
    const on=run.facilities[f.id];
    const building=run.buildProject&&run.buildProject.id===f.id;
    return '<span class="facility-chip'+(on?' on':building?' building':'')+'">'+f.name+(on?' ●':building?' '+run.buildProject.progress+'/'+run.buildProject.work:'')+'</span>';
  }).join('');
  return '<div class="frame panel"><div class="shelter-box"><canvas class="pixel" id="shelterCanvas" width="320" height="164"></canvas>'
    +'<div class="shelter-tag">SHELTER — 不時着船</div></div><div class="facility-row">'+chips+'</div></div>';
}
function phasePanel(run){
  const p=run.planet;
  if(run.phase==='salvage'){
    const cards=run.salvage.pool.map(id=>{
      const s=SALVAGE_POOL.find(x=>x.id===id);
      const taken=run.salvage.taken.includes(id);
      return '<button class="choice'+(taken?' sel':'')+'" data-act="salvage" data-id="'+id+'" '+(taken||run.salvage.left<=0?'disabled':'')+'>'
        +'<span class="t">'+s.name+(taken?' ✓':'')+'</span><span class="d">'+s.desc+'</span></button>';
    }).join('');
    return '<div class="frame panel pop"><div class="phase-step">STEP 1 — 物資回収</div><h2>船から何を持ち出す？</h2>'
      +'<div class="meta">炎上する船から持ち出せるのはあと <b>'+run.salvage.left+'個</b>。食料・水・医薬品・工具の優先順位が序盤を決める。</div>'
      +'<div class="choice-grid">'+cards+'</div></div>';
  }
  if(run.phase==='morning'){
    const obj=objectiveText(run);
    return '<div class="frame panel"><div class="phase-step">STEP 1 — 朝の報告</div><h2>DAY '+run.day+' の朝</h2>'
      +'<div class="meta">天候 <b>'+run.weather+'</b> ／ 明日の予報 <b>'+run.forecast+'</b> ／ 帰還まであと <b>'+(p.targetDays-run.day+1)+'日</b></div>'
      +(obj.warn?'<div class="warn-box bad">警告: '+esc(obj.warn)+'</div>':'<div class="ok-box">大きな問題はない。配給と今日の行動を決めよう。</div>')
      +'<button class="btn primary wide next-btn" data-act="to-ration">配給を決める</button></div>';
  }
  if(run.phase==='ration'){
    const alive=aliveCrew(run);
    let foodNeed=0,waterNeed=0,medNeed=0;
    alive.forEach(c=>{const r=run.ration.crew[c.id]||{};if(r.food)foodNeed++;if(r.water)waterNeed++;if(r.med)medNeed++;});
    const rows=alive.map(c=>{
      const r=run.ration.crew[c.id]||{};
      const warn=[];
      if(!r.food&&c.satiety<50)warn.push('空腹が進む');
      if(!r.water&&c.thirst<50)warn.push('脱水が進む');
      if((c.sick>0||c.injury>0)&&!r.med)warn.push('病気/怪我が悪化するかも');
      return '<div class="assign-card"><div class="who">'+esc(c.name)+' <span>'+esc(c.profName)+'・満腹'+Math.round(c.satiety)+'・水分'+Math.round(c.thirst)+(c.sick?'・病気'+c.sick:'')+(c.injury?'・怪我'+c.injury:'')+'</span></div>'
        +'<div class="toggle-row">'
        +'<button class="toggle'+(r.food?' on':'')+'" data-act="ration" data-crew="'+c.id+'" data-kind="food">食料 '+(r.food?'渡す':'渡さない')+'</button>'
        +'<button class="toggle'+(r.water?' on':'')+'" data-act="ration" data-crew="'+c.id+'" data-kind="water">水 '+(r.water?'渡す':'渡さない')+'</button>'
        +'<button class="toggle'+(r.med?' on':'')+'" data-act="ration" data-crew="'+c.id+'" data-kind="med">医薬品 '+(r.med?'使う':'使わない')+'</button>'
        +'</div>'+(warn.length?'<div class="meta" style="color:var(--amber)">'+warn.join(' ／ ')+'</div>':'')+'</div>';
    }).join('');
    const pw=run.ration.power;
    const powerCells=[
      ['heat','暖房',p.temp<5?'寒冷惑星では必須。切ると凍傷と士気低下':'寒い夜の体力低下を防ぐ'],
      ['oxygen','酸素',p.oxygen<15?'酸素が薄い。切ると窒息ダメージ':'船内の空気を保つ'],
      ['light','照明','切ると夜の士気が下がる'],
      ['comms','通信','強くすると士気回復と救助情報'],
    ].map(([k,name,desc])=>'<div class="power-cell"><div class="t">'+name+'</div><div class="d">'+desc+'</div>'
      +'<div class="stepper"><button data-act="power" data-kind="'+k+'" data-d="-1">−</button><span class="val">'+pw[k]+'</span><button data-act="power" data-kind="'+k+'" data-d="1">＋</button></div></div>').join('');
    const over=foodNeed>run.res.food||waterNeed>run.res.water||medNeed>run.res.med;
    const powerOver=powerUsed(run)>powerCapacity(run);
    return '<div class="frame panel"><div class="phase-step">STEP 2 — 配給</div><h2>誰に何を渡す？</h2>'
      +'<div class="meta">必要量 食料'+foodNeed+'/'+run.res.food+'・水'+waterNeed+'/'+run.res.water+'・医薬品'+medNeed+'/'+run.res.med+'。渡さない選択もできるが、空腹・脱水・士気低下が進む。</div>'
      +rows+'<h3>電力配分（'+powerUsed(run)+' / '+powerCapacity(run)+'）</h3><div class="power-row">'+powerCells+'</div>'
      +(over?'<div class="warn-box bad">物資が足りない。誰かの配給を外してください。</div>':'')
      +(powerOver?'<div class="warn-box bad">電力配分が上限を超えています。</div>':'')
      +'<button class="btn primary wide next-btn" data-act="confirm-ration" '+((over||powerOver)?'disabled':'')+'>配給を確定して行動を決める</button></div>';
  }
  if(run.phase==='assign'){
    const alive=aliveCrew(run);
    const cards=alive.map(c=>{
      const a=run.assignments[c.id]||{};
      const chips=ACTIONS.map(act=>'<button class="chip'+(a.action===act.id?' sel':'')+'" data-act="assign" data-crew="'+c.id+'" data-action="'+act.id+'">'+act.name+'<small>'+act.desc+'</small></button>').join('');
      let extra='';
      if(a.action==='expedition'){
        const dests=run.locations.map(l=>{
          const y=Object.entries(l.yield).map(([k,v])=>RES_NAME[k]+v).join('・');
          return '<button class="dest'+(a.dest===l.id?' sel':'')+'" data-act="dest" data-crew="'+c.id+'" data-id="'+l.id+'">'
            +'<span><span class="t">'+l.name+'</span><br><span class="d">'+l.desc+' ／ 期待: '+y+(l.stock<=0?' ／ 枯渇気味':'')+'</span></span>'
            +'<span class="right"><span class="danger-dots">'+'●'.repeat(l.danger)+'</span><br>距離'+l.distance+'</span></button>';
        }).join('');
        extra='<div class="map-mini"><canvas class="pixel" data-map="1" width="320" height="140"></canvas>'
          +run.locations.map(l=>'<span class="map-node'+(a.dest===l.id?' sel':'')+(l.stock<=0?' depleted':'')+'" style="left:'+l.x+'%;top:'+l.y+'%"></span>').join('')
          +'<span class="map-node home" style="left:50%;top:50%"></span></div><div class="dest-list">'+dests+'</div>';
      }
      if(a.action==='build'){
        if(run.buildProject){
          const f=FACILITIES.find(x=>x.id===run.buildProject.id);
          extra='<div class="ok-box">増設中: '+f.name+'（'+run.buildProject.progress+'/'+run.buildProject.work+'）</div>';
        }else{
          const opts=FACILITIES.filter(f=>!run.facilities[f.id]).map(f=>{
            const cost=Object.entries(f.cost).map(([k,v])=>RES_NAME[k]+v).join('・');
            const afford=facilityCostPaid(run,f);
            return '<button class="dest'+(a.facility===f.id?' sel':'')+'" data-act="facility" data-crew="'+c.id+'" data-id="'+f.id+'" '+(afford?'':'disabled')+'>'
              +'<span><span class="t">'+f.name+'</span><br><span class="d">'+f.desc+'</span></span>'
              +'<span class="right">'+cost+'<br>作業'+f.work+'</span></button>';
          }).join('');
          extra='<div class="dest-list">'+(opts||'<div class="meta">増設できる施設はもうない。</div>')+'</div>';
        }
      }
      return '<div class="assign-card"><div class="who">'+esc(c.name)+' <span>'+esc(c.profName)+'・'+esc(c.traitName)+'・体力'+Math.round(c.hp)+'・疲労'+Math.round(c.fatigue)+'</span></div>'
        +'<div class="chip-row">'+chips+'</div>'+extra+'</div>';
    }).join('');
    const valid=assignValid(run);
    return '<div class="frame panel"><div class="phase-step">STEP 3 — 日中の行動</div><h2>今日、誰が何をする？</h2>'
      +'<div class="meta">遠征で物資を集め、修理・治療・増設でシェルターを守る。全員の行動を決めたら夜へ進む。</div>'
      +cards
      +'<button class="btn primary wide next-btn" data-act="confirm-assign" '+(valid?'':'disabled')+'>'+(valid?'この割り当てで進める':'全員の行動を決めてください')+'</button></div>';
  }
  if(run.phase==='event'&&run.event){
    const e=run.event;
    const choices=e.choices.map((ch,i)=>{
      const req=ch[3];
      const disabled=req&&!(run.res[req]>0);
      return '<button class="choice" data-act="event" data-i="'+i+'" '+(disabled?'disabled':'')+'>'
        +'<span class="t">'+esc(ch[0])+'</span>'
        +(req?'<span class="cost">必要: '+RES_NAME[req]+'1</span>':'')
        +'</button>';
    }).join('');
    return '<div class="frame panel pop"><div class="phase-step">EVENT</div><h2>'+esc(e.title)+'</h2>'
      +'<div class="meta" style="font-size:15px;color:var(--text)">'+esc(e.text)+'</div>'
      +'<div class="choice-grid">'+choices+'</div></div>';
  }
  if(run.phase==='return'){
    const s=scoreOf(run);
    return '<div class="frame panel pop"><div class="phase-step">RETURN WINDOW</div><h2>帰還ウィンドウが開いた</h2>'
      +'<div class="meta">救助船が接近している。生存クルー <b>'+s.alive+'名</b>。帰還して記録を確定するか、次の惑星へ跳んでスコアを伸ばすか。</div>'
      +'<div class="choice-grid"><button class="choice sel" data-act="return-home"><span class="t">帰還する</span><span class="d">記録を確定して終了</span></button>'
      +'<button class="choice" data-act="return-next"><span class="t">次の惑星へ</span><span class="d">危険度が上がる。スコア倍率も上がる</span></button></div></div>';
  }
  return '<div class="frame panel"><h2>待機中</h2></div>';
}
function planetStatsHtml(p){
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
    +item('生存目標',p.targetDays+'日','mid')
    +item('危険度倍率','×'+p.multiplier.toFixed(2),'mid')
    +'</div>';
}
function planetModal(run,first){
  const p=run.planet;
  const warns=planetWarnings(p).slice(0,3).map(w=>'<div>・'+esc(w)+'</div>').join('');
  return '<div class="modal-back"><div class="modal frame pop"><div class="phase-step">'+(first?'着陸スキャン':'惑星情報')+'</div>'
    +'<h2>'+esc(p.name)+' <span style="font-size:15px;color:var(--accent)">'+esc(p.typeName)+'</span></h2>'
    +'<div class="planet-visual"><canvas class="pixel" id="planetCanvas" width="320" height="160"></canvas></div>'
    +planetStatsHtml(p)
    +'<div class="warn-box"><b>注意点と最初の目的</b>'+warns+'<div>・まず物資を回収し、'+p.targetDays+'日間クルーを生かして帰還する</div></div>'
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
    +'<div class="meta">SPは生存マイルストーン、研究、増設完成、惑星クリアで獲得。前提スキルから順に取得する。</div>'
    +'<div class="skill-branches">'+branches+'</div>'
    +'<div class="close-row"><button class="btn primary" data-act="close-modal">閉じる</button></div></div></div>';
}
function helpModal(){
  return '<div class="modal-back"><div class="modal frame"><h2>遊び方</h2><div class="meta" style="font-size:14px">'
    +'1. 着陸ポップアップで惑星の状態を確認する<br>'
    +'2. 物資回収で持ち出す物を選ぶ<br>'
    +'3. 毎朝、配給を決める（渡さない選択もできる）<br>'
    +'4. クルーの行動を割り当てる（遠征・修理・治療・休息・研究・増設）<br>'
    +'5. イベントの選択を経て夜を越す<br><br>'
    +'目標日数を生き延びれば帰還できる。全員死亡でゲームオーバー。戦闘より、配給・遠征・増設の判断が生存を決める。</div>'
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
      +'<div class="meta" style="text-align:center">'+esc(e.cause)+' ／ 生存 '+run.totalDays+'日 ／ 到達 '+run.stage+'惑星目 ／ 生存クルー '+s.alive+'名</div>'
      +'<table class="score-table">'+s.parts.map(p=>'<tr><td>'+p[0]+'</td><td>'+p[1].toLocaleString()+'</td></tr>').join('')
      +'<tr><td>惑星危険度倍率</td><td>×'+s.multiplier.toFixed(2)+'</td></tr></table>'
      +'<div class="score-total">'+s.total.toLocaleString()+'</div>'
      +(G.best?'<div class="best-line">BEST '+G.best.score.toLocaleString()+'</div>':'')
      +'<button class="btn primary wide next-btn" data-act="new">もう一度挑戦</button>'
      +'<button class="btn wide" style="margin-top:8px" data-act="title">タイトルへ</button>'
      +'</div><div style="margin-top:8px">'+terminalHtml(run)+'</div></div>';
    scrollTerm(); return;
  }
  const obj=objectiveText(run);
  let modal='';
  if(!run.popupSeen) modal=planetModal(run,true);
  else if(G.modal==='planet') modal=planetModal(run,false);
  else if(G.modal==='skills') modal=skillsModal(run);
  else if(G.modal==='help') modal=helpModal();
  app.innerHTML=
    '<div class="hud frame"><span class="planet">'+esc(run.planet.name)+'</span><span class="ptype">'+esc(run.planet.typeName)+'</span>'
    +'<span class="day">DAY '+run.day+'/'+run.planet.targetDays+'</span><span class="day">'+run.stage+'惑星目</span>'
    +'<span class="score">SCORE '+scoreOf(run).total.toLocaleString()+'</span></div>'
    +'<div class="objective"><span class="tag">目的</span><span>'+esc(obj.main)+(obj.warn?' <span class="warn-text">／ '+esc(obj.warn)+'</span>':'')+'</span></div>'
    +'<div class="sys-actions">'
    +'<button class="btn" data-act="open-planet">惑星情報</button>'
    +'<button class="btn" data-act="open-skills">スキル'+(run.sp>0?'<span class="badge">'+run.sp+'</span>':'')+'</button>'
    +'<button class="btn" data-act="help">遊び方</button>'
    +'<button class="btn" data-act="title">タイトル</button></div>'
    +'<div class="game-grid"><div class="col">'
    +phasePanel(run)
    +shelterHtml(run)
    +'</div><div class="col">'
    +'<div class="frame panel"><h2 style="font-size:17px">物資</h2>'+resRow(run)+'</div>'
    +'<div class="frame panel"><h2 style="font-size:17px">クルー</h2><div class="crew-list">'
    +run.crew.map(c=>crewCard(c)).join('')+'</div></div>'
    +terminalHtml(run)
    +'</div></div>'+modal;
  drawShelter(run);
  document.querySelectorAll('[data-avatar]').forEach(cv=>drawAvatar(cv,+cv.dataset.avatar));
  document.querySelectorAll('[data-map]').forEach(cv=>drawMap(cv,run));
  const pc=document.getElementById('planetCanvas'); if(pc)drawPlanet(pc,run.planet);
  scrollTerm();
}
function scrollTerm(){ const t=document.getElementById('termBody'); if(t)t.scrollTop=t.scrollHeight; }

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
  // ring / distortion arc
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
  // rocket
  const x=W*.3,y=H*.58;
  px(ctx,x,y,10,34,'#e8f2ff');px(ctx,x+2,y-10,6,10,'#ff5a6e');px(ctx,x-7,y+24,7,12,'#ffb347');px(ctx,x+10,y+24,7,12,'#ffb347');
  px(ctx,x+3,y+8,4,6,'#3fd8ff');px(ctx,x+2,y+34,6,10,'#ffe28a');px(ctx,x+3,y+44,4,8,'#ff7a59');
  // ground
  for(let gx=0;gx<W;gx+=6){const gh=8+Math.sin(gx*.05)*4;px(ctx,gx,H-gh,6,gh,'#0d2b3d');}
}
function drawPlanet(cv,p){
  const ctx=cv.getContext('2d');const W=cv.width,H=cv.height;
  px(ctx,0,0,W,H,'#02030a');drawStars(ctx,W,H,p.seed,130);
  const r=mulberry(p.seed+3);
  for(let i=0;i<26;i++)px(ctx,r()*W,r()*H*.55,10+r()*30,3,'rgba(90,60,180,.15)');
  drawPlanetShape(ctx,W*.5,H*.52,58,p.pal,p.seed);
  // small rocket approaching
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
  // ground
  const r=mulberry(p.seed+31);
  for(let x=0;x<W;x+=6){const gh=16+Math.sin(x*.04+p.seed)*5+r()*4;px(ctx,x,H-gh,6,gh,p.pal[0]);px(ctx,x,H-gh,6,3,p.pal[1]);}
  // ship cross-section
  const sx=38,sy=52,sw=238,sh=86;
  px(ctx,sx,sy,sw,sh,'#13233d');
  px(ctx,sx,sy,sw,6,'#c9d6e8');px(ctx,sx,sy+sh-6,sw,6,'#5a6f8a');
  px(ctx,sx-14,sy+22,14,42,'#8fa8c4'); // nose
  px(ctx,sx+sw,sy+10,16,26,'#ffb347');px(ctx,sx+sw,sy+50,16,26,'#ff7a59'); // fins
  // rooms
  const rooms=[['操縦',sx+8],['物資',sx+62],['医療',sx+116],['機関',sx+170]];
  rooms.forEach(([name,x],i)=>{
    px(ctx,x,sy+12,48,62,'#0a1526');ctx.strokeStyle='#2f6296';ctx.strokeRect(x+.5,sy+12.5,48,62);
    ctx.fillStyle='#849dbc';ctx.font='9px sans-serif';ctx.fillText(name,x+4,sy+22);
    if(i===0){px(ctx,x+8,sy+34,32,14,'#0b3d4a');px(ctx,x+11,sy+37,8,3,'#2fe8c8');px(ctx,x+23,sy+37,8,3,'#3fd8ff');}
    if(i===1){for(let b=0;b<4;b++)px(ctx,x+7+(b%2)*20,sy+34+Math.floor(b/2)*18,16,14,b%2?'#ffb347':'#3fd8ff');}
    if(i===2){px(ctx,x+6,sy+52,36,8,'#e8f2ff');px(ctx,x+20,sy+30,8,8,'#ff5a6e');px(ctx,x+23,sy+27,2,14,'#ff5a6e');}
    if(i===3){px(ctx,x+10,sy+32,26,30,'#26395c');px(ctx,x+16,sy+38,14,14,'#ffe28a');}
  });
  // facilities visual
  const f=run.facilities;
  if(f.solar){px(ctx,sx+30,sy-18,54,12,'#123a6e');for(let i=0;i<5;i++)px(ctx,sx+34+i*11,sy-16,8,8,'#3fd8ff');px(ctx,sx+54,sy-6,4,6,'#c9d6e8');}
  if(f.antenna){px(ctx,sx+210,sy-30,3,30,'#c9d6e8');ctx.strokeStyle='#2fe8c8';ctx.beginPath();ctx.arc(sx+212,sy-32,12,Math.PI*1.15,Math.PI*1.85);ctx.stroke();px(ctx,sx+209,sy-36,6,6,'#ff5a6e');}
  if(f.greenhouse){px(ctx,sx+96,sy-16,44,16,'rgba(47,232,200,.25)');for(let i=0;i<5;i++){px(ctx,sx+101+i*8,sy-10,3,8,'#2fae5f');px(ctx,sx+99+i*8,sy-13,7,4,'#7dff8a');}}
  if(f.shield){ctx.strokeStyle='rgba(63,216,255,.55)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(sx+sw/2,sy+sh/2,sw*.58,sh*.78,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
  if(f.purifier)px(ctx,sx+70,sy+58,12,14,'#3fd8ff');
  if(f.heater)px(ctx,sx+124,sy+58,12,14,'#ff7a59');
  if(f.filter)px(ctx,sx+178,sy+58,12,14,'#7dff8a');
  if(f.medbay)px(ctx,sx+132,sy+40,20,6,'#ffffff');
  if(f.storage)px(ctx,sx+44,sy+58,18,14,'#ffb347');
  // crew figures
  aliveCrew(run).forEach((c,i)=>{
    const x=sx+26+i*72,y=sy+52;
    const suit=['#3fd8ff','#ffb347','#7dff8a'][i%3];
    px(ctx,x,y-14,8,8,'#f2c79b');px(ctx,x-2,y-6,12,14,suit);px(ctx,x-1,y+8,4,8,'#223');px(ctx,x+6,y+8,4,8,'#223');
    if(c.sick>0||c.injury>0)px(ctx,x+10,y-16,4,4,'#ff5a6e');
  });
  // hull damage cracks
  if(run.ship.hull<55){ctx.strokeStyle='#ff5a6e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx+40,sy+8);ctx.lineTo(sx+58,sy+30);ctx.lineTo(sx+48,sy+48);ctx.stroke();}
  if(run.weather==='嵐'){const rr=mulberry(run.day*77);for(let i=0;i<70;i++)px(ctx,rr()*W,rr()*H,2,7,'rgba(160,210,255,.7)');}
}
/* ---------- actions ---------- */
function afterAction(){
  if(G.run){updateBest(); if(G.run.ended){/* keep for end screen, cleared on title/new */}}
  save(); render();
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'); if(!el||el.disabled)return;
  const act=el.dataset.act, run=G.run;
  if(act==='new'){
    if(run&&!run.ended&&!confirm('進行中のランを破棄して新規開始しますか？'))return;
    G.run=newRun(); G.screen='game'; G.modal=null; G.oldRunDiscarded=false; afterAction(); return;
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
  if(act==='skill'){if(buySkill(run,el.dataset.id))afterAction();return;}
  if(act==='salvage'){if(takeSalvage(run,el.dataset.id))afterAction();return;}
  if(act==='to-ration'){run.phase='ration';afterAction();return;}
  if(act==='ration'){
    const r=run.ration.crew[el.dataset.crew]; if(r)r[el.dataset.kind]=!r[el.dataset.kind];
    save();render();return;
  }
  if(act==='power'){
    const k=el.dataset.kind,d=+el.dataset.d;
    run.ration.power[k]=clamp(run.ration.power[k]+d,0,2);
    save();render();return;
  }
  if(act==='confirm-ration'){applyRation(run);afterAction();return;}
  if(act==='assign'){
    const prev=run.assignments[el.dataset.crew]||{};
    run.assignments[el.dataset.crew]={action:el.dataset.action,dest:prev.dest,facility:prev.facility};
    save();render();return;
  }
  if(act==='dest'){
    const a=run.assignments[el.dataset.crew]||{action:'expedition'};
    a.dest=el.dataset.id; run.assignments[el.dataset.crew]=a; save();render();return;
  }
  if(act==='facility'){
    const a=run.assignments[el.dataset.crew]||{action:'build'};
    a.facility=el.dataset.id; run.assignments[el.dataset.crew]=a; save();render();return;
  }
  if(act==='confirm-assign'){resolveAssignments(run);afterAction();return;}
  if(act==='event'){resolveEvent(run,+el.dataset.i);afterAction();return;}
  if(act==='return-home'){chooseReturn(run,false);afterAction();return;}
  if(act==='return-next'){chooseReturn(run,true);G.modal=null;afterAction();return;}
});
if(typeof document!=='undefined'&&document.getElementById('app')){
  load(); render();
  if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js?v=2').catch(()=>{});
  }
}
if(typeof module!=='undefined'&&module.exports){
  module.exports={newRun,takeSalvage,applyRation,resolveAssignments,resolveEvent,resolveNight,chooseReturn,buySkill,scoreOf,autoPlay,genPlanet,SKILLS,EVENTS,FACILITIES,aliveCrew};
}
