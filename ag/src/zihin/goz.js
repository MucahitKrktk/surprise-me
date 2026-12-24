// Göz: elle çizilen şekli tanıyan küçük ağ
import { yumusat } from './dil.js';

export const B = 20;

// Çizgileri ortalayıp 20×20 ızgaraya döker (egitim/goz.py içindeki tarama() ile aynı).
export function tarama(cizgiler, kal = 0.95, T = {}) {
  T.dolu = false;
  const p = cizgiler.flat();
  const o = new Float32Array(B * B);
  if (!p.length) return o;

  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;

  for (const [x, y] of p) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const s = 16 / Math.max(x1 - x0, y1 - y0, 1e-6);
  const X = (x) => (x - (x0 + x1) / 2) * s + B / 2;
  const Y = (y) => (y - (y0 + y1) / 2) * s + B / 2;
  Object.assign(T, { dolu: true, s, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 });
  o.fill(9);

  for (const c of cizgiler) {
    for (let k = 0; k < Math.max(1, c.length - 1); k++) {
      const a = c[k];
      const b = c[k + 1] ?? a;

      const ax = X(a[0]);
      const ay = Y(a[1]);
      const dx = X(b[0]) - ax;
      const dy = Y(b[1]) - ay;
      const L = dx * dx + dy * dy + 1e-9;

      for (let j = 0; j < B; j++) {
        for (let i = 0; i < B; i++) {
          const gx = i + 0.5 - ax;
          const gy = j + 0.5 - ay;
          const t = Math.min(1, Math.max(0, (gx * dx + gy * dy) / L));
          const u = Math.hypot(gx - t * dx, gy - t * dy);
          if (u < o[j * B + i]) {
            o[j * B + i] = u;
          }
        }
      }
    }
  }

  return o.map((u) => Math.min(1, Math.max(0, kal + 0.5 - u)));
}

export class Goz {
  constructor(v) {
    Object.assign(this, v);
    this.W = v.W.map((w) => Float32Array.from(w));
    this.b = v.b.map((w) => Float32Array.from(w));
  }

  // Her katın etkinliği: [girdi, 96, 48, puan, olasılık]
  bak(x) {
    const a = [x];

    this.W.forEach((W, l) => {
      const g = a[l];
      const o = new Float32Array(this.boy[l + 1]);
      for (let i = 0; i < o.length; i++) {
        let t = this.b[l][i];
        for (let j = 0; j < g.length; j++) {
          t += W[i * g.length + j] * g[j];
        }
        o[i] = l < 2 ? Math.max(0, t) : t;
      }
      a.push(o);
    });

    a.push(yumusat(Float32Array.from(a[3])));
    return a;
  }

  // log p(sınıf) için girdinin eğimi (geri yayılım)
  egim(x, k) {
    const a = this.bak(x);
    let d = a[4].map((p, i) => (i === k ? 1 : 0) - p);

    for (let l = 2; l >= 0; l--) {
      const n = this.boy[l];
      const g = new Float32Array(n);
      for (let i = 0; i < d.length; i++) {
        if (d[i]) {
          for (let j = 0; j < n; j++) {
            g[j] += d[i] * this.W[l][i * n + j];
          }
        }
      }
      if (l > 0) {
        for (let j = 0; j < n; j++) {
          if (a[l][j] <= 0) {
            g[j] = 0;
          }
        }
      }
      d = g;
    }

    return d;
  }

  // Çizimi en az değiştirerek ağı başka bir şeye inandır.
  kandir(x, hedef, sinir = 0.32, adim = 60) {
    const y = Float32Array.from(x);

    for (let n = 0; n < adim; n++) {
      const g = this.egim(y, hedef);
      let m = 0;
      for (const v of g) {
        m = Math.max(m, Math.abs(v));
      }
      if (!m) break;
      for (let i = 0; i < y.length; i++) {
        y[i] = Math.min(
          1,
          Math.max(0, Math.min(x[i] + sinir, Math.max(x[i] - sinir, y[i] + (g[i] / m) * 0.05))),
        );
      }
      if (this.bak(y)[4][hedef] > 0.97) break;
    }

    return y;
  }
}
