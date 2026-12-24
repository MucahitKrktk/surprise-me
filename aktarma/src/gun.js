// Sabahın ışığından gecenin ışıklarına. [zaman (hat + p), güneş yönü°, yüksekliği°, güneş rengi, gücü, gök, ufuk, sığ deniz, derin deniz, gece]
import { Color } from 'three';
import { BAS, HATLAR, YOLSONU, SON, KAPAK } from './harita.js';

const D = [
  [-1, 70, 24, '#ffd9ae', 2.5, '#7fb8dc', '#ffe3c2', '#5fc0bd', '#1f7f9c', 0],
  [0.8, 62, 38, '#fff0d8', 2.9, '#62abdf', '#dcefee', '#57c3c4', '#187a9d', 0],
  [1.5, 40, 54, '#fff8ea', 3.0, '#4f9fde', '#d3ecf2', '#4fc6c9', '#1272a0', 0],
  [4.2, 20, 50, '#fff6e2', 3.0, '#59a5dd', '#dfeeea', '#55c4c2', '#15749c', 0],
  [6.4, -38, 36, '#ffe6bb', 2.9, '#6aa9d4', '#f8e6c4', '#5fbdb4', '#1b7391', 0],
  [7.6, -62, 24, '#ffce8c', 2.9, '#7ea6c8', '#ffd9a0', '#6fb3a4', '#256d86', 0.05],
  [8.5, -78, 13, '#ffab5c', 2.8, '#8296c4', '#ffcf98', '#8aa79e', '#2c627e', 0.14],
  [9.2, -84, 7, '#ff9a58', 2.4, '#6a74b4', '#ffb584', '#94898c', '#30527c', 0.38],
  [9.5, -90, 4, '#ff8a5e', 1.7, '#4a5298', '#e8a093', '#6a6a90', '#254272', 0.64],
  [9.75, -60, 24, '#8fa6e8', 0.9, '#232c68', '#6a5f96', '#3a4a7c', '#16264f', 0.92],
  [9.97, 20, 42, '#93abf0', 0.8, '#10163e', '#34407c', '#26406f', '#0c1a3f', 1],
].map(([z, a, e, r, g, ...c]) => {
  const i = Math.floor(z);
  const q = z < 0 ? 0 : BAS[i] + (z - i) * HATLAR[i].boy;
  return { q, a, e, g, r: new Color(r), c: c.slice(0, 4).map((x) => new Color(x)), n: c[4] };
});

const s = { r: new Color(), c: [new Color(), new Color(), new Color(), new Color()] };

const oku = (u) => {
  let i = 0;
  while (i < D.length - 2 && D[i + 1].q < u) {
    i++;
  }
  const A = D[i];
  const B = D[i + 1];
  const t = Math.min(1, Math.max(0, (u - A.q) / (B.q - A.q)));
  const k = (x, y) => x + (y - x) * t;

  s.r.copy(A.r).lerp(B.r, t);
  s.c.forEach((c, j) => c.copy(A.c[j]).lerp(B.c[j], t));
  s.g = k(A.g, B.g);
  s.n = k(A.n, B.n);
  const a = (k(A.a, B.a) * Math.PI) / 180;
  const e = (k(A.e, B.e) * Math.PI) / 180;
  s.y = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  return s;
};

// h: haritaya yükseldikçe gün yeniden doğar
export function gun(u, h = 0) {
  oku(u);
  if (h <= 0) return s;
  const y = { r: s.r.clone(), c: s.c.map((c) => c.clone()), g: s.g, n: s.n, y: s.y };
  oku(BAS[1] + 2);
  s.r.lerp(y.r, 1 - h);
  s.c.forEach((c, i) => c.lerp(y.c[i], 1 - h));
  s.g += (y.g - s.g) * (1 - h);
  s.n += (y.n - s.n) * (1 - h);
  s.y = s.y.map((q, i) => q + (y.y[i] - q) * (1 - h));
  const L = Math.hypot(...s.y);
  s.y = s.y.map((q) => q / L);
  return s;
}

// Saat yazısı: 07.10 → 21.40
export function saat(u) {
  const t = Math.min(1, Math.max(0, (u - KAPAK) / (YOLSONU - KAPAK)));
  const dk = 430 + t * 870;
  return `${String(Math.floor(dk / 60)).padStart(2, '0')}.${String(Math.floor(dk % 60)).padStart(2, '0')}`;
}
