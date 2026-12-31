// おみくじの結果とシェア文
import { SHARE_URL } from '../rules/config.js';
import { fmt, luckOf, omikuji } from '../rules/score.js';
import { $, store } from '../screen/dom.js';
import { W } from '../state.js';

export function result() {
  const old = store.get('saisen-best'),
    best = old === null ? null : +old,
    luck = luckOf(W.score);
  if (best === null || W.score > best) store.set('saisen-best', W.score);
  $('luck').textContent = luck;
  $('score').textContent = fmt(W.score);
  $('cmp').textContent = best === null ? '' : W.score > best ? '自己ベスト更新！' : `ベスト ${fmt(best)}`;
  $('kuji').replaceChildren(
    ...omikuji(W).map(([name, text]) => {
      const row = document.createElement('div'),
        b = document.createElement('b');
      b.textContent = name;
      row.append(b, text);
      return row;
    }),
  );
  const text = `初詣のおみくじは【${luck}】\nお賽銭 ${fmt(W.score)}、頭に${W.ouch}回当てました。\n#ポイポイお賽銭\n${SHARE_URL}`;
  $('share').href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  $('hud').hidden = $('mute').hidden = true;
  $('end').hidden = false;
}
