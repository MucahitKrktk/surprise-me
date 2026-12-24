// El Castillo: 55,3 m taban, dokuz kat, 24 m, üstünde 6 m tapınak. Dört merdiven, 91'er basamak. +z: kuzey yüzü
import { Yapi, fbm, yum, kis, kar, PI, sin, cos, dort, zar, ton, S } from './ortak.mjs';

const K = 'maya';

export function kur() {
  const Y = new Yapi('chichen', 5);
  const r = zar(17);
  Y.grup = 'yapi';

  const N = 9;
  const H = 24;
  const T0 = 27.65;
  const T1 = 10.1;
  const hh = [];

  {
    let t = 0;
    for (let i = 0; i < N; i++) {
      const h = 2.95 - i * 0.07;
      hh.push(h);
      t += h;
    }
    for (let i = 0; i < N; i++) {
      hh[i] *= H / t;
    }
  }

  // Köşeleri yuvarlak kare plan
  const plan = (w, k) => {
    const l = [];

    for (let c = 0; c < 4; c++) {
      const sx = [1, 1, -1, -1][c];
      const sz = [1, -1, -1, 1][c];
      for (let q = 0; q <= 5; q++) {
        const a = ((c * PI) / 2) * -1 + PI / 2 - ((q / 5) * PI) / 2;
        void a;
        const b = (PI / 2) * (q / 5);
        const u = c % 2 === 0 ? [sin(b), cos(b)] : [cos(b), sin(b)];
        l.push([sx * (w - k + k * u[0]), sz * (w - k + k * u[1])]);
      }
    }

    return l;
  };

  let y = 0;

  for (let i = 0; i < N; i++) {
    const w = kar(T0, T1, i / N);
    const wn = i < N - 1 ? kar(T0, T1, (i + 1) / N) : T1 - 0.5;
    const h = hh[i];
    const e = 0.5;
    const P = plan(w, 2.6);

    Y.silme(
      K,
      [
        [0, y],
        [-0.14, y + h * 0.42],
        [0.1, y + h * 0.43],
        [0.02, y + h * 0.88],
        [0.13, y + h * 0.89],
        [0.1, y + h],
      ],
      P,
      { col: [0.5, 0.5, 0.5, 0.3] },
    ); // eğimli etek, çıkıntılı kuşak, korniş

    for (let q = 1; q < P.length - 1; q++) {
      const a = [P[0][0] * 1.004, y + h, P[0][1] * 1.004];
      const b = [P[q][0] * 1.004, y + h, P[q][1] * 1.004];
      const c = [P[q + 1][0] * 1.004, y + h, P[q + 1][1] * 1.004];

      Y.dort(K, a, b, c, c, {
        uv: [
          [a[0], a[2]],
          [b[0], b[2]],
          [c[0], c[2]],
          [c[0], c[2]],
        ],
        n: Array(4).fill([0, 1, 0]),
        col: [0.5, 0.5, 0.5, 0.9],
      });
    }

    // Kabartma panolar: her yanda, merdivenin iki tarafında, birer aralıklı
    for (let f = 0; f < 4; f++) {
      Y.al(0, 0, 0, (f * PI) / 2, () => {
        const pan = i < 8 ? 3 : 2;
        const x0 = 5.9;
        const x1 = w - 2.7;
        const g = (x1 - x0) / (pan * 2 - 0.0);

        for (const s of [-1, 1]) {
          for (let q = 0; q < pan; q++) {
            const a = x0 + g * (q * 2 + 0.75);
            const b = a + g * 1.15;
            if (b - a < 0.3) continue;
            const X = [s * a, s * b].sort((m, n) => m - n);
            const col = ton(r, 0.05);
            Y.kutu(K, X[0], y + h * 0.46, w - 0.1, X[1], y + h * 0.86, w + 0.26, {
              yuz: 'xXyYZ',
              col: [col[0], col[1], col[2], 0.15],
            });
          }
        }
      });
    }

    y += h;
  }

  // Merdivenler: 91 basamak, rıht 26,4 cm
  const M = 4.45;
  const B = 1.05;
  const rh = H / 91;

  for (let f = 0; f < 4; f++) {
    Y.al(0, 0, 0, (f * PI) / 2, () => {
      const z1 = T1 + 0.05;

      for (let i = 0; i < 91; i++) {
        const yy = H - i * rh;
        const z = z1 + i * rh;
        const c = ton(r, 0.07);
        c[3] = 0.55;
        Y.dort(K, [-M, yy, z + rh], [M, yy, z + rh], [M, yy, z], [-M, yy, z], { col: c });
        Y.dort(K, [-M, yy - rh, z + rh], [M, yy - rh, z + rh], [M, yy, z + rh], [-M, yy, z + rh], {
          col: [c[0] * 0.93, c[1] * 0.93, c[2] * 0.93, 0.35],
        });
      }

      const zb = z1 + H + 0.9;
      const dis = [
        [z1 - 0.6, H + 0.7],
        [z1 + 0.6, H + 0.7],
        [zb, 0.75],
        [zb, 0],
        [z1 - 0.6, 0],
      ];
      for (const s of [-1, 1]) {
        Y.al(s * (M + B / 2), 0, 0, -PI / 2, () =>
          Y.levha(K, dis, s === -1 && f === 0 ? [] : [], -B / 2, B / 2, { col: [0.5, 0.5, 0.5, 0.45] }),
        );
      }
    });
  }

  // Yılan başları (kuzey merdiveninin dibinde)
  for (const s of [-1, 1]) {
    Y.al(s * (M + B / 2), 0, T1 + H + 0.8, 0, () =>
      Y.heykel(
        K,
        (a, b, c) => {
          const n = fbm(a * 3, b * 3, c * 3, 2) * 0.05;
          let d = S.kutu(a, b, c, [0, 0.75, 0.7], [0.5, 0.6, 1.0], 0.22);
          d = S.kat(d, S.kutu(a, b, c, [0, 1.12, 1.75], [0.46, 0.2, 0.75], 0.16), 0.18);
          d = S.kat(d, S.kutu(a, b, c, [0, 0.24, 1.6], [0.44, 0.2, 0.75], 0.13), 0.15);
          d = S.kat(d, S.top(a, b, c, [0, 1.32, 2.35], 0.2), 0.15);
          for (const e of [-1, 1]) {
            d = S.kat(d, S.top(a, b, c, [e * 0.44, 1.18, 1.05], 0.2), 0.06);
            d = Math.max(d, -S.top(a, b, c, [e * 0.64, 1.18, 1.1], 0.12));
          }
          d = Math.max(d, -S.kutu(a, b, c, [0, 0.66, 2.2], [0.34, 0.2, 0.85], 0.1));
          for (let e = 0; e < 4; e++) {
            d = Math.min(
              d,
              S.kapsul(a, b, c, [-0.3 + e * 0.2, 0.92, 2.35], [-0.3 + e * 0.2, 0.7, 2.38], 0.06, 0.02),
            );
          }
          d = S.kat(d, S.kapsul(a, b, c, [0, 0.5, 1.6], [0, 0.32, 2.75], 0.1, 0.07), 0.05);
          return d + n;
        },
        [-0.9, -0.1, -0.5],
        [0.9, 1.8, 3.0],
        0.055,
      ),
    );
  }

  // Üst tapınak: 13,4 x 15 m, 6 m
  const tw = 6.9;
  const td = 7.6;
  const ty = H;
  const th = 5.9;
  const kal = 1.1;

  const kab = [
    [0.12, 0],
    [0.12, 1.0],
    [0, 1.05],
    [0, 2.75],
    [0.18, 2.8],
    [0.3, 3.1],
    [0.05, 3.2],
    [0.05, 4.7],
    [0.2, 4.75],
    [0.34, 5.1],
    [0.12, 5.2],
    [0.14, 5.55],
    [0.3, th],
  ];

  const cev = [
    [-tw, td],
    [tw, td],
    [tw, -td],
    [-tw, -td],
  ];

  const bosluk = [[[-3.2, 3.2]], [[-0.95, 0.95]], [[-0.95, 0.95]], [[-0.95, 0.95]]];

  Y.al(0, ty, 0, 0, () => {
    for (let f = 0; f < 4; f++) {
      const W = f % 2 ? td : tw;
      const D = f % 2 ? tw : td;

      Y.al(0, 0, 0, (f * PI) / 2, () => {
        const l = bosluk[f];
        Y.levha(
          K,
          dort(-W, 0, W, 3.0),
          l.map(([a, b]) => dort(a, 0.01, b, 2.45)),
          D - kal,
          D,
          { col: [0.53, 0.52, 0.5, 0.2], disYan: false },
        );
        Y.silme(
          K,
          kab.slice(4),
          [
            [-W, D],
            [W, D],
          ],
          { kapali: false, col: [0.53, 0.52, 0.5, 0.15] },
        );
        let x = -W;
        for (const [a, b] of [...l, [W, W]]) {
          if (a - x > 0.2) {
            Y.kutu(K, x, 0, D, a, 1.0, D + 0.14, { yuz: 'xXYZ', col: [0.52, 0.51, 0.5, 0.2] });
          }
          x = b;
        }

        for (const q of [-1, 0, 1]) {
          if (f === 0 && q === 0) {
            /* maske */ Y.kutu(K, -0.8, 3.45, D, 0.8, 4.55, D + 0.3);
            Y.kutu(K, -0.16, 3.6, D + 0.3, 0.16, 4.0, D + 0.75);
            for (const e of [-0.45, 0.45]) {
              Y.kutu(K, e - 0.14, 4.05, D + 0.3, e + 0.14, 4.35, D + 0.42);
            }
            continue;
          }
          Y.kutu(K, q * W * 0.55 - 1.3, 3.5, D, q * W * 0.55 + 1.3, 4.5, D + 0.12, {
            col: [0.52, 0.51, 0.5, 0.2],
          });
        }
      });
    }

    Y.kutu(K, -tw - 0.3, th, -td - 0.3, tw + 0.3, th + 0.02, td + 0.3, {
      yuz: 'Y',
      col: [0.5, 0.5, 0.5, 0.95],
    });
    Y.kutu(K, -tw + kal, 2.9, -td + kal, tw - kal, 2.92, td - kal, { yuz: 'y' });

    // Kuzey girişindeki iki yılan sütun
    for (const s of [-1, 1]) {
      Y.al(s * 1.3, 0, td - 0.55, 0, () => {
        Y.dolan(
          K,
          [
            [0.42, 0],
            [0.42, 2.08],
            [0.5, 2.12],
            [0.5, 2.47],
          ],
          { seg: 20, col: [0.5, 0.5, 0.5, 0.1] },
        );

        Y.kutu(K, -0.36, 0, 0.3, 0.36, 0.62, 1.15);
      });
    }

    Y.grup = 'ic';
    Y.kutu(K, -tw + kal, 0, -td + kal, tw - kal, 0.02, td - kal, { yuz: 'Y' });
    Y.levha(K, dort(-tw + kal, 0, tw - kal, 2.9), [dort(-1.1, 0.01, 1.1, 2.4)], td - 4.4, td - 3.5, {
      disYan: false,
    });

    for (const s of [-1, 1]) {
      Y.dort(
        K,
        ...(s > 0
          ? [
              [1.15, 0, -6],
              [1.15, 0, td - 4.4],
              [1.15, 2.6, td - 4.4],
              [1.15, 2.6, -6],
            ]
          : [
              [-1.15, 0, td - 4.4],
              [-1.15, 0, -6],
              [-1.15, 2.6, -6],
              [-1.15, 2.6, td - 4.4],
            ]),
      );
    }

    Y.dort(K, [-1.15, 2.6, -6], [1.15, 2.6, -6], [1.15, 2.6, td - 4.4], [-1.15, 2.6, td - 4.4]);
    Y.grup = 'yapi';
  });

  // Kuzey merdiveninin batı yanındaki küçük kapı: iç piramide iner. Kapı -x yönüne bakmaz, +x tarafındadır (kuzeye bakarken sol = batı)
  Y.grup = 'yapi';
  Y.al(M + B, 0, 0, 0, () => {
    Y.kutu(K, 0, 0, 28.0, 0.55, 3.1, 28.7);
    Y.kutu(K, 0, 0, 30.0, 0.55, 3.1, 30.7);
    Y.kutu(K, 0, 2.5, 28.0, 0.62, 3.1, 30.7);
  });
  Y.ek.giris = { p: [0, H + 0.02, 1.6], y: [0, 1], w: 2.3, h: 2.6 };
  Y.ek.cikis = { p: [M + B + 0.03, 0.0, 29.35], y: [-1, 0], w: 1.34, h: 2.52 };

  // --- çevre: çim ova, orman, Savaşçılar Tapınağı ---
  Y.grup = 'cevre';
  const zem = (x, z) => fbm(x * 0.02, 0, z * 0.02, 3) * 0.5 * yum(34, 60, Math.max(Math.abs(x), Math.abs(z)));

  {
    const n = 120;
    const f = (q) => {
      const t = (q / n - 0.5) * 2;
      return Math.sign(t) * (Math.abs(t) * 220 + Math.pow(Math.abs(t), 5) * 3800);
    };

    Y.orgu('cim', n, n, (i, j) => {
      const x = f(i);
      const z = -f(j);

      return {
        p: [x, zem(x, z) - 0.04, z],
        c: [
          0.5,
          0.5,
          0.5,
          yum(
            0.2,
            0.75,
            fbm(x * 0.03, 7, z * 0.03, 3) +
              0.42 +
              0.4 * yum(12, 2, Math.abs(x)) * yum(33, 38, z) +
              0.35 * yum(46, 36, Math.max(Math.abs(x), Math.abs(z))),
          ),
        ],
      };
    });
  }

  Y.al(-118, 0, 22, PI / 2, () => {
    let yy = 0;

    for (let i = 0; i < 4; i++) {
      const w = 20 - i * 2.2;
      Y.kesik(K, w + 0.4, w + 0.4, w, w, yy, yy + 1.7, { col: [0.5, 0.5, 0.5, 0.3] });

      Y.silme(
        K,
        [
          [0.1, yy + 1.7],
          [0.28, yy + 1.8],
          [0.28, yy + 2.9],
          [0.1, yy + 3.0],
        ],
        [
          [-w, w],
          [w, w],
          [w, -w],
          [-w, -w],
        ],
      );

      yy += 3.0;
    }

    const w = 13.4;
    Y.kutu(K, -w, yy, -w, w, yy + 0.02, w, { yuz: 'Y' });
    Y.levha(K, dort(-10.5, yy, 10.5, yy + 4.6), [dort(-1.2, yy + 0.01, 1.2, yy + 2.4)], 8.5, 9.4);
    for (const s of [-1, 1]) {
      Y.kutu(K, s * 10 - 0.5, yy, -9, s * 10 + 0.5, yy + 4.2, 9);
    }
    for (let i = 0; i < 44; i++) {
      const h = 12 - i * 0.273;
      const z = 13.4 + i * 0.36;
      Y.kutu(K, -3.6, 0, z, 3.6, h, z + 0.37, { yuz: 'xXYZ', col: ton(r, 0.06) });
    }

    for (let a = 0; a < 15; a++) {
      for (let b = 0; b < 4; b++) {
        Y.kutu(
          K,
          -24 + a * 3.4 - 0.4,
          0,
          32 + b * 3.6 - 0.4,
          -24 + a * 3.4 + 0.4,
          2.7 * (r() < 0.12 ? 0.5 : 1),
          32 + b * 3.6 + 0.4,
          { yuz: 'xXYzZ', col: ton(r, 0.08) },
        );
      }
    }
  });

  const l = [];
  for (let i = 0; i < 5200; i++) {
    const a = r() * PI * 2;
    const d = 128 + Math.pow(r(), 1.6) * 620;
    const x = cos(a) * d * 1.12;
    const z = sin(a) * d;
    if (Math.hypot(x + 118, z - 22) < 48) continue;
    if (z > 0 && Math.abs(x + z * 0.1) < 7 && z < 420) continue;
    l.push(x, zem(x, z) - 0.4, z, 0.75 + r() * 0.7, r() * 6.28);
  }

  for (const [x, z] of [
    [62, 74],
    [-74, 68],
    [88, -20],
    [-70, -84],
    [71, -88],
    [102, 60],
  ]) {
    l.push(x, 0, z, 0.9 + r() * 0.3, r() * 6);
  }

  Y.agac.push({ tur: 'orman', l });

  Y.insan = [
    [9, 0, 52, 2.6],
    [10, 0, 53, -1.2],
    [-16, 0, 49, 0.6],
    [-22, 0, 60, 2],
    [31, 0, 45, -2],
    [32.5, 0, 45.6, 1.4],
    [40, 0, 26, 0.3],
  ];
  return { Y, h: { mn: [-38, -1, -38], mx: [38, 32, 42], h: 1.3, isin: 44 } };
}
