// 額と残り時間
import { TIME } from '../rules/config.js';
import { fmt } from '../rules/score.js';
import { W, mode } from '../state.js';
import { $ } from './dom.js';

let shown = 0;
export const resetHud = () => (shown = 0);
export function drawHud(dt) {
  if (mode === 'title') return;
  shown += (W.score - shown) * (1 - Math.exp(-dt * 12));
  if (Math.abs(W.score - shown) < 1) shown = W.score;
  $('yen').textContent = fmt(shown);
  $('yen').className = shown < 0 ? 'big minus' : 'big';
  const left = Math.max(0, Math.ceil(TIME - W.t));
  $('left').textContent = left;
  $('left').className = left <= 10 ? 'big hot' : 'big';
}
