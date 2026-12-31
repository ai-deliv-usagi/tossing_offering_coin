// 調整用の数字

export const SHARE_URL = 'https://ai-deliv-usagi.github.io/tossing_offering_coin/';
export const TIME = 60; // 1回の秒数
export const UP = 2; // 何回続けて入れると投げる物が育つか

// 時間を3等分し、段階ごとに後ろへ押される
export const DIST = [9, 12, 15]; // 賽銭箱までの距離(m)
export const SWAY = [0.5, 1.3, 2.1]; // 横に流される幅(m)

export const REACH = 22; // 画面半分のスワイプで届く距離(m)
export const GRAVITY = 14;
export const ANG = (40 * Math.PI) / 180; // 投げる角度
export const RELOAD = 0.28; // 次を投げられるまでの秒数
// 投げる高さ(m)。低いと手元が画面の下端に近づき、iPhoneの「ホームに戻る」操作とぶつかる
export const HAND = 2.8;

export const BOX = { w: 3.8, d: 2.3, y: 2.1 }; // 賽銭箱の口
export const BELL = { x: 0, y: 4.3, z: -0.35 }; // 鈴。当てて入れると BELL_MUL 倍
export const BELL_MUL = 3;

// 投げる物。yen: 入れたときの額で、頭に当てたときの減点も同じ額。r: 半径(m)
export const ITEMS = [
  { name: '五円玉', yen: 5, r: 0.26 },
  { name: '五十円玉', yen: 50, r: 0.27 },
  { name: '百円玉', yen: 100, r: 0.29 },
  { name: '五百円玉', yen: 500, r: 0.33 },
  { name: '小判', yen: 5000, r: 0.42 },
  { name: '大判', yen: 20000, r: 0.58 },
  { name: '千両箱', yen: 100000, r: 0.62 },
  { name: '除夜の鐘', yen: 1000000, r: 0.95 },
];

// おみくじ。この額以上でその運勢になる
export const LUCK = [
  [-Infinity, '大凶'],
  [0, '凶'],
  [1000, '末吉'],
  [20000, '小吉'],
  [100000, '吉'],
  [1000000, '中吉'],
  [8000000, '大吉'],
  [25000000, '神'],
];
