// 人混み: 並び方と動き
import { RUSH, RUSH_SPEED, TIME, FAMILIES, FAMILY_SPEED, FAMILY_WIDE } from './config.js';
import { clamp, rnd } from './math.js';

function person(o) {
  const p = {
    x: 0,
    z: 0,
    y0: 0, // 足元の高さ
    h: rnd(1.4, 1.78),
    yaw: rnd(-0.2, 0.2),
    u: rnd(0, 9), // 揺れのずれ
    bob: rnd(1.6, 3),
    kind: Math.random() < 0.13 ? 'bald' : Math.random() < 0.35 ? 'hat' : 'hair',
    slide: 1, // 1: 列の外、0: 列の中
    off: true,
    ...o,
  };
  p.x0 = p.x;
  p.z0 = p.z;
  p.y00 = p.y0;
  return p;
}

export function makeCrowd() {
  const men = [];
  for (let r = 0; r < 10; r++)
    for (let i = 0; i < 11; i++)
      men.push(
        person({
          x: (i - 5) * 0.98 + (r % 2 ? 0.49 : 0) + rnd(-0.12, 0.12),
          z: 3.2 + r * 1.15 + rnd(-0.12, 0.12),
          h: rnd(1.38, 1.8) + (Math.random() < 0.07 && r < 5 ? 0.3 : 0),
        }),
      );
  // 箱の前を行き来する親子。子どもは親の肩に座る
  for (const walk of FAMILIES) {
    const top = { z: 1.66, y0: 1.2, yaw: 0 },
      dad = person({ ...top, h: 1.78, kind: 'hair', walk });
    men.push(dad, person({ h: 1, kind: 'hat', yaw: 0, ride: dad }));
    if (walk.beside) men.push(person({ ...top, h: 1.55, kind: 'hat', lead: dad, dx: walk.beside }));
  }
  // 両端でおじぎをする2人
  const step = { z: 1.7, y0: 1.2, pray: true, off: false };
  men.push(
    person({ ...step, x: -2.95, h: 1.5, kind: 'hat' }),
    person({ ...step, x: 3, h: 1.6, kind: 'bald' }),
  );
  resetCrowd(men);
  return men;
}

export function resetCrowd(men) {
  for (const p of men) {
    // sq: つぶれ、tx/tz: 傾き、turn: 振り返り、hop: 跳ね、b: おじぎ
    Object.assign(p, { hits: 0, turn: 0, sq: 0, sv: 0, tx: 0, tz: 0, vx: 0, vz: 0, hop: 0, b: 0, mob: null });
    p.x = p.x0;
    p.y0 = p.y00;
    p.z = p.z0;
    if (p.walk) {
      p.ph = p.walk.ph;
      p.slide = p.walk.from ? 1 : 0;
    }
  }
}

export const headAt = p => ({ x: p.x, y: p.y0 + p.h - 0.26 - p.b * 0.45, z: p.z - p.b * 0.75 });
// 人混みの速さ。後半ほど、最後の10秒はさらに速い
const pace = w => FAMILY_SPEED[w.stage] * (w.on && w.t > TIME - RUSH ? RUSH_SPEED : 1);
// s 秒後に親子がいる所。自動プレイで先読みに使う
export const familiesAt = (w, s) =>
  w.men.filter(p => p.walk && !p.off).map(p => Math.sin(p.ph + pace(w) * s) * FAMILY_WIDE);

export function moveCrowd(w, dt) {
  const v = pace(w);
  w.wave += v * dt;
  for (const p of w.men) {
    if (p.mob) {
      // 終わったあと、投げた人の前に集まる
      const k = 1 - Math.exp(-dt * 3);
      p.x += (p.mob.x - p.x) * k;
      p.z += (p.mob.z - p.z) * k;
      p.y0 -= p.y0 * k;
      p.hop = Math.abs(Math.sin(w.clock * 7 + p.u)) * 0.13;
    } else if (p.ride) {
      p.off = p.ride.off;
      p.x = p.ride.x;
      p.z = p.ride.z + 0.1;
      p.y0 = p.ride.y0 + p.ride.h - 0.44;
      p.hop = p.ride.hop;
    } else if (p.lead) {
      p.off = p.lead.off;
      p.x = p.lead.x + p.dx;
      p.hop = Math.max(0, Math.sin(w.clock * 5 + p.u)) * 0.05;
    } else {
      if (p.walk) {
        p.ph += v * dt;
        p.slide += ((w.stage >= p.walk.from ? 0 : 1) - p.slide) * (1 - Math.exp(-dt * 2));
        p.off = p.slide > 0.97;
        p.x = Math.sin(p.ph) * FAMILY_WIDE * (1 - p.slide) + 9 * p.slide;
      } else if (!p.pray) {
        const inLine = p.z0 < w.dist - 1.7;
        p.slide += ((inLine ? 0 : 1) - p.slide) * (1 - Math.exp(-dt * 3));
        p.off = p.slide > 0.97;
        // 列ごとに互い違いに揺れ動く
        const sway = Math.sin(w.wave * 1.3 + p.z0 * 1.9) * (0.22 + w.stage * 0.12);
        p.x = p.x0 + sway + Math.sign(p.x0 || 1) * p.slide * 7;
      }
      p.hop = Math.max(0, Math.sin(w.clock * p.bob + p.u)) * (0.05 + w.stage * 0.03);
    }
    if (p.pray) {
      const c = (w.clock * 0.5 + p.u) % 3;
      p.b = !p.hits && c < 1 ? Math.sin(c * Math.PI) ** 2 : 0;
    }
    p.sv += (-p.sq * 190 - p.sv * 11) * dt;
    p.sq = clamp(p.sq + p.sv * dt, -0.35, 0.95);
    p.vx += (-p.tx * 70 - p.vx * 6) * dt;
    p.vz += (-p.tz * 70 - p.vz * 6) * dt;
    p.tx = clamp(p.tx + p.vx * dt, -0.6, 0.6);
    p.tz = clamp(p.tz + p.vz * dt, -0.6, 0.6);
    if (p.hits) p.turn += (1 - p.turn) * (1 - Math.exp(-dt * 7));
  }
}

// 当たった人をつぶし、まわりの人を外へ傾ける
export function shove(men, p, grade) {
  p.hits++;
  p.sv = 9 + grade * 1.6;
  for (const q of men) {
    if (q === p || q.off) continue;
    const dx = q.x - p.x,
      dz = q.z - p.z,
      d = Math.hypot(dx, dz) || 0.1;
    if (d >= 1.3 + grade * 0.4) continue;
    const f = (1.2 + grade * 0.9) / (d * d);
    q.vx += dx * f;
    q.vz += dz * f;
    if (grade === 7 && d < 1.9) q.sv = Math.max(q.sv, 8);
  }
}

// よく当てられた順に9人が詰め寄る
export function surround(w) {
  const m = w.men
    .filter(p => p.hits && !p.off && !p.ride)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 9);
  m.forEach((p, i) => {
    const r = (i / 3) | 0;
    p.mob = {
      x: w.px + [0, -0.82, 0.82][i % 3] * (1 + r * 0.25) + (r % 2 ? 0.4 : 0),
      z: w.dist - 0.9 - r * 0.95,
    };
  });
}
