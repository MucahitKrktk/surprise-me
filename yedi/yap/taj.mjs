// Tac Mahal. +z güney (bahçe). Kaide 95,4 m kare, gövde 57 m, tepe 73 m, minareler 41,6 m. y=0 bahçe düzeyi
import { Yapi, fbm, yum, kis, kar, PI, sin, cos, dort, babur, zar, ton, bir } from './ortak.mjs';

export const P = 6.6;
const M = 'mermer';
const KT = 'kumtasi';
const SY = 'siyah';
const B2 = 28.5;
const C2 = 21.3;
const CAT = P + 22.9;

// Çizgi boyunca şerit: pts yolu, d0..d1 dışarı, z yüzünde; uv yol boyunca
export function serit(Y, mat, pts, d0, d1, z0, z1, o = {}) {
  const n = pts.length;
  const kap = !!o.kapali;
  const S = kap ? n : n - 1;
  const yn = [];
  for (let i = 0; i < S; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    yn.push(bir([b[0] - a[0], b[1] - a[1], 0]));
  }

  const G = pts.map((_, i) => {
    const p = kap || i > 0 ? yn[(i - 1 + S) % S] : yn[0];
    const q = kap || i < S ? yn[i % S] : yn[S - 1];
    const a = [-p[1] - q[1], p[0] + q[0]];
    const g = 2 / Math.max(0.35, a[0] ** 2 + a[1] ** 2);
    return [a[0] * g, a[1] * g];
  });
  let t = 0;
  const at = (i, d, z) => [pts[i][0] + G[i][0] * d, pts[i][1] + G[i][1] * d, z];

  for (let i = 0; i < S; i++) {
    const j = (i + 1) % n;
    const l = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]);
    const e = d1 - d0;
    const uv = [
      [t, 0],
      [t + l, 0],
      [t + l, e],
      [t, e],
    ].map(([a, b]) => (o.uv ? o.uv(a, b, e) : [a, b]));
    Y.dort(mat, at(i, d0, z1), at(j, d0, z1), at(j, d1, z1), at(i, d1, z1), { uv, col: o.col });
    if (z1 > z0 && o.yan !== false) {
      Y.dort(o.yanMat ?? mat, at(j, d0, z1), at(i, d0, z1), at(i, d0, z0), at(j, d0, z0), { col: o.col });
      Y.dort(o.yanMat ?? mat, at(i, d1, z1), at(j, d1, z1), at(j, d1, z0), at(i, d1, z0), { col: o.col });
    }
    t += l;
  }

  return t;
}

// Kemerli derin girinti: öne sivri kemer, geriye daralan yarım sekizgen, arka duvarda kapı ve kafes
export function nis(Y, cx, y, w, h, der, o = {}) {
  const mat = o.mat ?? M;
  const s = o.s ?? 9;
  const A = babur(cx, y, w, h, s);
  const oy = o.on ?? 0.5;
  const k = o.k ?? 0.56;
  const B = A.map(([a, b]) => [cx + (a - cx) * k, y + (b - y) * (o.ky ?? 0.8)]);
  const n = A.length;
  const c = o.col;

  const bag = (L0, z0, L1, z1, cc) => {
    for (let i = 0; i < n - 1; i++) {
      Y.dort(
        mat,
        [L0[i][0], L0[i][1], z0],
        [L0[i][0], L0[i][1], z1].map((q, j) => (j < 2 ? L1[i][j] : q)),
        [L1[i + 1][0], L1[i + 1][1], z1],
        [L0[i + 1][0], L0[i + 1][1], z0],
        { col: cc },
      );
    }
  };

  bag(A, 0, A, -oy, c);
  bag(A, -oy, B, -der, c);
  Y.dort(mat, [A[0][0], y, 0], [A[n - 1][0], y, 0], [B[n - 1][0], y, -der], [B[0][0], y, -der], { col: c });

  // kaburga: girintide kemer boyunca ince çıta
  for (let i = 2; i < n - 2; i += 2) {
    const a = A[i];
    const b = B[i];
    if (a[1] < y + h * 0.55) continue;
    const e = 0.05;
    Y.dort(
      mat,
      [a[0] - e, a[1], -oy + 0.02],
      [b[0] - e, b[1], -der + 0.02],
      [b[0] + e, b[1], -der + 0.02],
      [a[0] + e, a[1], -oy + 0.02],
      { col: [0.44, 0.44, 0.44, 0.5] },
    );
  }

  const kap = o.kapi;
  const dl = kap ? [dort(cx - kap[0] / 2, y + 0.01, cx + kap[0] / 2, y + kap[1])] : [];
  Y.levha(mat, B, dl, -der - 0.3, -der, { arka: false, yan: !!kap, disYan: false, col: c });

  // arka duvar süsü: çerçeveli kafesli pencere(ler)
  const bw = w * k;
  if (o.kafes !== false) {
    const ty = kap ? y + kap[1] + h * 0.05 : y + h * 0.08;
    const ky = y + h * 0.8 * (kap ? 0.86 : 0.7);
    const g = bw * (kap ? 0.5 : 0.62);
    const J = babur(cx, ty, g, ky - ty, 6);
    Y.levha('kafes', J, [], -der, -der + 0.03, { arka: false, yan: false, uv: (a, b) => [a - cx, b - ty] });
    serit(Y, mat, J, 0, bw * 0.05, -der, -der + 0.12, { col: c });
  }
  return { A, B };
}

// Bir çerçeve gözü: dikdörtgen içinde kemer; üst köşelerde kakma
export function goz(Y, cx, y0, y1, W, w, ay, h, der, o = {}) {
  const mat = o.mat ?? M;
  const m = o.m ?? w * 0.05;
  const A = babur(cx, ay, w, h, o.s ?? 9);
  const yk = ay + h * 0.42;
  const u1 = cx - w / 2 - m;
  const u2 = cx + w / 2 + m;
  const tp = ay + h + m * 1.2;
  const hw = w / 2 + m;

  Y.levha(mat, dort(cx - W / 2, y0, cx + W / 2, y1), [dort(u1, ay, u2, tp)], -0.4, 0, {
    arka: false,
    yan: false,
    col: o.col,
  });
  Y.dort(mat, [u1, ay, 0], [u2, ay, 0], [u2, ay, -0.06], [u1, ay, -0.06], { col: o.col });

  Y.al(0, 0, -0.06, 0, () => {
    Y.levha(o.kakma ?? 'kakma', dort(u1, ay, u2, tp), [A], -0.3, 0, {
      arka: false,
      yan: false,
      col: o.col,
      uv: (a, b) => [(Math.abs(a - cx) / hw) * 100, ((b - (tp - hw * 1.12)) / (hw * 1.12)) * 100],
    });

    nis(Y, cx, ay, w, h, der, { ...o, mat });
    serit(Y, mat, A, -0.02, w * 0.014 + 0.03, 0, 0.1, { col: [0.53, 0.53, 0.52, 0.5] });
    serit(Y, SY, A, w * 0.014 + 0.04, w * 0.014 + 0.04 + 0.035 + w * 0.003, 0, 0.012, { yan: false });
  });

  for (const s of [-1, 1]) {
    Y.dort(
      mat,
      ...(s < 0
        ? [
            [u1, ay, 0],
            [u1, ay, -0.06],
            [u1, tp, -0.06],
            [u1, tp, 0],
          ]
        : [
            [u2, ay, -0.06],
            [u2, ay, 0],
            [u2, tp, 0],
            [u2, tp, -0.06],
          ]),
      { col: o.col },
    );
  }

  void yk;

  if (o.cizgi !== false) {
    const e = Math.min(0.32, (W / 2 - hw) * 0.42);
    const q = [
      [cx - W / 2 + e, y0 + e],
      [cx - W / 2 + e, y1 - e],
      [cx + W / 2 - e, y1 - e],
      [cx + W / 2 - e, y0 + e],
    ];
    serit(Y, o.cizgiMat ?? SY, q, -0.045, 0.045, 0, 0.012, { kapali: true, yan: false });
    const q2 = q.map(([a, b]) => [
      cx + (a - cx) * (1 - 0.28 / (W / 2)),
      (b - (y0 + y1) / 2) * (1 - 0.28 / ((y1 - y0) / 2)) + (y0 + y1) / 2,
    ]);
    serit(Y, o.cizgiMat ?? SY, q2, -0.02, 0.02, 0, 0.012, { kapali: true, yan: false });
  }
}

// Küçük köşk: sekiz sütun, dilimli kemerler, geniş saçak, soğan kubbe
export function kosk(Y, r, h, o = {}) {
  const mat = o.mat ?? M;
  const dm = o.dm ?? M;
  const c = o.col;
  const n = 8;
  const ap = r * cos(PI / n);
  const yan = r * sin(PI / n);
  Y.dolan(
    mat,
    [
      [r * 1.1, 0],
      [r * 1.1, h * 0.06],
      [r * 1.02, h * 0.07],
    ],
    { seg: 8, esik: 5, col: c },
  );

  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2;

    Y.al(sin(a) * r * 0.97, 0, cos(a) * r * 0.97, a, () =>
      Y.dolan(
        mat,
        [
          [r * 0.095, h * 0.06],
          [r * 0.095, h * 0.13],
          [r * 0.06, h * 0.15],
          [r * 0.055, h * 0.62],
          [r * 0.09, h * 0.68],
        ],
        { seg: 7, col: c },
      ),
    );

    const b = a + PI / n;

    Y.al(sin(b) * ap * 0.97, 0, cos(b) * ap * 0.97, b, () => {
      const w = yan * 0.97;
      const q = babur(0, h * 0.58, w * 1.66, h * 0.3, 5);

      Y.levha(
        mat,
        [
          [-w, h * 0.6],
          q[0].map((v, j) => (j ? h * 0.6 : v)),
          ...q.slice(1, -1),
          q[q.length - 1].map((v, j) => (j ? h * 0.6 : v)),
          [w, h * 0.6],
          [w, h],
          [-w, h],
        ],
        [],
        -r * 0.05,
        r * 0.05,
        { col: c },
      );
    });
  }

  Y.dolan(
    mat,
    [
      [r * 0.98, h * 0.93],
      [r * 1.42, h * 0.9],
      [r * 1.44, h * 0.93],
      [r * 1.0, h * 1.02],
      [r * 1.0, h * 1.16],
      [r * 1.05, h * 1.18],
    ],
    { seg: 8, esik: 5, col: c },
  );

  Y.dolan(
    dm,
    [
      [r * 0.92, h * 1.18],
      [r * 0.99, h * 1.28],
      [r * 1.02, h * 1.42],
      [r * 0.97, h * 1.58],
      [r * 0.82, h * 1.76],
      [r * 0.58, h * 1.92],
      [r * 0.3, h * 2.03],
      [r * 0.12, h * 2.1],
      [r * 0.05, h * 2.16],
    ],
    { seg: 24, esik: 50, col: o.dc ?? c },
  );

  tepelik(Y, h * 2.1, r * 0.34, o.tep ?? 'altin');
}

export function tepelik(Y, y, s, mat = 'altin') {
  Y.dolan(
    mat,
    [
      [s * 0.22, y],
      [s * 0.12, y + s * 0.25],
      [s * 0.34, y + s * 0.6],
      [s * 0.36, y + s * 0.85],
      [s * 0.08, y + s * 1.2],
      [s * 0.08, y + s * 1.4],
      [s * 0.24, y + s * 1.65],
      [s * 0.06, y + s * 2.0],
      [s * 0.05, y + s * 2.4],
      [s * 0.13, y + s * 2.55],
      [0, y + s * 3.4],
    ],
    { seg: 10, esik: 60 },
  );
}

const mazgal = (Y, mat, x0, x1, y, h, z) => {
  const n = Math.max(1, Math.round((x1 - x0) / (h * 0.9)));
  const g = (x1 - x0) / n;

  for (let i = 0; i < n; i++) {
    const a = x0 + g * i;

    Y.levha(
      mat,
      [
        [a + g * 0.06, y],
        [a + g * 0.94, y],
        [a + g * 0.94, y + h * 0.45],
        [a + g * 0.72, y + h * 0.62],
        [a + g * 0.5, y + h],
        [a + g * 0.28, y + h * 0.62],
        [a + g * 0.06, y + h * 0.45],
      ],
      [],
      z - 0.14,
      z + 0.02,
    );
  }
};

const kubbe = (r, y0, y1, R0) => {
  // R0: kasnak yarıçapı; şişkin gövde, sivri tepe
  const L = [
    [0, R0 / r],
    [0.05, 0.955],
    [0.12, 0.985],
    [0.21, 1],
    [0.32, 0.985],
    [0.44, 0.925],
    [0.55, 0.83],
    [0.65, 0.71],
    [0.74, 0.575],
    [0.82, 0.43],
    [0.885, 0.295],
    [0.935, 0.18],
    [0.97, 0.1],
    [1, 0.055],
  ];

  const o = [];

  for (let i = 0; i <= 44; i++) {
    const t = i / 44;
    let k = 0;
    while (k < L.length - 2 && L[k + 1][0] < t) {
      k++;
    }
    const [a, b] = [L[k], L[k + 1]];
    const [p, q] = [L[Math.max(0, k - 1)], L[Math.min(L.length - 1, k + 2)]];
    const f = (t - a[0]) / (b[0] - a[0]);
    const m0 = ((b[1] - p[1]) / (b[0] - p[0] || 1)) * (b[0] - a[0]);
    const m1 = ((q[1] - a[1]) / (q[0] - a[0] || 1)) * (b[0] - a[0]);
    const f2 = f * f;
    const f3 = f2 * f;
    o.push([
      r *
        ((2 * f3 - 3 * f2 + 1) * a[1] + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * b[1] + (f3 - f2) * m1),
      kar(y0, y1, t),
    ]);
  }

  return o;
};

export function kur() {
  const Y = new Yapi('taj', 31);
  const r = zar(77);
  Y.grup = 'yapi';

  // --- gövde ---
  const kule = (x, z, y0, y1, R = 0.46) =>
    Y.al(x, 0, z, 0, () => {
      Y.dolan(
        M,
        [
          [R * 1.35, y0],
          [R * 1.35, y0 + 0.9],
          [R, y0 + 1.1],
        ],
        { seg: 8, esik: 5 },
      );
      Y.dolan(
        'zikzak',
        [
          [R, y0 + 1.1],
          [R, y1],
        ],
        { seg: 12, esik: 40 },
      );

      Y.dolan(
        M,
        [
          [R, y1],
          [R * 1.5, y1 + 0.25],
          [R * 1.5, y1 + 0.5],
          [R * 0.8, y1 + 0.7],
          [R * 0.9, y1 + 1.6],
          [R * 1.35, y1 + 2.2],
          [R * 1.5, y1 + 2.6],
          [R * 1.1, y1 + 3.1],
          [R * 0.4, y1 + 3.5],
        ],
        { seg: 12, esik: 50 },
      );

      tepelik(Y, y1 + 3.4, 0.55);
    });

  const yanGoz = (cx, W) => {
    goz(Y, cx, P + 1.0, P + 11.1, W, 5.4, P + 1.25, 8.3, 3.3);
    goz(Y, cx, P + 11.6, P + 21.4, W, 5.4, P + 12.3, 8.3, 3.3);
    Y.dort(
      M,
      [cx - W / 2, P + 11.1, 0],
      [cx + W / 2, P + 11.1, 0],
      [cx + W / 2, P + 11.6, 0],
      [cx - W / 2, P + 11.6, 0],
    ); // dip: çiçekli kabartma kuşak
    Y.kutu('cicek', cx - W / 2, P, -0.2, cx + W / 2, P + 1.0, 0.1, { yuz: 'xXYZ' });
  };

  const korkuluk = (x0, x1, y, z) => {
    Y.silme(
      M,
      [
        [0, y],
        [0.14, y + 0.1],
        [0.14, y + 0.3],
        [0.04, y + 0.4],
        [0.04, y + 1.0],
        [0.18, y + 1.15],
        [0.18, y + 1.35],
        [0, y + 1.5],
      ],
      [
        [x0, z],
        [x1, z],
      ],
      { kapali: false },
    );

    Y.kutu('cicek', x0, y + 0.42, z, x1, y + 0.98, z + 0.055, { yuz: 'Z' });
    Y.dort(M, [x0, y + 1.5, z], [x1, y + 1.5, z], [x1, y + 1.5, z - 0.8], [x0, y + 1.5, z - 0.8]);
    Y.dort(M, [x1, y, z - 0.8], [x0, y, z - 0.8], [x0, y + 1.5, z - 0.8], [x1, y + 1.5, z - 0.8]);
  };

  for (let f = 0; f < 4; f++) {
    Y.al(0, 0, 0, (f * PI) / 2, () => {
      for (const s of [-1, 1]) {
        Y.al(0, 0, B2, 0, () => {
          yanGoz(s * 15.9, 10.8);
          korkuluk(s > 0 ? 10.5 : -21.3, s > 0 ? 21.3 : -10.5, P + 21.4, 0);
        });
      }
      // Büyük taçkapı
      const Z = B2 + 0.9;
      const W = 10.5;
      const H = 28;
      const aw = 13.5;
      const ah = 20.4;
      const u = 7.35;
      const uy = P + 21.6;

      Y.al(0, 0, Z, 0, () => {
        const ko = f === 0;
        goz(Y, 0, P + 0.55, uy, u * 2, aw, P + 0.62, ah, 6.2, {
          cizgi: false,
          m: 0.42,
          s: 14,
          on: 0.9,
          k: 0.58,
          ky: 0.82,
          kapi: ko ? [2.7, 5.4] : null,
        });
        Y.kutu(M, -u, P, -1, u, P + 0.55, 0);

        // yazı kuşağı: sağ alttan yukarı, üstten sola, sol alttan aşağı
        const yol = [
          [u + 0.12, P + 1.0],
          [u + 0.12, uy + 0.12],
          [-u - 0.12, uy + 0.12],
          [-u - 0.12, P + 1.0],
        ];
        const L = 2 * (uy + 0.12 - P - 1.0) + 2 * u + 0.24;

        serit(
          Y,
          'hat',
          yol.map(([a, b]) => [a, b]),
          -1.3,
          0,
          0,
          0.0,
          { yan: false, uv: (a, b, e) => [(a / L) * 400, (1 - b / e) * 100] },
        );

        const ic = [
          [u, P + 0.55],
          [u, uy],
          [-u, uy],
          [-u, P + 0.55],
        ];
        void ic;

        const cer = (a, b, z) =>
          serit(
            Y,
            M,
            [
              [u + a, P + 0.55],
              [u + a, uy + a],
              [-u - a, uy + a],
              [-u - a, P + 0.55],
            ],
            a - b,
            0,
            0,
            z,
            {},
          );

        cer(0.12, 0.0, 0.08);
        cer(1.62, 1.42, 0.08);

        for (const a of [0.1, 1.44, 1.72]) {
          serit(
            Y,
            SY,
            [
              [u + a, P + 1.0],
              [u + a, uy + a],
              [-u - a, uy + a],
              [-u - a, P + 1.0],
            ],
            -0.03,
            0.03,
            0,
            a === 1.72 ? 0.1 : 0.04,
            { yan: false },
          );
        }

        for (const s of [-1, 1]) {
          const a = s > 0 ? u + 1.62 : -W;
          const b = s > 0 ? W : -u - 1.62;
          Y.dort(M, [a, P + 0.55, 0], [b, P + 0.55, 0], [b, P + H - 1.5, 0], [a, P + H - 1.5, 0]);
        }
        Y.kutu('cicek', -W, P, -1, -u, P + 1.0, 0.12, { yuz: 'xXYZ' });
        Y.kutu('cicek', u, P, -1, W, P + 1.0, 0.12, { yuz: 'xXYZ' });

        Y.dort(
          M,
          [-u - 1.7, uy + 1.62, 0],
          [u + 1.7, uy + 1.62, 0],
          [u + 1.7, P + H - 1.5, 0],
          [-u - 1.7, P + H - 1.5, 0],
        );
        Y.levha('kakma2', dort(-u - 0.9, uy + 2.05, u + 0.9, P + H - 1.95), [], -0.02, 0.02, {
          arka: false,
          yan: false,
        });
        korkuluk(-W, W, P + H - 1.5, 0);
        mazgal(Y, M, -W, W, P + H, 0.75, -0.05);

        for (const s of [-1, 1]) {
          Y.dort(
            M,
            ...(s > 0
              ? [
                  [W, P, 0],
                  [W, P, -0.95],
                  [W, CAT, -0.95],
                  [W, CAT, 0],
                ]
              : [
                  [-W, P, -0.95],
                  [-W, P, 0],
                  [-W, CAT, 0],
                  [-W, CAT, -0.95],
                ]),
          );

          Y.dort(
            M,
            ...(s > 0
              ? [
                  [W, CAT - 1, 0],
                  [W, CAT - 1, -6],
                  [W, P + H, -6],
                  [W, P + H, 0],
                ]
              : [
                  [-W, CAT - 1, -6],
                  [-W, CAT - 1, 0],
                  [-W, P + H, 0],
                  [-W, P + H, -6],
                ]),
          );
        }

        Y.dort(M, [-W, P + H, 0], [W, P + H, 0], [W, P + H, -6], [-W, P + H, -6]);
        Y.dort(M, [W, CAT - 1, -6], [-W, CAT - 1, -6], [-W, P + H, -6], [W, P + H, -6]);
      });

      for (const s of [-1, 1]) {
        kule(s * W, Z, P, P + H + 0.6, 0.42);
        kule(s * C2, B2, P, CAT + 0.4);
      }
      Y.al((C2 + B2) / 2, 0, (C2 + B2) / 2, PI / 4, () => {
        const W2 = 10.18;
        yanGoz(0, W2);
        korkuluk(-W2 / 2, W2 / 2, P + 21.4, 0);
      });

      // damdaki köşkler
      Y.al(15.4, CAT - 1.0, 15.4, 0, () => {
        Y.dolan(
          M,
          [
            [4.6, 0],
            [4.6, 1.4],
            [4.75, 1.5],
            [4.75, 1.7],
          ],
          { seg: 8, esik: 5 },
        );

        Y.dort(M, [-3.3, 1.7, 3.3], [3.3, 1.7, 3.3], [3.3, 1.7, -3.3], [-3.3, 1.7, -3.3]);
        Y.al(0, 1.7, 0, 0, () => kosk(Y, 3.75, 5.4));
      });
    });
  }

  {
    const q = [
      [-C2, B2],
      [C2, B2],
      [B2, C2],
      [B2, -C2],
      [C2, -B2],
      [-C2, -B2],
      [-B2, -C2],
      [-B2, C2],
    ];

    for (let i = 1; i < 7; i++) {
      Y.dort(
        M,
        [q[0][0], CAT - 0.6, q[0][1]],
        [q[i][0], CAT - 0.6, q[i][1]],
        [q[i + 1][0], CAT - 0.6, q[i + 1][1]],
        [q[i + 1][0], CAT - 0.6, q[i + 1][1]],
      );
    }
  }

  // Kasnak ve kubbe
  const K0 = CAT - 0.6;
  const K1 = P + 33.0;

  Y.dolan(
    M,
    [
      [13.4, K0],
      [13.4, K0 + 0.9],
      [13.0, K0 + 1.0],
      [13.0, K1 - 2.4],
    ],
    { seg: 96, esik: 20 },
  );

  Y.dolan(
    'zikzak2',
    [
      [13.03, K1 - 2.4],
      [13.03, K1 - 1.1],
    ],
    { seg: 96 },
  );

  Y.dolan(
    M,
    [
      [13.0, K1 - 1.1],
      [13.35, K1 - 0.8],
      [13.4, K1 - 0.45],
      [13.05, K1 - 0.2],
      [12.95, K1],
    ],
    { seg: 96, esik: 25 },
  );

  for (const y of [K1 - 2.42, K1 - 1.1]) {
    Y.dolan(
      SY,
      [
        [13.06, y - 0.05],
        [13.06, y + 0.05],
      ],
      { seg: 96 },
    );
  }

  Y.dolan('kubbe', kubbe(13.9, K1, P + 58.2, 12.95), { seg: 128, esik: 60 });

  // Kubbenin tepesindeki lotus
  {
    const pr = kubbe(13.9, K1, P + 58.2, 12.95);
    const at = (y) => {
      for (let i = 0; i < pr.length - 1; i++) {
        if (pr[i + 1][1] >= y) return kar(pr[i][0], pr[i + 1][0], (y - pr[i][1]) / (pr[i + 1][1] - pr[i][1]));
      }
      return pr.at(-1)[0];
    };

    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * PI * 2;

      Y.orgu(
        M,
        6,
        8,
        (u, v) => {
          const t = v / 8;
          const s = (u / 6 - 0.5) * 2;
          const y = P + 57.6 - t * 5.4;
          const w = (PI / 24) * (t < 0.62 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2))) * 0.98;
          const b = a + s * w;
          const R = at(y) + 0.1 + 0.1 * (1 - s * s) * (0.4 + t);
          return [sin(b) * R, y, cos(b) * R];
        },
        { ters: true },
      );
    }
  }

  tepelik(Y, P + 57.6, 2.95);

  Y.al(0, P + 66.2, 0, 0, () => {
    for (let i = 0; i < 14; i++) {
      const a = -PI * 0.92 + (i / 14) * PI * 0.84;
      const b = -PI * 0.92 + ((i + 1) / 14) * PI * 0.84;
      const k = (q) => 0.16 * sin(((q / PI + 0.92) / 0.84) * PI) + 0.02;
      const f = (q, d) => [cos(q) * (0.75 + d), sin(q) * (0.75 + d) + 0.75];
      for (const z of [0.05, -0.05]) {
        if (z > 0) {
          Y.dort('altin', [...f(a, k(a)), z], [...f(b, k(b)), z], [...f(b, -k(b)), z], [...f(a, -k(a)), z]);
        } else {
          Y.dort('altin', [...f(b, k(b)), z], [...f(a, k(a)), z], [...f(a, -k(a)), z], [...f(b, -k(b)), z]);
        }
      }
    }
  });

  // Taçkapının içindeki geçit
  Y.grup = 'ic';

  {
    const z1 = B2 + 0.9 - 0.06 - 6.2 - 0.3;
    const z0 = z1 - 9;
    const w = 1.35;
    const h = 5.4;
    const y = P + 0.63;
    Y.dort(M, [-w, y, z1 + 0.3], [w, y, z1 + 0.3], [w, y, z0], [-w, y, z0]);
    Y.dort(M, [-w, y + h, z0], [w, y + h, z0], [w, y + h, z1], [-w, y + h, z1]);
    Y.dort(M, [-w, y, z1], [-w, y, z0], [-w, y + h, z0], [-w, y + h, z1]);
    Y.dort(M, [w, y, z0], [w, y, z1], [w, y + h, z1], [w, y + h, z0]);
    Y.ek.cikis = { p: [0, y + 0.01, z0 + 3], y: [0, -1], w: w * 2 + 0.04, h: h + 0.02 };
  }

  // --- mermer kaide ---
  Y.grup = 'yapi';
  const Q = 47.7;
  const T0 = 1.2;

  for (let f = 0; f < 4; f++) {
    Y.al(0, 0, 0, (f * PI) / 2, () => {
      const n = 25;
      const g = (2 * Q) / n;
      const R = 3.2;

      for (let i = 0; i < n; i++) {
        const c = -Q + g * (i + 0.5);
        if (Math.abs(c) > Q - g) continue;
        const mrd = f === 0 && (i === 11 || i === 13);
        const A = babur(c, T0 + 0.75, g * 0.62, 3.6, 7);
        Y.levha(M, dort(c - g / 2, T0, c + g / 2, P - 0.55), [A], Q - 0.4, Q, {
          arka: false,
          yan: true,
          disYan: false,
        });
        Y.levha(mrd ? 'karanlik' : M, A, [], Q - 0.4, Q - (mrd ? 0.39 : 0.16), { arka: false, yan: false });

        serit(
          Y,
          SY,
          [
            [c - g * 0.42, T0 + 0.4],
            [c - g * 0.42, P - 0.85],
            [c + g * 0.42, P - 0.85],
            [c + g * 0.42, T0 + 0.4],
          ],
          -0.03,
          0.03,
          Q,
          Q + 0.01,
          { kapali: true, yan: false },
        );
      }

      Y.silme(
        M,
        [
          [0, P - 0.55],
          [0.12, P - 0.45],
          [0.28, P - 0.2],
          [0.28, P],
        ],
        [
          [-Q + R * 0.4, Q],
          [Q - R * 0.4, Q],
        ],
        { kapali: false },
      );

      Y.kutu('cicek', -Q + g, P, Q - 0.35, Q - g, P + 0.62, Q - 0.15, { yuz: 'xXYZz' });
    });
  }

  Y.dort('doseme', [-Q, P, Q], [Q, P, Q], [Q, P, -Q], [-Q, P, -Q]);

  // Minareler: üç balkon, siyah derzli gövde, tepede köşk; hafifçe dışa yatık
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      Y.al(sx * 45.2, T0, sz * 45.2, PI / 8, () => {
        Y.dolan(
          M,
          [
            [4.3, 0],
            [4.3, P - T0 - 0.5],
            [4.55, P - T0 - 0.2],
            [4.55, P - T0],
          ],
          { seg: 8, esik: 5 },
        );

        Y.dolan(
          M,
          [
            [4.5, P - T0],
            [0, P - T0 + 0.01],
          ],
          { seg: 8 },
        );
      });

      Y.al(
        sx * 45.2,
        P,
        sz * 45.2,
        0,
        () => {
          const R = (y) => kar(2.9, 2.15, y / 32.4);
          Y.dolan(
            M,
            [
              [3.3, 0],
              [3.3, 0.9],
              [2.95, 1.2],
            ],
            { seg: 32 },
          );
          let y = 1.2;

          for (const b of [11.4, 21.8, 31.6]) {
            Y.dolan(
              'minare',
              [
                [R(y), y],
                [R(b - 1.4), b - 1.4],
              ],
              { seg: 40, v0: y },
            );

            Y.dolan(
              M,
              [
                [R(b), b - 1.4],
                [R(b) + 0.35, b - 1.0],
                [R(b) + 0.5, b - 0.7],
                [R(b) + 1.05, b - 0.25],
                [R(b) + 1.15, b],
                [R(b) + 1.15, b + 0.9],
                [R(b) + 1.02, b + 0.9],
                [R(b) + 1.02, b + 0.02],
                [R(b) - 0.1, b + 0.03],
              ],
              { seg: 32, esik: 25 },
            );

            for (let i = 0; i < 16; i++) {
              const a = (i / 16) * PI * 2;

              Y.al(
                sin(a) * (R(b) + 0.1),
                b - 1.5,
                cos(a) * (R(b) + 0.1),
                a,
                () =>
                  Y.levha(
                    M,
                    [
                      [0, 0],
                      [0.95, 1.2],
                      [0, 1.2],
                    ],
                    [],
                    -0.09,
                    0.09,
                  ),
                1,
              );
            }

            y = b;
          }

          Y.al(0, 31.6, 0, 0, () => kosk(Y, 2.05, 3.7));
        },
        1,
        sz * 0.004,
        -sx * 0.004,
      );
    }
  }

  // Kumtaşı seki
  Y.grup = 'cevre';
  Y.kutu(KT, -56, 0, -56, 56, T0, 58, { yuz: 'xXzZ' });
  Y.dort('kumdoseme', [-56, T0, 58], [56, T0, 58], [56, T0, -56], [-56, T0, -56]);
  Y.kutu(KT, -170, 0, -56, -56, T0 - 0.02, 40, { yuz: 'xzZ' });
  Y.kutu(KT, 56, 0, -56, 170, T0 - 0.02, 40, { yuz: 'XzZ' });
  for (const s of [-1, 1]) {
    const a = Math.min(s * 56, s * 170);
    const b = Math.max(s * 56, s * 170);
    Y.dort('kumdoseme', [a, T0 - 0.02, 40], [b, T0 - 0.02, 40], [b, T0 - 0.02, -56], [a, T0 - 0.02, -56]);
  }

  for (let i = 0; i < 6; i++) {
    Y.kutu(KT, -9, 0, 58 + i * 0.4, 9, T0 - (i + 1) * 0.17, 58.4 + i * 0.4, { yuz: 'xXYZ' });
  }

  // --- cami ve karşılığı ---
  const camii = () => {
    const W = 28;
    const D = 11.5;
    const H = 13.2;
    const c = [0.5, 0.5, 0.5, 0.5];
    Y.kutu(KT, -W, 0, -D, W, H, D, { yuz: 'xXz' });
    Y.kutu(KT, -W, H - 0.02, -D, W, H, D, { yuz: 'Y' });
    const bey = { cizgiMat: M, mat: KT, kakma: 'kakma3' };

    Y.al(0, 0, D, 0, () => {
      for (const s of [-1, 1]) {
        goz(Y, s * 18.4, 0, H - 1, 19.2, 7.6, 0.4, 9.6, 4.6, bey);

        for (const q of [-1, 1]) {
          serit(
            Y,
            M,
            [
              [s * 18.4 + q * 6.6 - 1.6, 1.2],
              [s * 18.4 + q * 6.6 - 1.6, 10.8],
              [s * 18.4 + q * 6.6 + 1.6, 10.8],
              [s * 18.4 + q * 6.6 + 1.6, 1.2],
            ],
            -0.06,
            0.06,
            0,
            0.02,
            { kapali: true, yan: false },
          );
        }
      }

      Y.al(0, 0, 1.0, 0, () => {
        goz(Y, 0, 0, 18.4, 17.6, 9.6, 0.4, 14.6, 6, { ...bey, cizgi: true, on: 0.8, kapi: [3, 6] });

        serit(
          Y,
          M,
          [
            [7.0, 0.6],
            [7.0, 17.2],
            [-7.0, 17.2],
            [-7.0, 0.6],
          ],
          -0.95,
          0,
          0,
          0.03,
          { yan: false },
        );

        Y.kutu(KT, -8.8, H - 1, -4.5, 8.8, 18.4, -0.02, { yuz: 'xXzY' });
        Y.kutu(KT, -8.8, 0, -1.2, 8.8, H, -0.02, { yuz: 'xX' });
        mazgal(Y, M, -8.8, 8.8, 18.4, 0.8, 0);
      });

      for (const s of [-1, 1]) {
        const a = s > 0 ? 8.8 : -W;
        const b = s > 0 ? W : -8.8;

        Y.silme(
          KT,
          [
            [0, H - 1],
            [0.9, H - 0.75],
            [0.95, H - 0.6],
            [0.1, H - 0.4],
            [0.1, H],
          ],
          [
            [a, 0],
            [b, 0],
          ],
          { kapali: false },
        );

        mazgal(Y, M, a, b, H, 0.7, 0.05);
      }
    });

    for (const [x, R, h] of [
      [0, 7.0, 0],
      [-17.6, 5.4, 0],
      [17.6, 5.4, 0],
    ]) {
      Y.al(x, H, -0.5, 0, () => {
        Y.dolan(
          KT,
          [
            [R * 0.98, 0],
            [R * 0.98, R * 0.3],
          ],
          { seg: 48 },
        );
        Y.dolan(M, kubbe(R * 1.06, R * 0.3, R * 2.15, R * 0.98), { seg: 56, esik: 60 });
        tepelik(Y, R * 2.1, R * 0.2);
        void h;
      });
    }

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        Y.al(sx * W, 0, sz * D, PI / 8, () => {
          Y.dolan(
            KT,
            [
              [2.3, 0],
              [2.3, 16.5],
              [2.8, 17],
              [2.8, 17.6],
              [2.3, 17.6],
            ],
            { seg: 8, esik: 5 },
          );

          Y.al(0, 17.6, 0, 0, () => kosk(Y, 1.9, 3.2, { mat: KT }));
        });
      }
    }

    void c;
  };

  Y.al(-136, T0, -2, PI / 2, camii);
  Y.al(136, T0, -2, -PI / 2, camii);

  // --- büyük kapı (Darvaza) ---
  Y.al(0, 0, 308, 0, () => {
    const W = 20.5;
    const D = 14;
    const H = 22.5;
    const w0 = 4.6;
    const h0 = 8.6;

    for (const f of [0, 1]) {
      Y.al(0, 0, 0, f * PI, () => {
        Y.al(0, 0, D, 0, () => {
          for (const s of [-1, 1]) {
            for (const [y0, y1] of [
              [0, 10.8],
              [10.8, H - 1],
            ]) {
              goz(Y, s * 15.2, y0, y1, 10.6, 5.2, y0 + 0.9, 8.0, 3, {
                cizgiMat: M,
                mat: KT,
                kakma: 'kakma3',
              });
            }
          }

          Y.al(0, 0, 1.4, 0, () => {
            goz(Y, 0, 0, 20.6, 13.4, 10.6, 0.02, 18.4, 6.5, {
              cizgi: false,
              mat: KT,
              kakma: 'kakma3',
              m: 0.5,
              on: 0.9,
              k: 0.62,
              ky: 0.8,
              s: 14,
              kapi: [w0, h0],
            });

            const u = 6.85;
            const uy = 20.6;
            const L = 2 * uy + 2 * u;

            serit(
              Y,
              'hat',
              [
                [u, 0.4],
                [u, uy],
                [-u, uy],
                [-u, 0.4],
              ],
              -1.5,
              0,
              0,
              0.03,
              { yan: false, uv: (a, b, e) => [(a / L) * 400, (1 - b / e) * 100] },
            );

            for (const s of [-1, 1]) {
              Y.kutu(KT, s > 0 ? 6.7 : -9.9, 0, -0.5, s > 0 ? 9.9 : -6.7, 27, 0, { yuz: 'xXZ' });
            }
            Y.kutu(KT, -9.9, 20.6, -0.5, 9.9, 27, 0, { yuz: 'Z' });

            serit(
              Y,
              M,
              [
                [9.4, 0.5],
                [9.4, 26.3],
                [-9.4, 26.3],
                [-9.4, 0.5],
              ],
              -0.08,
              0.08,
              0,
              0.02,
              { yan: false },
            );

            Y.levha('kakma3', dort(-8.2, 22.8, 8.2, 25.8), [], 0, 0.02, {
              arka: false,
              yan: false,
              uv: (a, b) => [(Math.abs(a) / 8.2) * 100, ((b - 22.8) / 3) * 100],
            });
            Y.kutu(KT, -9.9, 0, -5, 9.9, 27, -0.5, { yuz: 'xXY' });

            Y.al(0, 27, -1.2, 0, () => {
              for (let i = 0; i < 11; i++) {
                Y.al(-9 + i * 1.8, 0, 0, 0, () => kosk(Y, 0.78, 1.7, {}));
              }
              Y.kutu(M, -9.9, -0.3, -1, 9.9, 0.05, 1.25, { yuz: 'xXYZz' });
            });

            for (const s of [-1, 1]) {
              Y.al(s * 9.9, 0, -0.2, 0, () => {
                Y.dolan(
                  KT,
                  [
                    [0.55, 0],
                    [0.55, 28.5],
                    [0.8, 28.8],
                    [0.8, 29.1],
                    [0.3, 29.4],
                  ],
                  { seg: 8, esik: 5 },
                );

                tepelik(Y, 29.2, 0.7);
              });
            }
          });

          for (const s of [-1, 1]) {
            const a = s > 0 ? 9.9 : -W;
            const b = s > 0 ? W : -9.9;

            Y.silme(
              KT,
              [
                [0, H - 1],
                [0.5, H - 0.8],
                [0.5, H - 0.5],
                [0.05, H - 0.4],
                [0.05, H],
              ],
              [
                [a, 0],
                [b, 0],
              ],
              { kapali: false },
            );

            mazgal(Y, KT, a, b, H, 0.8, 0.05);
          }
        });
      });
    }

    Y.kutu(KT, -W, 0, -D, W, H, D, { yuz: 'xXY' });

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        Y.al(sx * W, 0, sz * D, PI / 8, () => {
          Y.dolan(
            KT,
            [
              [2.9, 0],
              [2.9, 24.5],
              [3.5, 25],
              [3.5, 25.6],
              [2.9, 25.6],
            ],
            { seg: 8, esik: 5 },
          );

          Y.al(0, 25.6, 0, 0, () => kosk(Y, 2.5, 4.2, { mat: KT }));
        });
      }
    }

    Y.grup = 'ic';
    const g = w0 / 2;
    const z = D + 1.4 - 0.06 - 6.5 - 0.28;

    for (const s of [-1, 1]) {
      Y.dort(
        KT,
        ...(s > 0
          ? [
              [g, 0.03, -z],
              [g, 0.03, z],
              [g, h0, z],
              [g, h0, -z],
            ]
          : [
              [-g, 0.03, z],
              [-g, 0.03, -z],
              [-g, h0, -z],
              [-g, h0, z],
            ]),
      );
    }

    Y.dort(KT, [-g, h0 + 0.02, -z], [g, h0 + 0.02, -z], [g, h0 + 0.02, z], [-g, h0 + 0.02, z]);
    Y.dort('kumdoseme', [-g, 0.04, z + 0.4], [g, 0.04, z + 0.4], [g, 0.04, -z - 0.4], [-g, 0.04, -z - 0.4]);
    Y.grup = 'cevre';
  });

  for (const s of [-1, 1]) {
    Y.kutu(KT, s > 0 ? 20 : -160, 0, 306, s > 0 ? 160 : -20, 9, 308, { yuz: 'xXYzZ' });
  }
  for (const s of [-1, 1]) {
    const a = s > 0 ? 158 : -160;
    Y.kutu(KT, a, 0, -56, a + 2, 9, 308, { yuz: 'xXYz' });
  }

  // --- bahçe: su yolu, ortada mermer havuz, servi sıraları ---
  const h = 3.05;
  const zA = 66;
  const zB = 291;
  const zo = 178;
  const ho = 9.5;
  const su = (x0, z0, x1, z1) =>
    Y.dort('su', [x0, -0.28, z1], [x1, -0.28, z1], [x1, -0.28, z0], [x0, -0.28, z0]);
  su(-h, zA, h, zo - ho);
  su(-h, zo + ho, h, zB);

  const kenar = (x0, z0, x1, z1) => {
    const e = 0.55;

    Y.silme(
      'kumdoseme',
      [
        [0, -0.6],
        [0, 0.1],
        [-e, 0.1],
        [-e, 0.02],
      ].map(([a, b]) => [-a, b]),
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
    );
  };

  void kenar;

  const cer = (x0, z0, x1, z1, mat, e = 0.55, t = 0.12) => {
    for (const [a, b, c, d] of [
      [x0 - e, z0 - e, x0, z1 + e],
      [x1, z0 - e, x1 + e, z1 + e],
      [x0, z0 - e, x1, z0],
      [x0, z1, x1, z1 + e],
    ]) {
      Y.kutu(mat, a, -0.6, b, c, t, d, { yuz: 'xXYzZ' });
    }
  };

  cer(-h, zA, h, zo - ho, 'beyazkenar');
  cer(-h, zo + ho, h, zB, 'beyazkenar');

  Y.kutu(M, -ho, 0, zo - ho, ho, 1.0, zo + ho, { yuz: 'xXzZ' });
  cer(-4.6, zo - 4.6, 4.6, zo + 4.6, M, 4.9, 1.05);
  Y.dort('su', [-4.6, 0.7, zo + 4.6], [4.6, 0.7, zo + 4.6], [4.6, 0.7, zo - 4.6], [-4.6, 0.7, zo - 4.6], {
    col: [0.5, 0.5, 0.5, 0],
  });
  for (const s of [-1, 1]) {
    cer(s > 0 ? ho + 4 : -150, zo - 1.8, s > 0 ? 150 : -ho - 4, zo + 1.8, 'beyazkenar', 0.4);
    su(s > 0 ? ho + 4 : -150, zo - 1.8, s > 0 ? 150 : -ho - 4, zo + 1.8);
  }

  for (let z = zA + 3; z < zB; z += 3.6) {
    if (Math.abs(z - zo) > ho + 2) {
      Y.al(0, -0.3, z, 0, () =>
        Y.dolan(
          M,
          [
            [0.16, 0],
            [0.12, 0.4],
            [0.05, 0.5],
            [0.05, 0.62],
            [0, 0.63],
          ],
          { seg: 6 },
        ),
      );
    }
  }

  for (const s of [-1, 1]) {
    const yol = (a, b, z0, z1) =>
      Y.kutu('kumdoseme', Math.min(s * a, s * b), -0.2, z0, Math.max(s * a, s * b), 0.06, z1, { yuz: 'xXY' });
    yol(3.65, 7.2, 60, 292);
    yol(9.6, 12.2, 60, 292);
    for (const z of [118, 238]) {
      yol(12.2, 150, z - 1.6, z + 1.6);
    }
  }
  Y.dort('kumdoseme', [-60, 0.05, 66], [60, 0.05, 66], [60, 0.05, 58], [-60, 0.05, 58]);
  Y.dort('kumdoseme', [-24, 0.03, 300], [24, 0.03, 300], [24, 0.03, 291.4], [-24, 0.03, 291.4]);
  Y.dort('kumdoseme', [-60, 0.03, 420], [60, 0.03, 420], [60, 0.03, 318], [-60, 0.03, 318]);

  {
    const n = 90;
    const f = (q) => {
      const t = (q / n - 0.5) * 2;
      return Math.sign(t) * (Math.abs(t) * 170 + Math.pow(Math.abs(t), 5) * 3000);
    };

    Y.orgu('cimen', n, n, (i, j) => {
      const x = f(i);
      const z = 178 - f(j);
      const d = Math.hypot(Math.max(0, Math.abs(x) - 160), Math.max(0, z - 330));
      const y = z < -56 ? -9 * yum(-56, -70, z) : fbm(x * 0.004, 2, z * 0.004, 2) * 3 * yum(0, 300, d);
      return {
        p: [x, Math.abs(x) < 12 && z > 58 && z < 300 ? -0.7 : y - 0.02, z],
        c: [0.5, 0.5, 0.5, z < -56 ? 0.8 : 0.1],
      };
    });

    for (const s of [-1, 1]) {
      Y.dort(
        'cimen',
        [Math.min(s * 7.2, s * 9.6), 0.0, 292],
        [Math.max(s * 7.2, s * 9.6), 0.0, 292],
        [Math.max(s * 7.2, s * 9.6), 0.0, 60],
        [Math.min(s * 7.2, s * 9.6), 0.0, 60],
        { col: [0.5, 0.5, 0.5, 0.1] },
      );
      Y.dort(
        'cimen',
        [Math.min(s * 12, s * 30), 0.0, 300],
        [Math.max(s * 12, s * 30), 0.0, 300],
        [Math.max(s * 12, s * 30), 0.0, 58],
        [Math.min(s * 12, s * 30), 0.0, 58],
        { col: [0.5, 0.5, 0.5, 0.1] },
      );
    }
  }

  const sv = [];
  const og = [];
  const uz = [];
  for (const s of [-1, 1]) {
    for (let z = 69; z < 291; z += 7.4) {
      if (Math.abs(z - zo) > ho + 3) {
        sv.push(s * 8.4, 0, z, 0.82 + r() * 0.2, r() * 6);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 260; i++) {
      const x = s * (46 + Math.pow(r(), 0.8) * 108);
      const z = 64 + r() * 226;
      if (Math.abs(z - zo) < 7 || Math.abs(z - 118) < 4 || Math.abs(z - 238) < 4) continue;
      og.push(x, -0.3, z, 0.7 + r() * 0.6, r() * 6);
    }
  }
  for (const s of [-1, 1]) {
    for (let z = 74; z < 290; z += 13) {
      if (Math.abs(z - zo) > 8) {
        og.push(s * (24 + r() * 3), -0.2, z + r() * 3, 0.42 + r() * 0.2, r() * 6);
      }
    }
  }
  for (let i = 0; i < 1500; i++) {
    const a = r() * PI * 2;
    const d = 420 + r() * r() * 1500;
    const x = cos(a) * d;
    const z = 120 + sin(a) * d;
    if (z < 0 && Math.abs(x) < 900 && z > -650) continue;
    uz.push(x, z < -56 ? -9.5 : -0.5, z, 1 + r() * 0.8, r() * 6);
  }
  Y.agac.push({ tur: 'bodurservi', l: sv }, { tur: 'orman', l: og }, { tur: 'uzak', l: uz });
  // Yamuna
  Y.dort('nehir', [-2600, -8.6, -120], [2600, -8.6, -120], [2600, -8.6, -520], [-2600, -8.6, -520]);
  Y.ek.giris = { p: [0, 0.04, 316], y: [0, -1], w: 4.6, h: 8.6 };

  Y.insan = [
    [-5.2, 0.06, 214, 0.2],
    [5.4, 0.06, 236, 3],
    [6.1, 0.06, 237, -0.6],
    [-5.8, 0.06, 150, 2.6],
    [-5.0, 0.06, 120, 0.1],
    [5.2, 0.06, 98, 2.9],
    [3, T0, 63 - 9, 0.4],
    [-3.2, P, 40, 3.1],
    [6, P, 42, 2.2],
    [-14, P, 45, 0.3],
  ];

  return {
    Y,
    h: { mn: [-52, -1, -52], mx: [52, 76, 66], h: 2.0, isin: 40, at: (a) => /cimen|nehir|su\|/.test(a) },
  };
}
