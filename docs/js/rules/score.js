// お金の表記とおみくじ
import { ITEMS, LUCK } from './config.js';

export const fmt = n => {
  const minus = n < 0 ? '-' : '';
  n = Math.abs(Math.round(n));
  const man = Math.floor(n / 10000),
    rest = n % 10000;
  return `${minus}${man ? `${man.toLocaleString()}万${rest || ''}` : rest}円`;
};
// 額だけでなく、終わったときに手元に残っている物も見る
export const luckOf = w => LUCK.filter(a => w.score >= a.min && w.grade >= a.hold).pop().name;

const capped = w => LUCK.some(a => w.score >= a.min && w.grade < a.hold);

export const omikuji = w => [
  [
    '願望',
    w.score < 0
      ? '神様も困っている'
      : capped(w)
        ? '最後まで気を抜くな'
        : w.inN < 8
          ? '声が小さい'
          : w.inN < 18
            ? 'だいたい届いた'
            : 'もう聞き飽きた',
  ],
  ['待ち人', w.ouch ? `${w.ouch}回当てられ、怒って来る` : '来る。無傷で'],
  [
    '失物',
    w.ouch > 5
      ? '信用'
      : w.inTop === ITEMS.length - 1
        ? 'なし。鐘まで納めた'
        : w.missed
          ? `外した${w.missed}投`
          : 'なし',
  ],
];
