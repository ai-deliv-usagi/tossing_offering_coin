// 飛び出す文字、金色の粒、軌道の点、雪、揺れる小物
import { GRAVITY } from '../rules/config.js';
import { clamp, rnd } from '../rules/math.js';
import { flight, handAt, velocity } from '../rules/shot.js';
import { W, aim, mode } from '../state.js';
import { C, S, T, cam, mesh } from './scene.js';
import { lamps, saisen, suzu } from './shrine.js';
import { hall } from './yard.js';

const v3 = new T.Vector3();
export function pop(text, at, size, color) {
  v3.copy(at).project(cam);
  const e = document.createElement('div'),
    s = document.createElement('span');
  e.className = 'pop big';
  s.textContent = text;
  s.style.cssText = `font-size:${size}px;color:${color}`;
  const half = Math.min(text.length * size * 0.42, innerWidth / 2),
    x = clamp(((v3.x + 1) / 2) * innerWidth, half, innerWidth - half),
    y = clamp(((1 - v3.y) / 2) * innerHeight, 90, innerHeight - 90);
  e.style.transform = `translate(${x}px,${y}px)`;
  e.append(s);
  document.body.append(e);
  setTimeout(() => e.remove(), 960);
}

let bits = [];
const bitG = new T.BoxGeometry(0.1, 0.1, 0.03),
  bitM = new T.MeshBasicMaterial({ color: C('#ffd84a') });
export function spray(p, n, power) {
  for (let i = 0; i < n; i++) {
    const o = mesh(bitG, bitM, p.x, p.y, p.z);
    o.v = new T.Vector3(rnd(-1, 1) * 3 * power, rnd(3, 7) * power ** 0.5, rnd(-1, 1) * 2.4 * power);
    o.life = rnd(0.6, 1.2);
    o.s0 = rnd(0.7, 1.6) * power ** 0.5;
    bits.push(o);
  }
}

const dots = Array.from({ length: 21 }, () => {
  const m = new T.MeshBasicMaterial({ color: C('#fff2b0'), transparent: true, depthTest: false, fog: false }),
    d = mesh(new T.SphereGeometry(0.07, 8, 6), m);
  d.renderOrder = 9;
  d.visible = false;
  return d;
});
function drawAim() {
  const show = mode === 'play' && aim && aim.pow > 0.06;
  for (const d of dots) d.visible = !!show;
  if (!show) return;
  // 最初は落ちる所まで見せ、投げるたびに短くする
  const part = Math.max(0.5, 1 - W.thrown * 0.1),
    h = handAt(W),
    v = velocity(W, aim),
    end = flight(v) * part;
  dots.forEach((d, i) => {
    const t = ((i + 1) / 21) * end;
    d.position.set(h.x + v.x * t, h.y + v.y * t - (GRAVITY * t * t) / 2, h.z + v.z * t);
    d.scale.setScalar(0.75 + i * 0.055);
    d.material.opacity = W.reload > 0 ? 0.3 : part === 1 ? 0.95 : 0.95 * (1 - (i + 1) / 24);
  });
}

const N = 260,
  snow = new Float32Array(N * 3).map((_, i) => [rnd(-9, 9), rnd(0, 10), rnd(-3, 16)][i % 3]),
  snowG = new T.BufferGeometry();
snowG.setAttribute('position', new T.BufferAttribute(snow, 3));
const flakes = new T.Points(
  snowG,
  new T.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.8 }),
);
flakes.frustumCulled = false;
S.add(flakes);

let boxJolt = 0,
  ring = 0;
export const joltBox = () => (boxJolt = 1);
export const ringBell = () => (ring = 1);

export function drawEffects(dt) {
  const c = W.clock;
  drawAim();
  bits = bits.filter(b => {
    b.life -= dt;
    b.v.y -= 14 * dt;
    b.position.addScaledVector(b.v, dt);
    b.rotation.x += dt * 12;
    b.rotation.y += dt * 9;
    b.scale.setScalar(b.s0 * clamp(b.life * 3, 0.01));
    if (b.life <= 0) S.remove(b);
    return b.life > 0;
  });
  for (let i = 0; i < N; i++) {
    const j = i * 3;
    snow[j + 1] -= dt * (0.7 + (i % 5) * 0.1);
    snow[j] += Math.sin(c + i) * dt * 0.2;
    if (snow[j + 1] < 0) snow[j + 1] = 10;
  }
  snowG.attributes.position.needsUpdate = true;
  boxJolt *= Math.exp(-dt * 7);
  saisen.scale.set(1 + boxJolt * 0.08 * Math.cos(c * 30), 1 - boxJolt * 0.14 * Math.cos(c * 30), 1);
  ring *= Math.exp(-dt * 1.6);
  suzu.rotation.z = Math.sin(c * 16) * ring * 0.35;
  hall.intensity = 2.1 + Math.sin(c * 7) * 0.08 + boxJolt * 1.6;
  for (const l of lamps) l.rotation.z = Math.sin(c * 1.3 + l.u) * 0.05;
}
