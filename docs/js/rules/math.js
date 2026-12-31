// 小さな計算の道具
export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = t => t * t * (3 - 2 * t);
export const pick = a => a[(Math.random() * a.length) | 0];
