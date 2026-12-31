// 投げた物の飛び方と当たり判定
import { ANG, BELL, BELL_MUL, BELL_REST, BOX, EASY, GRAVITY, HAND, ITEMS, REACH, RELOAD } from './config.js';
import { headAt, shove } from './crowd.js';
import { rnd } from './math.js';

export const handAt = w => ({ x: w.px, y: HAND, z: w.dist - 0.3 });
const baseYaw = w => Math.atan2(-w.px * 0.65, w.dist);

// aim: { pow: スワイプの長さ(画面半分で1)、yaw: 向き(まっすぐ上が0) } → 初速
export function velocity(w, aim, g = w.grade) {
  const drop = BOX.y - HAND,
    r = Math.max(2.2, aim.pow * REACH * ITEMS[g].far),
    v = Math.sqrt((GRAVITY * r * r) / (2 * Math.cos(ANG) ** 2 * (r * Math.tan(ANG) - drop))),
    yaw = baseYaw(w) + aim.yaw;
  return {
    x: Math.sin(yaw) * Math.cos(ANG) * v,
    y: Math.sin(ANG) * v,
    z: -Math.cos(yaw) * Math.cos(ANG) * v,
  };
}
// 箱の口の高さに落ちてくるまでの秒数
export const flight = v => (v.y + Math.sqrt(v.y ** 2 + 2 * GRAVITY * (HAND - BOX.y))) / GRAVITY;
// 箱の横位置 x へちょうど届く投げ方。自動プレイで使う
export function perfect(w, x = 0) {
  const h = handAt(w);
  return {
    pow: Math.hypot(x - h.x, h.z) / (REACH * ITEMS[w.grade].far),
    yaw: Math.atan2(x - h.x, h.z) - baseYaw(w),
  };
}

export function throwItem(w, aim, g = w.grade) {
  if (w.reload > 0) return false;
  // hit: 当てた頭の数、mul: 額の倍率
  w.shots.push({
    g,
    r: ITEMS[g].r,
    p: handAt(w),
    v: velocity(w, aim, g),
    heads: new Set(),
    hit: 0,
    easy: w.thrown < EASY,
    life: 5,
    mul: 1,
  });
  w.thrown++;
  w.reload = RELOAD;
  w.idle = 0;
  return true;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

function bounceOff(w, s, p, head) {
  s.heads.add(p);
  s.hit++;
  shove(w.men, p, s.g);
  const n = { x: s.p.x - head.x, y: s.p.y - head.y, z: s.p.z - head.z },
    l = Math.hypot(n.x, n.y, n.z) || 1;
  n.x /= l;
  n.z /= l;
  n.y = Math.max(n.y / l, 0.55);
  const m = Math.hypot(n.x, n.y, n.z),
    v = Math.max(Math.hypot(s.v.x, s.v.y, s.v.z) * (p.kind === 'bald' ? 0.75 : 0.48), 4.2) / m;
  // 前へ跳ねやすくして、何人にも当たるようにする
  s.v = { x: n.x * v, y: n.y * v, z: Math.min(n.z * v, 1.2) - rnd(0, 1.6) };
}

// 口に入るか。大きい物ほど、まん中寄りでないと入らない
export const inBox = (p, r) =>
  Math.abs(p.x) < BOX.w / 2 + 0.15 - r * 0.6 && Math.abs(p.z) < BOX.d / 2 + 0.2 - r * 0.45;

// 1つを dt 秒進め、起きたことを out に足す。true なら消える
function fly(w, s, dt, out) {
  const { p, v } = s,
    y = p.y;
  v.y -= GRAVITY * dt;
  p.x += v.x * dt;
  p.y += v.y * dt;
  p.z += v.z * dt;
  if (p.y <= BOX.y && y > BOX.y && inBox(p, s.r)) {
    out.push({ k: 'goal', s });
    return true;
  }
  if (!s.bell && w.bellRest <= 0 && dist(p, BELL) < 0.42 + s.r * 0.6) {
    w.bellRest = BELL_REST;
    // 鈴に当たったら、必ず箱へ落とす
    const t = 0.55;
    s.bell = true;
    s.mul = BELL_MUL;
    s.v = { x: -p.x / t, y: (BOX.y - 0.1 - p.y + 0.5 * GRAVITY * t * t) / t, z: -p.z / t };
    out.push({ k: 'bell', s });
    return false;
  }
  if (p.z - s.r < -1.7 && v.z < 0) {
    // 奥の壁に当てたら、箱を越えて前の人の頭へ跳ね返る
    p.z = -1.7 + s.r;
    v.z = 5;
    v.y = Math.max(v.y, 3.5);
    v.x *= 0.5;
    out.push({ k: 'wall', s });
  }
  if (p.y > 5.9 && p.z < 1.3 && !s.roof) {
    s.roof = true;
    v.z = 2.4;
    v.y = 2;
    out.push({ k: 'roof', s });
  }
  if (!s.bell && v.y < 2.5)
    for (const q of w.men) {
      if (q.off || s.heads.has(q)) continue;
      const head = headAt(q);
      if (dist(p, head) < (0.27 + s.r * 0.85) * (s.easy ? 0.5 : 1)) {
        bounceOff(w, s, q, head);
        out.push({ k: 'bonk', s, p: q, at: head });
        return false;
      }
    }
  const floor = (p.z < 1.35 && Math.abs(p.x) < 5.9 ? 1.2 : p.z < 2.6 ? 0.4 : 0) + s.r * 0.5;
  if (p.y < floor) {
    p.y = floor;
    if (v.y < 0) {
      if (!s.hit && !s.missed) out.push({ k: 'miss', s });
      s.missed = true;
      v.y *= -0.35;
      v.x *= 0.6;
      v.z *= 0.5;
      s.life = Math.min(s.life, 0.7);
    }
  }
  return false;
}

export function moveShots(w, dt) {
  const out = [];
  w.shots = w.shots.filter(s => {
    s.life -= dt;
    return s.life > 0 && !fly(w, s, dt / 2, out) && !fly(w, s, dt / 2, out);
  });
  return out;
}
