// 自動プレイで難しさを確かめる。使い方: node scripts/balance.js [回数]
import { BOX, ITEMS, TIME } from '../docs/js/rules/config.js';
import { towersAt } from '../docs/js/rules/crowd.js';
import { newGame, start, step } from '../docs/js/rules/game.js';
import { fmt, luckOf } from '../docs/js/rules/score.js';
import { handAt, perfect, throwItem, velocity } from '../docs/js/rules/shot.js';

const N = Number(process.argv[2]) || 100,
  blur = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.6; // 標準偏差およそ0.8

// every: 投げる間隔(秒)、aim: 投げ方を返す(null なら見送る)、stop: true を返したら投げるのをやめる
function play({ every, aim, stop = () => false }) {
  const w = newGame();
  start(w);
  w.clock = Math.random() * 10;
  w.top = 0;
  let wait = 0.6,
    done = false;
  while (w.on) {
    step(w, 1 / 60);
    w.top = Math.max(w.top, w.grade);
    done ||= stop(w);
    if (done || (wait -= 1 / 60) > 0) continue;
    const a = aim(w);
    if (!a) continue;
    wait = every;
    throwItem(w, a);
  }
  return w;
}

// 塔の横を通す。err: 狙いのぶれ、see: 塔を見て避ける割合
const careful =
  (err, see = 1) =>
  w => {
    const r = ITEMS[w.grade].r,
      side = BOX.w / 2 - 0.05 - r * 0.6,
      need = 0.3 + r;
    let x = 0;
    if (Math.random() < see) {
      // 塔の前を通るときの、塔との間
      const gap = v => {
        const h = handAt(w),
          s = velocity(w, perfect(w, v)),
          t = (h.z - 2.12) / -s.z;
        return Math.min(9, ...towersAt(w, t).map(q => Math.abs(q - (h.x + s.x * t))));
      };
      x = [0, -side / 2, side / 2, -side, side].find(v => gap(v) > need + 0.1) ?? null;
      if (x === null) return null;
    }
    const a = perfect(w, x);
    return { pow: a.pow * (1 + blur() * err), yaw: a.yaw + blur() * err * 0.5 };
  };

function report(name, o, n = N) {
  const g = Array.from({ length: n }, () => play(o)).sort((a, b) => a.score - b.score),
    at = p => fmt(g[Math.min(n - 1, Math.floor(n * p))].score),
    avg = f => (g.reduce((s, w) => s + f(w), 0) / n).toFixed(1),
    luck = {};
  for (const w of g) luck[luckOf(w)] = (luck[luckOf(w)] || 0) + 1;
  console.log(
    `${name}: 下位10% ${at(0.1)} / 中央 ${at(0.5)} / 上位10% ${at(0.9)} / 最高 ${at(1)}  投 ${avg(w => w.thrown)} 入 ${avg(w => w.inN)} 頭 ${avg(w => w.ouch)}  鐘まで育った ${Math.round(avg(w => (w.top > 6 ? 100 : 0)))}%`,
  );
  console.log(
    '  ' +
      Object.entries(luck)
        .map(([k, c]) => `${k} ${Math.round((c / n) * 100)}%`)
        .join('  '),
  );
  return g;
}

console.log('## 狙って投げる');
report('完璧', { every: 0.9, aim: careful(0) });
report('上手い', { every: 1, aim: careful(0.03) });
report('丁寧', { every: 1.2, aim: careful(0.06, 0.8) });
report('ふつう', { every: 1.3, aim: careful(0.09, 0.5) });
report('雑', { every: 1.3, aim: careful(0.15, 0) });

console.log('## 同じスワイプの連打(強さ・向き・間隔を総当たり)');
let best = null;
const all = {};
for (const every of [0.3, 0.9])
  for (let pow = 0.38; pow <= 1.1; pow += 0.03)
    for (const yaw of [-0.08, 0, 0.08])
      for (let i = 0; i < Math.ceil(N / 50); i++) {
        const w = play({ every, aim: () => ({ pow, yaw }) }),
          l = luckOf(w);
        all[l] = (all[l] || 0) + 1;
        if (!best || w.score > best.score) best = { score: w.score, l, every, pow, yaw, top: w.top };
      }
console.log('  ', all, '最高:', fmt(best.score), best);

console.log('## 育てたあと投げ止め');
for (const [name, s] of [
  ['残り15秒で', w => w.t > TIME - 15],
  ['残り10秒で', w => w.t > TIME - 10],
  ['鐘を2回入れたら', w => w.score > 35000],
])
  report(name, { every: 0.9, aim: careful(0), stop: s });
