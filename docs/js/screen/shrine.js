// 拝殿: 屋根、しめ縄、鈴、賽銭箱、提灯
import { BOX } from '../rules/config.js';
import { rnd } from '../rules/math.js';
import { S, T, box, dark, gold, mat, mesh, stone, tex, verm, white, wood } from './scene.js';
import { glow } from './yard.js';
for (const [w, h, z] of [
  [13, 0.4, 2.6],
  [12.4, 0.8, 1.9],
  [11.8, 1.2, 1.35],
]) {
  const b = box(w, h, 12, stone, 0, h / 2, z - 6);
  b.receiveShadow = true;
}
for (const x of [-4.6, -2.7, 2.7, 4.6]) {
  const p = mesh(new T.CylinderGeometry(0.24, 0.24, 5, 16), verm, x, 3.7, -1.5);
  p.castShadow = true;
  mesh(new T.CylinderGeometry(0.3, 0.3, 0.3, 16), gold, x, 1.35, -1.5);
}
box(11, 0.4, 0.4, verm, 0, 5.6, -1.5);
box(11, 0.22, 0.3, verm, 0, 5, -1.5);
box(11.4, 0.16, 0.55, gold, 0, 5.9, -1.5);
const wallT = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#ffcf7a';
  g.fillRect(0, 0, w, h);
  const r = g.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.45, w * 0.5);
  r.addColorStop(0, '#fff2c4');
  r.addColorStop(1, '#f08a2c');
  g.fillStyle = r;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#5a2412';
  for (let i = 0; i <= 16; i++) g.fillRect(i * 64 - 3, 0, 6, h);
  for (let i = 0; i <= 8; i++) g.fillRect(0, i * 64 - 3, w, 6);
  g.fillStyle = '#d8321f';
  for (let i = 0; i <= 4; i++) g.fillRect(i * 256 - 9, 0, 18, h);
  g.fillStyle = '#fff2c4';
  g.beginPath();
  g.arc(w / 2, h * 0.42, 88, 0, 7);
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = '#c98a1c';
  g.stroke();
});
mesh(new T.PlaneGeometry(10.6, 4.4), new T.MeshBasicMaterial({ map: wallT }), 0, 3.4, -2.6);
// 反った屋根
{
  const g = new T.PlaneGeometry(16, 1, 24, 10),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 8,
      v = p.getY(i) + 0.5;
    p.setXYZ(
      i,
      u * 8 * (1 - v * 0.22),
      6 + Math.pow(v, 1.5) * 4.4 + Math.pow(Math.abs(u), 4) * 0.9 * (1 - v),
      1.3 - v * 5,
    );
  }
  g.computeVertexNormals();
  const m = mat('#2b5a63', { side: T.DoubleSide, roughness: 0.55 });
  mesh(g, m);
  const e = new T.PlaneGeometry(16, 0.34, 24, 1),
    q = e.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const u = q.getX(i) / 8;
    q.setY(i, q.getY(i) + 5.95 + Math.pow(Math.abs(u), 4) * 0.9);
    q.setZ(i, 1.32);
  }
  mesh(e, mat('#f3f6ff', { side: T.DoubleSide }));
  for (let i = -10; i <= 10; i++) {
    const u = i / 10.5,
      pts = [0, 0.25, 0.5, 0.75, 1].map(
        v =>
          new T.Vector3(
            u * 8 * (1 - v * 0.22),
            6.05 + Math.pow(v, 1.5) * 4.4 + Math.pow(Math.abs(u), 4) * 0.9 * (1 - v),
            1.3 - v * 5,
          ),
      );
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 8, 0.07, 5), m);
  }
  box(12.9, 0.6, 0.7, mat('#1d3f47'), 0, 10.6, -3.7);
  for (const s of [-1, 1]) {
    const a = box(0.22, 2.4, 0.22, gold, s * 5.6, 11.6, -3.7);
    a.rotation.z = -s * 0.5;
  }
}
// しめ縄
{
  const st = mat('#e0b765');
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 10 - 1;
    pts.push(new T.Vector3(u * 4.3, 4.75 - 0.45 * (1 - u * u), -1.1));
  }
  const cv = new T.CatmullRomCurve3(pts);
  for (let k = 0; k < 3; k++) {
    const q = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90,
        c = cv.getPoint(u),
        a = u * 46 + k * 2.1,
        r = 0.13 + 0.1 * Math.sin(u * Math.PI);
      q.push(new T.Vector3(c.x, c.y + Math.sin(a) * r, c.z + Math.cos(a) * r));
    }
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(q), 140, 0.13, 6), st);
  }
  for (const x of [-3, -1.6, 1.6, 3])
    for (let i = 0; i < 3; i++) {
      const s = box(
        0.3,
        0.3,
        0.02,
        white,
        x + (i % 2 ? 0.12 : -0.06),
        4.05 - i * 0.27 + Math.abs(x) * 0.05,
        -1,
      );
      s.rotation.z = i % 2 ? -0.3 : 0.3;
    }
}
// 鈴と綱
export const suzu = new T.Group();
suzu.position.set(0, 5.3, -0.35);
S.add(suzu);
{
  mesh(new T.SphereGeometry(0.42, 24, 18), gold, 0, -1, 0, suzu);
  const r = mesh(new T.TorusGeometry(0.43, 0.05, 8, 28), gold, 0, -1, 0, suzu);
  r.rotation.x = Math.PI / 2;
  box(0.5, 0.06, 0.06, dark, 0, -1.12, 0.4, suzu);
  for (let i = 0; i < 9; i++)
    mesh(new T.CylinderGeometry(0.09, 0.09, 0.2, 10), i % 2 ? white : verm, 0, -1.5 - i * 0.2, 0.0, suzu);
  mesh(new T.CylinderGeometry(0.03, 0.03, 0.7, 6), dark, 0, -0.3, 0, suzu);
}
// 賽銭箱
export const saisen = new T.Group();
saisen.position.set(0, 1.2, 0);
S.add(saisen);
{
  const h = 0.9,
    { w, d } = BOX;
  for (const [a, b, x, z] of [
    [w, 0.16, 0, -d / 2],
    [w, 0.16, 0, d / 2],
    [0.16, d, -w / 2, 0],
    [0.16, d, w / 2, 0],
  ]) {
    const o = box(a + 0.1, h, b + 0.1, wood, x, h / 2, z, saisen);
    o.castShadow = o.receiveShadow = true;
  }
  box(w, 0.1, d, mat('#140a08'), 0, 0.35, 0, saisen);
  for (let i = -4; i <= 4; i++) box(0.07, 0.07, d, dark, (i * w) / 9, h - 0.12, 0, saisen);
  for (const x of [-w / 2, w / 2])
    for (const z of [-d / 2, d / 2]) box(0.32, 0.24, 0.32, gold, x, h - 0.08, z, saisen);
  const t = tex(1024, 240, (g, w, h) => {
    g.fillStyle = '#fff3d8';
    g.font = '190px "Dela Gothic One","Hiragino Mincho ProN",serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('賽　銭', w / 2, h / 2);
  });
  mesh(
    new T.PlaneGeometry(3, 0.7),
    new T.MeshBasicMaterial({ map: t, transparent: true }),
    0,
    0.45,
    d / 2 + 0.15,
    saisen,
  );
  if (document.fonts && document.fonts.load)
    document.fonts
      .load('190px "Dela Gothic One"', '賽銭')
      .then(() => {
        const g = t.image.getContext('2d');
        g.clearRect(0, 0, 1024, 240);
        g.fillText('賽　銭', 512, 120);
        t.needsUpdate = true;
      })
      .catch(() => {});
}
export const pile = new T.Group();
pile.position.y = 0.42;
saisen.add(pile);
// 提灯
export const lamps = [];
const lampT = tex(256, 256, (g, w) => {
  const r = g.createLinearGradient(0, 0, 0, w);
  r.addColorStop(0, '#e8401f');
  r.addColorStop(0.5, '#ff8a3c');
  r.addColorStop(1, '#e8401f');
  g.fillStyle = r;
  g.fillRect(0, 0, w, w);
  g.fillStyle = 'rgba(120,20,0,.35)';
  for (let i = 0; i < 12; i++) g.fillRect(0, i * 22, w, 3);
  g.fillStyle = '#2b0c06';
  g.font = '900 70px serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const x of [64, 192]) {
    g.fillText('迎', x, 90);
    g.fillText('春', x, 165);
  }
});
const lampM = new T.MeshBasicMaterial({ map: lampT }),
  lampG = new T.SphereGeometry(0.5, 20, 14);
for (const s of [-1, 1])
  for (let i = 0; i < 7; i++) {
    const g = new T.Group();
    g.position.set(s * (4.9 + i * 0.12), 4.5 + Math.sin(i * 1.3) * 0.12, 1.6 + i * 2.3);
    S.add(g);
    const l = mesh(lampG, lampM, 0, 0, 0, g);
    l.scale.set(0.85, 1.1, 0.85);
    l.rotation.y = -Math.PI / 2 - s * 0.5;
    for (const y of [-0.56, 0.56]) mesh(new T.CylinderGeometry(0.22, 0.22, 0.1, 14), dark, 0, y, 0, g);
    glow(0, 0, 0, 2.6, g);
    g.u = rnd(0, 6);
    lamps.push(g);
  }
for (const s of [-1, 1]) {
  const c = new T.CatmullRomCurve3([
    new T.Vector3(s * 4.8, 5.3, 1),
    new T.Vector3(s * 5.3, 5.05, 9),
    new T.Vector3(s * 5.7, 5.3, 18),
  ]);
  mesh(new T.TubeGeometry(c, 20, 0.025, 5), dark);
}
