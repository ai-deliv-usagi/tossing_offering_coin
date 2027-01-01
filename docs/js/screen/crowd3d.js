// 人混みの見た目。人数が多いので、同じ形をまとめて描く
import { pick } from '../rules/math.js';
import { calm } from './dom.js';
import { W } from '../state.js';
import { C, S, T, mat, mesh, tex } from './scene.js';
const men = W.men;
const KID = '#ffc23a'; // 肩車の子どもの服
const COATS = [
    '#c8452f',
    '#2f5fa8',
    '#e0a02c',
    '#3b8a6a',
    '#7a4a94',
    '#d9d2c4',
    '#394056',
    '#b8567a',
    '#4a9ab0',
    '#8a5a3a',
  ],
  SKIN = ['#ffd9b8', '#f5c49a', '#e8b088'],
  HAIR = ['#1c1412', '#2a1a14', '#4a2a18', '#8a8a92'];
const N = men.length,
  inst = (g, m) => {
    const o = new T.InstancedMesh(g, m, N);
    o.castShadow = true;
    o.frustumCulled = false;
    S.add(o);
    return o;
  };
const bodyG = new T.LatheGeometry(
  [
    [0, 0],
    [0.34, 0],
    [0.4, 0.12],
    [0.39, 0.5],
    [0.3, 0.84],
    [0.16, 1],
    [0, 1.02],
  ].map(a => new T.Vector2(...a)),
  16,
);
const headG = new T.SphereGeometry(0.29, 20, 16),
  hairG = new T.SphereGeometry(0.325, 20, 14, 0, 6.3, 0, 1.75),
  hatG = new T.SphereGeometry(0.335, 20, 12, 0, 6.3, 0, 1.5),
  bobG = new T.SphereGeometry(0.11, 10, 8),
  scarfG = new T.TorusGeometry(0.2, 0.09, 8, 18);
const wm = () => new T.MeshStandardMaterial({ roughness: 0.8 });
const iBody = inst(bodyG, wm()),
  iHead = inst(headG, new T.MeshStandardMaterial({ roughness: 0.35 })),
  iHair = inst(hairG, wm()),
  iHat = inst(hatG, wm()),
  iBob = inst(bobG, wm()),
  iScarf = inst(scarfG, wm());
men.forEach((p, i) => {
  iBody.setColorAt(i, C(p.ride ? KID : p.walk ? '#2f5fa8' : pick(COATS)));
  iHead.setColorAt(i, C(pick(SKIN)));
  iHair.setColorAt(i, C(pick(HAIR)));
  const c = pick(COATS);
  iHat.setColorAt(i, C(c));
  iBob.setColorAt(i, C('#fff4e0'));
  iScarf.setColorAt(i, C(pick(COATS)));
});
const faces = [0, 1, 2].map(
  k =>
    new T.MeshBasicMaterial({
      transparent: true,
      map: tex(256, 256, g => {
        g.lineCap = 'round';
        g.lineJoin = 'round';
        for (const s of [-1, 1]) {
          g.fillStyle = '#fff';
          g.beginPath();
          g.ellipse(128 + s * 48, 120, 28, 24, 0, 0, 7);
          g.fill();
          g.lineWidth = 5;
          g.strokeStyle = '#2b0c06';
          g.stroke();
          g.fillStyle = '#1a0a06';
          g.beginPath();
          g.arc(128 + s * 42, 124, 10, 0, 7);
          g.fill();
          g.lineWidth = 18;
          g.strokeStyle = '#24100a';
          g.beginPath();
          g.moveTo(128 + s * 82, 72);
          g.lineTo(128 + s * 20, 104);
          g.stroke();
        }
        if (k === 0) {
          g.fillStyle = '#6a1410';
          g.beginPath();
          g.ellipse(128, 196, 40, 24, 0, 0, 7);
          g.fill();
          g.fillStyle = '#fff';
          g.fillRect(98, 180, 60, 11);
        } else if (k === 1) {
          g.lineWidth = 12;
          g.beginPath();
          g.moveTo(88, 208);
          g.quadraticCurveTo(128, 166, 168, 208);
          g.stroke();
        } else {
          g.fillStyle = '#fff';
          g.strokeStyle = '#2b0c06';
          g.lineWidth = 6;
          g.beginPath();
          g.rect(84, 178, 88, 32);
          g.fill();
          g.stroke();
          for (let i = 1; i < 4; i++) {
            g.beginPath();
            g.moveTo(84 + i * 22, 178);
            g.lineTo(84 + i * 22, 210);
            g.stroke();
          }
          g.beginPath();
          g.moveTo(84, 194);
          g.lineTo(172, 194);
          g.stroke();
        }
        g.strokeStyle = '#e01f1f';
        g.lineWidth = 9;
        for (const [a, b] of [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ]) {
          g.beginPath();
          g.moveTo(214 + a * 7 - b * 16, 40 + b * 7 - a * 16);
          g.lineTo(214 + a * 7, 40 + b * 7);
          g.lineTo(214 + a * 7 + b * 16, 40 + b * 7 + a * 16);
          g.stroke();
        }
      }),
    }),
);
const faceG = new T.SphereGeometry(0.306, 20, 16, Math.PI + 0.35, Math.PI - 0.7, 0.75, 1.65);
const lumpG = new T.SphereGeometry(0.15, 14, 10),
  lumpM = mat('#ff6f6a', { roughness: 0.4, emissive: C('#a01010'), emissiveIntensity: 0.4 });
const M = new T.Matrix4(),
  M2 = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  V1 = new T.Vector3(),
  V2 = new T.Vector3(),
  ZERO = new T.Matrix4().makeScale(0, 0, 0);
export function drawCrowd() {
  men.forEach((p, i) => {
    if (p.hits && !fx.has(p)) anger(p);
    const f = fx.get(p);
    if (p.off) {
      for (const o of [iBody, iHead, iHair, iHat, iBob, iScarf]) o.setMatrixAt(i, ZERO);
      if (f) f.g.visible = false;
      return;
    }
    const b = p.b;
    E.set(p.tz - b * 0.62, p.yaw + p.turn * Math.PI, -p.tx, 'XYZ');
    Q.setFromEuler(E);
    M.compose(
      V1.set(p.x, p.y0 + (calm ? 0 : p.hop), p.z),
      Q,
      V2.set(1 + p.sq * 0.35, 1 - p.sq * 0.55, 1 + p.sq * 0.35),
    );
    const put = (o, yy, sx, sy) => {
      M2.makeScale(sx, sy, sx);
      M2.setPosition(0, yy, 0);
      M2.premultiply(M);
      o.setMatrixAt(i, M2);
    };
    const hy = p.h - 0.26;
    put(iBody, 0, p.ride ? 0.62 : 1, p.h - 0.5);
    put(iHead, hy, 1, 1);
    M2.makeRotationX(0.42);
    M2.setPosition(0, hy + 0.015, 0.01);
    M2.premultiply(M);
    iHair.setMatrixAt(i, p.kind === 'hair' ? M2 : ZERO);
    M2.makeRotationX(0.22);
    M2.setPosition(0, hy + 0.03, 0.01);
    M2.premultiply(M);
    iHat.setMatrixAt(i, p.kind === 'hat' ? M2 : ZERO);
    if (p.kind === 'hat') put(iBob, hy + 0.4, 1, 1);
    else iBob.setMatrixAt(i, ZERO);
    M2.makeRotationX(Math.PI / 2);
    M2.setPosition(0, p.h - 0.52, 0);
    M2.premultiply(M);
    iScarf.setMatrixAt(i, M2);
    if (f) {
      f.g.visible = true;
      f.g.matrix.copy(M);
      f.lump.position.y = hy + 0.3 + 0.05 * p.hits;
      const s = Math.min(2.2, 0.8 + p.hits * 0.35) * (1 + Math.sin(W.clock * 8) * 0.06);
      f.lump.scale.set(s, s * 1.25, s);
    }
  });
  for (const o of [iBody, iHead, iHair, iHat, iBob, iScarf]) o.instanceMatrix.needsUpdate = true;
  for (const { p, g } of legs) {
    g.visible = !p.off;
    iBody.getMatrixAt(men.indexOf(p), M);
    M2.makeScale(1 / 0.62, 1 / (p.h - 0.5), 1 / 0.62);
    g.matrix.copy(M).multiply(M2);
  }
}

// 肩車の子どもの手足。足は親の肩から垂れ、手は大きく上げている
const legs = men
  .filter(p => p.ride)
  .map(p => {
    const g = new T.Group(),
      m = mat('#394056');
    g.matrixAutoUpdate = false;
    for (const x of [-0.25, 0.25]) {
      const leg = mesh(new T.CylinderGeometry(0.09, 0.08, 0.5, 10), m, x, -0.08, -0.12, g);
      leg.castShadow = true;
      mesh(new T.SphereGeometry(0.11, 10, 8), mat('#fff4e0'), x, -0.34, -0.15, g);
    }
    for (const k of [-1, 1]) {
      const arm = mesh(new T.CylinderGeometry(0.075, 0.085, 0.62, 10), mat(KID), k * 0.37, p.h - 0.3, 0, g);
      arm.rotation.z = -k * 0.5;
      arm.castShadow = true;
      mesh(new T.SphereGeometry(0.1, 10, 8), mat('#e8402a'), k * 0.53, p.h, 0, g);
    }
    S.add(g);
    return { p, g };
  });

// 当てられた人の怒り顔とたんこぶ
const fx = new Map();
function anger(p) {
  const g = new T.Group();
  g.matrixAutoUpdate = false;
  mesh(faceG, pick(faces), 0, p.h - 0.26, 0, g);
  const lump = mesh(lumpG, lumpM, 0.05, p.h, 0, g);
  S.add(g);
  fx.set(p, { g, lump });
}
export function calmDown() {
  for (const f of fx.values()) S.remove(f.g);
  fx.clear();
}
