// お金の表記とおみくじ
import { LUCK } from './config.js';

export const fmt = n => {
  const minus = n < 0 ? '-' : '';
  n = Math.abs(Math.round(n));
  const man = Math.floor(n / 10000),
    rest = n % 10000;
  return `${minus}${man ? `${man.toLocaleString()}万${rest || ''}` : rest}円`;
};
export const luckOf = score => LUCK.filter(a => score >= a[0]).pop()[1];

export const omikuji = w => [
  [
    '願望',
    w.score < 0
      ? '神様も困っている'
      : w.inN < 8
        ? '声が小さい'
        : w.inN < 20
          ? 'だいたい届いた'
          : 'もう聞き飽きた',
  ],
  ['待ち人', w.ouch ? `${w.ouch}回当てられ、怒って来る` : '来る。無傷で'],
  ['失物', w.topGrade > 6 ? '寺の鐘' : w.topGrade > 5 ? '千両箱' : w.ouch > 5 ? '信用' : '小銭'],
];
