// 調整用の数字

export const TIME = 45; // 1回の秒数
export const HIT_COST = 0.25; // 頭1つごとに引く額。投げた物の額の何倍か
export const VIA_HEAD = 0.1; // 頭で跳ねてから箱に入ったときの額の倍率
export const HIT_DOWN = 2; // 頭に当てると何段階戻るか
export const IDLE = 3; // この秒数投げないと1段階戻り、そのあとは IDLE_NEXT 秒ごとに戻る
export const IDLE_NEXT = 1.4;
export const EASY = 4; // 最初の何投を甘くするか(頭の判定を小さくし、軌道と落ちる所を大きく見せる)

// 時間を3等分し、段階ごとに後ろへ押される
export const DIST = [9, 12, 15]; // 賽銭箱までの距離(m)
export const SWAY = [0.5, 1.2, 1.9]; // 横に流される幅(m)

// 賽銭箱の前を左右に歩いて道をふさぐ親子連れ(肩車)。from: 何段階目から出るか、ph: 歩き始めの位置
// beside: となりを歩くもう1人の親がいる側
export const FAMILIES = [
  { from: 0, ph: Math.PI / 2, beside: 0 },
  { from: 1, ph: 0, beside: 0.82 },
];
export const FAMILY_WIDE = 1.75; // 歩く幅(m)
export const FAMILY_SPEED = [0.6, 0.85, 1.1]; // 段階ごとの速さ
export const RUSH = 10; // 残りこの秒数から、人混みがさらに速くなる
export const RUSH_SPEED = 1.35;

export const REACH = 22; // 画面半分のスワイプで届く距離(m)。物の重さで縮む
export const GRAVITY = 14;
export const ANG = (40 * Math.PI) / 180; // 投げる角度
export const RELOAD = 0.28; // 次を投げられるまでの秒数
// 投げる高さ(m)。低いと手元が画面の下端に近づき、iPhoneの「ホームに戻る」操作とぶつかる
export const HAND = 2.8;

export const BOX = { w: 3.8, d: 2.3, y: 2.1 }; // 賽銭箱の口
export const BELL = { x: 0, y: 4.3, z: -0.35 }; // 鈴。当てて入れると BELL_MUL 倍
export const BELL_MUL = 3;
export const BELL_REST = 5; // 鳴ったあと、この秒数は揺れていて当たらない

// 投げる物。yen: 入れたときの額。頭に当てると、1人ごとにこの HIT_COST 倍を引く。r: 半径(m)
// up: 何回続けて入れると次の物に育つか。最初は早く育ち、あとは2回ずつ
// far: 飛びやすさ。重い物ほど小さく、同じスワイプでは手前に落ちる
export const ITEMS = [
  { name: '五円玉', yen: 5, r: 0.26, far: 1, up: 1 },
  { name: '五十円玉', yen: 50, r: 0.27, far: 0.99, up: 1 },
  { name: '百円玉', yen: 100, r: 0.29, far: 0.97, up: 1 },
  { name: '五百円玉', yen: 500, r: 0.33, far: 0.94, up: 2 },
  { name: '小判', yen: 1000, r: 0.42, far: 0.89, up: 2 },
  { name: '大判', yen: 2000, r: 0.58, far: 0.83, up: 2 },
  { name: '千両箱', yen: 5000, r: 0.62, far: 0.76, up: 2 },
  { name: '除夜の鐘', yen: 10000, r: 0.95, far: 0.68 },
];

// おみくじ。min: この額以上、hold: 終わったときに手元の物がこの段階以上
export const LUCK = [
  { name: '大凶', min: -Infinity, hold: 0 },
  { name: '凶', min: 0, hold: 0 },
  { name: '末吉', min: 300, hold: 0 },
  { name: '小吉', min: 1000, hold: 0 },
  { name: '吉', min: 2500, hold: 0 },
  { name: '中吉', min: 6000, hold: 0 },
  { name: '大吉', min: 15000, hold: 3 },
  { name: '神', min: 130000, hold: 6 },
];
