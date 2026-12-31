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
import { W } from './state.js';
import './input.js';

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  for (const e of step(W, dt)) on(e);
  flow(dt);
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
