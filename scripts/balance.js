// 自動プレイで難しさを確かめる。使い方: node scripts/balance.js [回数]
import { BOX, ITEMS, TIME } from '../docs/js/rules/config.js';
import { familiesAt } from '../docs/js/rules/crowd.js';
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

// 親子の横を通す。err: 狙いのぶれ、see: 親子を見て避ける割合、misread: 親子の先読みのずれ(m)
const careful =
  (err, see = 1, misread = 0) =>
  w => {
    const r = ITEMS[w.grade].r,
      side = BOX.w / 2 - 0.05 - r * 0.6,
      need = 0.4 + r;
    let x = 0;
    if (Math.random() < see) {
      const off = blur() * misread,
        gap = v => {
          const h = handAt(w),
            s = velocity(w, perfect(w, v)),
            t = (h.z - 1.7) / -s.z;
          return Math.min(9, ...familiesAt(w, t).map(q => Math.abs(q + off - (h.x + s.x * t))));
        };
      x = [0, -side / 2, side / 2, -side, side].find(v => gap(v) > need) ?? null;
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

console.log('## 狙って投げる(人の速さ。45秒で30投以上を目安)');
const pro = { every: 1.1, aim: careful(0.03, 1, 0.15) };
report('上手い', pro);
report('慣れた人', { every: 1.2, aim: careful(0.045, 1, 0.25) });
report('丁寧', { every: 1.3, aim: careful(0.06, 0.85, 0.35) });
report('ふつう', { every: 1.3, aim: careful(0.09, 0.5, 0.4) });
report('雑', { every: 1.3, aim: careful(0.15, 0) });
console.log('## ゆっくり(2.3秒に1投、17〜19投)');
report('上手い', { every: 2.3, aim: careful(0.03, 1, 0.15) });
report('丁寧', { every: 2.3, aim: careful(0.06, 0.85, 0.35) });

console.log('## 同じスワイプの連打(強さと向きを総当たり)');
for (const every of [0.3, 0.6, 0.9, 1.3]) {
  const all = {};
  let n = 0,
    best = null,
    thrown = 0;
  for (let pow = 0.38; pow <= 1.1; pow += 0.03)
    for (const yaw of [-0.08, 0, 0.08])
      for (let i = 0; i < Math.ceil(N / 50); i++) {
        const w = play({ every, aim: () => ({ pow, yaw }) }),
          l = luckOf(w);
        all[l] = (all[l] || 0) + 1;
        n++;
        thrown += w.thrown;
        if (!best || w.score > best.score) best = w;
      }
  console.log(
    `${every}秒ごと(平均${Math.round(thrown / n)}投、${n}回): 最高 ${fmt(best.score)} ${luckOf(best)}  `,
    all,
  );
}

console.log('## 育てたあと投げ止め(上手い人)');
for (const s of [15, 10, 5]) report(`残り${s}秒で`, { ...pro, stop: w => w.t > TIME - s });
{
  const w = newGame();
  start(w);
  w.grade = ITEMS.length - 1;
  let g = -1;
  const log = [];
  while (w.t < 14) {
    step(w, 1 / 60);
    if (w.grade !== g) log.push(`${w.t.toFixed(1)}秒 ${ITEMS[(g = w.grade)].name}`);
  }
  console.log('  鐘を持ったまま投げないと: ' + log.join(' → '));
}
