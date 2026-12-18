'use strict';
/* RETURN WINDOW v1 — 異星サバイバル・ローグライク */
const SAVE_KEY = 'return-window-v1';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const rf = (rng, a, b) => a + rng() * (b - a);
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const RES = [
  { id: 'food', name: '食料' }, { id: 'water', name: '水' }, { id: 'metal', name: '金属' },
  { id: 'parts', name: '電子部品' }, { id: 'sample', name: '生体サンプル' }, { id: 'fuel', name: '燃料' }
];
const RES_NAME = Object.fromEntries(RES.map(r => [r.id, r.name]));

const PLANET_TYPES = [
  { id: 'ice', name: '氷結惑星', accent: '#7fe8ff', ground: ['#0d2438', '#17456b', '#2b7fb8', '#bfeaff'],
    temp: [-72, -28], tox: [0, 22], oxy: [6, 24], rad: [0, 28], storm: [12, 42], bio: [1, 3], res: [0.75, 1.15],
    nodes: { water: 3, cave: 3, crystal: 2, spring: 2, mineral: 2, plants: 1 } },
  { id: 'desert', name: '砂漠惑星', accent: '#ffb347', ground: ['#2e1c0c', '#5a3a18', '#a8742e', '#ffd98a'],
    temp: [28, 62], tox: [2, 30], oxy: [8, 26], rad: [5, 45], storm: [18, 55], bio: [1, 4], res: [0.7, 1.1],
    nodes: { mineral: 3, cave: 3, ruins: 2, water: 1, nest: 2, crystal: 1 } },
  { id: 'ocean', name: '海洋惑星', accent: '#3fd8ff', ground: ['#06222e', '#0b4258', '#14708f', '#7fe8d8'],
    temp: [-6, 30], tox: [0, 28], oxy: [18, 40], rad: [0, 20], storm: [20, 58], bio: [2, 4], res: [0.95, 1.45],
    nodes: { water: 4, plants: 3, swamp: 3, spring: 1, cave: 1, nest: 2 } },
  { id: 'jungle', name: '密林惑星', accent: '#7dff8a', ground: ['#0a2412', '#16452a', '#227a44', '#a8f0a0'],
    temp: [14, 42], tox: [8, 45], oxy: [24, 48], rad: [0, 18], storm: [15, 48], bio: [3, 5], res: [1.1, 1.6],
    nodes: { plants: 4, swamp: 3, water: 3, nest: 3, ruins: 2, cave: 1 } },
  { id: 'volcano', name: '火山惑星', accent: '#ff7a59', ground: ['#260d0d', '#4a1810', '#8a2e18', '#ffb347'],
    temp: [35, 78], tox: [25, 70], oxy: [2, 16], rad: [10, 50], storm: [8, 35], bio: [1, 3], res: [0.9, 1.4],
    nodes: { mineral: 4, cave: 3, spring: 2, crystal: 2, ruins: 1, nest: 1 } },
  { id: 'crystal', name: '結晶惑星', accent: '#c792ff', ground: ['#180d30', '#32205e', '#5a3aa8', '#e0c8ff'],
    temp: [-35, 18], tox: [5, 40], oxy: [4, 20], rad: [15, 60], storm: [5, 30], bio: [2, 4], res: [0.9, 1.35],
    nodes: { crystal: 4, cave: 3, mineral: 3, ruins: 2, water: 1, tower: 2 } },
  { id: 'rad', name: '放射線汚染惑星', accent: '#d8ff5a', ground: ['#1c240c', '#3a4a16', '#6b8a24', '#e8ffb0'],
    temp: [-15, 38], tox: [20, 65], oxy: [5, 22], rad: [55, 98], storm: [10, 40], bio: [2, 5], res: [0.8, 1.25],
    nodes: { ruins: 3, wreck: 3, swamp: 2, cave: 2, mineral: 2, nest: 2 } }
];
const PLANET_SYL = ['ケ', 'ル', 'ヴァ', 'ン', 'オ', 'ル', 'セ', 'タ', 'ミ', 'ラ', 'ノ', 'ク', 'ス', 'ア', 'イ', 'ゼ', 'ド', 'ラ', 'フ', 'ェ', 'ギ', 'ル', 'ハ', 'ロ', 'ム', 'サ', 'ティ', 'ユ', 'グ', 'ナ'];
function planetName(rng) {
  let n = '';
  const len = ri(rng, 2, 4);
  for (let i = 0; i < len; i++) n += pick(rng, PLANET_SYL);
  return n + '-' + ri(rng, 2, 99);
}

/* 地点: loot=探索で得やすい資源, gather=採集資源, danger=基礎危険度 */
const NODE_TYPES = {
  crash:   { name: '不時着地点', danger: 0, loot: { parts: 2, metal: 2, fuel: 1 }, gather: null, desc: '壊れた探査船。休息と充電、修理と製作ができる。' },
  water:   { name: '水源', danger: 1, loot: { water: 4, food: 1, sample: 1 }, gather: 'water', desc: '飲用に適した水が湧いている。' },
  plants:  { name: '異星植物群', danger: 1, loot: { food: 4, sample: 2, water: 1 }, gather: 'food', desc: '食用になりそうな植物が群生している。' },
  cave:    { name: '洞窟', danger: 2, loot: { metal: 3, parts: 1, sample: 1, water: 1 }, gather: 'metal', desc: '天候をしのげる。奥に何かいる気配もする。' },
  mineral: { name: '鉱脈', danger: 1, loot: { metal: 5, fuel: 1 }, gather: 'metal', desc: '有用な鉱石が露出している。' },
  ruins:   { name: '古代遺跡', danger: 3, loot: { parts: 3, sample: 2, metal: 1, fuel: 1 }, gather: 'parts', desc: '先住文明の痕跡。貴重な物資と罠の気配。' },
  wreck:   { name: '船の残骸', danger: 2, loot: { parts: 3, metal: 2, fuel: 2, food: 1 }, gather: 'parts', desc: 'かつて墜落した別の船。物資が残っている。' },
  nest:    { name: '生物の巣', danger: 4, loot: { sample: 4, food: 2 }, gather: 'sample', desc: '異星生物の巣。サンプルは豊富だが危険。' },
  tower:   { name: '観測塔', danger: 2, loot: { parts: 2, sample: 1 }, gather: 'parts', desc: '周囲をスキャンできる古い塔。' },
  spring:  { name: '温泉', danger: 1, loot: { water: 2, sample: 1 }, gather: 'water', desc: '地熱で温かい泉。体温と体力を整えられる。' },
  crystal: { name: '結晶原', danger: 2, loot: { sample: 2, fuel: 2, metal: 1 }, gather: 'fuel', desc: 'エネルギーを蓄えた結晶が林立する。' },
  swamp:   { name: '沼地', danger: 3, loot: { water: 2, food: 2, sample: 2 }, gather: 'food', desc: '足場が悪く、毒性のある霧が漂う。' }
};

const CREATURES = [
  { id: 'shell', name: '甲殻獣', trait: 'armor', traitName: '装甲', hp: 62, dmg: 11, colors: ['#8a6b3a', '#c9a45a', '#3a2c14'], shape: 'quad' },
  { id: 'sting', name: '毒針蟲', trait: 'poison', traitName: '毒', hp: 34, dmg: 8, colors: ['#5a8a24', '#a8d83a', '#243a0c'], shape: 'bug' },
  { id: 'gale', name: '疾風獣', trait: 'fast', traitName: '高速', hp: 40, dmg: 10, colors: ['#3a7fb8', '#7fc8ff', '#12283e'], shape: 'quad' },
  { id: 'swarm', name: '群棲獣', trait: 'swarm', traitName: '群れ', hp: 48, dmg: 7, colors: ['#a85a2e', '#ffb347', '#3e2010'], shape: 'swarm' },
  { id: 'mimic', name: '擬態植物', trait: 'mimic', traitName: '擬態', hp: 44, dmg: 13, colors: ['#227a44', '#7dff8a', '#0c2e18'], shape: 'plant' },
  { id: 'volt', name: '放電獣', trait: 'electric', traitName: '放電', hp: 42, dmg: 9, colors: ['#c9b83a', '#ffe28a', '#4a3e0c'], shape: 'quad' },
  { id: 'regen', name: '再生体', trait: 'regen', traitName: '再生', hp: 55, dmg: 9, colors: ['#b83a6b', '#ff8ab0', '#3e0c20'], shape: 'blob' },
  { id: 'ghost', name: '透明獣', trait: 'camo', traitName: '透明化', hp: 38, dmg: 12, colors: ['#7d97b8', '#d7e9ff', '#2c3e55'], shape: 'quad' },
  { id: 'brute', name: '巨獣', trait: 'brute', traitName: '巨体', hp: 95, dmg: 16, colors: ['#6b3a8a', '#b07fe8', '#24102e'], shape: 'brute' },
  { id: 'para', name: '寄生体', trait: 'parasite', traitName: '寄生', hp: 36, dmg: 7, colors: ['#8a2432', '#ff5a6e', '#2e0a10'], shape: 'bug' }
];

const SKILL_BRANCHES = [
  { id: 'explore', name: '探索', color: '#3fd8ff', nodes: [
    { id: 'ex1', name: '地形スキャン', desc: '隣接地点の正体と危険度が分かる' },
    { id: 'ex2', name: '軽量装備', desc: '移動時の空腹・水分消費が半減' },
    { id: 'ex3', name: '資源感知', desc: '探索・採集の入手量+1' },
    { id: 'ex4', name: '広域スキャン', desc: '全地点の正体が分かる' },
    { id: 'ex5', name: '行動最適化', desc: '1日の行動ポイント+1' },
    { id: 'ex6', name: '遺跡解析', desc: '遺跡・観測塔の探索でスキルP獲得率上昇' }
  ]},
  { id: 'combat', name: '戦闘', color: '#ff5a6e', nodes: [
    { id: 'cb1', name: '武器訓練', desc: '攻撃力+25%' },
    { id: 'cb2', name: '弱点解析', desc: 'クリティカル率+20%' },
    { id: 'cb3', name: '罠設置', desc: '戦闘開始時に敵へダメージ、夜襲被害軽減' },
    { id: 'cb4', name: '連撃', desc: '攻撃時に30%で追撃' },
    { id: 'cb5', name: '装甲貫通', desc: '装甲の軽減を無効化' },
    { id: 'cb6', name: '必殺プロトコル', desc: '特殊攻撃が大幅強化、再使用短縮' }
  ]},
  { id: 'survive', name: '生存', color: '#7dff8a', nodes: [
    { id: 'sv1', name: '節食・節水', desc: '空腹・水分の減少-30%' },
    { id: 'sv2', name: '耐寒・耐熱', desc: '体温変化を半減' },
    { id: 'sv3', name: '毒性耐性', desc: '大気毒性による汚染を大幅軽減' },
    { id: 'sv4', name: '放射線耐性', desc: '放射線による汚染を大幅軽減' },
    { id: 'sv5', name: '応急処置', desc: '休息と食事でHPも回復' },
    { id: 'sv6', name: '適応体質', desc: '毎夜、汚染が減少し体温が安定' }
  ]},
  { id: 'tech', name: '技術', color: '#ffb347', nodes: [
    { id: 'tc1', name: '修理効率', desc: '修理の回復量2倍' },
    { id: 'tc2', name: '電力管理', desc: 'スーツ電力の消費-40%' },
    { id: 'tc3', name: '採集ドローン', desc: '毎朝ランダムな資源を1つ回収' },
    { id: 'tc4', name: '自動修理', desc: '毎夜スーツ耐久+8' },
    { id: 'tc5', name: '信号解析', desc: '天候予報が正確になり、良いイベント率上昇' },
    { id: 'tc6', name: 'ナノマシン', desc: '毎夜HP+6、汚染-4' }
  ]}
];
const SKILL_MAP = {};
SKILL_BRANCHES.forEach(b => b.nodes.forEach((n, i) => { SKILL_MAP[n.id] = { ...n, branch: b.id, tier: i, prev: i ? b.nodes[i - 1].id : null }; }));

const CRAFTS = [
  { id: 'filter', name: '浄水フィルター', desc: '毒性による汚染を軽減', cost: { metal: 1, parts: 1 }, kind: 'equip' },
  { id: 'heater', name: 'ヒーター', desc: '寒冷時の体温低下を防ぐ（電力消費）', cost: { metal: 2, parts: 1 }, kind: 'equip' },
  { id: 'cooler', name: '冷却ベスト', desc: '高温時の体温上昇を防ぐ（電力消費）', cost: { metal: 1, parts: 2 }, kind: 'equip' },
  { id: 'weapon', name: '武器改造', desc: '攻撃力+30%', cost: { metal: 2, parts: 1 }, kind: 'equip' },
  { id: 'armor', name: '装甲プレート', desc: '被ダメージ-25%', cost: { metal: 3 }, kind: 'equip' },
  { id: 'battery', name: '大容量バッテリー', desc: '電力上限+40、即時充電', cost: { parts: 2, fuel: 1 }, kind: 'equip' },
  { id: 'solar', name: 'ソーラーパネル', desc: '毎朝、電力を充電', cost: { metal: 2, parts: 2 }, kind: 'equip' },
  { id: 'drone', name: '小型ドローン', desc: '毎朝、食料か水を回収', cost: { parts: 3 }, kind: 'equip' },
  { id: 'trapkit', name: '罠キット', desc: '夜襲の被害を軽減', cost: { metal: 2 }, kind: 'equip' },
  { id: 'radshield', name: '放射線シールド', desc: '放射線による汚染を軽減', cost: { metal: 2, parts: 1 }, kind: 'equip' },
  { id: 'o2tank', name: '酸素タンク', desc: '低酸素でも電力消費が増えない', cost: { metal: 1, parts: 1 }, kind: 'equip' },
  { id: 'boots', name: '重力ブーツ', desc: '高重力でも移動消費が増えない', cost: { metal: 2, parts: 1 }, kind: 'equip' },
  { id: 'scanner', name: '携帯スキャナー', desc: '隣接地点の正体が分かる', cost: { parts: 2 }, kind: 'equip' },
  { id: 'amp', name: '信号増幅器', desc: '帰還時のスコアボーナス', cost: { parts: 2, fuel: 1 }, kind: 'equip' },
  { id: 'arm', name: '採集アーム', desc: '採集の入手量+1', cost: { metal: 2, parts: 1 }, kind: 'equip' },
  { id: 'cloak', name: '偽装マント', desc: '遭遇率と夜襲率が低下', cost: { sample: 2, parts: 1 }, kind: 'equip' },
  { id: 'medkit', name: '応急キット', desc: '使用でHP+40', cost: { sample: 1, food: 1 }, kind: 'use' },
  { id: 'antidote', name: '解毒剤', desc: '使用で汚染-45', cost: { sample: 2 }, kind: 'use' },
  { id: 'flash', name: '閃光弾', desc: '戦闘で敵を怯ませ確実に逃走', cost: { metal: 1, fuel: 1 }, kind: 'use' },
  { id: 'fuelcell', name: '燃料セル', desc: '使用で電力+60', cost: { fuel: 1, parts: 1 }, kind: 'use' }
];
const CRAFT_MAP = Object.fromEntries(CRAFTS.map(c => [c.id, c]));

/* イベント30種: effects は即時適用、chance は確率分岐 */
const EVENTS = [
  { id: 'storm', title: '嵐の接近', text: '空が暗転し、強風が吹き荒れ始めた。', choices: [
    { label: '岩陰に避難する', chance: { p: 0.8, ok: {}, ng: { suit: -12 }, okText: '嵐をやり過ごした。', ngText: '飛来物でスーツが傷ついた。' } },
    { label: '強行して進む', effects: { suit: -8, power: -6 }, log: '嵐の中を進み、スーツが消耗した。' } ] },
  { id: 'flare', title: '恒星フレア', text: '計器が放射線量の急上昇を警告している。', choices: [
    { label: '遮蔽物の陰に入る', effects: { contam: 4 }, log: 'フレアの影響を最小限に抑えた。' },
    { label: '観測データを取る', effects: { contam: 14, sample: 1 }, log: '貴重なデータと引き換えに被曝した。' } ] },
  { id: 'migration', title: '生物の大移動', text: '地平線から異星生物の群れが近づいてくる。', choices: [
    { label: '息を潜めてやり過ごす', chance: { p: 0.75, ok: {}, ng: { hp: -12 }, okText: '群れは通り過ぎた。', ngText: 'はぐれた個体に襲われた。' } },
    { label: '威嚇して追い払う', chance: { p: 0.5, ok: { sample: 2 }, ng: { hp: -18 }, okText: '群れを散らし、サンプルを得た。', ngText: '逆に襲いかかられた。' } } ] },
  { id: 'signal', title: '遭難信号', text: '弱い遭難信号を受信した。発信源は遠くない。', choices: [
    { label: '信号を追う', chance: { p: 0.65, ok: { parts: 2, food: 1 }, ng: { hp: -10 }, okText: '旧式の探査機を発見し、部品を回収した。', ngText: '罠のような地形で負傷した。' } },
    { label: '無視する', effects: {}, log: '信号はやがて途絶えた。' } ] },
  { id: 'device', title: '古代装置', text: '石造りの装置がかすかに発光している。', choices: [
    { label: '起動する', chance: { p: 0.55, ok: { power: 40, sp: 1 }, ng: { hp: -14, contam: 8 }, okText: '装置がスーツを充電し、知識が流れ込んだ。', ngText: '放電と未知の粒子を浴びた。' } },
    { label: '部品だけ回収する', effects: { parts: 1 }, log: '外装の部品を外して回収した。' } ] },
  { id: 'meteor', title: '隕石の落下', text: '近くの地面に隕石が落下し、煙が上がっている。', choices: [
    { label: '落下地点を調べる', chance: { p: 0.7, ok: { metal: 3, fuel: 1 }, ng: { hp: -8 }, okText: '希少金属を含む隕石を回収した。', ngText: '余熱で火傷を負った。' } },
    { label: '近づかない', effects: {}, log: '煙を遠くから眺めた。' } ] },
  { id: 'fruit', title: '光る果実', text: '淡く光る果実が実っている。食用かどうか不明だ。', choices: [
    { label: '食べる', chance: { p: 0.6, ok: { hunger: 35, hp: 8 }, ng: { hp: -12, contam: 10 }, okText: '甘く、体力が戻った。', ngText: '毒に当たった。' } },
    { label: 'サンプルとして採取', effects: { sample: 1 }, log: '果実を採取した。' } ] },
  { id: 'spring2', title: '地下水脈', text: '地面の割れ目から清らかな水が湧いている。', choices: [
    { label: '汲んで飲む', effects: { water: 2, thirst: 30 }, log: '喉を潤し、水を補給した。' },
    { label: '位置を記録する', effects: { sp: 1 }, log: '水脈の位置を記録し、知見を得た。' } ] },
  { id: 'quake', title: '地震', text: '地面が大きく揺れ、岩が崩れ落ちた。', choices: [
    { label: '開けた場所へ逃げる', chance: { p: 0.8, ok: {}, ng: { hp: -10 }, okText: '無事にやり過ごした。', ngText: '落石で負傷した。' } },
    { label: '荷物を守る', chance: { p: 0.6, ok: {}, ng: { hp: -16 }, okText: '荷物も体も無事だった。', ngText: '崩落に巻き込まれた。' } } ] },
  { id: 'fog', title: '毒霧', text: '色のついた霧が辺りを覆い始めた。', choices: [
    { label: 'フィルターを最大出力にする', effects: { power: -12 }, log: '電力を消費して毒霧をしのいだ。' },
    { label: '息を止めて駆け抜ける', effects: { contam: 12, hunger: -8 }, log: '霧を吸い込みながら脱出した。' } ] },
  { id: 'cache', title: '補給ポッド', text: '半分埋まった補給ポッドを発見した。', choices: [
    { label: '開ける', chance: { p: 0.75, ok: { food: 2, water: 1, parts: 1 }, ng: { suit: -10 }, okText: '食料と部品が入っていた。', ngText: '開封機構が暴発し、スーツが傷ついた。' } },
    { label: '慎重に解体する', effects: { metal: 1, parts: 1 }, log: 'ポッド自体を部品として回収した。' } ] },
  { id: 'beast', title: '負傷した生物', text: '傷ついた異星生物がうずくまっている。', choices: [
    { label: '治療を試みる', chance: { p: 0.6, ok: { sample: 2 }, ng: { hp: -10 }, okText: '生物は去り、体液サンプルが残った。', ngText: '驚いた生物に噛まれた。' } },
    { label: 'とどめを刺す', effects: { food: 2, sample: 1 }, log: '食料とサンプルを得た。' },
    { label: '立ち去る', effects: {}, log: '生物を刺激せずに離れた。' } ] },
  { id: 'aurora', title: 'オーロラ', text: '空一面に光のカーテンが揺れている。', choices: [
    { label: '観測する', effects: { sp: 1 }, log: '磁場の変化から知見を得た。' },
    { label: '休む', effects: { hp: 6 }, log: '光の下で少し回復した。' } ] },
  { id: 'ruinwall', title: '壁画', text: '遺跡の壁に、この惑星の生物の壁画が残っている。', choices: [
    { label: '解読する', effects: { sp: 1 }, log: '生物の習性を学んだ。' },
    { label: '写真だけ撮る', effects: { sample: 1 }, log: '記録データを保存した。' } ] },
  { id: 'sand', title: '砂嵐／吹雪', text: '視界がほぼゼロになった。', choices: [
    { label: 'その場で待つ', effects: { hunger: -10, thirst: -10 }, log: '嵐が過ぎるのを待った。' },
    { label: '計器を頼りに進む', chance: { p: 0.55, ok: {}, ng: { suit: -14, power: -10 }, okText: 'なんとか進めた。', ngText: '地形にぶつかりスーツが損傷した。' } } ] },
  { id: 'egg', title: '巨大な卵', text: '人の背丈ほどの卵が置かれている。中で何かが動いた。', choices: [
    { label: '割って調べる', chance: { p: 0.5, ok: { food: 3, sample: 1 }, ng: { hp: -16 }, okText: '栄養豊富な中身を得た。', ngText: '孵化した幼体に襲われた。' } },
    { label: 'そっと離れる', effects: {}, log: '親が戻る前に離れた。' } ] },
  { id: 'geyser', title: '間欠泉', text: '熱水が周期的に噴き上がっている。', choices: [
    { label: '熱水を汲む', chance: { p: 0.7, ok: { water: 2 }, ng: { hp: -10 }, okText: '湯を冷まして水を得た。', ngText: '熱水を浴びて火傷した。' } },
    { label: '地熱で充電する', effects: { power: 25 }, log: '地熱発電で充電した。' } ] },
  { id: 'comet', title: '彗星の尾', text: '彗星の尾が空を横切り、氷の粒が降り注ぐ。', choices: [
    { label: '氷を集める', effects: { water: 2 }, log: '清らかな氷を集めた。' },
    { label: 'シェルターに入る', effects: {}, log: '降り注ぐ氷を避けた。' } ] },
  { id: 'whisper', title: '囁き声', text: '風に混じって、人の声のような音が聞こえる。', choices: [
    { label: '音の方向へ進む', chance: { p: 0.5, ok: { parts: 2 }, ng: { hp: -8 }, okText: '音響装置の残骸を発見した。', ngText: '音に誘われて危険地帯に入った。' } },
    { label: '無視して進む', effects: {}, log: '幻聴だと判断した。' } ] },
  { id: 'shrine', title: '石の祭壇', text: '整然と積まれた石の祭壇に、結晶が供えられている。', choices: [
    { label: '結晶を取る', chance: { p: 0.6, ok: { fuel: 2, sample: 1 }, ng: { contam: 12 }, okText: '高エネルギー結晶を得た。', ngText: '結晶から未知の粒子が放たれた。' } },
    { label: '供物を置く', req: { food: 1 }, effects: { food: -1, sp: 1 }, log: '食料を供え、静かな気持ちになった。' } ] },
  { id: 'cavein', title: '落盤の予兆', text: '天井から小石がぱらぱらと落ちてくる。', choices: [
    { label: 'すぐ脱出する', effects: { hunger: -6 }, log: '崩落前に脱出した。' },
    { label: '鉱石を拾ってから出る', chance: { p: 0.6, ok: { metal: 2 }, ng: { hp: -14 }, okText: '鉱石を持って脱出した。', ngText: '崩落に巻き込まれた。' } } ] },
  { id: 'rain', title: '恵みの雨', text: '穏やかな雨が降り始めた。', choices: [
    { label: '雨水を集める', effects: { water: 2, thirst: 20 }, log: '雨水を集めて飲んだ。' },
    { label: '植物の様子を観察する', effects: { sample: 1 }, log: '雨で活性化した植物を採取した。' } ] },
  { id: 'acidrain', title: '酸性雨', text: '肌を刺すような雨が降ってきた。', choices: [
    { label: '覆いの下に避難する', effects: { hunger: -6 }, log: '雨が止むまで待った。' },
    { label: '雨の中を進む', effects: { suit: -12 }, log: 'スーツの表面が溶けた。' } ] },
  { id: 'drone', title: '故障ドローン', text: '旧式の探査ドローンが地面に転がっている。', choices: [
    { label: '修理を試みる', req: { parts: 1 }, chance: { p: 0.7, ok: { parts: -1, sample: 2 }, ng: { parts: -1 }, okText: 'ドローンが集めたデータを回収した。', ngText: '修理できなかった。' } },
    { label: '解体する', effects: { parts: 1, metal: 1 }, log: '部品として回収した。' } ] },
  { id: 'hunter', title: '捕食者の気配', text: '背後から視線を感じる。何かが付けている。', choices: [
    { label: '足跡を消して隠れる', chance: { p: 0.7, ok: {}, ng: { hp: -12 }, okText: '気配は消えた。', ngText: '襲撃を受けた。' } },
    { label: '音を立てて威嚇する', chance: { p: 0.5, ok: { sample: 1 }, ng: { hp: -14 }, okText: '捕食者は去り、痕跡を採取した。', ngText: '挑発と受け取られた。' } } ] },
  { id: 'glow', title: '発光する洞窟', text: '壁一面が淡く光る鉱物で覆われている。', choices: [
    { label: '鉱物を採取する', effects: { fuel: 1, sample: 1 }, log: '発光鉱物を採取した。' },
    { label: '光で充電する', effects: { power: 20 }, log: '光エネルギーを変換して充電した。' } ] },
  { id: 'corpse', title: '先行探査者の亡骸', text: '古い宇宙服を着た亡骸と、記録装置が残っている。', choices: [
    { label: '記録を読む', effects: { sp: 1, parts: 1 }, log: '先行者の知見と部品を得た。' },
    { label: '物資だけ回収する', effects: { food: 1, water: 1 }, log: '残された物資を回収した。' } ] },
  { id: 'bloom', title: '一斉開花', text: '異星植物が一斉に開花し、花粉が舞っている。', choices: [
    { label: '花粉を採取する', effects: { sample: 2 }, log: '貴重な花粉サンプルを得た。' },
    { label: 'マスクを締めて進む', effects: { power: -6 }, log: '花粉を避けて進んだ。' } ] },
  { id: 'echo', title: '共鳴する岩', text: '岩が低く唸るような音を発している。', choices: [
    { label: '振動を解析する', effects: { sp: 1 }, log: '地殻の構造を理解した。' },
    { label: '岩を割る', chance: { p: 0.6, ok: { metal: 2 }, ng: { hp: -8 }, okText: '内部の金属を回収した。', ngText: '破片で負傷した。' } } ] },
  { id: 'window', title: '歪みの残響', text: '空に一瞬、宇宙の歪みの残像が見えた。', choices: [
    { label: '観測を続ける', chance: { p: 0.6, ok: { sp: 1 }, ng: { contam: 8 }, okText: '帰還ウィンドウの周期を掴んだ。', ngText: '歪みの放射を浴びた。' } },
    { label: '目を逸らす', effects: {}, log: '残像は消えた。' } ] }
];

/* ---------------- core logic ---------------- */
const WEATHERS = ['晴天', '曇天', '雨', '霧', '嵐', 'フレア'];
function generatePlanet(stage, rng) {
  const type = pick(rng, PLANET_TYPES);
  const p = {
    typeId: type.id, typeName: type.name, name: planetName(rng),
    temp: Math.round(rf(rng, type.temp[0], type.temp[1])),
    gravity: Math.round(rf(rng, 0.5, 1.8) * 100) / 100,
    tox: Math.round(rf(rng, type.tox[0], type.tox[1])),
    oxy: Math.round(rf(rng, type.oxy[0], type.oxy[1])),
    rad: Math.round(rf(rng, type.rad[0], type.rad[1])),
    storm: Math.round(rf(rng, type.storm[0], type.storm[1])),
    bio: ri(rng, type.bio[0], type.bio[1]) + Math.floor((stage - 1) / 3),
    richness: Math.round(rf(rng, type.res[0], type.res[1]) * 100) / 100,
    foodRich: 1, foodTox: 10, waterRich: 1,
    seed: Math.floor(rng() * 1e9)
  };
  p.bio = clamp(p.bio, 1, 6);
  const foodBase = { ice: 0.55, desert: 0.6, ocean: 1.25, jungle: 1.55, volcano: 0.5, crystal: 0.8, rad: 0.9 }[type.id] || 1;
  const waterBase = { ice: 1.1, desert: 0.45, ocean: 1.7, jungle: 1.3, volcano: 0.55, crystal: 0.8, rad: 0.9 }[type.id] || 1;
  p.foodRich = Math.round(clamp(foodBase * rf(rng, 0.7, 1.35), 0.3, 2) * 100) / 100;
  p.waterRich = Math.round(clamp(waterBase * rf(rng, 0.7, 1.35), 0.3, 2.2) * 100) / 100;
  p.foodTox = Math.round(clamp(p.tox * rf(rng, 0.4, 0.9) + rf(rng, 0, 18), 0, 75));
  p.targetDays = stage === 1 ? 10 : 8 + stage * 2 + ri(rng, 0, 1);
  p.hazard = Math.round((1 + (stage - 1) * 0.18 + Math.abs(p.temp - 18) / 130 + p.tox / 260 +
    p.rad / 260 + p.storm / 320 + p.bio * 0.04 + Math.abs(p.gravity - 1) * 0.16) * 100) / 100;
  return p;
}
function planetType(planet) { return PLANET_TYPES.find(t => t.id === planet.typeId) || PLANET_TYPES[0]; }

function generateMap(planet, stage, rng) {
  const type = planetType(planet);
  const guaranteed = ['water', 'plants', 'plants', 'mineral', 'cave', 'wreck', 'ruins', 'tower', 'nest'];
  const weighted = [];
  Object.entries(type.nodes).forEach(([k, w]) => { for (let i = 0; i < w; i++) weighted.push(k); });
  const types = ['crash', ...guaranteed];
  while (types.length < 14) types.push(pick(rng, weighted));
  const nodes = [{ id: 0, type: 'crash', x: 50, y: 54 }];
  for (let i = 1; i < types.length; i++) {
    let x = 50, y = 50, ok = false;
    for (let t = 0; t < 80 && !ok; t++) {
      const ang = rng() * Math.PI * 2, dist = rf(rng, 17, 43);
      x = clamp(50 + Math.cos(ang) * dist, 9, 91);
      y = clamp(52 + Math.sin(ang) * dist * 0.92, 11, 90);
      ok = nodes.every(n => Math.hypot(n.x - x, n.y - y) >= 15);
    }
    nodes.push({ id: i, type: types[i], x: Math.round(x), y: Math.round(y) });
  }
  nodes.forEach(n => {
    const base = NODE_TYPES[n.type].danger;
    const distC = Math.hypot(n.x - 50, n.y - 54);
    n.danger = n.type === 'crash' ? 0 :
      clamp(base + ri(rng, -1, 1) + Math.floor((stage - 1) / 2) + (distC > 34 ? 1 : 0) - (distC < 20 ? 1 : 0), 0, 5);
    n.rich = Math.round(planet.richness * rf(rng, 0.7, 1.45) * 100) / 100;
    n.stock = ri(rng, 3, 6);
    n.explored = n.type === 'crash';
    n.scanned = n.type === 'crash';
    n.visited = n.type === 'crash';
  });
  const edges = [], seen = new Set();
  const addEdge = (a, b) => {
    if (a === b) return;
    const k = Math.min(a, b) + '-' + Math.max(a, b);
    if (!seen.has(k)) { seen.add(k); edges.push([a, b]); }
  };
  const dist = (a, b) => Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
  const connected = new Set([0]);
  while (connected.size < nodes.length) {
    let best = null;
    nodes.forEach(n => {
      if (connected.has(n.id)) return;
      connected.forEach(c => { const d = dist(n.id, c); if (!best || d < best.d) best = { a: c, b: n.id, d }; });
    });
    addEdge(best.a, best.b); connected.add(best.b);
  }
  nodes.forEach(n => {
    const near = nodes.filter(m => m.id !== n.id).sort((a, b) => dist(n.id, a.id) - dist(n.id, b.id));
    addEdge(n.id, near[0].id);
    if (rng() < 0.55) addEdge(n.id, near[1].id);
  });
  return { nodes, edges };
}
function neighbors(run, id) {
  const out = [];
  run.edges.forEach(([a, b]) => { if (a === id) out.push(b); if (b === id) out.push(a); });
  return out;
}

function newRun(seed) {
  const rng = mulberry32(seed || Math.floor(Math.random() * 1e9));
  const planet = generatePlanet(1, rng);
  const map = generateMap(planet, 1, rng);
  return {
    stage: 1, day: 1, targetDays: planet.targetDays, ap: 3,
    totalDays: 0, planetsCleared: 0, planetsVisited: 1, hazardSum: planet.hazard,
    kills: 0, samplesTotal: 0, exploredTotal: 0,
    skillPoints: 1, skills: [], equips: {}, uses: {},
    player: { hp: 100, maxHp: 100, hunger: 82, thirst: 82, temp: 50, power: 85, suit: 100, contam: 0 },
    res: { food: 3, water: 3, metal: 2, parts: 1, sample: 0, fuel: 0 },
    planet, nodes: map.nodes, edges: map.edges, current: 0,
    weather: '晴天', forecast: '晴天', specialCd: 0, pendingNight: false,
    combat: null, eventId: null, dead: null, cleared: false, lastCause: '異星の環境',
    log: ['不時着した。帰還ウィンドウまで生き延びろ。']
  };
}
function nextPlanet(run, rng) {
  run.stage += 1;
  run.planet = generatePlanet(run.stage, rng);
  const map = generateMap(run.planet, run.stage, rng);
  run.nodes = map.nodes; run.edges = map.edges; run.current = 0;
  run.day = 1; run.targetDays = run.planet.targetDays; run.ap = maxAp(run);
  run.planetsVisited += 1; run.hazardSum += run.planet.hazard;
  run.cleared = false; run.weather = '晴天'; run.forecast = '晴天';
  run.player.hp = clamp(run.player.hp + 25, 0, run.player.maxHp);
  run.player.power = maxPower(run);
  run.player.suit = clamp(run.player.suit + 25, 0, 100);
  run.player.hunger = clamp(run.player.hunger + 20, 0, 100);
  run.player.thirst = clamp(run.player.thirst + 20, 0, 100);
  run.player.temp = 50;
  addLog(run, '歪みに再び捕まり、新たな惑星へ落下した。');
}
const hasSkill = (run, id) => run.skills.includes(id);
const hasEquip = (run, id) => (run.equips[id] || 0) > 0;
const maxAp = (run) => 3 + (hasSkill(run, 'ex5') ? 1 : 0);
const maxPower = (run) => 100 + (hasEquip(run, 'battery') ? 40 : 0);
function addLog(run, msg) { run.log.unshift(msg); run.log = run.log.slice(0, 6); }
function nodeKnown(run, node) {
  if (node.explored || node.scanned || node.visited) return true;
  if (hasSkill(run, 'ex4')) return true;
  if ((hasSkill(run, 'ex1') || hasEquip(run, 'scanner')) && neighbors(run, run.current).includes(node.id)) return true;
  return false;
}
function applyEffects(run, eff) {
  if (!eff) return;
  const p = run.player;
  if (eff.hp) p.hp = clamp(p.hp + eff.hp, 0, p.maxHp);
  if (eff.hunger) p.hunger = clamp(p.hunger + eff.hunger, 0, 100);
  if (eff.thirst) p.thirst = clamp(p.thirst + eff.thirst, 0, 100);
  if (eff.power) p.power = clamp(p.power + eff.power, 0, maxPower(run));
  if (eff.suit) p.suit = clamp(p.suit + eff.suit, 0, 100);
  if (eff.contam) p.contam = clamp(p.contam + eff.contam, 0, 100);
  if (eff.temp) p.temp = clamp(p.temp + eff.temp, 0, 100);
  RES.forEach(r => {
    if (eff[r.id]) {
      run.res[r.id] = Math.max(0, run.res[r.id] + eff[r.id]);
      if (r.id === 'sample' && eff.sample > 0) run.samplesTotal += eff.sample;
    }
  });
  if (eff.sp) run.skillPoints += eff.sp;
  if (eff.ap) run.ap = Math.max(0, run.ap + eff.ap);
}
function checkDeath(run) {
  if (run.dead) return true;
  const p = run.player;
  if (p.contam >= 100) run.dead = run.planet.rad > run.planet.tox ? '放射線被曝' : '大気毒性による中毒';
  else if (p.suit <= 0) run.dead = 'スーツ破損による環境曝露';
  else if (p.hp <= 0) run.dead = run.lastCause || '異星の環境';
  return !!run.dead;
}
function hurt(run, amt, cause) {
  run.lastCause = cause;
  run.player.hp = clamp(run.player.hp - amt, 0, run.player.maxHp);
  checkDeath(run);
}
function computeScore(run) {
  const resTotal = RES.reduce((s, r) => s + (run.res[r.id] || 0), 0);
  const parts = {
    '生存日数': run.totalDays * 100,
    '帰還惑星': run.planetsCleared * 2000,
    '探索地点': run.exploredTotal * 50,
    '生体サンプル': run.samplesTotal * 80,
    '討伐': run.kills * 60,
    '残存資源': resTotal * 20
  };
  if (hasEquip(run, 'amp') && run.planetsCleared > 0) parts['信号増幅器'] = run.planetsCleared * 300;
  const base = Object.values(parts).reduce((a, b) => a + b, 0);
  const mult = run.planetsVisited ? Math.round((run.hazardSum / run.planetsVisited) * 100) / 100 : 1;
  return { parts, base, mult, total: Math.round(base * mult) };
}
function canUnlock(run, id) {
  const s = SKILL_MAP[id];
  return !!s && run.skillPoints > 0 && !hasSkill(run, id) && (!s.prev || hasSkill(run, s.prev));
}
function canCraft(run, id) {
  const c = CRAFT_MAP[id];
  if (!c) return false;
  if (c.kind === 'equip' && hasEquip(run, id)) return false;
  return Object.entries(c.cost).every(([k, v]) => run.res[k] >= v);
}
function lootRoll(run, node, mode, rng) {
  const table = NODE_TYPES[node.type].loot;
  const keys = Object.keys(table);
  const gains = {};
  let rolls = mode === 'explore' ? ri(rng, 2, 3) : ri(rng, 1, 2);
  if (node.stock <= 0) rolls = Math.max(0, rolls - 1);
  for (let i = 0; i < rolls; i++) {
    let total = 0; keys.forEach(k => total += table[k]);
    let r = rng() * total, chosen = keys[0];
    for (const k of keys) { r -= table[k]; if (r <= 0) { chosen = k; break; } }
    let amt = 1;
    if (rng() < node.rich - 0.55) amt += 1;
    gains[chosen] = (gains[chosen] || 0) + amt;
  }
  if (mode === 'gather') {
    const g = NODE_TYPES[node.type].gather;
    if (g) gains[g] = (gains[g] || 0) + 1 + (hasEquip(run, 'arm') ? 1 : 0);
  }
  const foodRich = run.planet.foodRich != null ? run.planet.foodRich : 1;
  const waterRich = run.planet.waterRich != null ? run.planet.waterRich : 1;
  if (gains.food) {
    if (foodRich >= 1.25 && rng() < foodRich - 0.9) gains.food += 1;
    if (foodRich < 0.7 && gains.food > 1 && rng() < 0.55) gains.food -= 1;
  }
  if (gains.water) {
    if (waterRich >= 1.25 && rng() < waterRich - 0.9) gains.water += 1;
    if (waterRich < 0.7 && gains.water > 1 && rng() < 0.55) gains.water -= 1;
  }
  if (hasSkill(run, 'ex3')) {
    const ks = Object.keys(gains);
    if (ks.length) gains[pick(rng, ks)] += 1;
  }
  node.stock = Math.max(0, node.stock - 1);
  return gains;
}
function gainsText(gains) {
  const parts = Object.entries(gains).filter(([, v]) => v > 0).map(([k, v]) => RES_NAME[k] + '+' + v);
  return parts.length ? parts.join('、') : '何も得られなかった';
}
function encounterChance(run, node) {
  if (!node || node.type === 'crash') return 0;
  let c = node.danger * 0.098 + run.planet.bio * 0.022;
  if (run.weather === '霧') c += 0.06;
  if (hasEquip(run, 'cloak')) c -= 0.08;
  return clamp(c, 0.02, 0.62);
}
function makeCreature(run, node, rng) {
  let pool = CREATURES.filter(c => c.id !== 'brute' || (node && node.danger >= 4) || run.stage >= 3);
  if (node && node.type === 'nest') pool = CREATURES;
  const base = pick(rng, pool);
  const scale = 1 + (run.stage - 1) * 0.22 + (node ? node.danger * 0.07 : 0.1);
  return {
    id: base.id, name: base.name, trait: base.trait, traitName: base.traitName,
    hp: Math.round(base.hp * scale), maxHp: Math.round(base.hp * scale),
    dmg: Math.round(base.dmg * 1.12 * (1 + (run.stage - 1) * 0.15)),
    colors: base.colors, shape: base.shape, seed: Math.floor(rng() * 1e9), turn: 0
  };
}

/* ---------------- game state & actions ---------------- */
const G = { screen: 'title', run: null, best: null, modal: null, selected: null, result: null, confirmNew: false };
const rng = () => Math.random();

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ run: G.run, best: G.best }));
  } catch (e) { /* 保存失敗でもゲームは続行 */ }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && typeof data === 'object') {
      if (data.best && typeof data.best.score === 'number') G.best = data.best;
      const r = data.run;
      if (r && r.planet && Array.isArray(r.nodes) && Array.isArray(r.edges) && r.player && r.res && !r.dead) {
        r.skills = Array.isArray(r.skills) ? r.skills : [];
        r.equips = r.equips || {}; r.uses = r.uses || {}; r.log = Array.isArray(r.log) ? r.log : [];
        RES.forEach(x => { if (typeof r.res[x.id] !== 'number') r.res[x.id] = 0; });
        if (r.planet.foodRich == null) r.planet.foodRich = 1;
        if (r.planet.foodTox == null) r.planet.foodTox = 10;
        if (r.planet.waterRich == null) r.planet.waterRich = 1;
        G.run = r;
      }
    }
  } catch (e) { G.run = null; }
}
function updateBest(cleared) {
  const s = computeScore(G.run);
  if (!G.best || s.total > G.best.score) {
    G.best = { score: s.total, days: G.run.totalDays, planets: G.run.planetsCleared, cleared: !!cleared };
    return true;
  }
  return false;
}
function curNode() { return G.run.nodes[G.run.current]; }
function spendAp(n) { G.run.ap = Math.max(0, G.run.ap - n); }
function afterAction() {
  checkDeath(G.run);
  save(); render();
}
function maybeEncounter(node, mult) {
  if (G.run.dead || G.run.combat || G.run.eventId) return false;
  if (rng() < encounterChance(G.run, node) * (mult || 1)) { startCombat(node); return true; }
  return false;
}
function maybeEvent(p) {
  if (G.run.dead || G.run.combat || G.run.eventId) return false;
  if (rng() < p) {
    G.run.eventId = pick(rng, EVENTS).id;
    G.modal = 'event';
    return true;
  }
  return false;
}

function actMove(id) {
  const run = G.run;
  if (run.ap < 1 || id === run.current) { G.selected = id; render(); return; }
  if (!neighbors(run, run.current).includes(id)) { G.selected = id; render(); return; }
  spendAp(1);
  run.current = id; G.selected = id;
  const node = curNode();
  node.visited = true;
  const gravCost = run.planet.gravity > 1.25 && !hasEquip(run, 'boots') ? 4 : 0;
  const moveCost = hasSkill(run, 'ex2') ? 0.5 : 1;
  applyEffects(run, {
    hunger: -Math.round((3 + gravCost) * moveCost),
    thirst: -Math.round((4 + gravCost) * moveCost),
    power: run.planet.oxy < 10 && !hasEquip(run, 'o2tank') ? -4 : -2
  });
  if (run.weather === '嵐') applyEffects(run, { suit: -4 });
  addLog(run, NODE_TYPES[node.type].name + 'へ移動した。');
  if (!maybeEncounter(node, 0.8)) maybeEvent(0.1);
  afterAction();
}
function actExplore() {
  const run = G.run, node = curNode();
  if (run.ap < 1) return;
  spendAp(1);
  const first = !node.explored;
  node.explored = true; node.scanned = true;
  if (first) {
    run.exploredTotal += 1;
    if (['ruins', 'tower', 'nest'].includes(node.type) && rng() < (hasSkill(run, 'ex6') ? 0.65 : 0.3)) {
      run.skillPoints += 1;
      addLog(run, '知見を得た。スキルポイント+1');
    }
  }
  const gains = lootRoll(run, node, 'explore', rng);
  applyEffects(run, gains);
  addLog(run, NODE_TYPES[node.type].name + 'を探索: ' + gainsText(gains));
  if (node.type === 'spring') applyEffects(run, { hp: 8, temp: (50 - run.player.temp) * 0.4 });
  if (!maybeEncounter(node, 1)) maybeEvent(0.16);
  afterAction();
}
function actGather() {
  const run = G.run, node = curNode();
  if (run.ap < 1 || !NODE_TYPES[node.type].gather) return;
  spendAp(1);
  node.explored = true;
  const gains = lootRoll(run, node, 'gather', rng);
  applyEffects(run, gains);
  addLog(run, '採集: ' + gainsText(gains));
  maybeEncounter(node, 0.55);
  afterAction();
}
function actRest() {
  const run = G.run, node = curNode();
  if (run.ap < 1) return;
  spendAp(1);
  const safe = node.type === 'crash' || node.type === 'cave';
  let heal = safe ? 14 : 8;
  if (hasSkill(run, 'sv5')) heal += 8;
  applyEffects(run, { hp: heal, hunger: -4, thirst: -4 });
  if (node.type === 'crash') applyEffects(run, { power: 35 });
  run.player.temp += (50 - run.player.temp) * (safe ? 0.5 : 0.25);
  addLog(run, safe ? '安全な場所で休息した。' : '野営して休息した。');
  if (!safe) maybeEncounter(node, 0.5);
  afterAction();
}
function actEat() {
  const run = G.run;
  if (run.res.food < 1) return;
  applyEffects(run, { food: -1, hunger: 38, hp: hasSkill(run, 'sv5') ? 6 : 0 });
  addLog(run, '食料を食べた。');
  const foodTox = run.planet.foodTox || 0;
  if (foodTox >= 32 && rng() < (foodTox - 24) / 160 * (hasEquip(run, 'filter') || hasSkill(run, 'sv3') ? 0.4 : 1)) {
    applyEffects(run, { contam: 7 });
    hurt(run, 5, '異星食物による中毒');
    addLog(run, '食物の毒性に当たった。');
  }
  afterAction();
}
function actDrink() {
  const run = G.run;
  if (run.res.water < 1) return;
  applyEffects(run, { water: -1, thirst: 42 });
  addLog(run, '水を飲んだ。');
  afterAction();
}
function actRepair() {
  const run = G.run;
  if (run.ap < 1 || run.res.metal < 1) return;
  spendAp(1);
  applyEffects(run, { metal: -1, suit: hasSkill(run, 'tc1') ? 50 : 26 });
  addLog(run, 'スーツを修理した。');
  afterAction();
}
function actScan() {
  const run = G.run;
  if (run.ap < 1) return;
  spendAp(1);
  run.nodes.forEach(n => { n.scanned = true; });
  addLog(run, '観測塔から全地点をスキャンした。');
  maybeEncounter(curNode(), 0.6);
  afterAction();
}
function actUseItem(id) {
  const run = G.run;
  if (!run.uses[id]) return;
  run.uses[id] -= 1;
  if (id === 'medkit') applyEffects(run, { hp: 40 });
  if (id === 'antidote') applyEffects(run, { contam: -45 });
  if (id === 'fuelcell') applyEffects(run, { power: 60 });
  addLog(run, CRAFT_MAP[id].name + 'を使った。');
  afterAction();
}
function actCraft(id) {
  const run = G.run, c = CRAFT_MAP[id];
  if (!canCraft(run, id)) return;
  const cost = {};
  Object.entries(c.cost).forEach(([k, v]) => cost[k] = -v);
  applyEffects(run, cost);
  if (c.kind === 'equip') {
    run.equips[id] = 1;
    if (id === 'battery') applyEffects(run, { power: 40 });
  } else {
    run.uses[id] = (run.uses[id] || 0) + 1;
  }
  addLog(run, c.name + 'を製作した。');
  afterAction();
}
function actUnlock(id) {
  const run = G.run;
  if (!canUnlock(run, id)) return;
  run.skillPoints -= 1;
  run.skills.push(id);
  if (id === 'ex5') run.ap += 1;
  addLog(run, 'スキル習得: ' + SKILL_MAP[id].name);
  afterAction();
}

/* ---- combat ---- */
function startCombat(node) {
  const run = G.run;
  const c = makeCreature(run, node, rng);
  run.combat = { creature: c, log: [c.name + '（' + c.traitName + '）が現れた。'], nodeType: node ? node.type : 'crash' };
  G.modal = 'combat';
  if (c.trait === 'mimic') {
    const dmg = Math.round(c.dmg * 0.8);
    hurt(run, dmg, c.name + 'の奇襲');
    run.combat.log.unshift('擬態していた！ ' + dmg + 'ダメージ。');
  }
  if (hasSkill(run, 'cb3')) {
    c.hp -= 16;
    run.combat.log.unshift('罠が作動し、16ダメージ。');
    if (c.hp <= 0) { combatVictory(); return; }
  }
  save();
}
function playerAttackPower(run) {
  let p = 17;
  if (hasSkill(run, 'cb1')) p *= 1.25;
  if (hasEquip(run, 'weapon')) p *= 1.3;
  if (!hasEquip(run, 'boots')) {
    if (run.planet.gravity > 1.3) p *= 0.88;
    else if (run.planet.gravity < 0.7) p *= 1.08;
  }
  return p;
}
function combatVictory() {
  const run = G.run, c = run.combat.creature;
  run.kills += 1;
  const gains = { sample: ri(rng, 1, 2) };
  if (rng() < 0.5) gains.food = 1;
  applyEffects(run, gains);
  addLog(run, c.name + 'を倒した。' + gainsText(gains));
  if (run.kills % 5 === 0) { run.skillPoints += 1; addLog(run, '戦闘の知見を得た。スキルポイント+1'); }
  run.combat = null; G.modal = null;
  if (run.pendingNight) { run.pendingNight = false; finishNight(); }
}
function combatEscape() {
  const run = G.run;
  addLog(run, '戦闘から逃走した。');
  run.combat = null; G.modal = null;
  if (run.pendingNight) { run.pendingNight = false; finishNight(); }
}
function enemyTurn() {
  const run = G.run, c = run.combat.creature;
  c.turn += 1;
  if (c.trait === 'regen' && c.hp > 0) {
    c.hp = Math.min(c.maxHp, c.hp + 6);
    run.combat.log.unshift(c.name + 'は再生した。');
  }
  let hits = c.trait === 'swarm' ? 2 : 1;
  if (c.trait === 'fast' && rng() < 0.35) hits += 1;
  for (let i = 0; i < hits; i++) {
    let dmg = Math.round(c.dmg * rf(rng, 0.75, 1.25));
    if (hasEquip(run, 'armor')) dmg = Math.round(dmg * 0.75);
    hurt(run, dmg, c.name + 'の攻撃');
    run.combat.log.unshift(c.name + 'の攻撃。' + dmg + 'ダメージ。');
    if (c.trait === 'poison') applyEffects(run, { contam: 7 });
    if (c.trait === 'parasite') applyEffects(run, { contam: 5, hunger: -6 });
    if (c.trait === 'electric') applyEffects(run, { power: -9 });
    if (run.dead) break;
  }
  run.combat.log = run.combat.log.slice(0, 5);
  checkDeath(run);
}
function actCombat(kind) {
  const run = G.run;
  if (!run.combat) return;
  const c = run.combat.creature;
  if (kind === 'flash') {
    if (!run.uses.flash) return;
    run.uses.flash -= 1;
    combatEscape(); afterAction(); return;
  }
  if (kind === 'medkit') {
    if (!run.uses.medkit) return;
    run.uses.medkit -= 1;
    applyEffects(run, { hp: 40 });
    run.combat.log.unshift('応急キットで回復した。');
    enemyTurn(); afterAction(); return;
  }
  if (kind === 'flee') {
    let p = 0.68 + (hasEquip(run, 'cloak') ? 0.1 : 0) - (c.trait === 'fast' ? 0.25 : 0) - (!hasEquip(run, 'boots') && run.planet.gravity > 1.3 ? 0.12 : 0);
    if (rng() < p) { combatEscape(); afterAction(); return; }
    run.combat.log.unshift('逃走に失敗した。');
    enemyTurn(); afterAction(); return;
  }
  let mult = 1;
  if (kind === 'special') {
    if (run.specialCd > 0 || run.player.power < 10) return;
    applyEffects(run, { power: -10 });
    mult = hasSkill(run, 'cb6') ? 3.1 : 2.2;
    run.specialCd = hasSkill(run, 'cb6') ? 2 : 3;
  }
  const doHit = (m, label) => {
    if (c.trait === 'camo' && rng() < 0.28) {
      run.combat.log.unshift(label + 'は透明化で回避された。');
      return;
    }
    let dmg = playerAttackPower(run) * m * rf(rng, 0.85, 1.2);
    const critP = 0.1 + (hasSkill(run, 'cb2') ? 0.2 : 0);
    const crit = rng() < critP;
    if (crit) dmg *= 1.8;
    if (c.trait === 'armor' && !hasSkill(run, 'cb5')) dmg *= 0.55;
    dmg = Math.max(1, Math.round(dmg));
    c.hp -= dmg;
    run.combat.log.unshift(label + ' ' + dmg + 'ダメージ' + (crit ? '（会心）' : '') + '。');
  };
  doHit(mult, kind === 'special' ? '特殊攻撃' : '攻撃');
  if (c.hp > 0 && kind === 'attack' && hasSkill(run, 'cb4') && rng() < 0.3) doHit(0.6, '連撃');
  if (run.specialCd > 0 && kind !== 'special') run.specialCd -= 1;
  if (c.hp <= 0) { combatVictory(); afterAction(); return; }
  enemyTurn();
  afterAction();
}

/* ---- event ---- */
function actEventChoice(idx) {
  const run = G.run;
  const ev = EVENTS.find(e => e.id === run.eventId);
  if (!ev) { run.eventId = null; G.modal = null; afterAction(); return; }
  const ch = ev.choices[idx];
  if (!ch) return;
  if (ch.req && !Object.entries(ch.req).every(([k, v]) => run.res[k] >= v)) return;
  let msg = ch.log || '';
  if (ch.effects) applyEffects(run, ch.effects);
  if (ch.chance) {
    let p = ch.chance.p;
    if (hasSkill(run, 'tc5')) p = clamp(p + 0.1, 0, 0.95);
    if (rng() < p) { applyEffects(run, ch.chance.ok); msg = ch.chance.okText; }
    else { applyEffects(run, ch.chance.ng); msg = ch.chance.ngText; }
  }
  addLog(run, ev.title + ': ' + msg);
  run.eventId = null; G.modal = null;
  checkDeath(run);
  if (!run.dead && run.pendingNight) { run.pendingNight = false; finishNight(); }
  afterAction();
}

/* ---- night / day cycle ---- */
function rollWeather(run) {
  const r = rng() * 100;
  if (r < run.planet.storm * 0.55) return '嵐';
  if (r < run.planet.storm * 0.55 + 10) return 'フレア';
  if (r < run.planet.storm * 0.55 + 26) return '霧';
  if (r < run.planet.storm * 0.55 + 44) return run.planet.temp < -10 ? '曇天' : '雨';
  return rng() < 0.6 ? '晴天' : '曇天';
}
function actNight() {
  const run = G.run, p = run.player, planet = run.planet, node = curNode();
  run.pendingNight = true;
  /* 消費 */
  const tempStress = Math.abs(planet.temp - 18) / 60;
  const consMult = (hasSkill(run, 'sv1') ? 0.7 : 1) * (1 + tempStress * 0.25 + Math.max(0, planet.gravity - 1) * 0.3);
  applyEffects(run, { hunger: -Math.round(18 * consMult), thirst: -Math.round(22 * consMult) });
  let powerUse = 8;
  if (planet.temp < -5) powerUse += hasEquip(run, 'heater') ? 10 : 5;
  if (planet.temp > 38) powerUse += hasEquip(run, 'cooler') ? 10 : 5;
  if (planet.oxy < 10 && !hasEquip(run, 'o2tank')) powerUse += 7;
  powerUse += Math.round(planet.tox / 9);
  if (hasSkill(run, 'tc2')) powerUse = Math.round(powerUse * 0.6);
  applyEffects(run, { power: -powerUse });
  /* 体温 */
  let tempTarget = clamp(50 + (planet.temp - 18) * 0.55 - 7, 4, 96);
  if (planet.temp < -5 && hasEquip(run, 'heater') && p.power > 0) tempTarget = Math.max(tempTarget, 42);
  if (planet.temp > 38 && hasEquip(run, 'cooler') && p.power > 0) tempTarget = Math.min(tempTarget, 58);
  if (node.type === 'crash' || node.type === 'cave') tempTarget += (50 - tempTarget) * 0.55;
  let drift = (tempTarget - p.temp) * 0.38;
  if (hasSkill(run, 'sv2')) drift *= 0.5;
  p.temp = clamp(p.temp + drift, 0, 100);
  if (p.temp < 20) hurt(run, Math.round((20 - p.temp) * 0.55), '低体温症');
  if (p.temp > 80) hurt(run, Math.round((p.temp - 80) * 0.55), '熱中症');
  /* 汚染 */
  let contamGain = planet.tox / 13 * (hasEquip(run, 'filter') ? 0.4 : 1) * (hasSkill(run, 'sv3') ? 0.35 : 1)
    + planet.rad / 13 * (hasEquip(run, 'radshield') ? 0.4 : 1) * (hasSkill(run, 'sv4') ? 0.35 : 1);
  if (p.suit < 30) contamGain *= 1.6;
  if (p.power <= 0) contamGain *= 1.5;
  applyEffects(run, { contam: Math.round(contamGain) });
  if (hasSkill(run, 'sv6')) { applyEffects(run, { contam: -5 }); p.temp += (50 - p.temp) * 0.3; }
  if (hasSkill(run, 'tc6')) applyEffects(run, { hp: 6, contam: -4 });
  if (hasSkill(run, 'tc4')) applyEffects(run, { suit: 8 });
  /* 飢餓・脱水・電力切れ */
  if (p.hunger <= 0) hurt(run, 11, '飢餓');
  if (p.thirst <= 0) hurt(run, 13, '脱水');
  if (p.power <= 0) { applyEffects(run, { suit: -7 }); addLog(run, '電力が尽き、スーツの生命維持が低下している。'); }
  /* 天候 */
  const sheltered = node.type === 'crash' || node.type === 'cave';
  if (run.weather === '嵐' && !sheltered) {
    applyEffects(run, { suit: -11 });
    hurt(run, 6, '嵐による損傷');
    addLog(run, '嵐に打たれ、スーツが損傷した。');
  }
  if (run.weather === 'フレア') applyEffects(run, { contam: Math.round(9 * (hasEquip(run, 'radshield') ? 0.4 : 1)) });
  if (run.weather === '雨') applyEffects(run, { water: 1 });
  checkDeath(run);
  if (run.dead) { run.pendingNight = false; afterAction(); return; }
  /* 夜襲 or イベント */
  let attackP = node.danger * 0.045 + planet.bio * 0.02;
  if (node.type === 'crash') attackP = 0.03 + planet.bio * 0.008;
  if (hasEquip(run, 'cloak')) attackP -= 0.05;
  if (hasEquip(run, 'trapkit') || hasSkill(run, 'cb3')) attackP -= 0.04;
  if (rng() < clamp(attackP, 0.01, 0.4)) {
    addLog(run, '夜襲だ。');
    startCombat(node);
    afterAction(); return;
  }
  if (maybeEvent(0.34)) { afterAction(); return; }
  run.pendingNight = false;
  finishNight();
  afterAction();
}
function finishNight() {
  const run = G.run;
  run.totalDays += 1;
  run.day += 1;
  run.ap = maxAp(run);
  if (run.totalDays % 3 === 0) { run.skillPoints += 1; addLog(run, '生存の知見を得た。スキルポイント+1'); }
  if (hasEquip(run, 'solar')) applyEffects(run, { power: 20 });
  if (hasEquip(run, 'drone')) {
    const g = rng() < 0.5 ? 'food' : 'water';
    applyEffects(run, { [g]: 1 });
    addLog(run, 'ドローンが' + RES_NAME[g] + 'を回収した。');
  }
  if (hasSkill(run, 'tc3')) {
    const g = pick(rng, ['food', 'water', 'metal', 'parts', 'sample']);
    applyEffects(run, { [g]: 1 });
    addLog(run, '採集ドローンが' + RES_NAME[g] + 'を回収した。');
  }
  run.weather = run.tomorrowWeather || rollWeather(run);
  run.tomorrowWeather = rollWeather(run);
  const acc = hasSkill(run, 'tc5') ? 0.95 : 0.68;
  run.forecast = rng() < acc ? run.tomorrowWeather : pick(rng, WEATHERS.filter(w => w !== run.tomorrowWeather));
  if (run.day > run.targetDays) {
    run.cleared = true;
    G.modal = 'return';
    addLog(run, '帰還ウィンドウが開いた。');
  } else {
    addLog(run, run.day + '日目の朝。天候: ' + run.weather);
  }
  checkDeath(run);
  save();
}
function actReturn() {
  const run = G.run;
  run.planetsCleared += 1;
  G.modal = null;
  const isBest = updateBest(true);
  G.result = { cleared: true, isBest, score: computeScore(run) };
  G.run = null;
  G.screen = 'result';
  save(); render();
}
function actNextPlanet() {
  const run = G.run;
  run.planetsCleared += 1;
  run.skillPoints += 2;
  G.modal = null;
  nextPlanet(run, rng);
  G.selected = 0;
  G.modal = 'intro';
  save(); render();
}
function gameOverIfDead() {
  if (G.run && G.run.dead && G.screen === 'game') {
    const isBest = updateBest(false);
    G.result = { cleared: false, cause: G.run.dead, isBest, score: computeScore(G.run), runSnapshot: G.run };
    G.run = null;
    G.screen = 'result';
    save();
    return true;
  }
  return false;
}

/* ---------------- pixel icons ---------------- */
const ICON_ART = {
  crash:   { pal: { a: '#e8f4ff', b: '#35b6ff', c: '#ff7a59', d: '#ffb347' }, rows: ['....aa....','...aaaa...','...abba...','...abba...','..aaaaaa..','..caaaac..','.ccaaaacc.','.c.dddd.c.','....dd....','...d..d...'] },
  water:   { pal: { a: '#3fd8ff', b: '#bfeaff' }, rows: ['....aa....','...aaaa...','...aaaa...','..aaaaaa..','..abaaaa..','.aaaaaaaa.','.aaaaaaaa.','..aaaaaa..','...aaaa...','..........'] },
  plants:  { pal: { a: '#2fe87a', b: '#a8f0a0', c: '#14663a' }, rows: ['....ab....','..a.ab.a..','..aaabaa..','.aaaaaaa..','..aacaa...','....c.....','..a.c.a...','...ac.....','....c.....','...ccc....'] },
  cave:    { pal: { a: '#8a97b8', b: '#05070f', c: '#c9d8e8' }, rows: ['...aaaa...','..aaaaaa..','.aaacaaaa.','.aabbbbaa.','aabbbbbbaa','aabbbbbbaa','aabbbbbbaa','aabbbbbbaa','aaaaaaaaaa','..........'] },
  mineral: { pal: { a: '#ffb347', b: '#ffe28a', c: '#8a97b8' }, rows: ['....bb....','...baab...','..baaabb..','..aaaaaa..','.caaaaaac.','ccaaaaaacc','cccccccccc','..........','..........','..........'] },
  ruins:   { pal: { a: '#d8c8a0', b: '#8a7a55' }, rows: ['.aaaaaaaa.','.aaaaaaaa.','..a....a..','..a....a..','..a....a..','..a....a..','..a....a..','.ba....ab.','aaaaaaaaaa','..........'] },
  wreck:   { pal: { a: '#c9d8e8', b: '#5a6b85', c: '#ffb347' }, rows: ['..........','..aa......','..aaa.....','..aaaa....','..aabaaa..','.aaaaabaa.','aaaaaaaaaa','bbbaaaabbb','..c....c..','..........'] },
  nest:    { pal: { a: '#e8d8b0', b: '#b09a68', c: '#7dff8a' }, rows: ['....aa....','...aaaa...','..aaacaa..','..aaaaaa..','..abaaab..','...aaaa...','.b.b..b.b.','bbbbbbbbbb','..........','..........'] },
  tower:   { pal: { a: '#9fc6ff', b: '#3fd8ff', c: '#ff5a6e' }, rows: ['....cc....','....aa....','...aaaa...','....aa....','...aaaa...','..a.aa.a..','..a.aa.a..','.a..aa..a.','.a..aa..a.','aaaaaaaaaa'] },
  spring:  { pal: { a: '#3fd8ff', b: '#eafffb', c: '#ffb347' }, rows: ['..b....b..','.b.b..b.b.','..b....b..','..........','.aaaaaaaa.','aaaaaaaaaa','aabaaaaaba','aaaaaaaaaa','.aaaaaaaa.','..........'] },
  crystal: { pal: { a: '#c792ff', b: '#e0c8ff', c: '#7a4fd0' }, rows: ['....bb....','...baab...','...baab...','..caaaac..','..caaaac..','.ccaaaacc.','.ccaaaacc.','cccccccccc','..........','..........'] },
  swamp:   { pal: { a: '#2fe8a8', b: '#14665e', c: '#a8f0d0' }, rows: ['.a..a..a..','.a..a..a..','.a.ac.a...','....c.....','bbbbbbbbbb','bbaabbaabb','bbbbbbbbbb','.bbbbbbbb.','..........','..........'] },
  unknown: { pal: { a: '#cfe4fb' }, rows: ['...aaaa...','..aaaaaa..','..aa..aa..','.....aa...','....aa....','....aa....','..........','....aa....','....aa....','..........'] },
  food:    { pal: { a: '#ffb347', b: '#c96b2e', c: '#ffe28a' }, rows: ['..aaaaaa..','..acccca..','..aaaaaa..','..abbbba..','..abbbba..','..aaaaaa..','..aaaaaa..','..aaaaaa..','..........','..........'] },
  metal:   { pal: { a: '#c9d8e8', b: '#8a97b8' }, rows: ['..........','...aaaa...','..aaaaaa..','.aaaaaaaa.','aaaaaaaaaa','bbbbbbbbbb','..........','..........','..........','..........'] },
  parts:   { pal: { a: '#2fe8c8', b: '#0b3d4a', c: '#ffe28a' }, rows: ['..a.a.a...','..aaaaa...','a.aabbaa..','..abccba..','..abccba..','a.aabbaa..','..aaaaa...','..a.a.a...','..........','..........'] },
  sample:  { pal: { a: '#7dff8a', b: '#d7e9ff' }, rows: ['...bbbb...','...b..b...','...b..b...','...baab...','...baab...','...baab...','...baab...','....bb....','..........','..........'] },
  fuel:    { pal: { a: '#ff7a59', b: '#ffe28a' }, rows: ['..aa..aa..','..aaaaaa..','..aaaaaa..','..abbbba..','..abbbba..','..aaaaaa..','..aaaaaa..','..aaaaaa..','..........','..........'] }
};
function pixIcon(key) {
  const art = ICON_ART[key] || ICON_ART.unknown;
  let rects = '';
  art.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch !== '.' && art.pal[ch]) rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + art.pal[ch] + '"/>';
    }
  });
  return '<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">' + rects + '</svg>';
}

/* ---------------- pixel canvas art ---------------- */
function px(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x | 0, y | 0, w, h); }
function drawStars(ctx, w, h, rng, n, twinkle) {
  const cols = ['#ffffff', '#bfe9ff', '#8fd8ff', '#ffd98a'];
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rng() * w), y = Math.floor(rng() * h);
    if (twinkle && (i + twinkle) % 7 === 0) continue;
    px(ctx, x, y, rng() < 0.12 ? 2 : 1, 1, pick(rng, cols));
  }
}
function drawNebula(ctx, cx, cy, r, colors, rng) {
  for (let i = 0; i < 260; i++) {
    const a = rng() * Math.PI * 2, d = Math.pow(rng(), 0.6) * r;
    const x = cx + Math.cos(a) * d * 1.7, y = cy + Math.sin(a) * d * 0.62;
    const s = rng() < 0.2 ? 3 : 2;
    ctx.globalAlpha = 0.10 + rng() * 0.22;
    px(ctx, x, y, s, s, pick(rng, colors));
  }
  ctx.globalAlpha = 1;
}
function drawPixelPlanet(ctx, cx, cy, r, colors, rng) {
  for (let y = -r; y < r; y += 2) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    const band = Math.abs(Math.floor((y + r) / (r / 3.2))) % colors.length;
    px(ctx, cx - half, cy + y, half * 2, 2, colors[band]);
    /* terminator dither */
    for (let x = cx + half * 0.25; x < cx + half; x += 2) {
      if (rng() < (x - cx) / (half * 1.15)) px(ctx, x, cy + y, 2, 2, 'rgba(2,4,12,0.55)');
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2, d = rng() * r * 0.78;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    px(ctx, x, y, ri(rng, 2, 5), 2, colors[colors.length - 1]);
  }
  /* distortion ring */
  for (let a = 0; a < Math.PI * 2; a += 0.055) {
    if (Math.sin(a * 3) > 0.55) continue;
    const rx = Math.cos(a) * r * 1.45, ry = Math.sin(a) * r * 0.34;
    px(ctx, cx + rx, cy + ry, 3, 2, rng() < 0.5 ? '#c792ff' : '#7a4fd0');
  }
}
function drawRocket(ctx, x, y, s, flame) {
  const P = (dx, dy, w, h, c) => px(ctx, x + dx * s, y + dy * s, w * s, h * s, c);
  P(3, 0, 2, 2, '#e8f4ff'); P(2, 2, 4, 6, '#c9d8e8'); P(3, 3, 2, 2, '#35b6ff');
  P(0, 6, 2, 4, '#ff7a59'); P(6, 6, 2, 4, '#ff7a59'); P(2, 8, 4, 1, '#8a97b8');
  if (flame) { P(3, 9, 2, 2, '#ffb347'); P(3, 11, 2, flame, '#ffe28a'); }
}
function drawTitleScene(canvas, twinkle) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const rng = mulberry32(20261218);
  for (let y = 0; y < h; y += 6) px(ctx, 0, y, w, 6, y < h * 0.5 ? '#04061a' : '#070b24');
  drawNebula(ctx, w * 0.24, h * 0.3, 46, ['#3a2a8a', '#7a4fd0', '#1d5a8a'], rng);
  drawNebula(ctx, w * 0.82, h * 0.62, 38, ['#0b4a5a', '#2fe8c8', '#3a2a8a'], rng);
  drawStars(ctx, w, h, rng, 210, twinkle || 0);
  drawPixelPlanet(ctx, w * 0.72, h * 0.42, 52, ['#14665e', '#1d8f7a', '#2fc4a8', '#7fe8c8'], rng);
  drawRocket(ctx, w * 0.16, h * 0.2 + ((twinkle || 0) % 2) * 2, 3, 2 + ((twinkle || 0) % 3));
  /* ground silhouette */
  for (let x = 0; x < w; x += 4) {
    const gy = h - 14 - Math.floor(Math.sin(x * 0.045) * 5 + rng() * 4);
    px(ctx, x, gy, 4, h - gy, '#0a1226');
    if (rng() < 0.06) { px(ctx, x, gy - 8, 2, 8, '#2fe8c8'); px(ctx, x - 1, gy - 5, 4, 2, '#1d8f7a'); }
  }
}
function drawTerrain(canvas, planet) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const type = planetType(planet);
  const [dark, mid, light, feat] = type.ground;
  const rng = mulberry32(planet.seed);
  px(ctx, 0, 0, w, h, dark);
  for (let i = 0; i < 950; i++) {
    const x = Math.floor(rng() * w / 4) * 4, y = Math.floor(rng() * h / 4) * 4;
    px(ctx, x, y, 4, 4, rng() < 0.62 ? mid : (rng() < 0.5 ? dark : light));
  }
  for (let i = 0; i < 26; i++) { /* patches */
    const cx = rng() * w, cy = rng() * h, r = rf(rng, 12, 42);
    for (let j = 0; j < 60; j++) {
      const a = rng() * Math.PI * 2, d = Math.pow(rng(), 0.7) * r;
      px(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, 4, 4, rng() < 0.7 ? mid : light);
    }
  }
  const tid = planet.typeId;
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 26; i++) {
    const x = rng() * w, y = rng() * h;
    if (tid === 'ice') { px(ctx, x, y, ri(rng, 8, 26), 2, feat); px(ctx, x, y, 2, ri(rng, 4, 12), feat); }
    else if (tid === 'desert') { px(ctx, x, y, ri(rng, 16, 40), 3, light); px(ctx, x + 4, y + 3, ri(rng, 10, 24), 2, feat); }
    else if (tid === 'ocean' || tid === 'swamp') { px(ctx, x, y, ri(rng, 10, 30), 5, feat); px(ctx, x + 3, y - 2, ri(rng, 6, 18), 2, '#eafffb'); }
    else if (tid === 'jungle') { px(ctx, x, y, 3, 9, mid); px(ctx, x - 4, y - 6, 11, 7, light); px(ctx, x - 2, y - 9, 7, 4, feat); }
    else if (tid === 'volcano') { px(ctx, x, y, ri(rng, 10, 30), 3, '#ff7a59'); px(ctx, x + 2, y + 1, ri(rng, 6, 16), 1, '#ffe28a'); }
    else if (tid === 'crystal') { px(ctx, x, y - 12, 3, 12, feat); px(ctx, x - 3, y - 7, 9, 3, light); px(ctx, x + 5, y - 8, 2, 8, feat); }
    else if (tid === 'rad') { px(ctx, x, y, ri(rng, 8, 22), 4, feat); if (rng() < 0.4) px(ctx, x + 2, y - 3, 3, 3, '#e8ffb0'); }
  }
  ctx.globalAlpha = 1;
  /* vignette dither */
  for (let i = 0; i < 500; i++) {
    const x = rng() * w, y = rng() * h;
    const edge = Math.max(Math.abs(x / w - 0.5), Math.abs(y / h - 0.5)) * 2;
    if (rng() < edge * edge * 0.75) px(ctx, x, y, 4, 4, 'rgba(2,4,12,0.5)');
  }
}
function drawCreature(canvas, creature, planet) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const rng = mulberry32(creature.seed);
  const type = planetType(planet);
  for (let y = 0; y < h; y += 5) px(ctx, 0, y, w, 5, y < h * 0.62 ? '#05081a' : type.ground[0]);
  drawStars(ctx, w, h * 0.55, rng, 70, 0);
  drawPixelPlanet(ctx, w * 0.86, h * 0.24, 17, type.ground.slice().reverse(), rng);
  for (let x = 0; x < w; x += 4) {
    const gy = h * 0.78 + Math.floor(rng() * 4);
    px(ctx, x, gy, 4, h - gy, type.ground[1]);
    if (rng() < 0.1) px(ctx, x, gy - 5, 2, 5, type.ground[3]);
  }
  /* symmetric pixel creature */
  const [main, light, dark] = creature.colors;
  const s = 7, gw = 15, gh = 11;
  const ox = (w - gw * s) / 2, oy = h * 0.78 - gh * s + 6;
  const shape = creature.shape;
  for (let y = 0; y < gh; y++) {
    let half;
    if (shape === 'blob') half = [2, 4, 6, 7, 7, 7, 6, 6, 5, 4, 3][y];
    else if (shape === 'plant') half = [1, 3, 5, 6, 5, 4, 3, 2, 2, 2, 3][y];
    else if (shape === 'brute') half = [4, 6, 7, 7, 7, 7, 6, 6, 5, 5, 4][y];
    else if (shape === 'bug') half = [2, 3, 5, 6, 6, 5, 5, 4, 3, 2, 2][y];
    else half = [3, 5, 6, 6, 6, 5, 5, 4, 4, 3, 3][y];
    for (let x = 0; x < gw; x++) {
      const dx = Math.abs(x - 7);
      if (dx > half) continue;
      if (y > 7 && dx > 1 && dx < half - 1 && shape !== 'plant' && shape !== 'blob') continue; /* legs gap */
      let col = main;
      if (y < 3 && dx < half - 1) col = light;
      if (y > 6) col = dark;
      if (rng() < 0.14) col = dark;
      if (rng() < 0.08) col = light;
      px(ctx, ox + x * s, oy + y * s, s, s, col);
    }
  }
  /* eyes */
  const eyeY = oy + 3 * s;
  px(ctx, ox + 4 * s, eyeY, s, s, '#ffe28a'); px(ctx, ox + 10 * s, eyeY, s, s, '#ffe28a');
  px(ctx, ox + 4 * s + 2, eyeY + 2, 2, 2, '#05070f'); px(ctx, ox + 10 * s + 2, eyeY + 2, 2, 2, '#05070f');
  /* mouth / fangs */
  px(ctx, ox + 6 * s, oy + 6 * s, 3 * s, 2, '#05070f');
  px(ctx, ox + 6 * s, oy + 6 * s, 2, 5, '#ffffff'); px(ctx, ox + 8 * s + 3, oy + 6 * s, 2, 5, '#ffffff');
  /* trait ornaments */
  if (creature.trait === 'armor') { for (let i = 0; i < 5; i++) px(ctx, ox + (3 + i * 2) * s, oy - 4, s, 5, light); }
  if (creature.trait === 'poison' || creature.trait === 'parasite') { px(ctx, ox + 7 * s, oy - 12, 3, 12, light); px(ctx, ox + 7 * s - 2, oy - 14, 7, 3, '#ff5a6e'); }
  if (creature.trait === 'electric') { px(ctx, ox + 2 * s, oy + 2 * s, 2, 8, '#ffe28a'); px(ctx, ox + 12 * s, oy + 2 * s, 2, 8, '#ffe28a'); }
  if (creature.trait === 'swarm') { px(ctx, ox - 26, oy + 26, 14, 10, main); px(ctx, ox + gw * s + 12, oy + 30, 14, 10, main); px(ctx, ox - 22, oy + 29, 3, 3, '#ffe28a'); px(ctx, ox + gw * s + 16, oy + 33, 3, 3, '#ffe28a'); }
  if (creature.trait === 'mimic') { for (let i = 0; i < 6; i++) px(ctx, ox + (2 + i * 2) * s, oy - 8, 3, 9, light); }
}

/* ---------------- rendering ---------------- */
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function barHtml(label, val, max, cls) {
  const pct = clamp(val / max * 100, 0, 100);
  const low = pct <= 25 && cls !== 'contam' ? ' low' : '';
  return '<div class="stat"><div class="lab"><span>' + label + '</span><b>' + Math.round(val) + '</b></div>' +
    '<div class="bar ' + cls + low + '"><i style="width:' + pct + '%"></i></div></div>';
}
function oxyLabel(v) { return v < 8 ? '危機的不足' : v < 14 ? '不足' : v < 24 ? 'やや不足' : v < 36 ? '十分' : '豊富'; }
function gravLabel(v) { return v < 0.7 ? '低' : v <= 1.15 ? '地球並み' : v <= 1.45 ? '高' : '非常に高い'; }
function richLabel(v) { return v < 0.65 ? '乏しい' : v < 0.95 ? '少なめ' : v < 1.3 ? '普通' : '豊富'; }
function foodLabel(planet) {
  const rich = richLabel(planet.foodRich != null ? planet.foodRich : 1);
  const tox = planet.foodTox || 0;
  const safe = tox >= 42 ? '毒性が強い' : tox >= 28 ? '毒性あり' : tox >= 15 ? '注意' : '安全';
  return rich + '・' + safe;
}
function planetStatsHtml(planet) {
  const rows = [
    ['生存目標', planet.targetDays + '日'], ['危険度倍率', '×' + planet.hazard.toFixed(2)],
    ['酸素状態', planet.oxy + '%・' + oxyLabel(planet.oxy)],
    ['食物状態', foodLabel(planet)],
    ['水の豊富さ', '×' + (planet.waterRich != null ? planet.waterRich : 1).toFixed(2) + '・' + richLabel(planet.waterRich != null ? planet.waterRich : 1)],
    ['重力', planet.gravity.toFixed(2) + 'G・' + gravLabel(planet.gravity)],
    ['気温', planet.temp + '℃'], ['大気毒性', planet.tox + '%'],
    ['放射線', planet.rad + ' mSv'], ['嵐頻度', planet.storm + '%'],
    ['生物危険度', 'Lv' + planet.bio], ['資源豊富度', '×' + planet.richness.toFixed(2)]
  ];
  return '<div class="planet-stats">' + rows.map(([k, v]) => '<div><span>' + k + '</span><b>' + v + '</b></div>').join('') + '</div>';
}
function planetWarnings(planet) {
  const w = [];
  if (planet.temp < -20) w.push('極寒: ヒーターと電力確保が重要');
  if (planet.temp > 42) w.push('酷暑: 冷却と水の確保が重要');
  if (planet.tox >= 35) w.push('毒性大気: フィルター／毒性耐性が有効');
  if (planet.rad >= 45) w.push('高放射線: シールド／放射線耐性が有効');
  if (planet.oxy < 10) w.push('低酸素: 電力消費が増加');
  if (planet.gravity > 1.3) w.push('高重力: 移動消費が増加');
  if (planet.storm >= 40) w.push('嵐が多い: 洞窟・船内が安全');
  if (planet.bio >= 4) w.push('危険生物が多い: 戦闘・隠密ビルドが有効');
  if (planet.richness >= 1.25) w.push('資源が豊富');
  if ((planet.foodRich != null ? planet.foodRich : 1) < 0.7) w.push('食物が乏しい: 食料の備蓄と採集計画が重要');
  if ((planet.foodTox || 0) >= 32) w.push('食物に毒性: 食事で中毒の恐れ。フィルター／毒性耐性が有効');
  if ((planet.waterRich != null ? planet.waterRich : 1) < 0.7) w.push('水が乏しい: 水源の確保を優先');
  if (planet.oxy < 8) w.push('酸素が危機的: スーツ電力の確保が最優先');
  return w;
}
function titleHtml() {
  const best = G.best ? 'BEST ' + G.best.score.toLocaleString() + ' ／ ' + G.best.days + '日 ／ ' + G.best.planets + '惑星' : '';
  const cont = G.run ? '<button class="btn primary" data-act="continue">続きから<span class="sub">' +
    esc(G.run.planet.name) + ' ' + G.run.day + '日目</span></button>' : '';
  return '<div class="title-wrap">' +
    '<div class="title-scene"><canvas class="pixel" id="titleCanvas" width="320" height="200"></canvas>' +
    '<div class="title-text"><h1>RETURN<br>WINDOW</h1></div></div>' +
    '<div class="title-menu">' + cont +
    '<button class="btn' + (G.run ? '' : ' primary') + '" data-act="new">新規開始</button>' +
    '<button class="btn" data-act="help">あそびかた</button>' +
    '<div class="best-line">' + best + '</div></div></div>';
}
function hudHtml(run) {
  const pips = Array.from({ length: maxAp(run) }, (_, i) => '<i class="' + (i < run.ap ? 'on' : '') + '"></i>').join('');
  return '<div class="hud frame">' +
    '<span class="planet">' + esc(run.planet.name) + '</span>' +
    '<span class="ptype">' + esc(run.planet.typeName) + '</span>' +
    '<span class="day">DAY ' + Math.min(run.day, run.targetDays) + ' / ' + run.targetDays + '</span>' +
    '<span class="day">行動<span class="ap-pips">' + pips + '</span></span>' +
    '<span class="score">' + computeScore(run).total.toLocaleString() + ' pt</span></div>';
}
function statusHtml(run) {
  const p = run.player;
  return '<div class="status-grid frame">' +
    barHtml('HP', p.hp, p.maxHp, 'hp') +
    barHtml('満腹', p.hunger, 100, 'hunger') +
    barHtml('水分', p.thirst, 100, 'thirst') +
    barHtml('電力', p.power, maxPower(run), 'power') +
    barHtml('スーツ', p.suit, 100, 'suit') +
    '<div class="stat"><div class="lab"><span>体温</span><b>' + (p.temp < 32 ? '低温' : p.temp > 68 ? '高温' : '正常') + '</b></div>' +
    '<div class="bar temp"><span class="marker" style="left:' + clamp(p.temp, 0, 100) + '%"></span></div></div>' +
    (p.contam > 0 ? barHtml('汚染', p.contam, 100, 'contam') : '') +
    '</div>';
}
function resHtml(run) {
  const items = RES.map(r => {
    let btn = '';
    if (r.id === 'food') btn = '<button data-act="eat"' + (run.res.food < 1 ? ' disabled' : '') + '>食べる</button>';
    if (r.id === 'water') btn = '<button data-act="drink"' + (run.res.water < 1 ? ' disabled' : '') + '>飲む</button>';
    return '<span class="res">' + pixIcon(r.id) + r.name + ' ' + run.res[r.id] + btn + '</span>';
  }).join('');
  const uses = Object.entries(run.uses).filter(([, v]) => v > 0).map(([id, v]) =>
    '<span class="res">' + esc(CRAFT_MAP[id].name) + ' ' + v +
    (id !== 'flash' ? '<button data-act="use" data-arg="' + id + '">使う</button>' : '') + '</span>').join('');
  return '<div class="res-row frame">' + items + uses + '</div>';
}
function mapHtml(run) {
  const reach = neighbors(run, run.current);
  const edges = run.edges.map(([a, b]) => {
    const A = run.nodes[a], B = run.nodes[b];
    const isReach = (a === run.current || b === run.current);
    return '<line x1="' + A.x + '" y1="' + A.y + '" x2="' + B.x + '" y2="' + B.y + '"' + (isReach ? ' class="reach"' : '') + '/>';
  }).join('');
  const nodes = run.nodes.map(n => {
    const known = nodeKnown(run, n);
    const cls = ['node', n.id === run.current ? 'cur' : '', n.id === G.selected ? 'sel' : '',
      reach.includes(n.id) ? 'reach' : '', known ? '' : 'dim'].join(' ');
    const dots = known && n.danger > 0 ? '<span class="danger-dots">' + '▲'.repeat(Math.min(3, Math.ceil(n.danger / 2))) + '</span>' : '';
    return '<button class="' + cls + '" style="left:' + n.x + '%;top:' + n.y + '%" data-act="node" data-arg="' + n.id + '" aria-label="' +
      (known ? NODE_TYPES[n.type].name : '未確認地点') + '">' + dots +
      '<span class="ico">' + pixIcon(known ? n.type : 'unknown') + '</span>' +
      '<span class="nm">' + (known ? NODE_TYPES[n.type].name : '？？？') + '</span></button>';
  }).join('');
  const cur = curNode();
  return '<div class="map-box"><canvas class="pixel" id="mapCanvas" width="320" height="240"></canvas>' +
    '<svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + edges + '</svg>' + nodes +
    '<div class="player-mark" style="left:' + cur.x + '%;top:' + cur.y + '%"></div>' +
    '<div class="map-legend">天候 ' + esc(run.weather) + '</div>' +
    '<div class="forecast">明日の予報 ' + esc(run.forecast) + '</div></div>';
}
function panelHtml(run) {
  const sel = run.nodes[G.selected != null ? G.selected : run.current];
  const known = nodeKnown(run, sel);
  const isCur = sel.id === run.current;
  const adjacent = neighbors(run, run.current).includes(sel.id);
  let html = '<div class="panel frame">';
  if (!known) {
    html += '<h2>未確認地点</h2><div class="meta">スキャンするか、近づいて確認する必要がある。</div>';
  } else {
    const t = NODE_TYPES[sel.type];
    const lootNames = Object.keys(t.loot).map(k => RES_NAME[k]).join('・');
    html += '<h2>' + t.name + '</h2><div class="meta">' + t.desc + '<br>' +
      '危険度 <span class="danger-tag">' + '▲'.repeat(sel.danger || 0) + (sel.danger ? '' : 'なし') + '</span>' +
      ' ／ 資源: ' + lootNames + (sel.stock <= 0 ? ' ／ <b>枯渇気味</b>' : '') + '</div>';
  }
  html += '<div class="actions">';
  if (!isCur) {
    html += '<button class="btn primary wide" data-act="move" data-arg="' + sel.id + '"' +
      (adjacent && run.ap >= 1 ? '' : ' disabled') + '>移動する<span class="sub">' +
      (adjacent ? '行動1' : '接続されていない') + '</span></button>';
  } else {
    const t = NODE_TYPES[sel.type];
    html += '<button class="btn primary" data-act="explore"' + (run.ap < 1 ? ' disabled' : '') + '>探索<span class="sub">行動1</span></button>';
    if (t.gather) html += '<button class="btn" data-act="gather"' + (run.ap < 1 ? ' disabled' : '') + '>採集<span class="sub">' + RES_NAME[t.gather] + '中心</span></button>';
    html += '<button class="btn" data-act="rest"' + (run.ap < 1 ? ' disabled' : '') + '>休息<span class="sub">' +
      (sel.type === 'crash' ? 'HP・電力回復' : 'HP回復') + '</span></button>';
    if (sel.type === 'tower') html += '<button class="btn" data-act="scan"' + (run.ap < 1 ? ' disabled' : '') + '>全域スキャン<span class="sub">行動1</span></button>';
    html += '<button class="btn" data-act="repair"' + (run.ap < 1 || run.res.metal < 1 ? ' disabled' : '') + '>スーツ修理<span class="sub">金属1</span></button>';
  }
  html += '</div></div>';
  const nightCls = run.ap <= 0 ? 'btn warn blink' : 'btn warn';
  html += '<div class="sys-actions">' +
    '<button class="btn" data-act="skill">スキル' + (run.skillPoints > 0 ? '<span class="badge">' + run.skillPoints + '</span>' : '') + '</button>' +
    '<button class="btn" data-act="craft">製作</button>' +
    '<button class="btn" data-act="planet">惑星情報</button>' +
    '<button class="' + nightCls + '" data-act="night">夜を越す</button></div>';
  html += '<div class="log frame">' + run.log.slice(0, 3).map(l => '<div>' + esc(l) + '</div>').join('') + '</div>';
  return html;
}
function gameHtml(run) {
  return hudHtml(run) + statusHtml(run) + resHtml(run) +
    '<div class="game-grid"><div>' + mapHtml(run) + '</div>' +
    '<div class="side">' + panelHtml(run) + '</div></div>';
}
function modalWrap(inner) {
  return '<div class="overlay"><div class="modal frame">' + inner + '</div></div>';
}
function skillModal(run) {
  const branches = SKILL_BRANCHES.map(b => {
    const nodes = b.nodes.map(n => {
      const owned = hasSkill(run, n.id);
      const avail = canUnlock(run, n.id);
      const cls = owned ? 'owned' : avail ? 'avail' : 'locked';
      return '<button class="skill-node ' + cls + '" data-act="unlock" data-arg="' + n.id + '"' + (avail ? '' : ' disabled') + '>' +
        '<span class="sn">' + n.name + (owned ? '（習得）' : '') + '</span><span class="sd">' + n.desc + '</span></button>';
    }).join('');
    return '<div class="branch"><h3 style="color:' + b.color + '">' + b.name + '</h3>' + nodes + '</div>';
  }).join('');
  return modalWrap('<h2>スキルツリー</h2><div class="sp-line">スキルポイント ' + run.skillPoints + '</div>' +
    '<div class="skill-scroll"><div class="skill-grid">' + branches + '</div></div>' +
    '<div class="close-row"><button class="btn" data-act="close">閉じる</button></div>');
}
function craftModal(run) {
  const items = CRAFTS.map(c => {
    const owned = c.kind === 'equip' && hasEquip(run, c.id);
    const count = c.kind === 'use' ? (run.uses[c.id] || 0) : 0;
    const cost = Object.entries(c.cost).map(([k, v]) => RES_NAME[k] + v).join('・');
    return '<div class="craft-item"><div class="ci"><div class="cn">' + c.name +
      (owned ? '（装備中）' : count ? ' ×' + count : '') + '</div>' +
      '<div class="cd">' + c.desc + '</div><div class="cost">' + cost + '</div></div>' +
      '<button class="btn small" data-act="craftItem" data-arg="' + c.id + '"' + (canCraft(run, c.id) ? '' : ' disabled') + '>製作</button></div>';
  }).join('');
  return modalWrap('<h2>製作</h2><div class="craft-list">' + items + '</div>' +
    '<div class="close-row"><button class="btn" data-act="close">閉じる</button></div>');
}
function planetModal(run) {
  const warn = planetWarnings(run.planet).map(w => '<p>・' + esc(w) + '</p>').join('');
  return modalWrap('<h2>' + esc(run.planet.name) + '（' + esc(run.planet.typeName) + '）</h2>' +
    planetStatsHtml(run.planet) + warn +
    '<div class="close-row"><button class="btn" data-act="close">閉じる</button></div>');
}
function combatModal(run) {
  const c = run.combat.creature;
  const pct = clamp(c.hp / c.maxHp * 100, 0, 100);
  const specialReady = run.specialCd <= 0 && run.player.power >= 10;
  return modalWrap(
    '<div class="combat-scene"><canvas class="pixel" id="combatCanvas" width="320" height="200"></canvas></div>' +
    '<div class="combat-name"><h2>' + esc(c.name) + '</h2><span class="trait">' + esc(c.traitName) + '</span></div>' +
    '<div class="hp-line"><span>敵HP</span><div class="bar hp"><i style="width:' + pct + '%"></i></div><span>' + Math.max(0, c.hp) + '/' + c.maxHp + '</span></div>' +
    '<div class="hp-line"><span>自分</span><div class="bar hp"><i style="width:' + clamp(run.player.hp, 0, 100) + '%"></i></div><span>HP ' + Math.round(run.player.hp) + '</span></div>' +
    '<div class="actions">' +
    '<button class="btn primary" data-act="combat" data-arg="attack">攻撃</button>' +
    '<button class="btn" data-act="combat" data-arg="special"' + (specialReady ? '' : ' disabled') + '>特殊攻撃<span class="sub">電力10' + (run.specialCd > 0 ? '／再使用まで' + run.specialCd : '') + '</span></button>' +
    '<button class="btn" data-act="combat" data-arg="flee">逃走</button>' +
    (run.uses.flash ? '<button class="btn" data-act="combat" data-arg="flash">閃光弾<span class="sub">確実に逃走</span></button>'
      : run.uses.medkit ? '<button class="btn" data-act="combat" data-arg="medkit">応急キット<span class="sub">HP+40</span></button>'
      : '<button class="btn" disabled>アイテムなし</button>') +
    '</div><div class="combat-log">' + run.combat.log.map(l => '<div>' + esc(l) + '</div>').join('') + '</div>');
}
function eventModal(run) {
  const ev = EVENTS.find(e => e.id === run.eventId);
  if (!ev) return '';
  const choices = ev.choices.map((ch, i) => {
    const reqOk = !ch.req || Object.entries(ch.req).every(([k, v]) => run.res[k] >= v);
    const reqText = ch.req ? '<span class="sub">必要: ' + Object.entries(ch.req).map(([k, v]) => RES_NAME[k] + v).join('・') + '</span>' : '';
    return '<button class="btn" data-act="event" data-arg="' + i + '"' + (reqOk ? '' : ' disabled') + '>' + esc(ch.label) + reqText + '</button>';
  }).join('');
  return modalWrap('<h2>' + esc(ev.title) + '</h2><p>' + esc(ev.text) + '</p><div class="choices">' + choices + '</div>');
}
function introModal(run) {
  const story = run.stage === 1
    ? '宇宙探査ロケットは宇宙の歪みに捕まり、未知の惑星へ不時着した。救助船が接近できる帰還ウィンドウは ' + run.targetDays + ' 日後に開く。それまで生き延びろ。'
    : '歪みは再び船を捉え、新たな惑星へ落下した。帰還ウィンドウは ' + run.targetDays + ' 日後。';
  const warn = planetWarnings(run.planet).map(w => '<p>・' + esc(w) + '</p>').join('');
  return modalWrap('<div class="intro-scene"><canvas class="pixel" id="introCanvas" width="320" height="170"></canvas></div>' +
    '<h2>着陸スキャン</h2><p><b>' + esc(run.planet.name) + '（' + esc(run.planet.typeName) + '）</b></p><p>' + story + '</p>' +
    planetStatsHtml(run.planet) + warn +
    '<div class="choices"><button class="btn primary" data-act="close">探索開始</button></div>');
}
function returnModal(run) {
  const s = computeScore(run);
  return modalWrap('<h2>帰還ウィンドウ</h2><p>' + run.targetDays + '日を生き延びた。救助船が接近している。' +
    '帰還して記録を確定するか、歪みの先の次の惑星へ進んでスコアを伸ばすか。</p>' +
    '<p>現在スコア: <b>' + s.total.toLocaleString() + ' pt</b>（次の惑星は危険度と生存日数が上昇）</p>' +
    '<div class="choices"><button class="btn primary" data-act="return">帰還する</button>' +
    '<button class="btn warn" data-act="nextPlanet">次の惑星へ進む</button></div>');
}
function helpModal() {
  return modalWrap('<h2>あそびかた</h2>' +
    '<p>惑星ごとに決められた日数を生き延びれば帰還できる。1日は行動3回。地点をタップして移動し、探索・採集で食料と水を確保する。</p>' +
    '<p>夜になると空腹・水分・電力・体温・汚染が進む。惑星の気温・毒性・放射線・重力などが消費と危険を変える。</p>' +
    '<p>スキルポイントで4系統のスキルツリーを伸ばし、資源で装備を製作する。惑星の性質に合ったビルドが生存率を上げる。</p>' +
    '<p>HPが尽きる、飢餓・脱水・スーツ破損・汚染限界でゲームオーバー。生存日数・帰還惑星数・スコアが記録される。</p>' +
    '<div class="close-row"><button class="btn" data-act="close">閉じる</button></div>');
}
function confirmModal() {
  return modalWrap('<h2>新規開始</h2><p>進行中のランは上書きされる。よろしいか。</p>' +
    '<div class="choices"><button class="btn danger" data-act="confirmNew">上書きして開始</button>' +
    '<button class="btn" data-act="close">やめる</button></div>');
}
function resultHtml() {
  const r = G.result;
  const rows = Object.entries(r.score.parts).map(([k, v]) => '<div><span>' + k + '</span><b>' + v.toLocaleString() + '</b></div>').join('');
  return '<div class="title-wrap"><div class="title-scene" style="flex:none">' +
    '<canvas class="pixel" id="titleCanvas" width="320" height="200"></canvas></div>' +
    '<div class="panel frame" style="margin-top:10px">' +
    (r.cleared ? '<div class="result-clear">帰還成功</div>' : '<div class="result-cause">死因: ' + esc(r.cause) + '</div>') +
    '<div class="result-score">' + r.score.total.toLocaleString() + ' pt</div>' +
    (r.isBest ? '<div class="newbest">自己ベスト更新</div>' : '') +
    '<div class="breakdown">' + rows +
    '<div><span>危険度倍率</span><b>×' + r.score.mult.toFixed(2) + '</b></div></div>' +
    '<div class="choices" style="display:flex;flex-direction:column;gap:8px">' +
    '<button class="btn primary" data-act="new">もう一度挑戦</button>' +
    '<button class="btn" data-act="title">タイトルへ</button></div></div></div>';
}
let twinkleTimer = null;
function render() {
  if (typeof document === 'undefined') return;
  gameOverIfDead();
  const app = document.getElementById('app');
  let html = '';
  if (G.screen === 'title') html = titleHtml();
  else if (G.screen === 'result') html = resultHtml();
  else if (G.run) html = gameHtml(G.run);
  if (G.modal === 'help') html += helpModal();
  else if (G.modal === 'confirm') html += confirmModal();
  else if (G.run && G.modal === 'skill') html += skillModal(G.run);
  else if (G.run && G.modal === 'craft') html += craftModal(G.run);
  else if (G.run && G.modal === 'planet') html += planetModal(G.run);
  else if (G.run && G.modal === 'combat' && G.run.combat) html += combatModal(G.run);
  else if (G.run && G.modal === 'event' && G.run.eventId) html += eventModal(G.run);
  else if (G.run && G.modal === 'intro') html += introModal(G.run);
  else if (G.run && G.modal === 'return') html += returnModal(G.run);
  app.innerHTML = html;
  document.documentElement.style.setProperty('--accent', G.run ? planetType(G.run.planet).accent : '#2fe8c8');
  const tc = document.getElementById('titleCanvas');
  if (tc) drawTitleScene(tc, 0);
  const mc = document.getElementById('mapCanvas');
  if (mc && G.run) drawTerrain(mc, G.run.planet);
  const cc = document.getElementById('combatCanvas');
  if (cc && G.run && G.run.combat) drawCreature(cc, G.run.combat.creature, G.run.planet);
  const ic = document.getElementById('introCanvas');
  if (ic && G.run) {
    const ctx = ic.getContext('2d');
    const r2 = mulberry32(G.run.planet.seed + 7);
    for (let y = 0; y < ic.height; y += 6) px(ctx, 0, y, ic.width, 6, '#04061a');
    drawNebula(ctx, ic.width * 0.2, ic.height * 0.3, 34, ['#3a2a8a', '#7a4fd0'], r2);
    drawStars(ctx, ic.width, ic.height * 0.7, r2, 120, 0);
    drawPixelPlanet(ctx, ic.width * 0.78, ic.height * 0.4, 40, planetType(G.run.planet).ground.slice().reverse(), r2);
    drawRocket(ctx, ic.width * 0.14, ic.height * 0.28, 3, 3);
    for (let x = 0; x < ic.width; x += 4) {
      const gy = ic.height - 16 - Math.floor(Math.sin(x * 0.05) * 4 + r2() * 3);
      px(ctx, x, gy, 4, ic.height - gy, planetType(G.run.planet).ground[0]);
    }
  }
  if (twinkleTimer) { clearInterval(twinkleTimer); twinkleTimer = null; }
  if (tc) {
    let t = 0;
    twinkleTimer = setInterval(() => {
      const c = document.getElementById('titleCanvas');
      if (!c) { clearInterval(twinkleTimer); twinkleTimer = null; return; }
      t += 1; drawTitleScene(c, t);
    }, 900);
  }
}
function startNewRun() {
  G.run = newRun();
  G.screen = 'game';
  G.selected = 0;
  G.modal = 'intro';
  G.result = null;
  save(); render();
}
function handleAction(act, arg) {
  const run = G.run;
  switch (act) {
    case 'new': if (run && G.screen === 'title') { G.modal = 'confirm'; render(); } else startNewRun(); break;
    case 'confirmNew': G.modal = null; startNewRun(); break;
    case 'continue':
      G.screen = 'game'; G.selected = run.current;
      G.modal = run.combat ? 'combat' : run.eventId ? 'event' : run.cleared ? 'return' : null;
      render(); break;
    case 'help': G.modal = 'help'; render(); break;
    case 'close': G.modal = null; render(); break;
    case 'title': G.screen = 'title'; G.modal = null; render(); break;
    case 'node': {
      const id = Number(arg);
      if (id !== run.current && neighbors(run, run.current).includes(id) && run.ap >= 1 && G.selected === id) actMove(id);
      else { G.selected = id; render(); }
      break;
    }
    case 'move': actMove(Number(arg)); break;
    case 'explore': actExplore(); break;
    case 'gather': actGather(); break;
    case 'rest': actRest(); break;
    case 'eat': actEat(); break;
    case 'drink': actDrink(); break;
    case 'repair': actRepair(); break;
    case 'scan': actScan(); break;
    case 'night': actNight(); break;
    case 'skill': G.modal = 'skill'; render(); break;
    case 'craft': G.modal = 'craft'; render(); break;
    case 'planet': G.modal = 'planet'; render(); break;
    case 'unlock': actUnlock(arg); break;
    case 'craftItem': actCraft(arg); break;
    case 'use': actUseItem(arg); break;
    case 'combat': actCombat(arg); break;
    case 'event': actEventChoice(Number(arg)); break;
    case 'return': actReturn(); break;
    case 'nextPlanet': actNextPlanet(); break;
  }
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    handleAction(el.dataset.act, el.dataset.arg);
  });
  load();
  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js?v=1').catch(() => {});
  }
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    mulberry32, generatePlanet, generateMap, neighbors, newRun, nextPlanet, computeScore,
    canUnlock, canCraft, lootRoll, encounterChance, makeCreature, applyEffects, checkDeath,
    PLANET_TYPES, NODE_TYPES, CREATURES, SKILL_BRANCHES, SKILL_MAP, CRAFTS, EVENTS, G,
    handleAction, startNewRun, curNode
  };
}
