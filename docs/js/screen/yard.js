// 境内: 光、星、木、地面
import { rnd } from '../rules/math.js';
import { C, S, T, mat, mesh, tex } from './scene.js';
S.add(new T.HemisphereLight(C('#93a0ff'), C('#c4703c'), 0.75));
export const key = new T.DirectionalLight(C('#ffdcae'), 1.15);
key.position.set(-7, 13, 10);
key.target.position.set(0, 1, 5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.bias = -0.002;
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 12, bottom: -12, far: 40 });
S.add(key, key.target);
export const hall = new T.PointLight(C('#ffb255'), 2.2, 16, 1.4);
hall.position.set(0, 4.2, 1.6);
S.add(hall);
{
  const p = [];
  for (let i = 0; i < 300; i++) {
    const a = rnd(-1.4, 1.4),
      y = rnd(0.1, 1.2);
    p.push(Math.sin(a) * Math.cos(y) * 400, Math.sin(y) * 400, -Math.cos(a) * Math.cos(y) * 400);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  S.add(
    new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false })),
  );
}
const glowT = tex(128, 128, (g, w) => {
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,200,120,.9)');
  r.addColorStop(0.35, 'rgba(255,140,60,.35)');
  r.addColorStop(1, 'rgba(255,110,40,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, w, w);
});
export const glow = (x, y, z, s, p = S) => {
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: glowT,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    }),
  );
  o.position.set(x, y, z);
  o.scale.setScalar(s);
  p.add(o);
  return o;
};
const ground = mesh(new T.PlaneGeometry(200, 200), mat('#8d93b8'), 0, 0, -20);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
const tg = mat('#16323a'),
  snow = mat('#cfd8ff');
for (const [x, z, k] of [
  [-9, -6, 2.4],
  [-13, -1, 2.8],
  [9.5, -5, 2.6],
  [13, 0, 2.9],
  [-7, -14, 3.2],
  [7, -15, 3.4],
  [-16, -12, 3.4],
  [17, -10, 3.3],
  [0, -20, 4],
]) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(k);
  S.add(g);
  for (let i = 0; i < 3; i++) {
    mesh(new T.ConeGeometry(1.3 - i * 0.3, 1.6, 10), tg, 0, 1.3 + i * 0.85, 0, g);
    mesh(new T.ConeGeometry(0.7 - i * 0.17, 0.85, 10), snow, 0, 1.69 + i * 0.85, 0, g);
  }
}
