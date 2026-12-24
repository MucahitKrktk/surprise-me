// Yolculuğun haritası: her dünyada kamera yolu, kapılar arası eşleme. u birimi: bir ekran boyu kaydırma
export const HIZ = 7; // kapılarda metre / ekran
export const GOZ = 1.7;
const kar = (a, b, t) => a + (b - a) * t;
export const SIRA = ['petra', 'kolezyum', 'cin', 'machu', 'chichen', 'taj', 'rio', 'hepsi'];

// p: kamera yeri, h: baktığı yer, f: görüş açısı, s: yerel saat
const YOL = {
  petra: {
    uz: 5.6,
    saat: 10.4,
    k: () => [
      { u: 0, p: [2.5, 1.7, 47.9], h: [-4.6, 8.5, 24], f: 60 },
      { u: 0.8, p: [1.7, 1.7, 45], h: [-0.6, 9, 24] },
      { u: 1.5, p: [0.9, 1.75, 41], h: [0.5, 12, 6], f: 58 },
      { u: 2.2, p: [2.22, 2.0, 32], h: [0.2, 17, 0], f: 62 },
      { u: 3.0, p: [3.2, 4.2, 26], h: [0, 18.6, 0], f: 72 },
      { u: 3.9, p: [1.6, 6.4, 17], h: [0, 13, -1], f: 64 },
    ],
  },
  kolezyum: {
    uz: 8,
    saat: 17.4,
    k: (e) => {
      const g = e.giris;
      const c = e.cikis;
      const d = (t, y) => [g.p[0] + g.y[0] * t, y, g.p[2] + g.y[1] * t];
      const o = (t, y, x = 0) => [c.p[0] - c.y[0] * t + x, y, c.p[2] - c.y[1] * t];

      return [
        { u: 0.55, p: d(5, 2.35), h: d(30, 2.6) },
        { u: 1.1, p: d(14, 2.35), h: d(40, 3) },
        { u: 1.6, p: d(22.5, 2.6), h: [-20, 9, -4], f: 62 },
        { u: 2.3, p: [36, 4.6, 1.5], h: [-30, 15, -12], f: 68 },
        { u: 3.1, p: [16, 17, 13], h: [-34, 14, -26], f: 66 },
        { u: 4.0, p: [-14, 40, 26], h: [2, 16, -52], f: 64, s: 17.4 },
        { u: 4.75, p: [-58, 63, -26], h: [6, 12, -40], f: 62, s: 18.4 },
        { u: 5.45, p: [-82, 44, -102], h: [-6, 20, -48], f: 60, s: 19.6 },
        { u: 6.2, p: o(46, 9, -18), h: [c.p[0], 20, c.p[2]], f: 58 },
        { u: 6.75, p: o(17, 2.6, -2), h: [c.p[0], 4.4, c.p[2]] },
      ];
    },
  },
  cin: {
    uz: 7,
    saat: 16.0,
    k: (e) => {
      const y = e.yol;
      const q = (i, dx = 0, dy = 1.7, dz = 0) => {
        const a = y[Math.min(y.length - 1, i + 6)];
        return [a[0] + dx, a[1] + dy, a[2] + dz];
      };

      return [
        { u: 0.6, p: q(3), h: q(30, 0, 1.5) },
        { u: 1.15, p: q(9), h: q(80, 0, 6) },
        { u: 1.8, p: q(20, 2, 4.5), h: q(115, 0, 14), f: 58 },
        { u: 2.7, p: q(24, 15, 24), h: [6, 142, -330], f: 58 },
        { u: 3.6, p: q(44, 26, 40), h: [2, 150, -390], f: 56 },
        { u: 4.4, p: q(66, -20, 24), h: q(118, 2, 3), f: 56 },
        { u: 5.2, p: q(84, -1.2, 5), h: q(116, 0, 3.4) },
        { u: 5.7, p: q(97, 0, 2.6), h: q(116, 0, 2) },
      ];
    },
  },
  machu: {
    uz: 8.4,
    saat: 8.4,
    k: (e) => {
      const d = e.duz;
      const q = (i, dy, dx = 0, dz = 0) => [d[i][0] + dx, d[i][1] + dy, d[i][2] + dz];

      return [
        { u: 0.45, p: q(0, 1.72, 0, -1.25), h: q(0, 1.4, 0, -40) },
        { u: 0.75, p: q(0, 1.75, 0, -3.7), h: q(1, 1, 5, -40) },
        { u: 1.3, p: q(0, 3.4, 2.4, -11), h: [-2, 14, -120], f: 58 },
        { u: 2.1, p: q(0, 6.5, 4.5, -18), h: [2, 34, -300], f: 57 },
        { u: 2.9, p: q(1, 12, -2, -4), h: [0, 14, -200], f: 56 },
        { u: 3.8, p: q(2, 11, -8, 0), h: [-8, 2, -60], f: 58 },
        { u: 4.6, p: q(3, 6, -2, 0), h: [2, 6, -140] },
        { u: 5.4, p: q(4, 3.2, 2, -5), h: [4, 26, -300], f: 60 },
        { u: 5.8, p: q(4, 3.4, 0.6, -38), h: [2, 24, -300], f: 59 },
        { u: 6.1, p: q(5, 4.4, 0, 5), h: [0, 20, -300], f: 58 },
        { u: 6.8, p: q(6, 2.4, -2, 8), h: [-6, -6, -176] },
        { u: 7.25, p: [-6, d[7][1] + 1.75, -157], h: [-6, d[7][1] + 1.7, -180] },
      ];
    },
  },
  chichen: {
    uz: 7.4,
    saat: 14.6,
    k: (e) => {
      const H = 24;

      return [
        { u: 0.55, p: [0, H + 1.7, 5.2], h: [0, H + 1.2, 30] },
        { u: 1.05, p: [0, H + 1.9, 9.6], h: [0, H - 6, 60], f: 60 },
        { u: 1.7, p: [1, H + 3.2, 18], h: [4, 2, 90], f: 62 },
        { u: 2.4, p: [14, H + 2, 36], h: [70, 6, 40], don: 1 },
        { u: 3.2, p: [36, 16, 52], h: [0, 11, 10], don: 1, f: 56 },
        { u: 4.2, p: [27, 6.6, 45], h: [3.6, 9.4, 21], f: 48 },
        { u: 5.2, p: [23, 3.4, 43], h: [4.2, 7.2, 23], f: 52 },
        { u: 5.9, p: [16.4, 1.75, 34.6], h: [5.6, 2, 28.9] },
      ];
    },
  },
  taj: {
    uz: 8.4,
    saat: 9.1,
    k: () => [
      { u: 0.6, p: [0, 1.74, 311], h: [0, 5, 240] },
      { u: 1.2, p: [0, 1.74, 303], h: [0, 10, 100], f: 48 },
      { u: 1.9, p: [0, 1.8, 292.8], h: [0, 26, 0], f: 40 },
      { u: 2.9, p: [0, 1.5, 268], h: [0, 25, 0], f: 36 },
      { u: 3.7, p: [0, 2.8, 226], h: [0, 27, 0], f: 38 },
      { u: 4.5, p: [0, 6, 176], h: [0, 30, 0], f: 44 },
      { u: 5.3, p: [-9, 11, 112], h: [0, 33, 0], f: 52 },
      { u: 6.1, p: [-15, 12, 66], h: [-2, 27, 24], f: 62 },
      { u: 6.75, p: [-2.4, 9.6, 45], h: [0, 17, 24], f: 62 },
      { u: 7.2, p: [0, 9.0, 33], h: [0, 10, 10], f: 58 },
    ],
  },
  rio: {
    uz: 9,
    saat: 16.95,
    k: () => [
      { u: 0.6, p: [0, 1.72, -6], h: [0, 1.9, -30] },
      { u: 1.2, p: [0, 1.9, -11.5], h: [0, 5, -60], f: 58 },
      { u: 2.0, p: [-7, 5, -20], h: [-34, 6, -46], don: 1, s: 17.02 },
      { u: 2.9, p: [-19, 22, -38], h: [0, 24, 0], don: 1, f: 58, s: 17.12 },
      { u: 3.9, p: [-24, 47, -46], h: [16, -60, 420], don: 1, f: 60, s: 17.3 },
      { u: 4.9, p: [9, 44, -17], h: [30, -130, 900], f: 60, s: 17.55 },
      { u: 5.7, p: [26, 40, 16], h: [0, 33, 0], don: -1, f: 50, s: 17.85 },
      { u: 6.5, p: [10, 26, 44], h: [0, 24.5, 0], f: 50, s: 18.15 },
      { u: 7.4, p: [3, 4.4, 38], h: [0, 23, 0], f: 58, s: 18.45 },
      { u: 9, p: [0, 64, 78], h: [0, 40, 0], f: 58, s: 18.6 },
    ],
  },
  hepsi: {
    uz: 4,
    saat: 11,
    k: () => [
      { u: 0, p: [-46, 1.8, 26], h: [-40, 9, -10], f: 60 },
      { u: 0.8, p: [-34, 2.0, 34], h: [10, 14, -40], f: 60 },
      { u: 2.2, p: [190, 46, 210], h: [330, 14, -30], f: 60 },
      { u: 3.4, p: [392, 150, 560], h: [392, -6, -70], f: 56 },
      { u: 4, p: [392, 156, 590], h: [392, -8, -70], f: 56 },
    ],
  },
};

export const UZ = SIRA.map((a) => YOL[a].uz);
export const BAS = UZ.map((_, i) => UZ.slice(0, i).reduce((a, b) => a + b, 0));
export const TOPLAM = UZ.reduce((a, b) => a + b, 0);

export const nerede = (s) => {
  let i = SIRA.length - 1;
  while (i > 0 && s < BAS[i]) {
    i--;
  }
  return [i, s - BAS[i]];
};

// Zaman aralıkları eşit olmayan, köşeleri yumuşak eğri (sınırlı eğimli Hermite)
export function egri(u, V, uc = {}, ic = {}) {
  const n = u.length;
  const m = [];

  for (let i = 0; i < n; i++) {
    if (i === 0) {
      m.push(uc.a ?? (V[1] - V[0]) / (u[1] - u[0]));
      continue;
    }
    if (i === n - 1) {
      m.push(uc.b ?? (V[n - 1] - V[n - 2]) / (u[n - 1] - u[n - 2]));
      continue;
    }
    const h0 = u[i] - u[i - 1];
    const h1 = u[i + 1] - u[i];
    const d0 = (V[i] - V[i - 1]) / h0;
    const d1 = (V[i + 1] - V[i]) / h1;
    m.push((d0 * h1 + d1 * h0) / (h0 + h1));
  }

  for (const i in ic) {
    m[i] = ic[i];
  }

  return (x) => {
    if (x <= u[0]) return V[0] + m[0] * (x - u[0]);
    if (x >= u[n - 1]) return V[n - 1] + m[n - 1] * (x - u[n - 1]);
    let i = 0;
    while (u[i + 1] < x) {
      i++;
    }
    const h = u[i + 1] - u[i];
    const t = (x - u[i]) / h;
    const a = t * t;
    const b = a * t;
    return (
      (2 * b - 3 * a + 1) * V[i] +
      (b - 2 * a + t) * h * m[i] +
      (-2 * b + 3 * a) * V[i + 1] +
      (b - a) * h * m[i + 1]
    );
  };
}

export function yolKur(ad, ek = {}) {
  const Y = YOL[ad];
  const L = Y.uz;
  const k = Y.k(ek).map((q) => ({ ...q }));
  const g = ek.giris;
  const c = ek.cikis;
  const duz = (d, t) => ({
    p: [d.p[0] + d.y[0] * HIZ * t, d.p[1] + GOZ, d.p[2] + d.y[1] * HIZ * t],
    h: [d.p[0] + d.y[0] * (HIZ * t + 30), d.p[1] + GOZ, d.p[2] + d.y[1] * (HIZ * t + 30)],
  });

  if (g) {
    k.unshift({ u: 0, ...duz(g, 0), f: 58 });
  }
  if (c) {
    k.push({ u: L - 0.8, ...duz(c, -0.8), f: 58 }, { u: L, ...duz(c, 0), f: 58 });
  }
  const U = k.map((q) => q.u);
  const yaw = [];
  const pit = [];
  let son = null;

  for (const q of k) {
    const d = [q.h[0] - q.p[0], q.h[1] - q.p[1], q.h[2] - q.p[2]];
    let a = Math.atan2(d[0], d[2]);

    if (son !== null) {
      while (a - son > Math.PI) {
        a -= 2 * Math.PI;
      }
      while (a - son < -Math.PI) {
        a += 2 * Math.PI;
      }
      if (q.don > 0 && a < son - 0.6) {
        a += 2 * Math.PI;
      }
      if (q.don < 0 && a > son + 0.6) {
        a -= 2 * Math.PI;
      }
    }

    son = a;
    yaw.push(a);
    pit.push(Math.atan2(d[1], Math.hypot(d[0], d[2])));
  }

  let f = 58;
  let s = Y.saat;
  const F = k.map((q) => (f = q.f ?? f));
  const S = k.map((q) => (s = q.s ?? s));

  const E = [0, 1, 2].map((j) =>
    egri(
      U,
      k.map((q) => q.p[j]),
      {
        a: g ? (j === 1 ? 0 : g.y[j ? 1 : 0] * HIZ) : undefined,
        b: c ? (j === 1 ? 0 : c.y[j ? 1 : 0] * HIZ) : undefined,
      },
      c ? { [k.length - 2]: j === 1 ? 0 : c.y[j ? 1 : 0] * HIZ } : {},
    ),
  );

  const ey = egri(U, yaw, { a: g ? 0 : undefined, b: c ? 0 : undefined });
  const ep = egri(U, pit, { a: g ? 0 : undefined, b: c ? 0 : undefined });
  const ef = egri(U, F, { a: 0, b: 0 });
  const es = egri(U, S, { a: 0, b: 0 });

  return {
    L,
    giris: g,
    cikis: c,
    at: (u) => ({
      p: [E[0](u), E[1](u), E[2](u)],
      yaw: ey(u),
      pit: ep(u),
      f: ef(Math.min(L, Math.max(0, u))),
      s: es(Math.min(L, Math.max(0, u))),
    }),
  };
}

// A dünyasındaki noktayı, kapının öbür yanındaki B dünyasına taşı
export function gecisKur(a, b) {
  const t = Math.atan2(b.y[0], b.y[1]) - Math.atan2(a.y[0], a.y[1]);
  const c = Math.cos(t);
  const s = Math.sin(t);
  return {
    aci: t,
    nokta: ([x, y, z]) => {
      const X = x - a.p[0];
      const Z = z - a.p[2];
      return [b.p[0] + c * X + s * Z, b.p[1] + y - a.p[1], b.p[2] - s * X + c * Z];
    },
  };
}

export { kar };
