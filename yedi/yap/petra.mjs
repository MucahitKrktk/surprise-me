// Hazne (el-Hazne), Petra. Cephe 24,9 m en, 38,77 m yükseklik. +z: cephenin baktığı yön. y=0: avlu zemini
import { Yapi, sutun, korint, fbm, sirt, yum, kis, kar, S, PI, sin, cos, dort, zar } from './ortak.mjs';

const T = 'petra';

// Entablatür kesiti: [dışarı, yükseklik], h toplam yükseklik
export const saçak = (h, cik) => [
  [0, 0],
  [0, h * 0.16],
  [0.05, h * 0.17],
  [0.05, h * 0.34],
  [0.12, h * 0.36],
  [0.14, h * 0.4],
  [0.03, h * 0.42],
  [0.03, h * 0.68],
  [0.1, h * 0.7],
  [0.16, h * 0.75],
  [cik * 0.55, h * 0.78],
  [cik * 0.62, h * 0.82],
  [cik * 0.95, h * 0.86],
  [cik, h * 0.93],
  [cik, h],
];

// diş sırası
const DIS = (Y, x0, x1, y, z, ad, b) => {
  for (let x = x0; x < x1 - ad * 0.3; x += ad) {
    Y.kutu(T, x, y, z, x + ad * 0.52, y + b, z + b * 1.1, { yuz: 'xXyZ' });
  }
};

// Aşınmış kabartma figür (gerçeğinde de yüzleri silinmiştir)
function figur(Y, x, y, z, h, tohum, tur = 'insan', en = 1) {
  // en: yatay daraltma, eksi değer aynalar
  const s = h / 3;

  Y.al(x, y, z, 0, () =>
    Y.heykel(
      T,
      (a, b, c) => {
        const n = fbm(a * 2.2 + tohum, b * 2.2, c * 2.2, 3) * 0.16;
        a /= s * en;
        b /= s;
        c /= s;
        let d;

        if (tur === 'atli') {
          // atının yanında duran Dioskur
          d = S.elips(a, b, c, [0.28, 1.38, 0], [0.72, 0.56, 0.36]);
          d = S.kat(d, S.kapsul(a, b, c, [0.62, 1.6, 0.05], [0.84, 2.36, 0.1], 0.33, 0.2), 0.2);
          d = S.kat(d, S.kapsul(a, b, c, [0.84, 2.42, 0.12], [1.12, 2.08, 0.2], 0.18, 0.11), 0.1);
          for (const [x, z] of [
            [0.62, 0.16],
            [0.3, 0.02],
          ]) {
            d = S.kat(d, S.kapsul(a, b, c, [x, 1.1, z], [x + 0.08, 0, z], 0.17, 0.1), 0.12);
          }
          let e = S.kapsul(a, b, c, [-0.34, 0.1, 0.3], [-0.34, 1.72, 0.3], 0.27, 0.27);
          e = S.kat(e, S.kapsul(a, b, c, [-0.5, 1.92, 0.28], [-0.16, 1.92, 0.3], 0.17), 0.2);
          e = S.kat(e, S.kapsul(a, b, c, [-0.34, 1.9, 0.3], [-0.33, 2.44, 0.3], 0.12, 0.2), 0.1);
          e = S.kat(e, S.kapsul(a, b, c, [-0.12, 1.88, 0.34], [0.66, 1.82, 0.4], 0.11, 0.08), 0.1);
          e += Math.abs(sin(a * 11 + b)) * 0.025 * yum(1.9, 1, b);
          d = S.kat(d, e, 0.08);
        } else if (tur === 'at') {
          d = S.elips(a, b, c, [0, 1.4, 0.1], [1.05, 0.62, 0.5]);
          d = S.kat(d, S.kapsul(a, b, c, [0.7, 1.6, 0.2], [1.15, 2.5, 0.3], 0.36, 0.24), 0.3);
          d = S.kat(d, S.kapsul(a, b, c, [-0.1, 1.8, 0.35], [0, 2.75, 0.35], 0.34, 0.2), 0.25);
          d = S.kat(d, S.kapsul(a, b, c, [0.5, 1.1, 0.2], [0.75, 0, 0.2], 0.24, 0.13), 0.2);
          d = S.kat(d, S.kapsul(a, b, c, [-0.7, 1.1, 0.2], [-0.8, 0, 0.2], 0.26, 0.14), 0.2);
        } else {
          d = S.kapsul(a, b, c, [0, 0.15, 0], [0, 1.7, 0.05], 0.42, 0.36);
          d = S.kat(d, S.kapsul(a, b, c, [-0.3, 1.95, 0], [0.3, 1.95, 0], 0.27), 0.25);
          d = S.kat(d, S.top(a, b, c, [0.02, 2.58, 0.05], 0.24), 0.18);
          d = S.kat(d, S.kapsul(a, b, c, [0.45, 1.9, 0], [0.75, 1.2, 0.2], 0.16, 0.13), 0.15);
          d = S.kat(d, S.kapsul(a, b, c, [-0.45, 1.9, 0], [-0.62, 2.6, 0.1], 0.16, 0.12), 0.15);
          d += Math.abs(sin(a * 9 + b * 1.2)) * 0.03 * yum(2, 1, b);
        }

        return d * s * Math.min(1, Math.abs(en)) + n * 0.55;
      },
      [-1.6 * s * Math.abs(en) - 0.1, -0.1, -0.9 * s],
      [1.6 * s * Math.abs(en) + 0.1, 3.1 * s, 1.0 * s],
      0.085,
    ),
  );
}

export function kur() {
  const Y = new Yapi('petra', 11);
  const r = zar(5);

  // --- alt kat ---
  const B = 1.25;
  const SH = 12.65;
  const E0 = B + SH;
  const EH = 2.45;
  const E1 = E0 + EH;
  Y.grup = 'yapi';

  for (let i = 0; i < 4; i++) {
    Y.kutu(
      T,
      -12.9 - (3 - i) * 0.42 - (i ? 0 : 0.6),
      0,
      -1,
      12.9 + (3 - i) * 0.42 + (i ? 0 : 0.6),
      0.31 * (i + 1),
      3.5 - i * 0.42 + (3 - i) * 0.12,
      { yuz: 'xXYZ' },
    );
  }

  for (const s of [-1, 1]) {
    const x0 = Math.min(s * 6.15, s * 12.45);
    const x1 = Math.max(s * 6.15, s * 12.45);
    Y.dort(T, [x0, B, 0], [x1, B, 0], [x1, E0, 0], [x0, E0, 0]); // yan bölmeler ve kabartmaları

    figur(Y, s * 8.52, B + 2.5, 0.3, 5.0, s * 9 + 20, 'atli', s * 0.74);
    Y.kutu(T, s * 8.91 - 1.04, B, 0, s * 8.91 + 1.04, B + 2.1, 0.75);
    Y.kutu(T, s * 8.91 - 1.3, B + 2.1, 0, s * 8.91 + 1.3, B + 2.55, 0.95);

    // Portiğin yan duvarı ve süslü yan kapısı
    const x = s * 6.15;

    Y.dort(
      T,
      ...(s > 0
        ? [
            [x, B, -5],
            [x, B, 0],
            [x, E0, 0],
            [x, E0, -5],
          ]
        : [
            [x, B, 0],
            [x, B, -5],
            [x, E0, -5],
            [x, E0, 0],
          ]),
    );

    Y.al(x - s * 0.02, B, -2.5, (-s * PI) / 2, () => {
      Y.levha(T, dort(-1.75, 0, 1.75, 7.6), [dort(-1.05, 0.02, 1.05, 5.6)], 0, 0.35);
      Y.grup = 'ic';
      Y.kutu(T, -1.05, 0, 0.02, 1.05, 5.6, 0.04, { yuz: 'Z' });
      Y.grup = 'yapi';

      Y.silme(
        T,
        [
          [0, 6.3],
          [0.1, 6.5],
          [0.25, 6.6],
          [0.3, 6.9],
        ],
        [
          [-1.9, 0.35],
          [1.9, 0.35],
        ],
        { kapali: false },
      );

      const g = Array.from({ length: 13 }, (_, i) => {
        const a = PI - (PI * i) / 12;
        return [cos(a) * 1.5, 7.6 + sin(a) * 1.3];
      });
      Y.levha(T, g, [], 0, 0.3);
    });
  }

  // Portik arka duvarı, ana kapı ve söveleri
  Y.levha(
    T,
    [
      [-6.15, B],
      [-2.05, B],
      [-2.05, B + 9.1],
      [2.05, B + 9.1],
      [2.05, B],
      [6.15, B],
      [6.15, E0],
      [-6.15, E0],
    ],
    [dort(-0.55, B + 10.7, 0.55, B + 11.7)],
    -7,
    -5,
    { arka: false },
  );

  Y.kutu('karanlik', -0.6, B + 10.6, -6, 0.6, B + 11.8, -5.9, { yuz: 'Z' });
  Y.kutu(T, -6.15, E0 - 0.02, -5, 6.15, E0 + 0.02, 0.4, { yuz: 'y' });

  for (const [e, z] of [
    [0.95, 0.16],
    [0.68, 0.3],
    [0.36, 0.42],
  ]) {
    Y.levha(
      T,
      [
        [-2.05 - e, B],
        [-2.05, B],
        [-2.05, B + 9.1],
        [2.05, B + 9.1],
        [2.05, B],
        [2.05 + e, B],
        [2.05 + e, B + 9.1 + e],
        [-2.05 - e, B + 9.1 + e],
      ],
      [],
      -5,
      -5 + z,
      { arka: false },
    );
  }

  Y.silme(
    T,
    [
      [0, B + 10.1],
      [0.18, B + 10.15],
      [0.45, B + 10.35],
      [0.52, B + 10.55],
      [0, B + 10.6],
    ],
    [
      [-3.2, -5],
      [3.2, -5],
    ],
    { kapali: false },
  );

  for (let i = 0; i < 4; i++) {
    Y.kutu(T, -2.9 - (3 - i) * 0.3, B, -5, 2.9 + (3 - i) * 0.3, B + 0.26 * (i + 1), -4.95 + (4 - i) * 0.38);
  }
  Y.kutu(T, -2.05, B, -7, 2.05, B + 1.04, -5, { yuz: 'Y' });
  Y.kutu(T, -6.15, B - 0.02, -5, 6.15, B, 1, { yuz: 'Y' });

  // Ana oda: 12 x 12 x 12 küp
  Y.grup = 'ic';
  {
    const y = B + 1.04;
    Y.dort(T, [-6, y, -19], [-6, y, -7], [6, y, -7], [6, y, -19]);
    Y.dort(T, [6, y, -7], [-6, y, -7], [-6, y + 12, -7], [6, y + 12, -7]);
    Y.dort(T, [-6, y, -7], [-6, y, -19], [-6, y + 12, -19], [-6, y + 12, -7]);
    Y.dort(T, [6, y, -19], [6, y, -7], [6, y + 12, -7], [6, y + 12, -19]);
    Y.dort(T, [-6, y, -19], [6, y, -19], [6, y + 12, -19], [-6, y + 12, -19]);
    Y.dort(T, [-6, y + 12, -7], [-6, y + 12, -19], [6, y + 12, -19], [6, y + 12, -7]);
  }
  Y.grup = 'yapi';

  for (const x of [-11.1, -6.72, -3.02, 3.02, 6.72, 11.1]) {
    Y.al(x, B, 0.95, 0, () => sutun(Y, T, SH, 0.77, { seg: 30, col: [0.5, 0.5, 0.5, r()] }));
  }
  for (const s of [-1, 1]) {
    for (const [x, z] of [[s * 5.85, -4.85]]) {
      Y.al(x, B, z, 0, () => sutun(Y, T, SH, 0.45, { seg: 16 }));
    }
  }

  // Alt entablatür: ortadaki dörtlü öne çıkar
  const yol = [
    [-12.6, -0.6],
    [-12.6, 1.5],
    [-10.0, 1.5],
    [-10.0, 1.12],
    [-7.75, 1.12],
    [-7.75, 1.72],
    [7.75, 1.72],
    [7.75, 1.12],
    [10.0, 1.12],
    [10.0, 1.5],
    [12.6, 1.5],
    [12.6, -0.6],
  ];

  Y.al(0, E0, 0, 0, () => {
    Y.silme(T, saçak(EH, 0.85), yol, { kapali: false });
    Y.kutu(T, -12.6, 0, -0.6, 12.6, 0.02, 1.5, { yuz: 'y' });
    Y.kutu(T, -7.75, 0, 1.4, 7.75, 0.02, 1.76, { yuz: 'y' });
    DIS(Y, -7.7, 7.7, EH * 0.72, 1.8, 0.3, 0.17);
    DIS(Y, -12.6, -10, EH * 0.72, 1.6, 0.3, 0.17);
    DIS(Y, 10, 12.6, EH * 0.72, 1.6, 0.3, 0.17);
    Y.kutu(T, -7.7, EH * 0.43, 1.7, 7.7, EH * 0.67, 1.78, { yuz: 'Z', col: [0.5, 0.5, 0.5, 1] });
    Y.kutu(T, -13.4, EH, -0.6, 13.4, EH + 0.02, 2.4, { yuz: 'Y' });
  });

  // Alınlık (dört orta sütunun üstünde)
  const alin = (x0, x1, h, y, z0, z1) => {
    const m = (x0 + x1) / 2;
    const w = (x1 - x0) / 2;

    Y.levha(
      T,
      [
        [x0 + 0.4, y],
        [x1 - 0.4, y],
        [m, y + h - 0.25],
      ],
      [],
      z0,
      z1 - 0.75,
    );

    for (const s of [-1, 1]) {
      const e = Math.atan2(h, w);
      const L = Math.hypot(h, w);

      Y.al(m + s * w, y, 0, 0, () => {
        Y.al(
          0,
          0,
          0,
          0,
          () => {
            for (const [a, b, q] of [
              [0, 0.16, 0.4],
              [0.16, 0.34, 0.16],
              [0.34, 0.55, 0],
            ]) {
              const u = [
                [0, a],
                [-s * L, a],
                [-s * L, b],
                [0, b],
              ];
              Y.levha(T, s > 0 ? [u[1], u[0], u[3], u[2]] : u, [], z0, z1 - q);
            }
          },
          1,
          0,
          -s * e,
        );
      });
    }
  };

  alin(-8.6, 8.6, 2.35, E1 - 0.35, -0.5, 2.55);
  figur(Y, 0, E1 + 0.1, 1.75, 1.7, 3);
  for (const s of [-1, 1]) {
    figur(Y, s * 1.9, E1 + 0.1, 1.7, 1.1, 5 + s, 'at');
  }
  // Attika: üst katın kaidesi
  const U0 = 18.55;

  Y.silme(
    T,
    [
      [0, E1 - 0.1],
      [0, U0 - 0.55],
      [0.06, U0 - 0.5],
      [0.25, U0 - 0.3],
      [0.32, U0 - 0.12],
      [0.32, U0],
    ],
    [
      [-11.95, -4.8],
      [-11.95, 1.15],
      [11.95, 1.15],
      [11.95, -4.8],
    ],
    { kapali: false },
  );

  Y.dort(T, [-12.27, U0, 1.47], [12.27, U0, 1.47], [12.27, U0, -4.8], [-12.27, U0, -4.8]);
  for (const s of [-1, 1]) {
    figur(Y, s * 11.2, E1, 1.75, 1.5, 7 + s, 'at');
  }
  figur(Y, 0, U0 - 0.55, 1.5, 1.7, 13);

  // --- üst kat ---
  const UH = 9.2;
  const F0 = U0 + UH;
  const FH = 2.0;
  const F1 = F0 + FH;

  for (const s of [-1, 1]) {
    const a = Math.min(s * 6.35, s * 11.5);
    const b = Math.max(s * 6.35, s * 11.5);
    Y.kutu(T, a, U0, -4.8, b, F0, 0.05, { yuz: 'xXZ' });
    for (const [x, z] of [
      [11.0, 0.55],
      [6.85, 0.55],
      [6.3, -2.9],
    ]) {
      Y.al(s * x, U0, z, 0, () => sutun(Y, T, UH, 0.56, { seg: 26, col: [0.5, 0.5, 0.5, r()] }));
    }
    figur(Y, s * 8.92, U0 + 2.2, 0.35, 4.4, 31 + s * 4);
    Y.kutu(T, s * 8.92 - 1.15, U0, 0, s * 8.92 + 1.15, U0 + 1.75, 0.8);
    Y.kutu(T, s * 8.92 - 1.35, U0 + 1.75, 0, s * 8.92 + 1.35, U0 + 2.15, 0.98);

    const p =
      s < 0
        ? [
            [-11.95, -4.8],
            [-11.95, 1.15],
            [-5.9, 1.15],
            [-5.9, -4.8],
          ]
        : [
            [5.9, -4.8],
            [5.9, 1.15],
            [11.95, 1.15],
            [11.95, -4.8],
          ];

    Y.al(0, F0, 0, 0, () => {
      Y.silme(T, saçak(FH, 0.62), p, { kapali: false });
      Y.kutu(T, p[0][0], 0, -4.8, p[2][0], 0.02, 1.15, { yuz: 'y' });
      DIS(Y, Math.min(p[0][0], p[2][0]), Math.max(p[0][0], p[2][0]), FH * 0.72, 1.23, 0.26, 0.14);
      Y.kutu(T, p[1][0] + 0.1, FH * 0.43, 1.1, p[2][0] - 0.1, FH * 0.67, 1.2, {
        yuz: 'Z',
        col: [0.5, 0.5, 0.5, 1],
      });
      Y.kutu(T, p[1][0] - 0.6, FH, -4.8, p[2][0] + 0.6, FH + 0.02, 1.75, { yuz: 'Y' });
    });

    // Kırık alınlığın yarısı: dışta alçak, içte yüksek
    const x0 = s * 12.55;
    const x1 = s * 5.45;
    const h = 3.5;
    const L = Math.hypot(x1 - x0, h);
    const e = Math.atan2(h, Math.abs(x1 - x0));

    Y.levha(
      T,
      s < 0
        ? [
            [x0 + 0.3, F1],
            [x1, F1],
            [x1, F1 + h - 0.2],
          ]
        : [
            [x1, F1],
            [x0 - 0.3, F1],
            [x1, F1 + h - 0.2],
          ],
      [],
      -4.8,
      1.0,
    );

    Y.al(
      x0,
      F1 - 0.05,
      0,
      0,
      () => {
        for (const [a, b, q] of [
          [0, 0.16, 0.42],
          [0.16, 0.36, 0.18],
          [0.36, 0.6, 0],
        ]) {
          const u = [
            [0, a],
            [-s * L, a],
            [-s * L, b],
            [0, b],
          ];
          Y.levha(T, s > 0 ? [u[1], u[0], u[3], u[2]] : u, [], -4.8, 1.85 - q);
        }
      },
      1,
      0,
      -s * e,
    );

    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16.5;
      Y.kutu(
        T,
        kar(x0, x1, t) - 0.08,
        F1 + h * t - 0.32,
        1.0,
        kar(x0, x1, t) + 0.08,
        F1 + h * t - 0.12,
        1.32,
      );
    }

    figur(Y, x1 + s * 0.75, F1 + h - 0.1, 0.4, 2.3, 41 + s, 'at');
    figur(Y, x0 - s * 0.5, F1 + 0.5, 0.6, 1.5, 47 + s, 'at');

    // Arkadaki iri dikmeler: kaya tavana kadar çıkar
    const P0 = 9.4;
    const P1 = 8.8;
    Y.al(s * 9.2, 0, -3.3, 0, () => {
      Y.kesik(T, 2.5, 1.6, 2.0, 1.4, F1 + 0.6, 45);
    });
  }

  // Üst girinti: arka duvar, çeyrek sütunlar, yan figürler
  Y.dort(T, [-6.4, U0, -4.8], [6.4, U0, -4.8], [6.4, F1, -4.8], [-6.4, F1, -4.8]);

  Y.al(0, F0, 0, 0, () => {
    Y.silme(
      T,
      saçak(FH, 0.5),
      [
        [-6.3, -4.35],
        [6.3, -4.35],
      ],
      { kapali: false },
    );
    Y.kutu(T, -6.3, FH, -4.8, 6.3, FH + 0.02, -3.9, { yuz: 'Y' });
    Y.kutu(T, -6.3, 0, -4.8, 6.3, 0.02, -4.35, { yuz: 'y' });
  });

  for (const s of [-1, 1]) {
    Y.al(s * 5.6, U0, -4.55, 0, () => sutun(Y, T, UH, 0.5, { seg: 16 }));
    Y.al(s * 3.15, U0, -4.55, 0, () => sutun(Y, T, UH, 0.5, { seg: 16 }));
    figur(Y, s * 4.38, U0 + 1.5, -4.4, 3.9, 61 + s, 'insan', 0.56);
    Y.kutu(T, s * 4.38 - 0.5, U0, -4.8, s * 4.38 + 0.5, U0 + 1.55, -3.95);
  }

  // Tolos: altı sütunlu yuvarlak köşk, konik çatı, başlık ve vazo
  Y.al(0, 0, -2.15, 0, () => {
    Y.dolan(
      T,
      [
        [2.15, U0],
        [2.15, F0],
      ],
      { seg: 40 },
    );
    for (const a of [-0.63, 0.63, -1.75, 1.75]) {
      Y.al(sin(a) * 2.9, U0, cos(a) * 2.9, 0, () => sutun(Y, T, UH, 0.55, { seg: 26 }));
    }
    Y.dolan(T, [[2.0, F0], ...saçak(FH, 0.6).map(([a, b]) => [3.4 + a, F0 + b])], { seg: 64, esik: 20 });
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * PI * 2;
      Y.al(sin(a) * 3.58, F0 + FH * 0.72, cos(a) * 3.58, a, () => Y.kutu(T, -0.08, 0, 0, 0.08, 0.15, 0.14));
    }

    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * PI * 2;

      Y.al(sin(a) * 3.95, F1, cos(a) * 3.95, a, () =>
        Y.levha(
          T,
          [
            [-0.2, 0],
            [0.2, 0],
            [0.24, 0.2],
            [0, 0.42],
            [-0.24, 0.2],
          ],
          [],
          -0.1,
          0.06,
        ),
      );
    }

    // urna
    const ct = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      ct.push([kar(3.95, 0.72, Math.pow(t, 0.8)), F1 + 0.02 + 3.0 * Math.pow(t, 1.35)]);
    }
    Y.dolan(T, ct, { seg: 48 });

    Y.al(0, F1 + 3.0, 0, PI / 4, () => {
      Y.dolan(
        T,
        [
          [0.78, 0],
          [0.74, 0.2],
          [0.62, 0.3],
        ],
        { seg: 24 },
      );
      korint(Y, T, 0.62, 1.95, {});
    });

    Y.dolan(
      T,
      [
        [0.5, F1 + 4.95],
        [0.62, F1 + 5.0],
        [0.6, F1 + 5.15],
        [0.34, F1 + 5.3],
        [0.4, F1 + 5.5],
        [0.95, F1 + 6.0],
        [1.22, F1 + 6.6],
        [1.24, F1 + 7.05],
        [1.05, F1 + 7.45],
        [0.72, F1 + 7.65],
        [0.78, F1 + 7.8],
        [0.74, F1 + 7.95],
        [0.5, F1 + 8.15],
        [0.46, F1 + 8.5],
        [0.28, F1 + 8.8],
        [0, F1 + 9.0],
      ],
      { seg: 30, esik: 50 },
    );

    figur(Y, 0, U0 + 1.45, 2.35, 4.6, 71, 'insan', 0.72);
    Y.kutu(T, -0.8, U0, 1.9, 0.8, U0 + 1.5, 3.0);
  });

  // --- kaya ---
  Y.grup = 'cevre';
  const kabar = (x, y, z) => {
    const k =
      fbm(x * 0.045, y * 0.05, z * 0.045 + 3, 4) * 5.2 + sirt(x * 0.03 + 4, y * 0.11, z * 0.03, 3) * 1.5;
    const kat = gur2(y);
    return k + kat + fbm(x * 0.32, y * 0.45, z * 0.32, 3) * 0.75;
  };
  const gur2 = (y) => fbm(1.7, y * 0.42, 9.2, 3) * 1.1;

  const RX = 14.7;
  const RT = 44.5;

  const yuz = (x, y) => {
    const k = Math.max(0, Math.abs(x) - RX);
    const a = yum(0, 7, k + Math.max(0, y - RT));
    return (
      2.6 +
      yum(18, 60, y) * 2.5 +
      kabar(x, y, 0) * (0.2 + 0.8 * yum(0, 30, k + Math.max(0, y - RT))) -
      yum(48, 82, y) * 12
    );
  };

  const duz = [0.5, 0.5, 0.5, 0.5];
  for (const s of [-1, 1]) {
    Y.orgu(T, 90, 150, (i, j) => {
      const u = i / 90;
      const x = s < 0 ? -RX - (1 - u) * (1 - u) * 60 - (1 - u) * 6 : RX + u * u * 60 + u * 6;
      const y = j * 0.56;
      return [x, y - 0.5, yuz(x, y)];
    });
  }
  // girintinin üstü
  Y.orgu(T, 60, 70, (i, j) => {
    const x = -RX + (2 * RX * i) / 60;
    const t = j / 70;
    const k = 1.2 * Math.sin((PI * i) / 60) + fbm(x * 0.3, 5, 1, 2) * 0.9 * sin((PI * i) / 60);
    return [x, RT + k + t * 40, yuz(x, RT + t * 40) * yum(-0.02, 0.03, t + 0.01) + 0];
  });

  for (const s of [-1, 1]) {
    Y.orgu(
      T,
      24,
      90,
      (i, j) => {
        const z = -4.8 + (i / 24) * (4.8 + yuz(s * RX, (j / 90) * (RT + 0.2)));
        const y = -0.5 + (j / 90) * (RT + 0.7);
        return [s * (RX + fbm(3, y * 0.3, z * 0.4, 3) * 0.35 * (i > 0 && i < 24 ? 1 : 0)), y, z];
      },
      { ters: s < 0 },
    ); // yan duvar

    Y.orgu(
      T,
      8,
      40,
      (i, j) => {
        const x = s * (12.2 + (2.6 * i) / 8);
        const y = -0.2 + (j / 40) * 18.8;
        return [x, y, -0.05 + fbm(x, y * 0.5, 1, 3) * 0.18];
      },
      { ters: s < 0 },
    );

    Y.orgu(
      T,
      8,
      60,
      (i, j) => {
        const x = s * (11.4 + (3.4 * i) / 8);
        const y = 18.4 + (j / 60) * 27;
        return [x, y, -4.0 + fbm(x, y * 0.5, 1, 3) * 0.3];
      },
      { ters: s < 0 },
    );

    Y.kutu(T, Math.min(s * 11.9, s * 14.8), 18.4, -5, Math.max(s * 11.9, s * 14.8), 18.55, 0.1, { yuz: 'Y' });

    for (const k of [0, 1]) {
      for (let i = 0; i < 26; i++) {
        const y = 15 + i * 1.02 + r() * 0.2;
        const z = 0.4 + k * 1.15 + r() * 0.12;
        const x = s * (RX - 0.4);

        Y.dort(
          'karanlik',
          ...(s < 0
            ? [
                [x, y, z + 0.32],
                [x, y, z],
                [x, y + 0.3, z],
                [x, y + 0.3, z + 0.32],
              ]
            : [
                [x, y, z],
                [x, y, z + 0.32],
                [x, y + 0.3, z + 0.32],
                [x, y + 0.3, z],
              ]),
        );
      }
    }
  }

  // tavan
  Y.orgu(T, 40, 50, (i, j) => {
    const x = -14.7 + (29.4 * i) / 40;
    const y = 28 + (j / 50) * 18.5;
    return [x, y, -4.85 + fbm(x * 0.3, y * 0.4, 2, 3) * 0.35];
  });

  Y.orgu(
    T,
    40,
    16,
    (i, j) => {
      const x = -RX + (2 * RX * i) / 40;
      const t = j / 16;
      const k = 1.2 * Math.sin((PI * i) / 40) + fbm(x * 0.3, 5, 1, 2) * 0.9 * sin((PI * i) / 40);
      return [
        x,
        RT + k + fbm(x * 0.4, t * 4, 7, 3) * 0.7 * sin(PI * t) + (1 - t) * 0.6,
        -4.9 + t * (4.9 + yuz(x, RT)),
      ];
    },
    { ters: true },
  );

  // Es-Sik: dar kanyon ve avlu duvarları
  const orta = [
    [2.2, 31],
    [0.6, 40],
    [2.5, 50],
    [9, 60],
    [14, 71],
    [12, 84],
    [4, 95],
    [2, 108],
    [9, 122],
    [18, 136],
  ];

  const gen = [2.6, 1.9, 1.7, 2.3, 1.8, 2.5, 1.7, 2.1, 2.4, 2.4];

  const cr = (l, t) => {
    const i = Math.min(l.length - 2, Math.floor(t));
    const f = t - i;
    const a = l[Math.max(0, i - 1)];
    const b = l[i];
    const c = l[i + 1];
    const d = l[Math.min(l.length - 1, i + 2)];
    return b.map(
      (_, k) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * f +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
    );
  };

  Y.ek.sik = orta;

  for (const s of [-1, 1]) {
    const plan = [];

    const kose =
      s < 0
        ? [
            [-41, -2],
            [-43, 12],
            [-36, 25],
            [-20, 31],
            [-8, 31.5],
          ]
        : [
            [45, -2],
            [47, 14],
            [38, 27],
            [22, 31.5],
            [12, 32],
          ];

    for (let i = 0; i < (kose.length - 1) * 22; i++) {
      plan.push([...cr(kose, i / 22), 1]);
    }
    const n = (orta.length - 1) * 22;

    for (let i = 0; i <= n; i++) {
      const t = i / 22;
      const p = cr(orta, t);
      const q = cr(orta, Math.min(orta.length - 1.001, t + 0.02));
      const o = cr(orta, Math.max(0, t - 0.02));
      const dx = q[0] - o[0];
      const dz = q[1] - o[1];
      const l = Math.hypot(dx, dz);
      const w =
        cr(
          gen.map((g) => [g]),
          t,
        )[0] * yum(-0.6, 0.8, t);
      plan.push([p[0] + ((s * dz) / l) * w * 1, p[1] - ((s * dx) / l) * w * 1, 1 - yum(0, 0.6, t)]);
    }

    const m = plan.length - 1;
    const H = 86;

    Y.orgu(
      T,
      m,
      H + 8,
      (i, j) => {
        const p = plan[i];
        const a = plan[Math.max(0, i - 1)];
        const b = plan[Math.min(m, i + 1)];
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const l = Math.hypot(dx, dz) || 1;
        const nx = (-dz / l) * s * -1;
        const nz = (dx / l) * s * -1;
        const tepe = kar(52, s < 0 ? 33 : 25, p[2]) + fbm(p[0] * 0.05, 3, p[1] * 0.05, 3) * 10;
        const y = (Math.min(j, H) / H) * tepe;
        const dis = Math.max(0, j - H) * (p[2] > 0.5 ? 6 : 0.55);
        const ac =
          p[2] > 0.5
            ? kabar(p[0], y, p[1]) * 0.9 + yum(10, 40, y) * 2
            : (fbm(p[0] * 0.09, y * 0.07, p[1] * 0.09, 3) * 2.3 +
                fbm(p[0] * 0.4, y * 0.6, p[1] * 0.4, 3) * 0.5 +
                gur2(y) * 0.35) *
                yum(0, 5, y) +
              yum(0, 34, y) * -0.35 +
              yum(26, 52, y) * 2.2;
        const d = (p[2] > 0.5 ? Math.max(ac, -1.6) : Math.max(ac, -0.75)) + dis;
        return [p[0] + nx * d, y - 0.4 + Math.max(0, j - H) * 0.8, p[1] + nz * d];
      },
      { ters: s < 0 },
    );
  }

  const zem = (x, z) => fbm(x * 0.12, 0, z * 0.12, 4) * 0.35 + yum(5, 30, Math.abs(x)) * 0.8 - 0.05;
  Y.ek.zemin = 0;
  Y.orgu('kum', 100, 140, (i, j) => {
    const x = -52 + i * 1.06;
    const z = 146 - j * 1.06;
    return [x, zem(x, z) * yum(1.5, 6, z), z];
  });

  for (let i = 0; i < 70; i++) {
    const s = r() < 0.5 ? -1 : 1;
    const x = s * (15 + r() * 24);
    const z = 4 + r() * 22;
    const b = 0.15 + r() * r() * 1.1;
    tas(Y, T, x, zem(x, z), z, b, i);
  }
  Y.insan = [
    [-4.2, 0.02, 9.5, 0.4],
    [-3.4, 0.02, 9.9, -2.2],
    [7.5, 0.02, 6.2, 2.6],
    [-1.5, 1.26, 1.5, 3.1],
    [12.5, 0.1, 13, -1.2],
  ];
  Y.ek.cikis = { p: [0, B + 1.04, -6.95], y: [0, -1], w: 4.2, h: 8.2 };
  return { Y, h: { mn: [-46, -1, -25], mx: [48, 50, 138], h: 1.5, isin: 44 } };
}

export function tas(Y, mat, x, y, z, b, t) {
  const rr = zar(t * 77 + 5);
  const nu = 8;
  const nv = 6;
  const ex = 0.7 + rr() * 0.6;
  const ey = 0.5 + rr() * 0.4;
  const a0 = rr() * 6;
  Y.orgu(mat, nu, nv, (i, j) => {
    const a = a0 + (i / nu) * PI * 2;
    const e = -PI / 2 + (PI * j) / nv;
    const d = [cos(e) * cos(a), sin(e), -cos(e) * sin(a)];
    const k = i === nu ? 0 : i;
    const q = 1 + fbm(d[0] * 1.3 + t * 3.1, d[1] * 1.3, d[2] * 1.3, 2) * 0.7;
    return [x + d[0] * b * q * ex, y + b * 0.2 + d[1] * b * q * ey, z + d[2] * b * q];
  });
}
