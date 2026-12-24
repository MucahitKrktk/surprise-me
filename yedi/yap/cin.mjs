// Çin Seddi, Mutianyu: sırt çizgisini izleyen 7-8 m'lik duvar, iki yanı mazgallı, ~115 m'de bir kule. y=0 vadi
import { Yapi, fbm, sirt, yum, kis, kar, PI, sin, cos, yuvarlak, dort, zar, ton, bir } from './ortak.mjs';

const T = 'cintugla';
const G = 'granit2';

const N0 = [
  [-150, 640, 150],
  [-90, 530, 172],
  [10, 430, 128],
  [44, 330, 140],
  [10, 230, 112],
  [-14, 130, 118],
  [0, 40, 100],
  [0, 0, 100],
  [5, -58, 95],
  [0, -115, 104],
  [-26, -190, 128],
  [22, -290, 164],
  [-34, -390, 190],
  [40, -500, 178],
  [30, -610, 236],
  [130, -720, 288],
  [110, -850, 352],
  [224, -970, 402],
  [250, -1120, 470],
  [380, -1240, 452],
  [430, -1400, 520],
];

const cr = (l, t) => {
  const i = Math.min(l.length - 2, Math.max(0, Math.floor(t)));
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

export function kur() {
  const Y = new Yapi('cin', 3);
  const r = zar(5);

  // Yolu 1 m aralıkla örnekle
  const ince = [];
  for (let i = 0; i <= (N0.length - 1) * 200; i++) {
    ince.push(cr(N0, i / 200));
  }
  const yol = [ince[0]];
  let ar = 0;

  for (let i = 1; i < ince.length; i++) {
    const a = ince[i - 1];
    const b = ince[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    ar += l;
    while (ar >= 1) {
      ar -= 1;
      const t = 1 - ar / l;
      yol.push([kar(a[0], b[0], t), kar(a[1], b[1], t), kar(a[2], b[2], t)]);
    }
  }

  const M = yol.length;

  const yakin = (x, z) => {
    let e = 0;
    let d = 1e9;
    yol.forEach((p, i) => {
      const q = Math.hypot(p[0] - x, p[1] - z);
      if (q < d) {
        d = q;
        e = i;
      }
    });
    return e;
  };

  const A = yakin(0, 0);
  const B = yakin(0, -115);
  const kule = [A, B];
  for (let k = A - 118; k > 20; k -= 104 + Math.floor(r() * 26)) {
    kule.push(k);
  }
  for (let k = B + 112; k < M - 20; k += 104 + Math.floor(r() * 26)) {
    kule.push(k);
  }
  const ham = yol.map((p) => p[2]);
  for (const k of kule) {
    const y = ham[k];
    for (let i = Math.max(0, k - 26); i < Math.min(M, k + 27); i++) {
      const t = 1 - yum(6.5, 26, Math.abs(i - k));
      yol[i][2] = kar(yol[i][2], y, t);
    }
  }
  // ilerleme yönü
  const yn = yol.map((_, i) => {
    const a = yol[Math.max(0, i - 4)];
    const b = yol[Math.min(M - 1, i + 4)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  const at = (i, d, y) => [yol[i][0] - yn[i][1] * d, yol[i][2] + y, yol[i][1] + yn[i][0] * d]; // d>0: gidişin sağı

  Y.grup = 'yapi';
  const EN = 2.75;
  const KAL = 0.42;
  const ST = 2;
  const kulede = (i) => kule.some((k) => Math.abs(i - k) < 5.2);

  for (let i = 0; i + ST < M; i += ST) {
    Y.grup = i > A - 26 && i < B + 26 ? 'kesit' : 'yapi';
    const j = i + ST;
    const u0 = i % 600;
    const u1 = u0 + ST;
    const c = ton(r, 0.03);

    for (const s of [-1, 1]) {
      // dış yüz: altı granit, üstü tuğla
      const dis = EN + KAL;

      const q = (y0, y1, e0, e1, mat) => {
        const P = [
          at(i, s * (dis + e0), y0),
          at(j, s * (dis + e0), y0),
          at(j, s * (dis + e1), y1),
          at(i, s * (dis + e1), y1),
        ];
        const uv = [
          [u0, yol[i][2] + y0],
          [u1, yol[j][2] + y0],
          [u1, yol[j][2] + y1],
          [u0, yol[i][2] + y1],
        ];
        if (s < 0) {
          Y.dort(mat, P[1], P[0], P[3], P[2], { uv: [uv[1], uv[0], uv[3], uv[2]], col: c });
        } else {
          Y.dort(mat, ...P, { uv, col: c });
        }
      };

      q(-11, -2.6, 1.15, 0.42, G);
      q(-2.6, -0.18, 0.42, 0.12, T);
      q(-0.18, 0, 0.26, 0.26, T);
      q(-0.18, -0.18, 0.12, 0.26, T);
      q(0, 0, 0.26, 0.0, T);
      q(0, 0.72, 0, 0, T);

      const ic = (y0, y1, d0, d1, mat) => {
        const P = [at(i, s * d0, y0), at(j, s * d0, y0), at(j, s * d1, y1), at(i, s * d1, y1)];
        const uv = [
          [u0, y0],
          [u1, y0],
          [u1, y1],
          [u0, y1],
        ];
        if (s < 0) {
          Y.dort(mat, ...P, { uv, col: c });
        } else {
          Y.dort(mat, P[1], P[0], P[3], P[2], { uv: [uv[1], uv[0], uv[3], uv[2]], col: c });
        }
      };

      ic(0, 0.72, EN, EN, T);
      ic(0.72, 0.72, EN, dis, T);
    }

    // yürüyüş yolu: dikse basamak
    const dy = yol[j][2] - yol[i][2];
    const n = Math.abs(dy) / ST > 0.17 ? Math.max(1, Math.round(Math.abs(dy) / 0.23)) : 0;
    const P = (t, s) => {
      const a = at(i, s * EN, 0);
      const b = at(j, s * EN, 0);
      return [kar(a[0], b[0], t), 0, kar(a[2], b[2], t)];
    };

    if (!n) {
      Y.dort('cinyol', at(i, -EN, 0), at(i, EN, 0), at(j, EN, 0), at(j, -EN, 0), {
        uv: [
          [-EN, u0],
          [EN, u0],
          [EN, u1],
          [-EN, u1],
        ],
        col: c,
      });
    } else {
      for (let q = 0; q < n; q++) {
        const t0 = q / n;
        const t1 = (q + 1) / n;
        const y0 = yol[i][2] + dy * t0;
        const y1 = yol[i][2] + dy * t1;
        const y = dy > 0 ? y1 : y0;
        const cc = ton(r, 0.05);
        const a = P(t0, -1);
        const b = P(t0, 1);
        const d = P(t1, 1);
        const e = P(t1, -1);
        a[1] = b[1] = d[1] = e[1] = y;
        Y.dort('cinyol', a, b, d, e, {
          uv: [
            [-EN, t0 * 2],
            [EN, t0 * 2],
            [EN, t1 * 2],
            [-EN, t1 * 2],
          ],
          col: cc,
        });
        const [f, g, h] = dy > 0 ? [a, b, y0] : [d, e, y1];
        Y.dort('cinyol', [f[0], h, f[2]], [g[0], h, g[2]], [g[0], y, g[2]], [f[0], y, f[2]], {
          col: cc.map((q2, k) => (k < 3 ? q2 * 0.9 : q2)),
        });
      }
    }
  }

  // Mazgal dişleri: 1,6 m diş, 0,55 m boşluk; dişlerin altında gözetleme deliği
  for (let i = 1; i + 2 < M; i += 2.2) {
    const k = Math.floor(i);
    if (kulede(k)) continue;
    Y.grup = k > A - 26 && k < B + 26 ? 'kesit' : 'yapi';

    for (const s of [-1, 1]) {
      const a = at(k, s * (EN + KAL / 2), 0);
      const dx = yn[k][0];
      const dz = yn[k][1];
      const eg = (yol[Math.min(M - 1, k + 1)][2] - yol[Math.max(0, k - 1)][2]) / 2;
      const y0 = 0.72 - Math.abs(eg) * 0.85;
      const y1 = 1.78 + eg * 0;

      Y.al(a[0], a[1], a[2], Math.atan2(dx, dz), () => {
        const c = ton(r, 0.05);
        Y.kutu(T, -KAL / 2, y0, -0.8, KAL / 2, y1, 0.8, { yuz: 'xXzZ', col: c });
        Y.kutu(T, -KAL / 2 - 0.05, y1, -0.85, KAL / 2 + 0.05, y1 + 0.1, 0.85, { yuz: 'xXyYzZ', col: c });

        for (const q of [-1, 1]) {
          Y.dort(
            'karanlik',
            ...(q < 0
              ? [
                  [-KAL / 2 - 0.004, 0.95, -0.13],
                  [-KAL / 2 - 0.004, 0.95, 0.13],
                  [-KAL / 2 - 0.004, 1.28, 0.13],
                  [-KAL / 2 - 0.004, 1.28, -0.13],
                ]
              : [
                  [KAL / 2 + 0.004, 0.95, 0.13],
                  [KAL / 2 + 0.004, 0.95, -0.13],
                  [KAL / 2 + 0.004, 1.28, -0.13],
                  [KAL / 2 + 0.004, 1.28, 0.13],
                ]),
          );
        }
      });
    }
  }

  // Kuleler
  kule.forEach((k, no) => {
    const p = yol[k];
    const gr = no < 2 ? 'kesit' : 'yapi';
    Y.grup = gr;

    Y.al(p[0], p[2], p[1], Math.atan2(yn[k][0], yn[k][1]), () => {
      // yerel +z ileri
      const W = 5.3;
      const D = 5.2;
      const H = 5.2;
      const ana = no < 2;
      const c = ton(r, 0.04);
      const KW = ana ? 1.8 : 1.5;
      const KH = ana ? 2.75 : 2.3;
      Y.kesik(G, W + 1.0, D + 0.7, W + 0.2, D + 0.15, -15, -1.6, { ust: false });
      Y.kesik(T, W + 0.2, D + 0.15, W, D, -1.6, 0, { ust: false });

      for (let f = 0; f < 4; f++) {
        const kapi = f % 2 === 0;
        const w = f % 2 ? D : W;
        const d = f % 2 ? W : D;

        Y.al(0, 0, 0, (f * PI) / 2, () => {
          const dl = kapi
            ? [
                yuvarlak(0, 0.01, KW, KH, 12),
                yuvarlak(-3.4, 1.7, 0.85, 1.35, 8),
                yuvarlak(3.4, 1.7, 0.85, 1.35, 8),
              ]
            : [-3.3, 0, 3.3].map((x) => yuvarlak(x, 1.7, 0.95, 1.5, 8));
          Y.levha(T, dort(-w, 0, w, H), dl, d - 1.1, d, { disYan: false, col: c });

          for (const q of dl) {
            const m = (q[0][0] + q.at(-1)[0]) / 2;
            const R = (q.at(-1)[0] - q[0][0]) / 2;
            const ty = Math.max(...q.map((e) => e[1])) - R;

            for (let a = 0; a < 12; a++) {
              const f0 = PI - (PI * a) / 12;
              const f1 = PI - (PI * (a + 1)) / 12;
              const e = (t, R2, z) => [m + cos(t) * R2, ty + sin(t) * R2, z];
              Y.dort(
                T,
                e(f0, R, d + 0.03),
                e(f1, R, d + 0.03),
                e(f1, R + 0.32, d + 0.03),
                e(f0, R + 0.32, d + 0.03),
                { col: [0.56, 0.56, 0.56, 0.5] },
              );
            }
          }

          if (kapi && ana) {
            for (const s of [-1, 1]) {
              Y.kutu(
                G,
                s > 0 ? KW / 2 : -KW / 2 - 0.3,
                0,
                d - 0.02,
                s > 0 ? KW / 2 + 0.3 : -KW / 2,
                KH - KW / 2,
                d + 0.05,
                { yuz: 'xXYZ' },
              );
            }
          }

          Y.silme(
            T,
            [
              [0, H],
              [0.12, H + 0.02],
              [0.12, H + 0.12],
              [0.26, H + 0.14],
              [0.26, H + 0.3],
              [0, H + 0.32],
            ],
            [
              [-w - 0.0, d],
              [w + 0.0, d],
            ],
            { kapali: false },
          );

          Y.kutu(T, -w, H + 0.32, d - 0.42, w, H + 1.05, d, { yuz: 'xXYzZ', col: c });
          const nd = 6;
          const g = (2 * w) / nd;
          for (let q = 0; q < nd; q++) {
            const x = -w + g * (q + 0.5);
            Y.kutu(T, x - g * 0.36, H + 1.05, d - 0.42, x + g * 0.36, H + 1.98, d, {
              yuz: 'xXYzZ',
              col: ton(r, 0.05),
            });
            Y.kutu(T, x - g * 0.4, H + 1.98, d - 0.48, x + g * 0.4, H + 2.08, d + 0.06, { col: c });
          }
        });
      }

      Y.dort('cinyol', [-W, H + 0.3, D], [W, H + 0.3, D], [W, H + 0.3, -D], [-W, H + 0.3, -D]);

      if (no % 3 !== 2) {
        /* üstteki bekçi evi */ const hw = 2.7;
        const hd = 2.1;
        const y = H + 0.3;
        const hy = y + 2.5;
        Y.kutu(T, -hw, y, -hd, hw, hy, hd, { yuz: 'xXzZ', col: [0.54, 0.54, 0.54, 0.5] });

        for (const s of [-1, 1]) {
          Y.dort(
            'karanlik',
            ...(s > 0
              ? [
                  [-0.5, y, hd + 0.01],
                  [0.5, y, hd + 0.01],
                  [0.5, y + 1.9, hd + 0.01],
                  [-0.5, y + 1.9, hd + 0.01],
                ]
              : [
                  [0.5, y, -hd - 0.01],
                  [-0.5, y, -hd - 0.01],
                  [-0.5, y + 1.9, -hd - 0.01],
                  [0.5, y + 1.9, -hd - 0.01],
                ]),
          );

          Y.levha(
            T,
            [
              [-hd, hy],
              [hd, hy],
              [0, hy + 1.35],
            ],
            [],
            0,
            0,
          );
        }

        Y.al(0, 0, 0, PI / 2, () => {
          for (const s of [-1, 1]) {
            Y.levha(
              T,
              [
                [-hd, hy],
                [hd, hy],
                [0, hy + 1.3],
              ],
              [],
              s > 0 ? hw - 0.3 : -hw,
              s > 0 ? hw : -hw + 0.3,
            );
          }
        });

        const L = 8;

        for (const s of [-1, 1]) {
          Y.orgu(
            'cinkiremit',
            14,
            L,
            (u, v) => {
              const x = -hw - 0.35 + ((2 * hw + 0.7) * u) / 14;
              const t = v / L;
              return {
                p: [x, hy - 0.22 + 1.75 * Math.pow(t, 0.9) - 0.14 * sin(t * PI), s * (hd + 0.55) * (1 - t)],
                u: [x, t * 3],
              };
            },
            { ters: s < 0 },
          );
        }

        Y.kutu('cinkiremit', -hw - 0.4, hy + 1.45, -0.13, hw + 0.4, hy + 1.78, 0.13);
      }

      // İç: iki kapıyı bağlayan tonozlu geçit
      Y.grup = 'ic';
      const gw = KW / 2 + 0.35;
      const z = D - 1.08;

      if (ana) {
        const K = yuvarlak(0, 0, gw * 2, KH + 0.4, 14);
        let v = 0;

        for (let q = 0; q < K.length - 1; q++) {
          const a = K[q];
          const b = K[q + 1];
          const e = v + Math.hypot(b[0] - a[0], b[1] - a[1]);
          Y.dort(T, [a[0], a[1], z], [a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z], {
            uv: [
              [z, v],
              [-z, v],
              [-z, e],
              [z, e],
            ],
          });
          v = e;
        }
      }

      Y.dort(
        'cinyol',
        [-W, 0.004, D + 0.4],
        [W, 0.004, D + 0.4],
        [W, 0.004, -D - 0.4],
        [-W, 0.004, -D - 0.4],
      );
      Y.dort(T, [-W, H - 0.4, -z], [W, H - 0.4, -z], [W, H - 0.4, z], [-W, H - 0.4, z]);
      if (no === 0) {
        Y.levha(T, dort(-4.9, -0.5, 4.9, 5), [yuvarlak(0, 0.004, gw * 2, KH + 0.4, 14)], -2.0, -1.98, {
          yan: false,
        });
      }
      Y.grup = gr;
    });
  });

  // --- dağlar ---
  Y.grup = 'cevre';
  const pr = yol.filter((_, i) => i % 6 === 0);
  const dag = (x, z) =>
    sirt(x * 0.0011 + 3, 1, z * 0.0011, 5) * 420 +
    fbm(x * 0.006, 2, z * 0.006, 4) * 60 -
    190 +
    yum(900, 3600, Math.hypot(x, z + 300)) * 260;

  const H = (x, z) => {
    let d = 1e9;
    let y = 0;
    let wy = 0;
    let w = 0;
    for (const p of pr) {
      const q = Math.hypot(p[0] - x, p[1] - z);
      if (q < d) {
        d = q;
      }
      const e = 1 / (q * q * q + 30);
      w += e;
      wy += p[2] * e;
    }
    y = wy / w;
    const m = Math.min(dag(x, z), y - 26);
    const ya =
      y -
      7.0 -
      Math.max(0, d - 4) * 0.5 -
      Math.pow(Math.max(0, d - 24), 1.12) * 0.13 +
      (fbm(x * 0.011, 5, z * 0.011, 5) * 1.6 + 0.12) * Math.min(62, d * 0.42);
    const h = kis(0.5 + (ya - m) / 90);
    return [kar(m, ya, h) + 45 * h * (1 - h) * yum(20, 120, d), d];
  };

  const n = 250;
  const f = (q) => {
    const t = (q / n - 0.5) * 2;
    return Math.sign(t) * (Math.abs(t) * 520 + Math.pow(Math.abs(t), 4.2) * 6200);
  };
  const H2 = new Map();
  Y.orgu('daglik', n, n, (i, j) => {
    const x = f(i) + 40;
    const z = -260 - f(j);
    const [y, d] = H(x, z);
    H2.set(i + j * 1000, y);
    return { p: [x, y, z], c: [0.5, 0.5, 0.5, yum(14, 5, d)] };
  });

  const yk = { sonbahar: [], cam: [], uzakson: [] };
  let den = 0;

  while (den++ < 26000) {
    const yakin2 = den < 5200;
    let x;
    let z;

    if (yakin2) {
      const p = yol[Math.floor(kar(A - 150, B + 330, r()))];
      const a = r() * 6.28;
      const d = 6 + Math.pow(r(), 1.3) * 95;
      x = p[0] + cos(a) * d;
      z = p[1] + sin(a) * d;
    } else {
      const p = yol[Math.floor(r() * M)];
      const a = r() * 6.28;
      const d = 8 + Math.pow(r(), 1.25) * 430;
      x = p[0] + cos(a) * d;
      z = p[1] + sin(a) * d;
    }

    const [y, d] = H(x, z);
    if (d < 5.8) continue;
    const kd = Math.hypot(x, z + 60) < 150;
    const tur = kd ? (r() < 0.25 ? 'cam' : 'sonbahar') : 'uzakson';
    yk[tur].push(x, y - 0.5, z, (0.55 + r() * 0.5) * (d < 14 ? 0.75 : 1), r() * 6.28);
  }

  for (const k in yk) {
    Y.agac.push({ tur: k, l: yk[k] });
  }

  {
    const cb = [];

    for (let i = 0; i < 1500; i++) {
      const p = yol[Math.floor(kar(A - 60, B + 130, r()))];
      const a = r() * 6.28;
      const d = 4.6 + r() * 12;
      const x = p[0] + cos(a) * d;
      const z = p[1] + sin(a) * d;
      const [y, e] = H(x, z);
      if (e < 4.3) continue;
      cb.push(x, y - 0.2, z, 0.6 + r() * 0.7, r() * 6);
    }

    Y.agac.push({ tur: 'calison', l: cb });
  }

  // Kamera yolu: A kulesinden çıkıp B kulesine
  {
    const d = (k, t) => ({
      p: [yol[k][0] + yn[k][0] * t, yol[k][2] + 0.004, yol[k][1] + yn[k][1] * t],
      y: yn[k],
      w: 2.6,
      h: 3.3,
    });
    Y.ek.giris = d(A, -2.02);
    Y.ek.cikis = { ...d(B, -2.6), w: 2.6, h: 3.3 };
  }

  Y.ek.yol = [];
  for (let i = A - 6; i <= B + 6; i++) {
    Y.ek.yol.push([+yol[i][0].toFixed(3), +yol[i][2].toFixed(3), +yol[i][1].toFixed(3)]);
  }
  Y.ek.A = [yol[A][0], yol[A][2], yol[A][1], Math.atan2(yn[A][0], yn[A][1])];
  Y.ek.B = [yol[B][0], yol[B][2], yol[B][1], Math.atan2(yn[B][0], yn[B][1])];
  Y.ek.kuleler = kule.map((k) => [yol[k][0], yol[k][2] + 5.5, yol[k][1]]);

  const in2 = (i, d) => {
    const p = at(i, d, 0);
    return [p[0], p[1], p[2], r() * 6];
  };
  Y.insan = [
    in2(A + 38, 1.1),
    in2(A + 40, 0.5),
    in2(A + 66, -1.3),
    in2(B + 34, 0.7),
    in2(B + 60, -0.6),
    in2(B + 62, 0.2),
    in2(A - 30, 0.4),
  ];
  return {
    Y,
    h: { mn: [-34, 82, -150], mx: [34, 124, 34], h: 1.3, isin: 40, at: (a) => a.includes('orman') && false },
  };
}
