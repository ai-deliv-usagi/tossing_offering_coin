// 起きたことに、音・文字・揺れをつける
import { finish } from './game.js';
import { BOX, ITEMS } from '../rules/config.js';
import { clamp, pick } from '../rules/math.js';
import { fmt } from '../rules/score.js';
import { handAt } from '../rules/shot.js';
import { joltBox, pop, ringBell, spray } from '../screen/effects.js';
import { heap, hold } from '../screen/items3d.js';
import { buzz, charin, garan, gong, poka, tone } from '../screen/sound.js';
import { W, mode, set, shake } from '../state.js';

const jolt = v => set.shake(Math.max(shake, v));

const ON = {
  goal({ s, yen }) {
    const at = { x: clamp(s.p.x, -1.6, 1.6), y: BOX.y + 0.2, z: 0 };
    joltBox();
    spray(at, 10 + s.g * 6, 1 + s.g * 0.12);
    charin(s.g);
    heap(s);
    if (s.g === 7) {
      gong();
      jolt(0.5);
    }
    if (yen)
      pop(
        `${s.hit ? '頭ごし ' : s.mul > 1 ? '鈴ごし！ ' : ''}+${fmt(yen)}`,
        at,
        clamp(26 + s.g * 4, 26, 52),
        '#ffe27a',
      );
  },
  bonk({ s, p, at, yen }) {
    poka(p.kind === 'bald', s.g);
    jolt(0.12 + s.g * 0.05);
    buzz(30 + s.g * 10);
    if (yen)
      pop(
        `${p.kind === 'bald' ? 'ポクッ' : '痛っ'} -${fmt(yen)}`,
        at,
        clamp(24 + s.g * 3, 24, 46),
        '#ff6a4a',
      );
    else pop(pick(['痛っ', 'いてっ', 'ぬっ']), at, 30, '#ff6a4a');
  },
  miss({ s }) {
    if (mode === 'play') pop('ハズレ', s.p, 24, '#b9c6ff');
  },
  bell() {
    ringBell();
    garan();
  },
  wall: () => tone(500, 300, 0.08, 0.3, 'square'),
  roof: () => tone(700, 400, 0.1, 0.35, 'square'),
  up() {
    hold();
    const h = handAt(W);
    pop(`${ITEMS[W.grade].name}！`, { ...h, y: h.y + 0.5 }, 34, '#ffd23c');
    tone(520, 1040, 0.2, 0.3, 'triangle');
  },
  down: () => hold(),
  // 投げずにいると、手元の物が縮んで小さい物に替わる
  fade() {
    hold(true);
    tone(420, 180, 0.25, 0.25, 'triangle');
  },
  pushed() {
    tone(160, 90, 0.4, 0.5, 'sawtooth');
    pop('押されて後退！', { x: W.px, y: 2.6, z: W.dist - 4 }, 36, '#fff');
    jolt(0.3);
  },
  over: () => finish(),
};
export const on = e => ON[e.k](e);
