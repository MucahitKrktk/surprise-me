// Kurtarıcı İsa: 30 m heykel, 8 m kaide, 28 m açıklık. +z doğu (heykelin baktığı yön), +x kuzey. y=0 seyir terası, deniz -704
import { Yapi, fbm, sirt, yum, kis, kar, PI, sin, cos, dort, yuvarlak, zar, ton, S } from './ortak.mjs';

const SN = 'sabun';
const D0 = -704;

const pr = (L, d) => {
  if (d <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++) {
    if (d <= L[i][0]) {
      const t = (d - L[i - 1][0]) / (L[i][0] - L[i - 1][0]);
      const u = t * t * (3 - 2 * t);
      return kar(L[i - 1][1], L[i][1], u * 0.5 + t * 0.5);
    }
  }
  return L.at(-1)[1];
};

// Heykelin uzaklık fonksiyonu (taban 0, tepe 30)
const RX = [
  [0, 2.75],
  [1, 2.62],
  [5, 2.42],
  [11, 2.42],
  [16, 2.6],
  [20, 3.05],
  [23, 3.2],
  [24.6, 2.5],
  [25.6, 1.35],
  [26.4, 0.9],
];

const RZ = [
  [0, 2.35],
  [1, 2.15],
  [5, 1.95],
  [11, 1.95],
  [16, 2.0],
  [20, 2.05],
  [23, 1.75],
  [24.6, 1.25],
  [25.6, 0.95],
  [26.4, 0.85],
];

const keskin = (x) => {
  const a = Math.abs(((((x / PI) % 1) + 1) % 1) - 0.5) * 2;
  return 1 - a * a * 1.6;
};

export const govde = (x, y, z) => {
  const ax = Math.abs(x);
  const a = Math.atan2(x, z);
  const rx = pr(RX, y);
  const rz = pr(RZ, y);
  let d = (Math.hypot(x / rx, z / rz) - 1) * Math.min(rx, rz);
  const on = yum(-0.6, 0.8, z / rz);

  // etek kıvrımları: aşağıda düşey pli, yukarıda çapraz pelerin
  const et = yum(9.5, 6.5, y + x * 0.7 * on);
  d -= et * (0.13 * keskin(a * 9 + 0.35 * sin(y * 0.5)) + 0.05 * keskin(a * 17)) - 0.02;
  const pel = yum(6.6, 7.4, y + x * 0.75 * on);
  d -=
    pel *
    (0.26 +
      on * 0.12 * keskin((y * 0.62 + x * 0.95) * 1.25 + 0.5 * sin(x * 0.8)) +
      (1 - on) * 0.12 * keskin(a * 6 + 0.2 * sin(y * 0.3)));

  d -= yum(19, 22, y) * on * 0.07 * keskin(ax * 1.9 - y * 0.55);
  d = Math.max(d, -y, y - 26.3);

  // kollar: aşağı sarkan geniş yenler
  const t = kis((ax - 1.6) / 9.3);
  const ust = kar(25.15, 24.2, Math.pow(t, 0.8));
  const alt = kar(17.6, 21.35, Math.pow(t, 0.55)) + 0.18 * sin(ax * 2.3);
  const yc = (ust + alt) / 2;
  const hy = (ust - alt) / 2;
  const hz = kar(1.5, 0.92, t) * (0.72 + 0.28 * yum(alt, ust, y));
  let k = (Math.hypot((y - yc) / hy, z / hz) - 1) * Math.min(hy, hz);
  k -= 0.11 * keskin(ax * 2.1 + (ust - y) * 0.42 * (z > 0 ? 1 : 0.7)) * yum(ust - 0.4, alt + 0.4, y);
  k = Math.max(k, ax - 10.95);
  const oy = (Math.hypot((y - yc) / (hy - 0.26), z / (hz - 0.24)) - 1) * Math.min(hy, hz);
  k = Math.max(k, -Math.max(oy, 10.0 - ax));
  d = S.kat(d, k, 0.55);

  // ön kol ve el
  const s = [ax, y, z];
  let e = S.kapsul(...s, [8.5, 23.2, 0], [11.7, 23.15, 0], 0.62, 0.4);
  e = S.kat(e, S.kutu(...s, [12.35, 23.12, 0.02], [0.72, 0.47, 0.16], 0.15), 0.25);

  for (let q = 0; q < 4; q++) {
    e = S.kat(
      e,
      S.kapsul(
        ...s,
        [12.8, 23.45 - q * 0.23, 0.02],
        [13.95 - Math.abs(q - 1.3) * 0.17, 23.47 - q * 0.25, 0.1],
        0.125,
        0.09,
      ),
      0.05,
    );
  }

  e = S.kat(e, S.kapsul(...s, [12.0, 23.45, 0.1], [12.75, 24.0, 0.18], 0.16, 0.1), 0.12);
  d = Math.min(d, e);

  // ayaklar
  for (const q of [-1, 1]) {
    d = S.kat(d, S.kapsul(x, y, z, [q * 0.75, 0.32, 1.6], [q * 0.95, 0.22, 2.95], 0.36, 0.24), 0.12);
  } // kalp
  d = S.kat(d, S.top(x, y, z, [0, 22.0, 2.02], 0.26), 0.1);
  return d;
};

export const bas = (x, y, z) => {
  // hafif öne eğik
  const e = 0.13;
  const Y0 = 26.2;
  const dy = y - Y0;
  const dz = z;
  const yy = Y0 + dy * cos(e) + dz * sin(e);
  const zz = dz * cos(e) - dy * sin(e);
  const ax = Math.abs(x);
  const q = [x, yy, zz];
  const p = [ax, yy, zz];
  let d = S.elips(...q, [0, 28.25, 0.05], [0.96, 1.28, 1.16]);
  d = S.kat(d, S.elips(...q, [0, 27.3, 0.52], [0.7, 0.86, 0.72]), 0.32);

  let sakal = S.elips(...q, [0, 27.02, 0.86], [0.52, 0.62, 0.4]);
  sakal =
    S.kat(sakal, S.elips(...p, [0.13, 26.62, 0.92], [0.22, 0.42, 0.24]), 0.16) -
    0.022 * keskin(ax * 13 + yy * 2.5);
  d = S.kat(d, sakal, 0.12);

  let sac = S.elips(...q, [0, 28.5, -0.16], [1.2, 1.36, 1.26]);
  sac = S.kat(sac, S.kapsul(...p, [0.96, 28.4, 0.12], [0.98, 26.3, 0.02], 0.34, 0.3), 0.3);
  sac = S.kat(sac, S.elips(...q, [0, 27.0, -0.72], [1.02, 1.7, 0.55]), 0.35);
  sac = S.oy(sac, S.elips(...q, [0, 27.75, 1.42], [0.76, 1.32, 0.86]), 0.14);
  sac -= 0.045 * keskin(ax * 4.5 + yy * 2.0 + 0.5 * sin(yy * 2.4)) + 0.02 * keskin(ax * 13 + yy * 4);
  d = S.kat(d, sac, 0.05);

  d = S.kat(d, S.kapsul(...q, [0, 28.42, 1.13], [0, 27.86, 1.4], 0.085, 0.14), 0.08);
  d = S.kat(d, S.kapsul(...p, [0.12, 28.52, 1.12], [0.62, 28.46, 0.86], 0.085, 0.06), 0.08);
  d = S.oy(d, S.elips(...p, [0.34, 28.28, 1.24], [0.21, 0.135, 0.24]), 0.06);
  d = S.kat(d, S.elips(...p, [0.34, 28.26, 1.02], [0.15, 0.085, 0.1]), 0.03);
  d = S.kat(d, S.kapsul(...p, [0.04, 27.6, 1.26], [0.33, 27.53, 1.08], 0.06, 0.04), 0.06);
  d = S.kat(d, S.kapsul(...p, [0, 27.39, 1.21], [0.17, 27.43, 1.15], 0.06, 0.04), 0.03);
  return S.kat(d, S.kapsul(x, y, z, [0, 24.4, 0], [0, 26.8, 0.05], 0.95, 0.72), 0.3);
};

// Kıyı ve tepeler: kuzey, doğu (km), Corcovado'dan
const KARA = [
  [-4.5, -15],
  [-4.35, -6],
  [-4.15, -3.6],
  [-4.0, -1.4],
  [-3.95, 0.4],
  [-4.0, 1.7],
  [-4.15, 2.05],
  [-3.75, 2.2],
  [-3.3, 2.55],
  [-2.6, 3.05],
  [-1.9, 3.65],
  [-1.45, 4.25],
  [-1.4, 4.85],
  [-0.95, 4.95],
  [-0.8, 5.25],
  [-0.45, 5.4],
  [-0.15, 5.75],
  [0.1, 6.15],
  [0.5, 6.1],
  [0.62, 5.7],
  [0.45, 5.3],
  [0.72, 5.0],
  [1.0, 4.75],
  [0.85, 4.35],
  [0.45, 4.1],
  [0.25, 3.6],
  [0.4, 3.05],
  [0.85, 2.85],
  [1.25, 3.15],
  [1.35, 3.6],
  [1.75, 3.95],
  [2.6, 4.15],
  [3.4, 4.45],
  [4.1, 5.0],
  [4.7, 5.35],
  [5.1, 4.9],
  [5.9, 4.75],
  [6.4, 4.0],
  [6.6, 3.0],
  [7.4, 2.3],
  [9, 2.1],
  [11, 1.4],
  [16, 0.5],
  [16, -15],
];

const NIT = [
  [-3.5, 16],
  [-2.6, 11],
  [-1.6, 9.3],
  [-0.4, 8.5],
  [0.6, 7.9],
  [1.5, 7.7],
  [1.9, 8.2],
  [2.6, 8.6],
  [3.4, 8.5],
  [4.4, 9.0],
  [6.2, 9.4],
  [8.5, 9.7],
  [13, 11.5],
  [13, 16],
];

const icinde = (P, n, e) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[i];
    const b = P[j];
    if (a[1] > e !== b[1] > e && n < ((b[0] - a[0]) * (e - a[1])) / (b[1] - a[1]) + a[0]) {
      c = !c;
    }
  }
  return c;
};

const uzak = (P, n, e) => {
  let d = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i];
    const b = P[i + 1];
    const x = b[0] - a[0];
    const y = b[1] - a[1];
    const t = kis(((n - a[0]) * x + (e - a[1]) * y) / (x * x + y * y));
    d = Math.min(d, Math.hypot(n - a[0] - x * t, e - a[1] - y * t));
  }
  return d;
};

const kiyi = (n, e) => {
  const a = icinde(KARA, n, e) ? uzak(KARA, n, e) : -uzak(KARA, n, e);
  const b = icinde(NIT, n, e) ? uzak(NIT, n, e) : -uzak(NIT, n, e);
  const g = (Math.hypot((n + 2.15) / 1.15, (e + 0.02) / 0.95) - 1) * 0.95;
  return Math.min(Math.max(a, b), g);
};

const TEPE = [
  [1.0, -2.6, 640, 1.2],
  [0.35, -5.2, 900, 1.7],
  [2.6, -5.8, 760, 1.6],
  [0.1, -1.35, 470, 0.62],
  [0.95, 1.2, 330, 0.42],
  [1.7, 0.2, 260, 0.6],
  [2.6, 1.6, 190, 0.5],
  [-0.72, 4.25, 215, 0.4],
  [-1.1, 3.35, 235, 0.36],
  [-0.95, 4.75, 175, 0.22],
  [-2.15, 1.75, 360, 0.36],
  [-2.75, 1.95, 180, 0.3],
  [-0.95, 1.45, 170, 0.35],
  [-4.0, -2.75, 505, 0.4],
  [-3.65, -2.95, 350, 0.38],
  [-4.4, -7.2, 800, 0.8],
  [-1.3, 9.9, 260, 0.6],
  [0.4, 9.6, 230, 0.45],
  [2.0, 10.6, 240, 0.7],
  [-1.2, 11.6, 380, 0.9],
  [4.2, 11.6, 200, 0.8],
  [3.2, 2.9, 80, 0.25],
];

const kume = (n, e, a, b, h, rn, re, p) => {
  const d = Math.pow(Math.pow(Math.abs(n - a) / rn, 2) + Math.pow(Math.abs(e - b) / re, 2), 0.5);
  return h * (1 - Math.pow(yum(0, 1, d), p));
};

export const yer = (x, z) => {
  const n = x / 1000;
  const e = z / 1000;
  const k = kiyi(n, e);
  let h = k > 0 ? 3 + Math.min(14, k * 18) : -60 * yum(0, -0.05, k);
  const c = k > -0.02 ? 1 : 0;
  const g = fbm(n * 2.1, 1, e * 2.1, 4);
  const s = sirt(n * 1.7, 3, e * 1.7, 5) - 0.55;
  let t = 0;
  for (const [a, b, H, r] of TEPE) {
    const d = Math.hypot(n - a, e - b) / r;
    if (d < 2.6) {
      t = Math.max(t, H * Math.exp(-d * d * 1.1) * (1 + 0.35 * s));
    }
  }
  h += t * c; // Pão de Açúcar ve Urca

  h = Math.max(
    h,
    kume(n, e, 0.3, 5.72, 396, 0.27, 0.34, 1.25) + 12 * s * yum(0.3, 0.1, Math.hypot(n - 0.3, e - 5.72)),
    kume(n, e, 0.24, 5.06, 222, 0.25, 0.3, 1.1),
  );
  const d = Math.hypot(x, z);
  const w = Math.atan2(x, z);
  const f = 1 + 0.2 * fbm(cos(w) * 1.6, 9, sin(w) * 1.6, 3) - 0.35 * Math.pow(Math.max(0, -cos(w)), 3);

  const cv =
    pr(
      [
        [0, 703.2],
        [17, 701.5],
        [30, 684],
        [60, 628],
        [110, 545],
        [190, 440],
        [330, 322],
        [560, 215],
        [900, 110],
        [1500, 10],
      ],
      d * f,
    ) +
    (g * 40 + s * 46) * yum(24, 160, d);

  return Math.max(h, cv) + g * 26 * yum(20, 120, h) * yum(30, 200, d) + D0;
};

export function kur() {
  const Y = new Yapi('rio', 12);
  const r = zar(41);
  Y.grup = 'yapi';
  Y.al(0, 8, 0, 0, () => {
    Y.heykel(SN, govde, [-14.6, -0.3, -3.4], [14.6, 27.2, 3.6], 0.115, { pay: 2.2 });
    Y.heykel(SN, (x, y, z) => Math.max(bas(x, y, z), 25.0 - y), [-2.2, 24.8, -2.4], [2.2, 30.4, 2.6], 0.055, {
      pay: 2.2,
    });
  });

  // Kaide: kara granit, arkada şapel kapısı
  const w0 = 4.35;
  const w1 = 3.45;
  const H = 8;
  const kw = 1.7;
  const kh = 2.75;

  for (let f = 0; f < 4; f++) {
    Y.al(0, 0, 0, (f * PI) / 2, () => {
      const e = (y) => kar(w0, w1, y / H);

      for (let q = 0; q < 8; q++) {
        const y0 = q;
        const y1 = q + 1;
        const a = e(y0);
        const b = e(y1);
        const g = 0;

        if (f === 2 && y0 < 3) {
          for (const s of [-1, 1]) {
            const P =
              s < 0
                ? [
                    [-a, y0, a],
                    [-kw / 2, y0, a],
                    [-kw / 2, y1, b],
                    [-b, y1, b],
                  ]
                : [
                    [kw / 2, y0, a],
                    [a, y0, a],
                    [b, y1, b],
                    [kw / 2, y1, b],
                  ];

            Y.dort('koyugranit', ...P);
          }

          if (y1 > kh) {
            Y.dort(
              'koyugranit',
              [-kw / 2, kh, kar(a, b, 0.75)],
              [kw / 2, kh, kar(a, b, 0.75)],
              [kw / 2, y1, b],
              [-kw / 2, y1, b],
            );
          }
        } else {
          Y.dort('koyugranit', [-a, y0 + g, a], [a, y0 + g, a], [b, y1, b], [-b, y1, b]);
        }
      }

      Y.silme(
        'koyugranit',
        [
          [0, 7.6],
          [0.18, 7.7],
          [0.18, 7.95],
          [0, 8],
        ],
        [
          [-w1, w1],
          [w1, w1],
        ],
        { kapali: false },
      );
    });
  }

  Y.kutu('koyugranit', -w1 - 0.1, 7.98, -w1 - 0.1, w1 + 0.1, 8.02, w1 + 0.1, { yuz: 'Y' });

  Y.al(0, 0, 0, PI, () => {
    for (const s of [-1, 1]) {
      Y.kutu(
        'koyugranit',
        s > 0 ? kw / 2 : -kw / 2 - 0.22,
        0,
        3.9,
        s > 0 ? kw / 2 + 0.22 : -kw / 2,
        kh + 0.2,
        w0 + 0.14,
      );
    }

    Y.kutu('koyugranit', -kw / 2, kh, 3.9, kw / 2, kh + 0.2, w0 + 0.14);

    Y.grup = 'ic';
    const z1 = w0 + 0.05;
    const z0 = 0.4;
    const g = kw / 2;
    Y.dort('beton', [-g, 0.01, z0], [-g, 0.01, z1], [g, 0.01, z1], [g, 0.01, z0], {});
    Y.dort('siva2', [-g, 0, z1], [-g, 0, z0], [-g, kh, z0], [-g, kh, z1]);
    Y.dort('siva2', [g, 0, z0], [g, 0, z1], [g, kh, z1], [g, kh, z0]);
    Y.dort('siva2', [-g, kh, z0], [g, kh, z0], [g, kh, z1], [-g, kh, z1]);
    Y.grup = 'yapi';
  });

  // Teras, basamaklar ve korkuluklar
  const plat = [
    [-13, 38],
    [13, 38],
    [15, 30],
    [15, -13],
    [10, -19],
    [-10, -19],
    [-15, -13],
    [-15, 30],
  ];

  {
    for (let i = 1; i < plat.length - 1; i++) {
      const a = plat[0];
      const b = plat[i];
      const c = plat[i + 1];
      Y.dort('beton', [a[0], -0.01, a[1]], [b[0], -0.01, b[1]], [c[0], -0.01, c[1]], [c[0], -0.01, c[1]]);
    }

    Y.silme(
      'tasduvar',
      [
        [1.6, -22],
        [0.25, -0.5],
        [0.4, -0.45],
        [0.4, 0.12],
        [0, 0.12],
      ],
      plat,
    );

    Y.silme(
      'beton',
      [
        [0.3, 0.98],
        [0.38, 1.0],
        [0.38, 1.12],
        [-0.02, 1.12],
        [-0.02, 0.98],
        [0.3, 0.98],
      ],
      plat,
    );

    for (let i = 0; i < plat.length; i++) {
      const a = plat[i];
      const b = plat[(i + 1) % plat.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.round(L / 0.42);

      for (let q = 0; q < n; q++) {
        const t = (q + 0.5) / n;
        const x = kar(a[0], b[0], t);
        const z = kar(a[1], b[1], t);
        const k = 1 + 0.17 / Math.hypot(x, z);

        Y.al(x * k, 0, z * k, 0, () =>
          q % 8
            ? Y.dolan(
                'beton',
                [
                  [0.06, 0.1],
                  [0.1, 0.35],
                  [0.05, 0.62],
                  [0.05, 0.8],
                  [0.09, 0.98],
                ],
                { seg: 6 },
              )
            : Y.kutu('beton', -0.16, 0, -0.16, 0.16, 1.2, 0.16),
        );
      }
    }

    for (let i = 0; i < 5; i++) {
      Y.kutu('beton', -6.4 + i * 0.35, 0, -6.4 + i * 0.35, 6.4 - i * 0.35, (i + 1) * 0.0001, 6.4 - i * 0.35, {
        yuz: 'Y',
      });
    }
  }

  for (const [x, z] of [
    [-12, 24],
    [12, 24],
    [-12, -8],
    [12, -8],
  ]) {
    Y.al(x, 0, z, 0, () => {
      Y.dolan(
        'koyugranit',
        [
          [0.09, 0],
          [0.07, 4.6],
        ],
        { seg: 6 },
      );

      Y.dolan(
        'lamba',
        [
          [0, 4.6],
          [0.2, 4.7],
          [0.24, 4.9],
          [0.14, 5.1],
          [0, 5.12],
        ],
        { seg: 10, esik: 70 },
      );
    });
  }

  // --- arazi ---
  Y.grup = 'cevre';

  {
    const n = 330;
    const f = (q, c) => {
      const t = (q / n - 0.5) * 2;
      return c + Math.sign(t) * (Math.abs(t) * 6600 + Math.pow(Math.abs(t), 5) * 12000);
    };

    Y.orgu(
      'rioyer',
      n,
      n,
      (i, j) => {
        const x = f(i, 700);
        const z = 3000 - f(j, 0);
        const d = Math.hypot(x, z);
        const k = kiyi(x / 1000, z / 1000);
        const y = yer(x, z);
        return {
          p: [
            x,
            (k < -0.03 ? Math.min(y, D0 - 60 * yum(-0.03, -0.12, k) - 2) : y) - 70 * yum(640, 380, d),
            z,
          ],
          c: [0.5, 0.5, 0.5, kis(0.5 + k * 2.2)],
        };
      },
      {
        at: (i, j) => {
          const x = f(i + 0.5, 700);
          const z = 3000 - f(j + 0.5, 0);
          return Math.hypot(x, z) < 300 || kiyi(x / 1000, z / 1000) < -0.16;
        },
      },
    );

    const m = 170;

    Y.orgu('kaya', m, m, (i, j) => {
      const g = (q) => {
        const t = (q / m - 0.5) * 2;
        return Math.sign(t) * (Math.abs(t) * 130 + Math.pow(Math.abs(t), 2.4) * 480);
      };
      const x = g(i);
      const z = -g(j);
      const y = yer(x, z);
      const p = Math.abs(x) < 15 && z < 38 && z > -19;
      return { p: [x, p ? Math.min(y, -1.5) : Math.min(y, -1.2 - 0), z], c: [0.5, 0.5, 0.5, 0.5] };
    });
  }

  Y.dort('deniz', [-34000, D0, 40000], [34000, D0, 40000], [34000, D0, -9000], [-34000, D0, -9000]);

  {
    const l = [];
    const u = [];

    for (let i = 0; i < 9000; i++) {
      const a = r() * 6.283;
      const d = 17 + Math.pow(r(), 1.4) * 520;
      const x = cos(a) * d;
      const z = sin(a) * d;
      if (x > -17 && x < 17 && z > -21 && z < 40) continue;
      if (z < 0 && z > -75 && Math.abs(x) < 34) continue;
      const y = yer(x, z);
      const e = Math.hypot(yer(x + 3, z) - y, yer(x, z + 3) - y) / 3;
      if (e > 1.9) continue;
      (d < 120 ? l : u).push(x, Math.min(y, -1) - 0.8, z, (d < 120 ? 0.42 : 0.62) + r() * 0.45, r() * 6);
    }

    Y.agac.push({ tur: 'orman', l }, { tur: 'uzak', l: u });
  }

  // Şehir: düzlüklerde sıkışık apartmanlar
  {
    const b = [[], [], []];
    let i = 0;

    while (i++ < 90000) {
      const n = -4.2 + r() * 11.5;
      const e = -1.8 + r() * 13;
      const k = kiyi(n, e);
      if (k < 0.035) continue;
      const x = n * 1000;
      const z = e * 1000;
      const y = yer(x, z);
      if (y > D0 + 62) continue;
      if (Math.hypot(n - 1.6, e - 3.6) < 0.35 || (e > 7 && r() < 0.5)) continue;
      if (yer(x + 25, z) - y > 14 || yer(x, z + 25) - y > 14) continue;
      const kk = k < 0.14 ? 0 : r() < 0.55 ? 1 : 2;
      if (k > 1.4 && r() < 0.35) continue;
      b[kk].push(
        Math.round(x / 27) * 27 + r() * 4,
        y - 2,
        Math.round(z / 33) * 33 + r() * 4,
        0.7 + r() * 0.75,
        0.42 * Math.round(fbm(n * 0.9, 1, e * 0.9, 2) * 6),
      );
    }

    b.forEach((l, q) => Y.agac.push({ tur: 'bina' + q, l }));
  }

  // Rio-Niterói köprüsü
  {
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const x = kar(8300, 7600, t);
      const z = kar(2200, 9700, t);
      const y = D0 + 14 + 46 * Math.exp(-(((t - 0.55) / 0.14) ** 2));
      const t2 = (i + 1) / 90;
      const y2 = D0 + 14 + 46 * Math.exp(-(((t2 - 0.55) / 0.14) ** 2));
      const x2 = kar(8300, 7600, t2);
      const z2 = kar(2200, 9700, t2);
      Y.dort('kopru', [x - 14, y, z], [x2 - 14, y2, z2], [x2 + 14, y2, z2], [x + 14, y, z]);
      Y.dort('kopru', [x - 14, y - 6, z], [x2 - 14, y2 - 6, z2], [x2 - 14, y2, z2], [x - 14, y, z]);
      Y.kutu('beton', x - 10, D0 - 2, z - 3, x + 10, y - 2, z + 3, { yuz: 'xXzZ' });
    }
  }

  Y.insan = [
    [-3, 0, 14, 3.0],
    [-1.8, 0, 14.6, -0.3],
    [5, 0, 20, 2.8],
    [7, 0, 31, 0.2],
    [-8, 0, 28, 0.6],
    [2.4, 0, -11, 1],
    [-6, 0, 9, -2.2],
    [10, 0, 6, 1.4],
  ];

  Y.grup = 'ic';
  Y.al(0, 0, 0, 0, () =>
    Y.levha('siva2', dort(-3.4, -0.5, 3.4, 6.5), [dort(-kw / 2, 0.012, kw / 2, kh)], -0.96, -0.94, {
      yan: false,
    }),
  );
  Y.ek.giris = { p: [0, 0.01, -0.92], y: [0, -1], w: kw, h: kh };

  return {
    Y,
    h: { mn: [-19, -3, -23], mx: [19, 40, 42], h: 1.0, isin: 40, at: (a) => /rioyer|deniz|kopru/.test(a) },
  };
}
