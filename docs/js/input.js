// スワイプで投げる。長さが距離、傾きが向きになる
import { begin, toss } from './flow/game.js';
import { clamp } from './rules/math.js';
import { $ } from './screen/dom.js';
import { aim, mode, set } from './state.js';

const c = $('c');
c.addEventListener('pointerdown', e => {
  if (mode !== 'play' || aim) return;
  set.aim({ id: e.pointerId, x: e.clientX, y: e.clientY, pow: 0, yaw: 0 });
  try {
    c.setPointerCapture(e.pointerId);
  } catch {}
});
c.addEventListener('pointermove', e => {
  if (aim?.id !== e.pointerId) return;
  const dx = e.clientX - aim.x,
    dy = aim.y - e.clientY;
  aim.pow = clamp(dy / (Math.min(innerHeight, 900) / 2), 0, 1.15);
  aim.yaw = dy > 8 ? clamp(Math.atan2(dx, dy), -1, 1) * 0.55 : 0;
});
c.addEventListener('pointerup', e => {
  if (aim?.id !== e.pointerId) return;
  const a = aim;
  set.aim(null);
  if (mode === 'play' && a.pow > 0.06) toss(a);
});
// ホームに戻る操作などで中断されたら、投げずに取り消す
c.addEventListener('pointercancel', () => set.aim(null));
$('go').onclick = $('again').onclick = begin;
