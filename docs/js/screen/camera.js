// カメラの位置と画面の大きさ
import { rnd } from '../rules/math.js';
import { W, mode, set, shake } from '../state.js';
import { calm } from './dom.js';
import { T, cam, ren } from './scene.js';

export function fit() {
  ren.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 0.8 ? 60 : 50;
  cam.updateProjectionMatrix();
}

const at = new T.Vector3(0, 3.4, 11),
  look = new T.Vector3(0, 2.6, 0),
  toAt = new T.Vector3(),
  toLook = new T.Vector3();
export function moveCamera(dt) {
  const over = mode === 'end' || mode === 'result',
    tall = cam.aspect < 0.8;
  if (over && W.men.some(p => p.mob)) {
    // 詰め寄る人たちを正面から
    toAt.set(W.px, 2.35, W.dist + 2.5);
    toLook.set(W.px, tall ? 0.75 : 1.15, W.dist - 1.2);
  } else if (over) {
    toAt.set(0, 3.6, 8);
    toLook.set(0, tall ? 0.6 : 1.4, 0);
  } else {
    toAt.set(W.px, 3.55, W.dist + 1.9);
    toLook.set(W.px * 0.35, tall ? 2.35 : 2.5, 0);
  }
  const k = 1 - Math.exp(-dt * 4);
  at.lerp(toAt, k);
  look.lerp(toLook, k);
  cam.position.copy(at);
  set.shake(Math.max(0, shake - dt));
  if (!calm) {
    cam.position.x += rnd(-1, 1) * shake * 0.35;
    cam.position.y += rnd(-1, 1) * shake * 0.35;
  }
  cam.lookAt(look);
}
