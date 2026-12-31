// 投げる物の形と、手元・飛んでいる物・箱にたまった物の表示
import { ITEMS } from '../rules/config.js';
import { clamp, ease, rnd } from '../rules/math.js';
import { handAt } from '../rules/shot.js';
import { W, aim, mode } from '../state.js';
import { C, S, T, box, cam, dark, gold, mat, mesh, tex, wood } from './scene.js';
import { pile } from './shrine.js';
const silver = mat('#e6eaf4', {
    roughness: 0.3,
    metalness: 0.2,
    emissive: C('#5a6078'),
    emissiveIntensity: 0.35,
  }),
  bronze = mat('#5f8a74', {
    roughness: 0.45,
    metalness: 0.25,
    emissive: C('#18382c'),
    emissiveIntensity: 0.6,
  });
const coin = (r, m, hole, label, oval = 1) => {
  const g = new T.Group(),
    s = new T.Shape();
  s.absellipse(0, 0, r, r * oval, 0, Math.PI * 2);
  if (hole) {
    const h = new T.Path();
    h.absarc(0, 0, r * 0.24, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  const e = new T.ExtrudeGeometry(s, {
    depth: r * 0.16,
    bevelEnabled: true,
    bevelSize: r * 0.05,
    bevelThickness: r * 0.05,
    bevelSegments: 1,
    curveSegments: 28,
  });
  e.translate(0, 0, -r * 0.08);
  mesh(e, m, 0, 0, 0, g).castShadow = true;
  const t = tex(256, (256 * oval) | 0, (c, w, h) => {
    c.strokeStyle = c.fillStyle = m === gold ? '#8a4a00' : '#4a5168';
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(w / 2, h / 2, w / 2 - 14, h / 2 - 14, 0, 0, 7);
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (oval > 1) {
      for (let y = 30; y < h - 20; y += 20) {
        const k = Math.sqrt(1 - ((y - h / 2) / (h / 2)) ** 2) * w * 0.4;
        c.globalAlpha = 0.35;
        c.fillRect(w / 2 - k, y, k * 2, 5);
      }
      c.globalAlpha = 1;
      c.font = '900 84px serif';
      [...label].forEach((q, i) => c.fillText(q, w / 2, h / 2 + (i - (label.length - 1) / 2) * 94));
    } else if (hole) {
      c.font = '900 62px serif';
      c.fillText(label[0], w / 2, 52);
      c.fillText(label.slice(1), w / 2, 206);
    } else {
      c.font = '900 104px sans-serif';
      c.fillText(label, w / 2, h / 2 + 6);
    }
  });
  for (const k of [1, -1]) {
    const f = mesh(
      new T.PlaneGeometry(r * 2, r * 2 * oval),
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
      0,
      0,
      k * r * 0.145,
      g,
    );
    if (k < 0) f.rotation.y = Math.PI;
  }
  return g;
};
const chest = () => {
  const g = new T.Group();
  box(1.15, 0.62, 0.75, wood, 0, 0, 0, g).castShadow = true;
  for (const x of [-0.5, 0, 0.5]) box(0.1, 0.66, 0.79, dark, x, 0, 0, g);
  const t = tex(256, 128, c => {
    c.fillStyle = '#fff3d8';
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = '#2b0c06';
    c.font = '900 92px serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('千両', 128, 66);
  });
  mesh(new T.PlaneGeometry(0.66, 0.34), new T.MeshBasicMaterial({ map: t }), 0, -0.02, 0.4, g);
  for (let i = 0; i < 14; i++) {
    const c = mesh(
      new T.CylinderGeometry(0.15, 0.15, 0.05, 12),
      gold,
      rnd(-0.42, 0.42),
      rnd(0.32, 0.44),
      rnd(-0.24, 0.24),
      g,
    );
    c.rotation.set(rnd(-0.6, 0.6), 0, rnd(-0.6, 0.6));
  }
  return g;
};
const kane = () => {
  const g = new T.Group(),
    p = [
      [0, 0.85],
      [0.3, 0.82],
      [0.5, 0.66],
      [0.58, 0.4],
      [0.64, -0.4],
      [0.72, -0.72],
      [0.78, -0.85],
      [0.66, -0.85],
      [0.6, -0.7],
    ]
      .map(a => new T.Vector2(...a))
      .reverse();
  const m = bronze.clone();
  m.side = T.DoubleSide;
  mesh(new T.LatheGeometry(p, 32), m, 0, 0, 0, g).castShadow = true;
  for (const [y, r] of [
    [0.42, 0.59],
    [0.0, 0.62],
    [-0.5, 0.67],
  ])
    mesh(new T.TorusGeometry(r, 0.035, 6, 32), m, 0, y, 0, g).rotation.x = Math.PI / 2;
  for (let i = 0; i < 20; i++)
    for (const y of [0.14, 0.28]) {
      const a = (i / 20) * 6.28;
      mesh(new T.SphereGeometry(0.05, 6, 5), m, Math.cos(a) * 0.61, y, Math.sin(a) * 0.61, g);
    }
  mesh(new T.TorusGeometry(0.17, 0.06, 8, 18), m, 0, 0.95, 0, g);
  return g;
};
const PROTO = [
  coin(0.26, gold, 1, '五円'),
  coin(0.27, silver, 1, '五十'),
  coin(0.29, silver, 0, '100'),
  coin(0.33, gold, 0, '500'),
  coin(0.34, gold, 0, '壱両', 1.6),
  coin(0.5, gold, 0, '拾両', 1.6),
  chest(),
  kane(),
];

const hand = new T.Group();
S.add(hand);
let inHand = null;
export function hold(shrink = false) {
  if (inHand) hand.remove(inHand);
  inHand = PROTO[W.grade].clone();
  inHand.k = shrink ? 2.2 : 0; // 1より大きい間は、前の大きさから縮んでいる途中
  hand.add(inHand);
}
export function drawHand(dt) {
  hand.visible = mode === 'play';
  if (!inHand) return;
  hand.position.copy(handAt(W));
  inHand.k = inHand.k > 1 ? Math.max(1, inHand.k - dt * 2.5) : Math.min(1, inHand.k + dt * 5);
  // 育つほど手元でも大きく見える
  const b = [0.62, 0.66, 0.7, 0.74, 0.72, 0.62, 0.72, 0.56][W.grade];
  inHand.scale.setScalar((inHand.k > 1 ? inHand.k : ease(inHand.k)) * b * 0.72);
  inHand.rotation.set(-0.15 - (aim ? aim.pow * 0.8 : 0), Math.sin(W.clock * 2) * 0.35, 0);
  hand.position.y +=
    Math.sin(W.clock * 3) * 0.03 - (aim ? aim.pow * 0.25 : 0) - (cam.aspect < 0.8 ? 0 : 0.12);
}
const models = new Map();
export function drawShots(dt) {
  for (const s of W.shots) {
    let o = models.get(s);
    if (!o) {
      o = PROTO[s.g].clone();
      const k = s.g > 5 ? 0.35 : 1;
      o.spin = [-rnd(7, 10) * k, rnd(-2, 2) * k];
      S.add(o);
      models.set(s, o);
    }
    o.position.copy(s.p);
    o.rotation.x += o.spin[0] * dt;
    o.rotation.y += o.spin[1] * dt;
    if (s.life < 0.3) o.scale.setScalar(clamp(s.life / 0.3, 0.01));
  }
  for (const [s, o] of models)
    if (!W.shots.includes(s)) {
      S.remove(o);
      models.delete(s);
    }
}
// 入った物は賽銭箱の格子の上に並ぶ。重ならないよう、置き場所を物ごとに決めてある
// 大きい種類(千両箱、鐘)が入ると、小さい物は箱の中へ片づける
const RACK = 0.4; // 格子の上の面(pile からの高さ)
const FLAT = [
  [-1.5, 0.62],
  [-0.55, 0.62],
  [0.45, 0.62],
  [1.4, 0.62],
  [-1.1, -0.45],
  [0.75, -0.45],
];
let kind = 0,
  count = [];
export function heap(s) {
  const k = Math.max(0, s.g - 5);
  if (k < kind) return;
  if (k > kind) emptyBox();
  kind = k;
  const n = count[s.g] || 0,
    o = PROTO[s.g].clone();
  if (k === 0) {
    if (n >= 7) return; // 1か所に7枚まで積む
    const [x, z] = FLAT[s.g],
      thick = s.g === 5 ? 0.13 : s.g === 4 ? 0.09 : ITEMS[s.g].r * 0.26;
    o.position.set(x, RACK + thick * (n + 0.5), z);
    o.rotation.set(-Math.PI / 2, 0, s.g > 3 ? Math.PI / 2 : rnd(-0.5, 0.5));
  } else {
    const xs = k === 1 ? [0, -1.22, 1.22] : [-0.92, 0.92];
    if (n >= xs.length) return;
    o.position.set(xs[n], RACK + (k === 1 ? 0.33 : 0.85), 0);
  }
  count[s.g] = n + 1;
  pile.add(o);
}
export function emptyBox() {
  while (pile.children.length) pile.remove(pile.children[0]);
  kind = 0;
  count = [];
}
