// 起動と毎フレームの処理
import { on } from './flow/events.js';
import { flow } from './flow/game.js';
import { step } from './rules/game.js';
import { fit, moveCamera } from './screen/camera.js';
import { drawCrowd } from './screen/crowd3d.js';
import { $ } from './screen/dom.js';
import { drawEffects } from './screen/effects.js';
import { drawHud } from './screen/hud.js';
import { drawHand, drawShots } from './screen/items3d.js';
import { S, cam, ren } from './screen/scene.js';
import { key } from './screen/yard.js';
import { W } from './state.js';
import './input.js';

const STEP = 1 / 40;
let last = performance.now();
// ほかの画面を見ている間は止める
document.addEventListener('visibilitychange', () => (last = performance.now()));

// 遅い端末では、画質を順に落として動きを優先する
const LIGHTER = [
  () => ren.setPixelRatio(Math.min(1, devicePixelRatio)),
  () => (key.castShadow = false),
  () => ren.setPixelRatio(0.6),
];
let slow = 0;
function lighten(real) {
  slow = Math.max(0, slow + (real > 0.034 ? Math.min(real, 0.3) : -real));
  if (slow < 1.5 || !LIGHTER.length) return;
  slow = 0;
  LIGHTER.shift()();
  fit();
}

function loop(now) {
  // 残り時間は実時間どおりに進める。動きの計算は細かく分け、画面が遅い端末でも飛び方が変わらないようにする
  const real = Math.max(0, (now - last) / 1000),
    n = Math.max(1, Math.ceil(real / STEP));
  last = now;
  for (let i = 0; i < n; i++) for (const e of step(W, real / n)) on(e);
  const dt = Math.min(0.1, real);
  lighten(real);
  flow(real);
  drawCrowd();
  drawShots(dt);
  drawHand(dt);
  drawEffects(dt);
  drawHud(dt);
  moveCamera(dt);
  ren.render(S, cam);
  requestAnimationFrame(loop);
}
addEventListener('resize', fit);
fit();
$('go').disabled = false;
$('go').textContent = '参拝する';
requestAnimationFrame(loop);
