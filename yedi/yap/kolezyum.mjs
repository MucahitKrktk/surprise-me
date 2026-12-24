// Kolezyum: 188 x 156 m elips, 48,5 m yükseklik, 80 kemer. x: uzun eksen, z<0: kuzey (dış duvarın ayakta kalan yanı)
import { Yapi, sutun, fbm, yum, kis, kar, PI, sin, cos, dort, yuvarlak, zar, ton } from './ortak.mjs';

const A = 94;
const Bb = 78;
const TR = 'traverten';
const TG = 'tugla';

// Elipsi eşit yay uzunluğuyla böl
const NQ = 3600;
const yayT = [0];

for (let i = 1; i <= NQ; i++) {
  const a = ((i - 0.5) / NQ) * PI * 2;
  yayT.push(yayT[i - 1] + (Math.hypot(A * sin(a), Bb * cos(a)) * PI * 2) / NQ);
}

const CEV = yayT[NQ];

const aci = (i) => {
  const h = ((((i / 80) % 1) + 1) % 1) * CEV;
  let a = 0;
  let b = NQ;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (yayT[m] <= h) {
      a = m;
    } else {
      b = m;
    }
  }
  return ((a + (h - yayT[a]) / (yayT[b] - yayT[a])) / NQ) * PI * 2;
};

// d: dış çizgiden içeri metre
export const nokta = (i, d) => {
  const t = aci(i);
  const x = A * cos(t);
  const z = Bb * sin(t);
  const nx = Bb * cos(t);
  const nz = A * sin(t);
  const l = Math.hypot(nx, nz);
  return [x - (nx / l) * d, z - (nz / l) * d, nx / l, nz / l];
};

const K0 = (w, h) => yuvarlak(0, 0, w, h, 14).map(([a, b]) => [a, Math.max(b, 0.005)]);

export function kur() {
  const Y = new Yapi('kolezyum', 21);
  const r = zar(9);
  // Bir göz: i. kemer, dış çizgiden d içeride; yerel x sağa, +z dışa
  const goz = (i, d, fn, y = 0) => {
    const p = nokta(i + 0.5, d);
    const a = nokta(i, d);
    const b = nokta(i + 1, d);
    Y.al(p[0], y, p[1], Math.atan2(p[2], p[3]), () => fn(Math.hypot(b[0] - a[0], b[1] - a[1])));
  };
  const KAT = [
    [0, 11.6],
    [11.6, 12.0],
    [23.6, 11.9],
  ]; // taban, yükseklik
  const kirec = () => {
    const a = 0.5 + (r() - 0.5) * 0.08;
    const b = (r() - 0.5) * 0.014;
    return [a + b, a, a - b, r()];
  };

  const disGoz = (i, kat, o = {}) =>
    goz(i, 0, (w) => {
      const [y0, h] = KAT[kat];
      const W = w / 2 + 0.02;
      const kw = 4.2;
      const kh = kat ? 6.45 : 7.05;
      const taban = kat ? 1.35 : 0;
      const eh = 2.35;
      const c = kirec();

      const sil = [
        [0, 0],
        [0, 0.55],
        [0.08, 0.6],
        [0.08, 1.15],
        [0.2, 1.3],
        [0.24, 1.5],
        [0.72, 1.72],
        [0.8, 2.0],
        [0.8, eh],
      ];

      const sb = ['dor', 'ion', 'korint'][kat];

      Y.levha(
        TR,
        dort(-W, y0, W, y0 + h),
        [yuvarlak(0, y0 + (kat ? 0.02 : 0.01), kw, taban + kh, 16)],
        -2.3,
        0,
        { col: c, disYan: false },
      );
      if (kat) {
        Y.kutu(TR, -kw / 2, y0, -0.75, kw / 2, y0 + taban - 0.25, -0.2, { col: c, yuz: 'ZzY' });
      }

      const ar = Array.from({ length: 17 }, (_, q) => {
        const a = PI - (PI * q) / 16;
        return [cos(a), sin(a)];
      });
      const R = kw / 2;
      const yc = y0 + taban + kh - R;
      for (let q = 0; q < 16; q++) {
        const f = (e, z) => [ar[q][0] * e, yc + ar[q][1] * e, z];
        const g = (e, z) => [ar[q + 1][0] * e, yc + ar[q + 1][1] * e, z];
        Y.dort(TR, f(R, 0.12), g(R, 0.12), g(R + 0.62, 0.12), f(R + 0.62, 0.12), { col: c });
        Y.dort(TR, f(R + 0.62, 0.12), g(R + 0.62, 0.12), g(R + 0.62, 0), f(R + 0.62, 0), { col: c });
        Y.dort(TR, f(R, 0), g(R, 0), g(R, 0.12), f(R, 0.12), { col: c });
      }

      for (const s of [-1, 1]) {
        Y.kutu(TR, Math.min(s * R, s * (R + 0.66)), yc - 0.35, 0, Math.max(s * R, s * (R + 0.66)), yc, 0.16, {
          col: c,
        });
      }

      Y.al(0, y0 + h - eh, 0, 0, () => {
        Y.silme(
          TR,
          sil,
          [
            [-W, 0.42],
            [W, 0.42],
          ],
          { kapali: false, col: c },
        );
        Y.kutu(TR, -W, 0, -0.1, W, 0.02, 0.42, { yuz: 'y', col: c });
        Y.kutu(TR, -W, eh, -2.3, W, eh + 0.02, 1.22, { yuz: 'Y', col: c });
      });

      Y.al(-w / 2, y0, 0.1, 0, () => {
        if (kat) {
          Y.kutu(TR, -0.72, 0, -0.1, 0.72, 1.35, 0.62, { col: c });
        }
        const b = kat ? 1.35 : 0;
        const H = h - eh - b;

        Y.al(0, b, 0.05, 0, () => {
          sutun(Y, TR, H, 0.44, { seg: 14, a0: -PI / 2, a1: PI / 2, baslik: 'dor', col: c });

          if (sb !== 'dor') {
            for (const s of [-1, 1]) {
              Y.al(
                s * 0.5,
                H - 0.36,
                0.42,
                0,
                () =>
                  Y.dolan(
                    TR,
                    [
                      [0, -0.12],
                      [0.2, -0.12],
                      [0.2, 0.14],
                      [0, 0.14],
                    ],
                    { seg: 10, col: c },
                  ),
                1,
                PI / 2,
              );
            }
          }

          if (sb === 'korint') {
            for (let q = -2; q <= 2; q++) {
              const a = q * 0.5;
              Y.al(sin(a) * 0.42, H - 0.95, cos(a) * 0.42, a, () =>
                Y.kesik(TR, 0.12, 0.05, 0.17, 0.13, 0, 0.55, { col: c }),
              );
            }
          }
        });
      });
    });

  const atik = (i) =>
    goz(i, 0, (w) => {
      const y0 = 35.5;
      const h = 13;
      const W = w / 2 + 0.02;
      const c = kirec();
      const pen = ((i % 2) + 2) % 2 === 0;
      Y.levha(TR, dort(-W, y0, W, y0 + h), pen ? [dort(-0.62, y0 + 3.6, 0.62, y0 + 5.7)] : [], -1.9, 0, {
        col: c,
        disYan: false,
      });
      if (!pen) {
        Y.kutu(TR, -0.35, y0 + 1.1, 0, 0.35, y0 + 2.1, 0.05, { col: c });
      }
      Y.kutu(TR, -W, y0, 0, W, y0 + 1.5, 0.35, { yuz: 'YZ', col: c });

      Y.kutu(TR, -w / 2 - 0.45, y0 + 1.5, 0, -w / 2 + 0.45, y0 + h - 1.9, 0.26, { yuz: 'xXZ', col: c });
      Y.kutu(TR, -w / 2 - 0.62, y0 + h - 3.0, 0, -w / 2 + 0.62, y0 + h - 1.9, 0.42, { col: c });
      for (const x of [-w / 3, 0, w / 3]) {
        Y.kutu(TR, x - 0.24, y0 + 6.9, 0, x + 0.24, y0 + 7.7, 0.68, { col: c });
        Y.kutu(TR, x - 0.24, y0 + 6.5, 0, x + 0.24, y0 + 6.9, 0.38, { col: c });
      }

      Y.al(0, y0 + h - 1.9, 0, 0, () => {
        Y.silme(
          TR,
          [
            [0, 0],
            [0, 0.5],
            [0.12, 0.6],
            [0.12, 0.95],
            [0.55, 1.2],
            [0.62, 1.5],
            [0.62, 1.9],
          ],
          [
            [-W, 0.3],
            [W, 0.3],
          ],
          { kapali: false, col: c },
        );

        Y.kutu(TR, -W, 1.9, -1.9, W, 1.92, 0.92, { yuz: 'Y', col: c });
        for (const x of [-w / 3, 0, w / 3]) {
          Y.kutu('karanlik', x - 0.16, 0.7, 0.4, x + 0.16, 1.1, 0.44, { yuz: 'Z' });
        }
      });
    });

  // Duvarın ucu: tuğla payanda, basamak basamak alçalır
  const payanda = (i, yon) =>
    goz(i, 0, (w) => {
      const W = w / 2;
      const s = yon;
      const ust = (x) => kar(47.5, 12, Math.pow(kis((x * s + W) / w), 0.62));
      const l = [
        [-W, 0],
        [W, 0],
      ];
      const n = 10;
      for (let q = n; q >= 0; q--) {
        const x = -W + (w * q) / n;
        l.push([x, ust(x)]);
      }

      Y.levha(
        TG,
        l,
        [
          yuvarlak(-s * W * 0.1, 0.02, 3.4, 6.6),
          yuvarlak(-s * W * 0.32, 13, 2.6, 5.4),
          yuvarlak(-s * W * 0.55, 25, 1.8, 4.6),
        ],
        -2.3,
        0.1,
        { col: [0.52, 0.5, 0.48, 0.5] },
      );
    });

  const AY0 = 43;
  const AY1 = 74; // ayakta kalan 31 kemer (kuzey yarı)

  Y.grup = 'yapi';
  for (let i = AY0; i < AY1; i++) {
    for (const k of [0, 1, 2]) {
      disGoz(i, k);
    }
    atik(i);
  }
  payanda(AY1, 1);
  payanda(AY0 - 1, -1);

  // Aynı duvarın eksik kısmı: MS 80'deki tam hali için
  Y.grup = 'tam';
  for (let i = AY1; i < AY0 + 80; i++) {
    for (const k of [0, 1, 2]) {
      disGoz(i, k);
    }
    atik(i);
  }
  Y.grup = 'yapi';

  // İkinci halka: güneyde bugün görünen iki katlı kemerler
  const ic = (i, kat, D, kw, kh, y0, h, mat, o = {}) =>
    goz(i, D, (w) => {
      const c = mat === TR ? kirec() : ton(r, 0.05);
      Y.levha(
        mat,
        dort(-w / 2 - 0.02, y0, w / 2 + 0.02, y0 + h),
        [yuvarlak(0, y0 + 0.02, kw, kh, 12)],
        -1.9,
        0,
        { col: c, disYan: false },
      );

      if (o.sil) {
        Y.silme(
          mat,
          [
            [0, y0 + h - 1.5],
            [0.12, y0 + h - 1.4],
            [0.12, y0 + h - 0.9],
            [0.5, y0 + h - 0.55],
            [0.55, y0 + h],
          ],
          [
            [-w / 2 - 0.02, 0],
            [w / 2 + 0.02, 0],
          ],
          { kapali: false, col: c },
        );

        Y.kutu(mat, -w / 2, y0 + h, -1.9, w / 2, y0 + h + 0.02, 0.55, { yuz: 'Y', col: c });
        Y.kutu(mat, -w / 2 - 0.5, y0, 0, -w / 2 + 0.5, y0 + h - 1.5, 0.35, { yuz: 'xXZ', col: c });
      }
    });

  for (let i = 0; i < 80; i++) {
    const disVar = i >= AY0 - 1 && i <= AY1;
    ic(i, 0, 7.4, 4.0, 7.0, 0, 11.4, TR, { sil: true });
    ic(i, 1, 7.4, 3.9, 6.7, 11.4, 11.4, TR, { sil: true }); // üçüncü kat iç duvarı: kuzeyde yüksek, güneyde kırık

    const yk = disVar ? 11 : 2.2 + 5.5 * Math.max(0, fbm(i * 0.21, 1, 4, 3) + 0.18);

    goz(i, 7.4, (w) => {
      const c = ton(r, 0.05);
      const a = yk * (0.85 + r() * 0.3);
      const b = yk * (0.85 + r() * 0.3);
      const pen = yk > 7 && i % 2 === 0;

      Y.levha(
        TG,
        [
          [-w / 2 - 0.02, 22.8],
          [w / 2 + 0.02, 22.8],
          [w / 2 + 0.02, 22.8 + a],
          [0, 22.8 + (a + b) / 2 + 0.3],
          [-w / 2 - 0.02, 22.8 + b],
        ],
        pen ? [yuvarlak(0, 23.5, 2.2, 4.6)] : [],
        -1.4,
        0,
        { col: c },
      );
    });

    ic(i, 0, 14.6, 3.4, 6.2, 0, 11.4, TG);
    if (i % 9 !== 4) {
      ic(i, 1, 14.6, 3.2, 5.8, 11.4, 8.6 + 1.6 * fbm(i * 0.3, 2, 2, 2), TG);
    }

    // Kat döşemeleri ve tonoz yerine düz tavan
    const hal = (d0, d1, y, mat, yuz) => {
      const a = nokta(i, d0);
      const b = nokta(i + 1, d0);
      const c = nokta(i + 1, d1);
      const d = nokta(i, d1);
      const q = [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [c[0], y, c[1]],
        [d[0], y, d[1]],
      ];
      const n = (p) => [p[0], p[2]];
      if (yuz !== 'alt') {
        Y.dort(mat, ...[...q], {});
      }
      if (yuz !== 'ust') {
        Y.dort(mat, q[3], q[2], q[1], q[0], {});
      }
    };

    if (disVar) {
      hal(2.2, 7.5, 11.2, TG);
      hal(2.2, 7.5, 23.2, TG);
      hal(2.2, 7.5, 35.2, TG);
    }
    hal(9.2, 14.7, 11.0, TG);
    hal(9.2, 14.7, 22.4, TG);

    // Işınsal duvarlar: tribünün taşıyıcıları
    const u = (d) => {
      const a = nokta(i, d);
      return a;
    };
    const h0 = (d) => kar(21.5, 5.2, kis((d - 16) / 26));
    const yik = fbm(i * 0.37, 5, 1, 3);
    const L = [];

    for (let q = 0; q <= 13; q++) {
      const d = 16 + q * 2;
      L.push([
        d,
        Math.max(
          3.5,
          h0(d) + Math.min(0, yik * 9 + 1.2) * sin((q / 13) * PI) + fbm(i * 1.7, q * 0.8, 3, 2) * 1.8,
        ),
      ]);
    }

    for (let q = 0; q < 13; q++) {
      const a = u(L[q][0]);
      const b = u(L[q + 1][0]);
      const ax = [a[3] * 0.45, -a[2] * 0.45];

      for (const s of [-1, 1]) {
        const P = [
          [a[0] + ax[0] * s, 0, a[1] + ax[1] * s],
          [b[0] + ax[0] * s, 0, b[1] + ax[1] * s],
          [b[0] + ax[0] * s, L[q + 1][1], b[1] + ax[1] * s],
          [a[0] + ax[0] * s, L[q][1], a[1] + ax[1] * s],
        ];
        const o = {
          uv: [
            [L[q][0], 0],
            [L[q + 1][0], 0],
            [L[q + 1][0], L[q + 1][1]],
            [L[q][0], L[q][1]],
          ],
        };
        if (s > 0) {
          Y.dort(TG, P[1], P[0], P[3], P[2], { uv: [o.uv[1], o.uv[0], o.uv[3], o.uv[2]] });
        } else {
          Y.dort(TG, ...P, o);
        }
      }

      Y.dort(
        TG,
        [a[0] - ax[0], L[q][1], a[1] - ax[1]],
        [b[0] - ax[0], L[q + 1][1], b[1] - ax[1]],
        [b[0] + ax[0], L[q + 1][1], b[1] + ax[1]],
        [a[0] + ax[0], L[q][1], a[1] + ax[1]],
      );
    }

    // Tribün eğimi: yer yer çökmüş tonoz sırtları
    const parca = (d0, d1, y0, y1, var_, kal = 0.7) => {
      if (!var_) return;
      const n = 6;

      for (let q = 0; q < n; q++) {
        const da = kar(d0, d1, q / n);
        const db = kar(d0, d1, (q + 1) / n);
        const ya = kar(y0, y1, q / n);
        const yb = kar(y0, y1, (q + 1) / n);
        const j = (p, y, k) => [p[0], y + fbm(p[0] * 0.35, k, p[1] * 0.35, 3) * 0.7, p[1]];
        const a = nokta(i, da);
        const b = nokta(i + 1, da);
        const c = nokta(i + 1, db);
        const d = nokta(i, db);
        const m0 = nokta(i + 0.5, da);
        const m1 = nokta(i + 0.5, db);
        Y.dort(TG, j(a, ya, 1), j(m0, ya, 1), j(m1, yb, 1), j(d, yb, 1));
        Y.dort(TG, j(m0, ya, 1), j(b, ya, 1), j(c, yb, 1), j(m1, yb, 1));
        Y.dort(
          TG,
          [d[0], yb - kal, d[1]],
          [c[0], yb - kal, c[1]],
          [b[0], ya - kal, b[1]],
          [a[0], ya - kal, a[1]],
        );
      }

      const a = nokta(i, d1);
      const b = nokta(i + 1, d1);
      Y.dort(
        TG,
        [b[0], y1 - kal, b[1]],
        [a[0], y1 - kal, a[1]],
        [a[0], y1 + 0.3, a[1]],
        [b[0], y1 + 0.3, b[1]],
      );
    };

    parca(16, 26, 21, 14.6, fbm(i * 0.31, 8, 2, 3) > -0.05);
    parca(27.5, 41.5, 13.2, 5.6, i === 0 || fbm(i * 0.27, 3, 6, 3) > -0.22);

    if (i >= 76 || i < 0) {
      for (let q = 0; q < 9; q++) {
        /* onarılmış mermer sıralar */ const d = 32 + q;
        const a = nokta(i, d);
        const b = nokta(i + 1, d);
        const y = 10.9 - q * 0.52;
        const c = nokta(i + 1, d + 1);
        const e = nokta(i, d + 1);
        Y.dort(
          'beyaz',
          [a[0], y + 0.9, a[1]],
          [b[0], y + 0.9, b[1]],
          [c[0], y + 0.9, c[1]],
          [e[0], y + 0.9, e[1]],
        );
        Y.dort(
          'beyaz',
          [c[0], y + 0.3, c[1]],
          [e[0], y + 0.3, e[1]],
          [e[0], y + 0.9, e[1]],
          [c[0], y + 0.9, c[1]],
        );
      }
    }

    if (i !== 0) {
      const a = nokta(i, 42.5);
      const b = nokta(i + 1, 42.5);
      const c2 = nokta(i + 1, 43.4);
      const d2 = nokta(i, 43.4);
      const h = 4.3 + fbm(i * 0.6, 1, 1, 2) * 1.2;
      for (const [p, q, t] of [
        [c2, d2, 1],
        [a, b, 0],
      ]) {
        Y.dort(TG, [p[0], -6.5, p[1]], [q[0], -6.5, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]);
      }
      Y.dort(TG, [a[0], h, a[1]], [b[0], h, b[1]], [c2[0], h, c2[1]], [d2[0], h, d2[1]]);
    }
  }

  // Tam hal: basamaklı mermer oturma yerleri
  Y.grup = 'tam';

  for (let i = 0; i < 80; i++) {
    const n = 40;

    for (let q = 0; q < n; q++) {
      const g = q === 14 || q === 27;
      const d0 = 8 + q * 0.86;
      const y = 37 - q * 0.8 - (g ? 0 : 0);
      const a = nokta(i, d0);
      const b = nokta(i + 1, d0);
      const c = nokta(i + 1, d0 + 0.86);
      const d = nokta(i, d0 + 0.86);
      Y.dort('beyaz', [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]]);
      Y.dort('beyaz', [c[0], y - 0.8, c[1]], [d[0], y - 0.8, d[1]], [d[0], y, d[1]], [c[0], y, c[1]]);
    }
  }

  // Arena: sağda (doğu) ahşap döşeme parçası, gerisinde açık hipoje
  Y.grup = 'yapi';
  const eA = A - 43.4;
  const eB = Bb - 43.4;

  {
    const P = [];
    for (let i = 0; i <= 80; i++) {
      const a = nokta(i, 43.4);
      P.push(a);
    }
    for (let i = 0; i < 80; i++) {
      const a = P[i];
      const b = P[i + 1];
      Y.dort('toprak', [0, -6.5, 0], [b[0], -6.5, b[1]], [a[0], -6.5, a[1]], [0, -6.5, 0]);
      if (Math.min(a[0], b[0]) > 30) {
        Y.dort('ahsap', [30, 0.6, a[1]], [30, 0.6, b[1]], [b[0], 0.6, b[1]], [a[0], 0.6, a[1]]);
        Y.dort('ahsap', [a[0], 0.3, a[1]], [b[0], 0.3, b[1]], [30, 0.3, b[1]], [30, 0.3, a[1]]);
      }
    }
    Y.kutu('ahsap', 29.8, 0, -27, 30, 0.6, 27);
  }

  const elI = (k, a) => [eA * k * cos(a), eB * k * sin(a)];

  for (const [k, h] of [
    [0.93, -0.3],
    [0.8, -0.6],
    [0.67, -1.0],
  ]) {
    const n = 72;

    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * PI * 2;
      const a1 = ((i + 1) / n) * PI * 2;
      const a = elI(k, a0);
      const b = elI(k, a1);
      const a2 = elI(k - 0.03, a0);
      const b2 = elI(k - 0.03, a1);
      const ac = i % 4 === 1;
      if (Math.abs(a[1]) < 2.6) continue;
      const y = h + fbm(i * 0.4, k * 9, 1, 2) * 1.4;
      const y0 = ac ? -3.6 : -6.5;
      Y.dort(TG, [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y, a[1]], [b[0], y, b[1]]);
      Y.dort(TG, [a2[0], y0, a2[1]], [b2[0], y0, b2[1]], [b2[0], y, b2[1]], [a2[0], y, a2[1]]);
      Y.dort(
        TG,
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [b2[0], y, b2[1]],
        [a2[0], y, a2[1]].map((q) => q),
      );
    }
  }

  for (const z of [-14.5, -10.6, -7.0, -3.2, 3.2, 7.0, 10.6, 14.5]) {
    const xm = eA * 0.63 * Math.sqrt(Math.max(0, 1 - (z / (eB * 0.63)) ** 2));
    for (let x = -xm; x < Math.min(xm, 29); x += 3.1) {
      const w = Math.min(3.1, xm - x);
      const y = -0.9 + fbm(x * 0.2, z, 3, 2) * 1.8;
      Y.kutu(TG, x, -6.5, z - 0.4, x + w * 0.62, y, z + 0.4, { col: ton(r, 0.06) });
      Y.kutu(TG, x + w * 0.62, -3.4, z - 0.4, x + w, y - 0.2, z + 0.4, { col: ton(r, 0.06) });
    }
  }
  // Zemin: bazalt parke, çim yamaç
  Y.grup = 'cevre';

  {
    const zem = (x, z) => {
      const d = Math.hypot(x / A, z / Bb);
      return (
        yum(1.75, 3.6, d) * 9 * (0.5 + 0.5 * fbm(x * 0.008, 1, z * 0.008, 3)) +
        yum(3, 9, d) * 14 * Math.max(0, fbm(x * 0.003, 4, z * 0.003, 3) + 0.2)
      );
    };
    const n = 110;
    const f = (q) => {
      const t = (q / n - 0.5) * 2;
      return Math.sign(t) * (Math.abs(t) * 160 + Math.pow(Math.abs(t), 4) * 900);
    };

    Y.orgu(
      'meydan',
      n,
      n,
      (i, j) => {
        const x = f(i);
        const z = -f(j);
        const d = Math.hypot(x / A, z / Bb);
        return {
          p: [x, d < 0.99 ? -0.05 : zem(x, z), z],
          c: [0.5, 0.5, 0.5, yum(1.72, 1.86, d + fbm(x * 0.04, 2, z * 0.04, 2) * 0.12)],
        };
      },
      {
        at: (i, j) => {
          const x = (f(i) + f(i + 1)) / 2;
          const z = -(f(j) + f(j + 1)) / 2;
          return Math.hypot(x / A, z / Bb) < 0.93;
        },
      },
    );

    for (let i = 0; i < 80; i++) {
      const a = nokta(i, 0);
      const b = nokta(i + 1, 0);
      const c = nokta(i + 1, 43);
      const d = nokta(i, 43);
      Y.dort('toprak', [a[0], 0, a[1]], [b[0], 0, b[1]], [c[0], 0, c[1]], [d[0], 0, d[1]]);
      const e = nokta(i, -8);
      const g = nokta(i + 1, -8);
      Y.dort('meydan', [e[0], 0.02, e[1]], [g[0], 0.02, g[1]], [b[0], 0.02, b[1]], [a[0], 0.02, a[1]], {
        col: [0.5, 0.5, 0.5, 0],
      });
    }

    const cam = [];
    const serv = [];
    for (let i = 0; i < 260; i++) {
      const a = r() * PI * 2;
      const d = 1.9 + r() * r() * 6;
      const x = A * d * cos(a);
      const z = Bb * d * sin(a);
      (r() < 0.6 ? cam : serv).push(x, zem(x, z) - 0.2, z, 0.8 + r() * 0.6, r() * 6);
    }
    Y.agac.push({ tur: 'fistik', l: cam }, { tur: 'servi', l: serv });

    // Uzakta Roma: alçak, sıvalı evler
    for (let i = 0; i < 520; i++) {
      const a = r() * PI * 2;
      const d = 300 + r() * r() * 900;
      const x = d * cos(a);
      const z = d * sin(a);
      const w = 10 + r() * 16;
      const e = 9 + r() * 10;
      const h = 11 + r() * 12;
      const y = zem(x, z) - 2;
      const g = r();
      const c =
        g < 0.4 ? [0.62, 0.48, 0.36, r()] : g < 0.7 ? [0.66, 0.57, 0.45, r()] : [0.6, 0.42, 0.32, r()];
      Y.al(x, y, z, r() * PI, () => {
        Y.kutu('siva', -w / 2, 0, -e / 2, w / 2, h, e / 2, { col: c, yuz: 'xXzZ' });
        Y.kesik('kiremit', w / 2 + 0.4, e / 2 + 0.4, w / 2 - e / 2, 0.1, h, h + e * 0.2);
      });
    }
  }

  Y.insan = [
    [70, 0.05, -96, 1],
    [72, 0.05, -97, -2],
    [30, 0.05, -100, 0.3],
    [-20, 0.05, -104, 2.4],
    [104, 0.05, -30, 1.6],
    [106, 0.05, -28, -1.4],
    [-55, 0.05, -92, 0],
    [38, 0.62, 4, 1.2],
    [36, 0.62, -6, -1],
  ];

  {
    const p = nokta(0.5, 0);
    const en = 3.4;
    const hh = 4.4;
    const d0 = 23;
    const d1 = 43.9;
    const fy = 0.6;
    Y.grup = 'ic';

    Y.al(p[0], fy, p[1], Math.atan2(-p[2], -p[3]), () => {
      const K = yuvarlak(0, 0, en, hh, 14);
      let v = 0;

      for (let q = 0; q < K.length - 1; q++) {
        const a = K[q];
        const b = K[q + 1];
        const e = v + Math.hypot(b[0] - a[0], b[1] - a[1]);
        Y.dort(TG, [a[0], a[1], d1], [a[0], a[1], d0], [b[0], b[1], d0], [b[0], b[1], d1], {
          uv: [
            [d1, v],
            [d0, v],
            [d0, e],
            [d1, e],
          ],
        });
        v = e;
      }

      Y.dort('toprak', [-en / 2, 0, d1], [en / 2, 0, d1], [en / 2, 0, d0 - 0.5], [-en / 2, 0, d0 - 0.5]);
      Y.levha(TR, dort(-5, -1, 5, 11), [K.map(([a, b]) => [a, Math.max(b, 0.005)])], d0 - 0.6, d0 - 0.02, {
        disYan: false,
        uv: (a, b) => [a, b],
      });

      Y.levha(
        TG,
        [
          [-2.9, -7],
          [2.9, -7],
          [2.9, 6.2],
          [-2.9, 6.6],
        ],
        [K.map(([a, b]) => [a, Math.max(b, 0.005)])],
        d1 - 0.9,
        d1,
        { disYan: false },
      );
    });

    Y.grup = 'yapi';
    const n = [-p[2], -p[3]];
    Y.ek.giris = { p: [p[0] + n[0] * (d0 - 0.62), fy, p[1] + n[1] * (d0 - 0.62)], y: n, w: en, h: hh };
    const c = nokta(58.5, 2.1);
    Y.ek.cikis = { p: [c[0], 0.05, c[1]], y: [-c[2], -c[3]], w: 4.3, h: 7.1 };
  }

  // Dış kapı: 51. göz (kuzey), iç kapı: batı uç
  Y.ek.kapi = nokta(58.5, 0);

  return {
    Y,
    h: {
      mn: [-101, -7, -86],
      mx: [101, 51, 86],
      h: 2.5,
      isin: 44,
      at: (a) => a.endsWith('tam') || a.includes('siva') || a.includes('kiremit'),
    },
  };
}
