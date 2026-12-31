// 自動プレイで難しさを確かめる。使い方: node scripts/balance.js [回数]
import { newGame, start, step } from '../docs/js/rules/game.js';
import { fmt, luckOf } from '../docs/js/rules/score.js';
import { perfect, throwItem } from '../docs/js/rules/shot.js';

const N = Number(process.argv[2]) || 100,
  EVERY = 1.3, // 投げる間隔(秒)
  blur = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.6; // 標準偏差およそ0.8

function play(err) {
  const w = newGame();
  start(w);
  for (let wait = 1; w.on;) {
    step(w, 1 / 60);
    if ((wait -= 1 / 60) > 0) continue;
    wait = EVERY;
    const a = perfect(w);
    throwItem(w, { pow: a.pow * (1 + blur() * err), yaw: a.yaw + blur() * err * 0.6 });
  }
  return w;
}

for (const [name, err] of [
  ['完璧', 0],
  ['上手い', 0.05],
  ['ふつう', 0.1],
  ['雑', 0.15],
  ['かなり雑', 0.22],
]) {
  const g = Array.from({ length: N }, () => play(err)).sort((a, b) => a.score - b.score),
    at = p => fmt(g[Math.min(N - 1, Math.floor(N * p))].score),
    avg = k => (g.reduce((s, w) => s + w[k], 0) / N).toFixed(1),
    luck = {};
  for (const w of g) luck[luckOf(w.score)] = (luck[luckOf(w.score)] || 0) + 1;
  console.log(
    `${name}: 下位10% ${at(0.1)} / 中央 ${at(0.5)} / 上位10% ${at(0.9)}  入った ${avg('inN')} 頭 ${avg('ouch')}`,
  );
  console.log(
    '  ' +
      Object.entries(luck)
        .map(([k, n]) => `${k} ${Math.round((n / N) * 100)}%`)
        .join('  '),
  );
}
