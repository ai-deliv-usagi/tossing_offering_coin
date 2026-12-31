// 進行: 始める、投げる、終える
import { result } from './result.js';
import { rnd, pick } from '../rules/math.js';
import { start } from '../rules/game.js';
import { throwItem } from '../rules/shot.js';
import { calmDown } from '../screen/crowd3d.js';
import { $ } from '../screen/dom.js';
import { resetHud } from '../screen/hud.js';
import { emptyBox, hold } from '../screen/items3d.js';
import { gong, tone, wake } from '../screen/sound.js';
import { W, mode, set } from '../state.js';

export function begin() {
  wake();
  start(W);
  calmDown();
  emptyBox();
  resetHud();
  hold();
  set.mode('play');
  $('start').hidden = $('end').hidden = true;
  $('hud').hidden = $('mute').hidden = $('left').hidden = false;
  document.activeElement?.blur();
  gong(0.7);
}

export function toss(aim) {
  if (!throwItem(W, aim)) return;
  hold();
  tone(300, 700, 0.12, 0.16, 'triangle');
}

let wait = 0;
export function finish() {
  set.mode('end');
  set.aim(null);
  wait = 1.9;
  $('left').hidden = true;
  gong();
}

// タイトル画面では、勝手に投げて頭に当てる見本を流す
let demo = 1.2;
export function flow(dt) {
  if (mode === 'title' && (demo -= dt) <= 0) {
    demo = 2.1;
    throwItem(W, { pow: rnd(0.2, 0.31), yaw: rnd(-0.1, 0.1) }, pick([0, 3, 4, 6]));
  }
  if (mode === 'end' && (wait -= dt) <= 0) {
    set.mode('result');
    result();
  }
}
