// 画面の部品と、端末への保存
export const $ = i => document.getElementById(i);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};
