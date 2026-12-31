// 3Dの土台: 描画、カメラ、形と材質の部品
import { $ } from './dom.js';
export const T = THREE;
const makeRenderer = () => {
  try {
    return new T.WebGLRenderer({ canvas: $('c'), antialias: true });
  } catch (e) {
    // 3D(WebGL)が使えない端末。「並び中…」のまま待たせない
    $('go').textContent = '3Dを表示できない端末です';
    throw e;
  }
};
export const ren = makeRenderer();
ren.outputEncoding = T.sRGBEncoding;
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFSoftShadowMap;
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
export const S = new T.Scene();
export const cam = new T.PerspectiveCamera(50, 1, 0.1, 600);
export const C = h => new T.Color(h).convertSRGBToLinear();
S.background = new T.Color('#141a48');
S.fog = new T.Fog(C('#1a1c4a'), 28, 90);
export const mat = (h, o = {}) => new T.MeshStandardMaterial({ color: C(h), roughness: 0.8, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, p = S) => {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
export const tex = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  return t;
};
export const box = (w, h, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p);

import { rnd } from '../rules/math.js';
// 何度も使う材質
export const verm = mat('#d8321f', { roughness: 0.5 }),
  dark = mat('#3a2018'),
  gold = mat('#ffc53a', { roughness: 0.3, metalness: 0.25, emissive: C('#a85a00'), emissiveIntensity: 0.45 }),
  stone = mat('#a7a9c0'),
  white = mat('#fff6e6', { emissive: C('#ffdca0'), emissiveIntensity: 0.18 });
const woodT = tex(256, 256, (g, w) => {
  g.fillStyle = '#a5673a';
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '60,25,10' : '225,165,110'},${rnd(0.05, 0.17)})`;
    g.fillRect(0, rnd(0, w), w, rnd(1, 4));
  }
});
export const wood = new T.MeshStandardMaterial({ map: woodT, roughness: 0.65 });
