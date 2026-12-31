// 画面側で共有する状態
import { newGame } from './rules/game.js';

export const W = newGame(); // 遊びの状態。1つを使い回す
export let mode = 'title'; // title → play → end → result
export let aim = null; // スワイプ中だけ入る
export let shake = 0;

// 別のファイルから書き換えるときは set.名前(値) を使う(import した変数には直接代入できないため)
export const set = {
  mode: v => (mode = v),
  aim: v => (aim = v),
  shake: v => (shake = v),
};
