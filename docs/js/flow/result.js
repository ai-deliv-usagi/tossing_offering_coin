// おみくじの結果とシェア文
import { fmt, luckOf, omikuji } from '../rules/score.js';
import { $, store } from '../screen/dom.js';
import { W } from '../state.js';

// 額の決め方を変えたら番号を上げる(前の版の記録とは比べられないため)
const BEST = 'saisen-best-2';

// いま開いているページのURL。ほかのページに埋め込まれていると中からは本当のURLが分からないので、
// そのときだけ index.html の canonical(公開先)を使う
const pageUrl = () =>
  window.self === window.top
    ? location.origin + location.pathname
    : document.querySelector('link[rel=canonical]').href;

export function result() {
  const old = store.get(BEST),
    best = old === null ? null : +old,
    luck = luckOf(W);
  if (best === null || W.score > best) store.set(BEST, W.score);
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
  const text = `初詣のおみくじは【${luck}】\nお賽銭 ${fmt(W.score)}、頭に${W.ouch}回当てました。\n#ポイポイお賽銭\n${pageUrl()}`;
  $('share').href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  $('hud').hidden = $('mute').hidden = true;
  $('end').hidden = false;
}
