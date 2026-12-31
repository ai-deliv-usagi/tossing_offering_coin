// 効果音とざわめき
import { rnd } from '../rules/math.js';
import { $, store } from './dom.js';
let ac = null,
  out,
  mute = false;
mute = store.get('saisen-mute') === '1';
const mlabel = () => {
  $('mute').textContent = mute ? '音 オフ' : '音 オン';
  $('mute').setAttribute('aria-pressed', mute);
};
mlabel();
export function wake() {
  if (ac) {
    ac.resume();
    return;
  }
  try {
    ac = new (window.AudioContext || webkitAudioContext)();
    out = ac.createGain();
    out.gain.value = mute ? 0 : 0.5;
    out.connect(ac.destination);
    const n = ac.sampleRate * 3,
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++)
      d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin((i / n) * Math.PI * 14));
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = b;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 420;
    f.Q.value = 0.9;
    g.gain.value = 0.1;
    s.connect(f).connect(g).connect(out);
    s.start();
  } catch (e) {
    ac = null;
  }
}
export function tone(f0, f1, d, v = 0.4, type = 'sine', w = 0) {
  if (!ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    n = ac.currentTime + w;
  o.type = type;
  o.frequency.setValueAtTime(f0, n);
  o.frequency.exponentialRampToValueAtTime(f1, n + d);
  g.gain.setValueAtTime(v, n);
  g.gain.exponentialRampToValueAtTime(0.001, n + d);
  o.connect(g).connect(out);
  o.start(n);
  o.stop(n + d);
}
export const gong = (v = 1) => {
  for (const [f, k] of [
    [92, 0.6],
    [184, 0.3],
    [247, 0.18],
    [391, 0.08],
  ])
    tone(f, f * 0.99, 3.8, k * v);
};
export const charin = g => {
  const b = 2100 - g * 150;
  for (let i = 0; i < 3 + g; i++) tone(b * rnd(0.9, 1.3), b * rnd(0.85, 1.2), 0.22, 0.2, 'sine', i * 0.055);
};
export const garan = () => {
  for (let i = 0; i < 7; i++) tone(rnd(1300, 1900), rnd(1200, 1700), 0.12, 0.22, 'square', i * 0.07);
};
export const poka = (bald, g) => {
  if (bald) {
    tone(620, 430, 0.13, 0.7, 'sine');
    tone(310, 215, 0.16, 0.5, 'triangle');
  } else tone(240 - g * 14, 85, 0.16, 0.8, 'triangle');
  if (g > 5) gong(0.9);
};

export const buzz = ms => {
  try {
    ac && navigator.vibrate && navigator.vibrate(ms);
  } catch (e) {}
};
$('mute').onclick = () => {
  mute = !mute;
  store.set('saisen-mute', mute ? '1' : '0');
  if (out) out.gain.value = mute ? 0 : 0.5;
  mlabel();
};
