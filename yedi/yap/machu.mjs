// Machu Picchu. -z: Huayna Picchu yönü (kuzey-kuzeybatı). y=0 ana meydan (2.430 m). Taraçalar eş yükselti eğrilerinden kesilir
import { Yapi, fbm, sirt, yum, kis, kar, PI, sin, cos, dort, yamuk, zar, ton, S } from './ortak.mjs';
import { tas } from './petra.mjs';

const G = 'granit';
const K = 'inka';
const CKx = -6;

export function kur() {
  const Y = new Yapi('machu', 8);
  const r = zar(23);
  const gs = (x, z, a, b, rx, rz, h) => h * Math.exp(-(((x - a) / rx) ** 2) - ((z - b) / rz) ** 2);

  // Düz taban yüksekliği
  const taban = (x0, z) => {
    const x = x0 + 9 * sin(z * 0.013 + 0.8) * yum(60, 10, z) * yum(-200, -150, z);
    let y = -3;
    y += 48 * yum(48, 186, z) + 330 * yum(230, 900, z); // güneyde yükselen sırt

    y += 21 * yum(-11, -50, x) * yum(78, 40, z) * yum(-196, -150, z);
    y += gs(x, z, -60, -76, 19, 27, 15);
    y -= 17 * yum(27, 82, x) * yum(66, 34, z) * yum(-214, -160, z);
    y -= 6 * yum(-52, -112, z) * yum(-198, -170, z);

    y -= 24 * yum(-200, -290, z);
    const sag = Math.max(0, x - kar(80, 46, yum(-170, -275, z)));
    const sol = Math.max(0, -x - kar(76, 44, yum(-150, -265, z)));
    y -= Math.pow(sag, 1.34) * 0.33 + Math.pow(sol, 1.36) * 0.36;
    return y;
  };

  const PR = [
    [0, 268],
    [16, 264],
    [40, 244],
    [72, 196],
    [108, 122],
    [150, 34],
    [205, -72],
    [300, -230],
    [430, -390],
    [560, -500],
  ];

  const PK = [
    [0, 74],
    [14, 68],
    [34, 44],
    [62, 4],
    [105, -70],
    [190, -210],
    [300, -380],
    [400, -500],
  ];

  const pr = (L, d) => {
    for (let i = 1; i < L.length; i++) {
      if (d <= L[i][0]) {
        const t = (d - L[i - 1][0]) / (L[i][0] - L[i - 1][0]);
        return kar(L[i - 1][1], L[i][1], t);
      }
    }
    return -600;
  };

  const dagsi = (x, z) => {
    let y = taban(x, z);
    const g1 = fbm(x * 0.011, 2, z * 0.011, 4);
    const g2 = sirt(x * 0.017 + 2, 6, z * 0.017, 4) - 0.6;

    const zr = (cx, cz, L, ez, k) => {
      const a = x - cx;
      const b = (z - cz) * ez;
      const d = Math.hypot(a, b);
      const w = Math.atan2(a, b);
      const f =
        1 +
        0.26 * fbm(cos(w) * 1.5 + 4, k, sin(w) * 1.5, 3) +
        0.07 * sirt(cos(w) * 5, k + 2, sin(w) * 5, 2) -
        0.03;
      return pr(L, d * f) + yum(12, 90, d) * (g1 * 34 + g2 * 26);
    };

    y = Math.max(y + (g1 * 26 + g2 * 20) * yum(-30, -110, y), -474);
    const dik = zr(12, -575, PR, 0.82, 1);
    const d2 = zr(-104, -452, PK, 1, 7);
    y = Math.max(y, dik, d2);

    const R = Math.hypot(x, z + 200);
    const uz =
      -480 +
      1350 *
        yum(620, 2700, R + 620 * fbm(x * 0.0009, 1, z * 0.0009, 4)) *
        (0.42 + 0.72 * sirt(x * 0.00085 + 8, 4, z * 0.00085, 5)) +
      (sirt(x * 0.0045, 3, z * 0.0045, 5) - 0.5) * 190 * yum(700, 1500, R);
    y = Math.max(y, uz);
    const ry = Math.min(
      Math.abs(x + 520 + 90 * sin(z * 0.003)),
      Math.abs(x - 560 - 110 * sin(z * 0.0026 + 1)),
      Math.hypot(x, (z + 1180) * 0.9) > 0
        ? Math.abs(Math.hypot((x - 20) * 1.0, z + 620) - 560) + yum(-760, -700, z) * 900
        : 1e9,
    );
    return Math.max(y, -452 - 32 * yum(62, 30, ry));
  };

  const engebe = (x, z) =>
    fbm(x * 0.035, 1, z * 0.035, 3) *
    2.6 *
    (1 - yum(26, 8, Math.abs(x - 8)) * yum(-168, -150, z) * yum(104, 84, z));
  // Hangi alan taraça
  const maske = (x, z) => {
    const y = taban(x, z);
    return y > -58 && z < 226 && z > -205 && x > -114 && x < 116 ? 1 : 0;
  };

  const H0 = 2.3;
  const kat = (x, z) => Math.floor((taban(x, z) + engebe(x, z) + 100) / H0);
  const duzY = (x, z) => kat(x, z) * H0 - 100;

  // --- taraçalar: üçgenleri yükselti bantlarına böl ---
  Y.grup = 'yapi';

  {
    const h = 2.2;
    const x0 = -114;
    const z0 = -207;
    const nx = 105;
    const nz = 198;
    const F = (i, j) => {
      const x = x0 + i * h;
      const z = z0 + j * h;
      return [x, (taban(x, z) + engebe(x, z) + 100) / H0, z];
    };

    const kes = (p, k, ust) => {
      const o = [];

      for (let i = 0; i < p.length; i++) {
        const a = p[i];
        const b = p[(i + 1) % p.length];
        const A = ust ? a[1] <= k : a[1] >= k;
        const B = ust ? b[1] <= k : b[1] >= k;
        if (A) {
          o.push(a);
        }
        if (A !== B) {
          const t = (k - a[1]) / (b[1] - a[1]);
          o.push([kar(a[0], b[0], t), k, kar(a[2], b[2], t), 1]);
        }
      }

      return o;
    };

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const cx = x0 + (i + 0.5) * h;
        const cz = z0 + (j + 0.5) * h;
        if (!maske(cx, cz)) continue;
        const q = [F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1)];
        const sinir = !maske(cx - h, cz) || !maske(cx + h, cz) || !maske(cx, cz - h) || !maske(cx, cz + h);

        for (const t of [
          [q[0], q[3], q[2]],
          [q[0], q[2], q[1]],
        ]) {
          const a = Math.min(t[0][1], t[1][1], t[2][1]);
          const b = Math.max(t[0][1], t[1][1], t[2][1]);

          for (let k = Math.floor(a); k <= Math.floor(b); k++) {
            let p = kes(kes(t, k, false), k + 1, true);
            if (p.length < 3) continue;
            const y = k * H0 - 100;
            const c = [0.5, 0.5, 0.5, 0.08 + 0.2 * kis(fbm(cx * 0.05, k, cz * 0.05, 2) + 0.3)];

            for (let u = 1; u < p.length - 1; u++) {
              Y.dort(
                'cayir',
                [p[0][0], y, p[0][2]],
                [p[u][0], y, p[u][2]],
                [p[u + 1][0], y, p[u + 1][2]],
                [p[u + 1][0], y, p[u + 1][2]],
                { col: c, n: Array(4).fill([0, 1, 0]) },
              );
            }

            // bandın alt sınırı (değer = k): aşağı bakan duvar
            for (let u = 0; u < p.length; u++) {
              const e = p[u];
              const f = p[(u + 1) % p.length];

              if (Math.abs(e[1] - k) < 1e-6 && Math.abs(f[1] - k) < 1e-6 && k > a) {
                const w = [e[0], y - H0, e[2]];
                const v = [f[0], y - H0, f[2]];
                const uu = e[0] + e[2];
                const vv = uu + Math.hypot(f[0] - e[0], f[2] - e[2]);
                const du = Math.abs(f[0] - e[0]) > Math.abs(f[2] - e[2]) ? 0 : 2;
                Y.dort(G, w, v, [f[0], y, f[2]], [e[0], y, e[2]], {
                  uv: [
                    [e[du], y - H0],
                    [f[du], y - H0],
                    [f[du], y],
                    [e[du], y],
                  ],
                  col: ton(r, 0.02),
                });
                void uu;
                void vv;
              }
            }

            if (sinir) {
              for (let u = 0; u < p.length; u++) {
                const e = p[u];
                const f = p[(u + 1) % p.length];
                Y.dort(G, [e[0], y - 7, e[2]], [f[0], y - 7, f[2]], [f[0], y, f[2]], [e[0], y, e[2]]);
              }
            }
          }
        }
      }
    }
  }

  // --- evler: iki ucu üçgen alınlıklı, çatısı kalmamış taş duvarlar ---
  const ev = (x, z, a, w, d, o = {}) => {
    const y = o.y ?? duzY(x, z);
    const h = o.h ?? 2.7;
    const gb = o.gb ?? 2.3;
    const k = 0.75;
    const c = ton(r, 0.06);
    const mat = o.mat ?? G;

    Y.al(x, y, z, a, () => {
      const W = w / 2;
      const D = d / 2;
      const pen = (n, y0) =>
        Array.from({ length: n }, (_, i) => yamuk(-W + (w * (i + 1)) / (n + 1), y0, 0.52, 0.42, 0.62)); // yerel +z: kapılı cephe

      const kp = o.kapi ?? (w > 9 ? 2 : 1);
      const dl = Array.from({ length: kp }, (_, i) =>
        yamuk(-W + (w * (i + 0.5)) / kp, -0.02, 1.05, 0.82, o.kh ?? 2.05),
      );
      const cevir = (l) => l;

      Y.levha(
        mat,
        [
          [-W, -3],
          [W, -3],
          [W - 0.08, h],
          [-W + 0.08, h],
        ],
        [],
        -D,
        -D + k,
        { col: c },
      );

      void cevir;

      Y.levha(
        mat,
        [
          [-W, 0],
          ...dl.flatMap((q) => [[q[0][0], 0], q[1], q[2], [q[3][0], 0]]),
          [W, 0],
          [W - 0.08, h],
          [-W + 0.08, h],
        ],
        pen(kp + 1, 1.15).filter(
          (q) => !dl.some((e) => Math.abs((e[0][0] + e[3][0]) / 2 - (q[0][0] + q[3][0]) / 2) < 0.95),
        ),
        D - k,
        D,
        { col: c },
      );

      Y.kutu(mat, -W, -3, D - k, W, 0, D, { yuz: 'xXZ', col: c });

      for (const [q0] of [[0]]) {
        void q0;

        for (const e of dl) {
          Y.kutu(
            'kaya2',
            e[1][0] - 0.25,
            (o.kh ?? 2.05) - 0.02,
            D - k - 0.03,
            e[2][0] + 0.25,
            (o.kh ?? 2.05) + 0.28,
            D + 0.05,
            { col: [0.56, 0.56, 0.56, 0.5] },
          );
        }
      }

      for (const s of [-1, 1]) {
        Y.al(0, 0, 0, (s * PI) / 2, () => {
          const g = gb * (o.yikik ? 0.3 + r() * 0.5 : 1);

          Y.levha(
            mat,
            [
              [-D + k, -3],
              [D - k, -3],
              [D - k, h],
              [0.3, h + g],
              [-0.3, h + g],
              [-D + k, h],
            ],
            gb > 1 && g > 1.5 ? [yamuk(0, h + 0.2, 0.55, 0.45, 0.75)] : [],
            W - k,
            W,
            { col: c },
          );

          if (g > 1.2) {
            for (const q of [-1, 1]) {
              for (let e = 0; e < 3; e++) {
                const t = 0.2 + e * 0.27;
                const px = q * kar(D - k, 0.3, t);
                const py = h + g * t;
                Y.dolan(
                  'kaya2',
                  [
                    [0.07, 0],
                    [0.07, 0.01],
                  ],
                  { seg: 5 },
                );
                Y.kutu(
                  'kaya2',
                  px - 0.07 + q * 0.05,
                  py - 0.22,
                  W,
                  px + 0.07 + q * 0.05,
                  py - 0.08,
                  W + 0.28,
                );
              }
            }
          }
        });
      }

      for (let i = 0; i < Math.floor(w / 1.7); i++) {
        const px = -W + 1.2 + i * 1.7;
        if (px > W - 1) break;
        Y.dort(
          'karanlik',
          [px - 0.2, 1.1, -D + k + 0.005],
          [px + 0.2, 1.1, -D + k + 0.005],
          [px + 0.16, 1.65, -D + k + 0.005],
          [px - 0.16, 1.65, -D + k + 0.005],
        );
      }

      Y.dort('cayir', [-W, 0.03, D], [W, 0.03, D], [W, 0.03, -D], [-W, 0.03, -D], {
        col: [0.5, 0.5, 0.5, 0.75],
      });

      if (o.cati) {
        const e = 0.75;
        const q0 = o.dus ?? 0.75;
        const ty = h + gb + 0.25;

        for (const s of [-1, 1]) {
          Y.orgu(
            'saz',
            16,
            8,
            (u, v) => {
              const t = v / 8;
              const px = -W - e + ((w + 2 * e) * u) / 16;
              return {
                p: [px, ty - (ty - h + q0) * (1 - t) * 1.0 - 0.0 + 0.16 * sin(t * PI), s * (D + e) * (1 - t)],
                u: [px, t * 4],
              };
            },
            { ters: s < 0 },
          );
        }

        for (const s of [-1, 1]) {
          Y.orgu(
            'saz',
            16,
            2,
            (u, v) => {
              const px = -W - e + ((w + 2 * e) * u) / 16;
              const a0 = h - q0;
              return { p: [px, a0 - v * 0.16, s * (D + e - v * 0.05)], u: [px, v * 0.2] };
            },
            { ters: s > 0 },
          );
        }

        for (const s of [-1, 1]) {
          Y.al(0, 0, 0, (s * PI) / 2, () =>
            Y.levha(
              'saz',
              [
                [-D - e, h - q0 - 0.2],
                [0, ty - 0.35],
                [D + e, h - q0 - 0.2],
                [D + e, h - q0 + 0.03],
                [0, ty],
                [-D - e, h - q0 + 0.03],
              ],
              [],
              W + e - 0.5,
              W + e,
              {},
            ),
          );
        }

        for (const s of [-1, 1]) {
          Y.orgu(
            'saz',
            2,
            2,
            (u, v) => {
              const t = v / 2;
              const px = -W - e + ((w + 2 * e) * u) / 2;
              return {
                p: [px, ty - 0.35 - (ty - 0.35 - h + q0 + 0.2) * (1 - t), s * (D + e) * (1 - t)],
                u: [px, t * 4],
              };
            },
            { ters: s > 0 },
          );
        }
      }
    });
  };

  // Bekçi kulübesi: klasik görüş noktasında, kuzeye açık. Yolculuk buradan girer
  const BK = [-30, 176];
  const by = duzY(...BK);
  Y.ek.kulube = [BK[0], by, BK[1]];
  ev(BK[0], BK[1], PI, 8.4, 6.4, { y: by, cati: true, h: 3.0, gb: 3.0, kapi: 1, kh: 2.5, dus: 0.3 });

  // Mahalleler: evler taraçaların gidişine paralel, sık sıralar halinde
  const MERD = [
    [-15, 60, -13, -46, 1.9],
    [-13, -46, -52, -66, 1.7],
    [-9, 168, -11, 60, 1.7],
    [24, 50, 22, -160, 1.6],
    [24, 8, 84, 6, 1.4],
    [23, -66, 82, -70, 1.4],
    [23, -128, 74, -130, 1.4],
    [-15, 20, -74, 24, 1.4],
    [-15, 48, 24, 50, 1.6],
    [-24, 169, -9, 168, 1.8],
  ];

  const kose4 = (x, z, a, w, d) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [
      x + ((cos(a) * w) / 2) * i + ((sin(a) * d) / 2) * j,
      z - ((sin(a) * w) / 2) * i + ((cos(a) * d) / 2) * j,
    ]);

  const cakis = (A, B, pay) => {
    const P = kose4(...A);
    const Q = kose4(...B);
    for (const a of [A[2], A[2] + PI / 2, B[2], B[2] + PI / 2]) {
      const e = [cos(a), -sin(a)];
      const p = P.map((q) => q[0] * e[0] + q[1] * e[1]);
      const r2 = Q.map((q) => q[0] * e[0] + q[1] * e[1]);
      if (Math.max(...p) + pay < Math.min(...r2) || Math.max(...r2) + pay < Math.min(...p)) return false;
    }
    return true;
  };

  const yollar = MERD.map(([x0, z0, x1, z1, w]) => [
    (x0 + x1) / 2,
    (z0 + z1) / 2,
    Math.atan2(x1 - x0, z1 - z0),
    w,
    Math.hypot(x1 - x0, z1 - z0),
  ]);
  const kon = [];

  const dene = (x, z, w, d, o = {}) => {
    const e = 3;
    const gx = taban(x + e, z) - taban(x - e, z);
    const gz = taban(x, z + e) - taban(x, z - e);
    let a = Math.atan2(gx, gz) + PI;
    if (Math.hypot(gx, gz) < 0.5) {
      a = -PI / 2;
    }
    a = Math.round(a / (PI / 12)) * (PI / 12);
    const c = cos(a);
    const n = sin(a);
    const ben = [x, z, a, w, d];
    if (kon.some((q) => cakis(ben, q, 1.1)) || yollar.some((q) => cakis(ben, q, 0.5))) return false;
    const Q = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) =>
      duzY(x + ((c * w) / 2) * i + ((n * d) / 2) * j, z - ((n * w) / 2) * i + ((c * d) / 2) * j),
    );
    const y = Math.max(...Q);
    if (y - Math.min(...Q) > H0 * 1.4) return false;
    kon.push(ben);
    ev(x, z, a, w, d, { y, yikik: r() < 0.16, h: 2.3 + r() * 0.8, gb: 1.8 + r() * 1.0, ...o });
    return true;
  };

  kon.push(
    [-26, 8, 0, 14, 14],
    [-43, -48, 0, 12, 14],
    [-53, -58, 0, 14, 12],
    [-60, -76, 0, 22, 22],
    [CKx, -172, 0, 14, 12],
    [22, -176, 0, 14, 10],
    [8, -192, 0, 14, 8],
    [-30, 176, 0, 16, 14],
  );

  let sy = 0;
  for (let i = 0; i < 12000 && sy < 205; i++) {
    const dogu = r() < 0.66;
    const x = dogu ? 27 + r() * 58 : -86 + r() * 72;
    const z = dogu ? -168 + r() * 216 : -34 + r() * 92;
    if (dene(x, z, 6.2 + r() * 4.6, 4.4 + r() * 1.5)) {
      sy++;
    }
  }

  // Merdivenler ve duvarlı ana yol
  const merd = (x0, z0, x1, z1, w) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.round(L / 0.42);
    const yy = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      yy.push(duzY(kar(x0, x1, t), kar(z0, z1, t)));
    }

    const ort = (i) => {
      let s2 = 0;
      let q = 0;
      for (let k = -8; k <= 8; k++) {
        const j = kis(i + k, 0, n);
        s2 += yy[j];
        q++;
      }
      return s2 / q;
    };

    const a = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const y = ort(i) + 0.12;
      Y.al(kar(x0, x1, t), y, kar(z0, z1, t), a, () =>
        Y.kutu('kaya2', -w / 2, -3.2, -0.24, w / 2, 0, 0.24, { yuz: 'xXYzZ', col: ton(r, 0.07) }),
      );
    }
  };

  for (const q of MERD) {
    merd(...q);
  }

  // Torreon: yuvarlak Güneş Tapınağı
  {
    const x = -26;
    const z = 8;
    const y = duzY(x, z);

    Y.al(x, y, z, 0.6, () => {
      Y.dolan(
        K,
        [
          [5.7, -3],
          [5.2, 3.6],
        ],
        { seg: 40, a0: -0.4, a1: PI * 1.25 },
      );

      Y.dolan(
        K,
        [
          [4.4, 3.6],
          [4.5, 0],
        ]
          .reverse()
          .map(([a, b]) => [a, b]),
        { seg: 40, a0: -0.4, a1: PI * 1.25 },
      );

      Y.orgu(K, 40, 1, (i, j) => {
        const a = -0.4 + ((PI * 1.25 + 0.4) * i) / 40;
        const R = j ? 4.4 : 5.2;
        return [sin(a) * R, 3.6, cos(a) * R];
      });
      Y.kutu(K, -5.4, -3, -5.5, 0.5, 3.6, -4.4);
      for (const a of [0.2, 1.5]) {
        Y.al(sin(a) * 5.36, 1.2, cos(a) * 5.36, a, () =>
          Y.levha('karanlik', yamuk(0, 0, 0.6, 0.45, 0.85), [], 0, 0.03, { arka: false }),
        );
      }
    });
  }

  // Üç Pencereli Tapınak ve Ana Tapınak: iri taş örgü
  {
    const y = duzY(-44, -46);

    Y.al(-40, y, -46, -PI / 2, () => {
      const W = 5.6;

      Y.levha(
        K,
        [
          [-W, -4],
          [W, -4],
          [W, 3.6],
          [-W, 3.6],
        ],
        [-3.1, 0, 3.1].map((a) => yamuk(a, 1.05, 1.25, 1.0, 1.55)),
        -0.55,
        0.55,
      );

      for (const s of [-1, 1]) {
        Y.kutu(K, s * W - 0.5, -1, 0.5, s * W + 0.5, 2.8, 4.2);
      }
    });

    Y.al(-52, y, -56, 0, () => {
      Y.kutu(K, -5.6, -1, -4.6, 5.6, 3.4, -3.5);

      for (const s of [-1, 1]) {
        Y.levha(
          K,
          [
            [-3.5, -1],
            [4.2, -1],
            [3.4, 2.4],
            [-3.5, 3.4],
          ],
          [],
          0,
          0,
        );
      }

      for (const s of [-1, 1]) {
        Y.kutu(K, s * 5.1 - 0.55, -1, -3.5, s * 5.1 + 0.55, 3.0, 4);
      }
      Y.kutu('kaya2', -2.2, 0, -3.4, 2.2, 1.1, -2);
    });
  }

  // İntihuatana: tepede tek parça oyma granit
  {
    const y = duzY(-62, -76);

    Y.al(-62, y, -76, 0.35, () =>
      Y.heykel(
        'kaya2',
        (x, y2, z) => {
          let d = S.kutu(x, y2, z, [0, 0.3, 0], [1.5, 0.45, 1.1], 0.12);
          d = S.kat(d, S.kutu(x, y2, z, [-0.5, 0.75, 0.2], [0.75, 0.35, 0.65], 0.1), 0.12);
          d = S.kat(d, S.kutu(x, y2, z, [-0.1, 1.3, 0], [0.26, 0.72, 0.26], 0.06), 0.1);
          return d + fbm(x * 2, y2 * 2, z * 2, 2) * 0.05;
        },
        [-1.9, -0.3, -1.5],
        [1.9, 2.4, 1.5],
        0.08,
      ),
    );
  }

  // Kuzey ucu: Kutsal Kaya ve iki kulübe. Çıkış kapısı burada
  const CK = [CKx, -172];
  const cy = duzY(...CK);
  Y.ek.cikis = [CK[0], cy, CK[1]];
  ev(CK[0], CK[1], 0, 9.4, 6.2, { y: cy, cati: true, h: 3.0, gb: 3.0, kapi: 1, kh: 2.5, dus: 0.3 });
  ev(22, -176, 0, 9, 6, { y: duzY(22, -176), cati: true, kapi: 1, gb: 3 });

  Y.heykel(
    'kaya2',
    (x, y, z) => {
      const a = x - 8;
      const b = y - duzY(8, -192);
      const c = z + 192;
      const e = S.kutu(
        a,
        b,
        c,
        [0, 1.6, 0],
        [3.7 - 0.5 * Math.abs(b - 1.5) * 0.4, 1.7 + 0.5 * fbm(a * 0.7, 1, 1, 2), 0.7],
        0.4,
      );
      return e + fbm(a * 0.8, b * 0.8, c * 0.8, 3) * 0.35;
    },
    [3, duzY(8, -192) - 1.5, -194],
    [13, duzY(8, -192) + 4.6, -190],
    0.2,
  );

  // Taraça taş basamakları ve dağınık kayalar
  for (const [x, z0, z1] of [
    [-14, 60, 168],
    [12, 64, 170],
  ]) {
    for (let z = z0; z < z1; z += 0.5) {
      const a = duzY(x, z);
      void a;
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = -100 + r() * 200;
    const z = -196 + r() * 400;
    const q = Math.abs(x - 6) < 20 && z > -160 && z < 34;
    if (q || !maske(x, z)) continue;
    tas(Y, 'kaya2', x, duzY(x, z), z, 0.25 + r() * r() * 1.5, i + 400);
  }

  Y.heykel(
    'kaya2',
    (x, y, z) => {
      const b = y - by;
      return S.kutu(x + 18, b, z - 170, [0, 0.4, 0], [1.6, 0.6, 0.9], 0.2) + fbm(x, y, z, 2) * 0.15;
    },
    [-21, by - 0.8, 168],
    [-15, by + 1.6, 172],
    0.14,
  );

  // --- dağlar ve kanyon ---
  Y.grup = 'cevre';
  const n = 270;
  const f = (q) => {
    const t = (q / n - 0.5) * 2;
    return Math.sign(t) * (Math.abs(t) * 760 + Math.pow(Math.abs(t), 4.5) * 7600);
  };
  Y.orgu('kaya', n, n, (i, j) => {
    const x = f(i);
    const z = -230 - f(j);
    const m = maske(x, z);
    return { p: [x, dagsi(x, z) - (m ? 5 : 0), z], c: [0.5, 0.5, 0.5, 0.5] };
  });

  Y.dort('nehir', [-3000, -466, 2600], [3000, -466, 2600], [3000, -466, -3200], [-3000, -466, -3200]);

  const l = [];
  const lb = [];
  const ot = [];
  for (let i = 0; i < 26000; i++) {
    const x = -420 + r() * 840;
    const z = -940 + r() * 1300;
    if (maske(x, z)) continue;
    const y = dagsi(x, z);
    const e = Math.hypot(dagsi(x + 4, z) - y, dagsi(x, z + 4) - y) / 4;
    if (y < -330 || e > 1.25) continue;
    (Math.hypot(x, z) < 330 && y > -70 ? lb : l).push(x, y - 0.8, z, 0.34 + r() * 0.42, r() * 6);
  }
  Y.agac.push({ tur: 'uzak', l }, { tur: 'orman', l: lb });

  for (let i = 0; i < 420; i++) {
    const x = -108 + r() * 216;
    const z = -200 + r() * 420;
    if (!maske(x, z) || (Math.abs(x - 6) < 24 && z < 40)) continue;
    if (Math.abs(x + 30) < 14 && z > 100) continue;
    ot.push(x, duzY(x, z), z, 0.35 + r() * 0.7, r() * 6);
  }
  Y.agac.push({ tur: 'cali', l: ot });
  Y.agac.push({ tur: 'orman', l: [13, duzY(13, -64), -64, 0.72, 1, 66, duzY(66, 60), 60, 0.6, 2] });

  const in2 = (x, z) => [x, duzY(x, z), z, r() * 6];

  Y.insan = [
    in2(-20, 150),
    in2(-21.5, 150.6),
    in2(4, -40),
    in2(8, -90),
    in2(6, -92),
    in2(-10, -150),
    in2(-44, -50),
    in2(20, 10),
  ];

  Y.ek.giris = { p: [BK[0], by + 0.03, BK[1] + 1.9], y: [0, -1], w: 4, h: 3 };
  Y.ek.cikis = { p: [CK[0], cy + 0.03, CK[1] + 2.42], y: [0, -1], w: 1.1, h: 2.55 };

  Y.ek.duz = [
    [-30, 176],
    [-22, 140],
    [-6, 90],
    [4, 40],
    [4, -20],
    [2, -90],
    [-4, -140],
    [-6, -166],
  ].map(([x, z]) => [x, +duzY(x, z).toFixed(2), z]);

  Y.ek.llama = [
    [-2, 74],
    [1.4, 72.6],
    [10, -52],
    [12, -56],
    [7.5, -58],
    [-24, 128],
  ].map(([x, z]) => [x, duzY(x, z), z, r() * 6]);
  return { Y, h: { mn: [-116, -60, -210], mx: [118, 58, 226], h: 3.0, isin: 36 } };
}
