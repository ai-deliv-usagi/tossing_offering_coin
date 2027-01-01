// 1回分の進み方。起きたことは配列で返すだけで、音や文字は flow/events.js でつける
import { DIST, HIT_COST, HIT_DOWN, IDLE, IDLE_NEXT, ITEMS, SWAY, TIME, VIA_HEAD } from './config.js';
import { makeCrowd, moveCrowd, resetCrowd, surround } from './crowd.js';
import { clamp } from './math.js';
import { moveShots } from './shot.js';

const fresh = () => ({
  on: false, // 遊んでいる間だけ true
  t: 0,
  score: 0,
  grade: 0, // いま投げる物(ITEMS の番号)
  inTop: 0, // 入れた中で一番大きい物
  missed: 0,
  idle: 0, // 最後に投げてからの秒数
  run: 0, // 今の物になってから続けて入れた回数
  ouch: 0, // 頭に当てた回数
  inN: 0,
  thrown: 0,
  stage: 0,
  reload: 0,
  bellRest: 0,
  shots: [],
});
export const newGame = () => ({ ...fresh(), men: makeCrowd(), clock: 0, wave: 0, dist: DIST[0], px: 0 });
export function start(w) {
  Object.assign(w, fresh(), { on: true, dist: DIST[0] });
  resetCrowd(w.men);
}

function grow(w, k, out) {
  const before = w.grade;
  w.grade = clamp(w.grade + k, 0, ITEMS.length - 1);
  w.run = 0;
  if (w.grade !== before) out.push({ k: k > 0 ? 'up' : 'down' });
}

function judge(w, e, out) {
  const yen = ITEMS[e.s.g].yen;
  if (e.k === 'goal') {
    e.yen = Math.round(yen * (e.s.hit ? VIA_HEAD : e.s.mul));
    w.score += e.yen;
    w.inN++;
    if (!e.s.hit) w.inTop = Math.max(w.inTop, e.s.g);
    if (!e.s.hit && ++w.run >= ITEMS[e.s.g].up && e.s.g === w.grade) grow(w, 1, out);
  } else if (e.k === 'bonk') {
    e.yen = Math.round(yen * HIT_COST);
    w.score -= e.yen;
    w.ouch++;
    if (e.s.hit === 1) grow(w, -HIT_DOWN, out);
  } else if (e.k === 'miss') {
    w.missed++;
    grow(w, -1, out);
  }
}

export function step(w, dt) {
  const out = [];
  w.clock += dt;
  w.reload -= dt;
  w.bellRest -= dt;
  if (w.on) {
    w.t += dt;
    w.idle += dt;
    if (w.idle > IDLE) {
      w.idle -= IDLE_NEXT;
      if (w.grade) out.push({ k: 'fade' });
      grow(w, -1, []);
    }
    const s = Math.min(DIST.length - 1, Math.floor(w.t / (TIME / DIST.length)));
    if (s !== w.stage) {
      w.stage = s;
      out.push({ k: 'pushed' });
    }
    w.px += (SWAY[w.stage] * Math.sin(w.clock * 0.62) - w.px) * (1 - Math.exp(-dt * 2));
  }
  w.dist += (DIST[w.stage] - w.dist) * (1 - Math.exp(-dt * 2.2));
  moveCrowd(w, dt);
  for (const e of moveShots(w, dt)) {
    out.push(e);
    if (w.on) judge(w, e, out);
  }
  if (w.on && w.t >= TIME) {
    w.on = false;
    surround(w);
    out.push({ k: 'over' });
  }
  return out;
}
