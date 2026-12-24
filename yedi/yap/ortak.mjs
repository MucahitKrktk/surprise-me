// Taş atölyesi: yapıları metre ölçüsünde kuran ortak aletler
import * as THREE from 'three';

export const PI = Math.PI;
export const sin = Math.sin;
export const cos = Math.cos;
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const kar = (a, b, t) => a + (b - a) * t;

export const yum = (a, b, x) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const zar = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const kar3 = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

export function gur(x, y, z) {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const Z = Math.floor(z);
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const a = f(x - X);
  const b = f(y - Y);
  const c = f(z - Z);
  let s = 0;
  for (let i = 0; i < 8; i++) {
    const i0 = i & 1;
    const i1 = (i >> 1) & 1;
    const i2 = i >> 2;
    s += kar3(X + i0, Y + i1, Z + i2) * (i0 ? a : 1 - a) * (i1 ? b : 1 - b) * (i2 ? c : 1 - c);
  }
  return s * 2 - 1;
}

export const fbm = (x, y, z, o = 4) => {
  let s = 0;
  let g = 0.5;
  for (let i = 0; i < o; i++) {
    s += gur(x, y, z) * g;
    x = x * 2.03 + 7.1;
    y = y * 2.03 + 3.7;
    z = z * 2.03 + 1.9;
    g *= 0.5;
  }
  return s;
};

export const sirt = (x, y, z, o = 4) => {
  let s = 0;
  let g = 0.5;
  let p = 1;
  for (let i = 0; i < o; i++) {
    const n = 1 - Math.abs(gur(x, y, z));
    s += n * n * g * p;
    p = kis(n * n * 1.4);
    x = x * 2.05 + 5.1;
    y = y * 2.05 + 2.3;
    z = z * 2.05 + 9.7;
    g *= 0.5;
  }
  return s;
};

export class Yapi {
  constructor(ad, tohum = 7) {
    this.ad = ad;
    this.m = new Map();
    this.M = new THREE.Matrix4();
    this.r = zar(tohum);
    this.agac = [];
    this.insan = [];
    this.ek = {};
    this.N = new THREE.Matrix3();
    this.grup = '';
  }

  k(mat) {
    const a = this.grup ? `${mat}|${this.grup}` : mat;
    let k = this.m.get(a);
    if (!k) {
      this.m.set(a, (k = { p: [], n: [], u: [], c: [], i: [] }));
    }
    return k;
  }

  // İçindeki her şeyi taşıyıp döndürerek kur
  al(x, y, z, ry, fn, s = 1, rx = 0, rz = 0) {
    const e = this.M;
    this.M = e
      .clone()
      .multiply(
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
          Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s),
        ),
      );
    this.N.getNormalMatrix(this.M);
    fn();
    this.M = e;
    this.N.getNormalMatrix(e);
  }

  nokta(k, p, n, u, c) {
    const v = _v.set(...p).applyMatrix4(this.M);
    k.p.push(v.x, v.y, v.z);
    v.set(...n)
      .applyMatrix3(this.N)
      .normalize();
    k.n.push(v.x, v.y, v.z);
    k.u.push(u[0], u[1]);
    k.c.push(c[0], c[1], c[2], c[3] ?? 0.5);
    return k.p.length / 3 - 1;
  }

  dort(mat, a, b, c, d, o = {}) {
    const k = typeof mat === 'string' ? this.k(mat) : mat;
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const e3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];

    let n = carp(e1, e3);
    if (boy(n) < 1e-9) {
      n = carp(e3, e2);
    }
    n = bir(n);
    const uv = o.uv ?? [a, b, c, d].map((q) => kutuUv(q, n));
    const col = o.col ?? GRI;
    const C = Array.isArray(col[0]) ? col : [col, col, col, col];
    const N = o.n ?? [n, n, n, n];

    const i = this.nokta(k, a, N[0], uv[0], C[0]);
    this.nokta(k, b, N[1], uv[1], C[1]);
    this.nokta(k, c, N[2], uv[2], C[2]);
    this.nokta(k, d, N[3], uv[3], C[3]);
    k.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  kutu(mat, x0, y0, z0, x1, y1, z1, o = {}) {
    const y = o.yuz ?? 'xXyYzZ';
    const d = (...q) => this.dort(mat, ...q, o);

    if (y.includes('X')) {
      d([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    }
    if (y.includes('x')) {
      d([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    }
    if (y.includes('Y')) {
      d([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    }
    if (y.includes('y')) {
      d([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    }
    if (y.includes('Z')) {
      d([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    }
    if (y.includes('z')) {
      d([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    }
  }

  // Üstü daralan kutu (eğimli duvar): alt yarı en, üst yarı en
  kesik(mat, w0, d0, w1, d1, y0, y1, o = {}) {
    const A = [
      [-w0, y0, d0],
      [w0, y0, d0],
      [w0, y0, -d0],
      [-w0, y0, -d0],
    ];
    const B = [
      [-w1, y1, d1],
      [w1, y1, d1],
      [w1, y1, -d1],
      [-w1, y1, -d1],
    ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.dort(mat, A[i], A[j], B[j], B[i], o);
    }
    if (o.ust !== false) {
      this.dort(mat, B[0], B[1], B[2], B[3], o);
    }
  }

  // Tornada dönen parça: profil [[yarıçap, yükseklik]…] aşağıdan yukarı
  dolan(mat, pr, o = {}) {
    const k = this.k(mat);
    const s = o.seg ?? 24;
    const a0 = o.a0 ?? 0;
    const a1 = o.a1 ?? PI * 2;
    const es = cos(((o.esik ?? 32) * PI) / 180);
    const col = o.col ?? GRI;
    const R = o.r ?? Math.max(...pr.map((q) => q[0]));
    const sn = [];
    let L = 0;
    const uz = [0];

    for (let i = 0; i < pr.length - 1; i++) {
      const dx = pr[i + 1][0] - pr[i][0];
      const dy = pr[i + 1][1] - pr[i][1];
      const l = Math.hypot(dx, dy) || 1e-9;
      sn.push([dy / l, -dx / l]);
      L += l;
      uz.push(L);
    }
    const nor = (i, j) => {
      const a = sn[i];
      const b = sn[j];
      if (!b || a[0] * b[0] + a[1] * b[1] < es) return a;
      const x = a[0] + b[0];
      const y = a[1] + b[1];
      const l = Math.hypot(x, y);
      return [x / l, y / l];
    };

    for (let i = 0; i < pr.length - 1; i++) {
      if (uz[i + 1] - uz[i] < 1e-6) continue;
      const n0 = nor(i, i - 1);
      const n1 = nor(i, i + 1);
      let e = -1;

      for (let q = 0; q <= s; q++) {
        const a = a0 + ((a1 - a0) * q) / s;
        const S = sin(a);
        const C = cos(a);
        const u = a * R;
        const yiv = o.yiv ? o.yiv(a) : 1;
        const x = this.nokta(
          k,
          [pr[i][0] * S * yiv, pr[i][1], pr[i][0] * C * yiv],
          [n0[0] * S, n0[1], n0[0] * C],
          [u, uz[i] + (o.v0 ?? pr[0][1])],
          col,
        );
        this.nokta(
          k,
          [pr[i + 1][0] * S * yiv, pr[i + 1][1], pr[i + 1][0] * C * yiv],
          [n1[0] * S, n1[1], n1[0] * C],
          [u, uz[i + 1] + (o.v0 ?? pr[0][1])],
          col,
        );
        if (e >= 0) {
          k.i.push(e, x, x + 1, e, x + 1, e + 1);
        }
        e = x;
      }
    }
  }

  // Silme: profil [[dışarı, yükseklik]…] planda [x,z] yolunu gönyeli dolaşır (dışı: yolun sağı)
  silme(mat, pr, yol, o = {}) {
    const n = yol.length;
    const kap = o.kapali ?? true;
    const yon = [];
    const gon = [];
    const S = kap ? n : n - 1;
    for (let i = 0; i < S; i++) {
      const a = yol[i];
      const b = yol[(i + 1) % n];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
      yon.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    }

    for (let i = 0; i < n; i++) {
      const p = kap || i > 0 ? yon[(i - 1 + S) % S] : yon[0];
      const q = kap || i < S ? yon[i % S] : yon[S - 1];
      const a = [-p[1], p[0]];
      const b = [-q[1], q[0]];
      const x = a[0] + b[0];
      const y = a[1] + b[1];
      const g = 2 / Math.max(0.3, x * x + y * y);
      gon.push([x * g, y * g]);
    }

    let t = 0;

    for (let i = 0; i < S; i++) {
      const j = (i + 1) % n;
      const l = Math.hypot(yol[j][0] - yol[i][0], yol[j][1] - yol[i][1]);
      let v = 0;

      for (let q = 0; q < pr.length - 1; q++) {
        const P = (z, w) => [yol[z][0] + gon[z][0] * pr[w][0], pr[w][1], yol[z][1] + gon[z][1] * pr[w][0]];
        const dv = Math.hypot(pr[q + 1][0] - pr[q][0], pr[q + 1][1] - pr[q][1]);
        const y0 = o.v0 ?? pr[0][1];
        this.dort(mat, P(i, q), P(j, q), P(j, q + 1), P(i, q + 1), {
          col: o.col,
          uv: [
            [t, y0 + v],
            [t + l, y0 + v],
            [t + l, y0 + v + dv],
            [t, y0 + v + dv],
          ],
        });
        v += dv;
      }

      t += l;
    }
  }

  // Delikli levha: dış ve delikler [x,y] listesi, z0'dan z1'e kalın
  levha(mat, dis, delik, z0, z1, o = {}) {
    const sh = new THREE.Shape(dis.map((q) => new THREE.Vector2(...q)));
    for (const d of delik ?? []) {
      sh.holes.push(new THREE.Path(d.map((q) => new THREE.Vector2(...q))));
    }
    const t = THREE.ShapeUtils.triangulateShape(
      sh.getPoints(),
      sh.holes.map((h) => h.getPoints()),
    );
    const P = [...sh.getPoints(), ...sh.holes.flatMap((h) => h.getPoints())];
    const k = this.k(mat);
    const col = o.col ?? GRI;
    const uv = o.uv ?? ((x, y) => [x, y]);

    // THREE dış halkayı ters çevirmiş olabilir; yönü alanla düzelt
    const kon = (z, n, ters) => {
      const b = P.map((q) => this.nokta(k, [q.x, q.y, z], n, uv(q.x, q.y), col))[0];

      for (const [a, c, d] of t) {
        const A = P[a];
        const B = P[c];
        const C = P[d];
        const s = (B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y) > 0;
        if (s !== ters) {
          k.i.push(b + a, b + c, b + d);
        } else {
          k.i.push(b + a, b + d, b + c);
        }
      }
    };

    kon(z1, [0, 0, 1], false);
    if (o.arka !== false) {
      kon(z0, [0, 0, -1], true);
    }
    if (o.yan === false) return;

    const cev = (l, ic) => {
      let al = 0;
      for (let i = 0; i < l.length; i++) {
        const a = l[i];
        const b = l[(i + 1) % l.length];
        al += a[0] * b[1] - b[0] * a[1];
      }
      const L = al > 0 !== ic ? l : [...l].reverse();

      for (let i = 0; i < L.length; i++) {
        const a = L[i];
        const b = L[(i + 1) % L.length];
        const uz = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);

        this.dort(o.yanMat ?? mat, [a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], {
          col,
          uv: uz
            ? [
                [z1, a[0]],
                [z0, a[0]],
                [z0, b[0]],
                [z1, b[0]],
              ].map(([q, w]) => [w, q])
            : [
                [z1, a[1]],
                [z0, a[1]],
                [z0, b[1]],
                [z1, b[1]],
              ],
        });
      }
    };

    if (o.disYan !== false) {
      cev(dis, false);
    }
    for (const d of delik ?? []) {
      cev(d, true);
    }
  }

  // Izgara yüzey: f(i,j) -> {p, c?, u?}; yumuşak normalli
  orgu(mat, nu, nv, f, o = {}) {
    const k = this.k(mat);
    const P = [];
    const C = [];
    const U = [];
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const q = f(i, j);
        P.push(q.p ?? q);
        C.push(q.c ?? o.col ?? GRI);
        U.push(q.u ?? null);
      }
    }
    const at = (i, j) => P[j * (nu + 1) + i];
    const N = [];

    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const a = at(Math.max(0, i - 1), j);
        const b = at(Math.min(nu, i + 1), j);
        const c = at(i, Math.max(0, j - 1));
        const d = at(i, Math.min(nv, j + 1));
        let n = carp([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]);
        if (boy(n) < 1e-9) {
          n = o.ters ? [0, -1, 0] : [0, 1, 0];
        }
        n = bir(n);
        N.push(o.ters ? n.map((x) => -x) : n);
      }
    }

    const b = k.p.length / 3;
    for (let i = 0; i < P.length; i++) {
      this.nokta(k, P[i], N[i], U[i] ?? kutuUv(P[i], N[i]), C[i]);
    }

    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = b + j * (nu + 1) + i;
        const c = a + nu + 1;
        if (o.at && o.at(i, j)) continue;
        if (o.ters) {
          k.i.push(a, a + 1 + nu + 1, a + 1, a, c, c + 1);
        } else {
          k.i.push(a, a + 1, c + 1, a, c + 1, c);
        }
      }
    }
  }

  // Heykel: uzaklık fonksiyonundan yüzey (surface nets)
  heykel(mat, sdf, mn, mx, h, o = {}) {
    const n = [0, 1, 2].map((i) => Math.ceil((mx[i] - mn[i]) / h) + 1);
    const B = 8;
    const F = new Float32Array(n[0] * n[1] * n[2]).fill(1e3);
    const id = (x, y, z) => x + n[0] * (y + n[1] * z);
    const at = (x, y, z) => [mn[0] + x * h, mn[1] + y * h, mn[2] + z * h];

    for (let z = 0; z < n[2]; z += B) {
      for (let y = 0; y < n[1]; y += B) {
        for (let x = 0; x < n[0]; x += B) {
          const d = sdf(...at(x + B / 2, y + B / 2, z + B / 2));

          if (Math.abs(d) > h * B * (o.pay ?? 1.6)) {
            if (d < 0) {
              for (let c = z; c <= Math.min(n[2] - 1, z + B); c++) {
                for (let b = y; b <= Math.min(n[1] - 1, y + B); b++) {
                  for (let a = x; a <= Math.min(n[0] - 1, x + B); a++) {
                    if (F[id(a, b, c)] === 1e3) {
                      F[id(a, b, c)] = -1e3;
                    }
                  }
                }
              }
            }

            continue;
          }

          for (let c = z; c <= Math.min(n[2] - 1, z + B); c++) {
            for (let b = y; b <= Math.min(n[1] - 1, y + B); b++) {
              for (let a = x; a <= Math.min(n[0] - 1, x + B); a++) {
                const i = id(a, b, c);
                if (Math.abs(F[i]) === 1e3) {
                  F[i] = sdf(...at(a, b, c));
                }
              }
            }
          }
        }
      }
    }

    const V = new Map();
    const k = this.k(mat);
    const e = h * 0.7;

    const kose = (x, y, z) => {
      const key = id(x, y, z);
      if (V.has(key)) return V.get(key);
      let s = [0, 0, 0];
      let q = 0;

      for (let a = 0; a < 12; a++) {
        const [p, r] = KEN[a];
        const fp = F[id(x + p[0], y + p[1], z + p[2])];
        const fr = F[id(x + r[0], y + r[1], z + r[2])];
        if (fp < 0 === fr < 0) continue;
        const t = fp / (fp - fr);
        for (let i = 0; i < 3; i++) {
          s[i] += p[i] + (r[i] - p[i]) * t;
        }
        q++;
      }

      const P = at(x + s[0] / q, y + s[1] / q, z + s[2] / q);
      const N = bir([
        sdf(P[0] + e, P[1], P[2]) - sdf(P[0] - e, P[1], P[2]),
        sdf(P[0], P[1] + e, P[2]) - sdf(P[0], P[1] - e, P[2]),
        sdf(P[0], P[1], P[2] + e) - sdf(P[0], P[1], P[2] - e),
      ]);
      const v = this.nokta(
        k,
        P,
        N,
        kutuUv(P, N),
        o.col ? (typeof o.col === 'function' ? o.col(P, N) : o.col) : GRI,
      );
      V.set(key, v);
      return v;
    };

    for (let z = 1; z < n[2] - 1; z++) {
      for (let y = 1; y < n[1] - 1; y++) {
        for (let x = 1; x < n[0] - 1; x++) {
          const f = F[id(x, y, z)];
          if (Math.abs(f) === 1e3) continue;
          const g = [F[id(x + 1, y, z)], F[id(x, y + 1, z)], F[id(x, y, z + 1)]];

          for (let a = 0; a < 3; a++) {
            if (f < 0 === g[a] < 0) continue;

            const Q =
              a === 0
                ? [
                    [0, -1, -1],
                    [0, 0, -1],
                    [0, 0, 0],
                    [0, -1, 0],
                  ]
                : a === 1
                  ? [
                      [-1, 0, -1],
                      [-1, 0, 0],
                      [0, 0, 0],
                      [0, 0, -1],
                    ]
                  : [
                      [-1, -1, 0],
                      [0, -1, 0],
                      [0, 0, 0],
                      [-1, 0, 0],
                    ];

            const v = Q.map((q) => kose(x + q[0], y + q[1], z + q[2]));
            if (f < 0) {
              k.i.push(v[0], v[1], v[2], v[0], v[2], v[3]);
            } else {
              k.i.push(v[0], v[2], v[1], v[0], v[3], v[2]);
            }
          }
        }
      }
    }
  }
}

const _v = new THREE.Vector3();
const GRI = [0.5, 0.5, 0.5, 0.5];

const KEN = [
  [
    [0, 0, 0],
    [1, 0, 0],
  ],
  [
    [0, 1, 0],
    [1, 1, 0],
  ],
  [
    [0, 0, 1],
    [1, 0, 1],
  ],
  [
    [0, 1, 1],
    [1, 1, 1],
  ],
  [
    [0, 0, 0],
    [0, 1, 0],
  ],
  [
    [1, 0, 0],
    [1, 1, 0],
  ],
  [
    [0, 0, 1],
    [0, 1, 1],
  ],
  [
    [1, 0, 1],
    [1, 1, 1],
  ],
  [
    [0, 0, 0],
    [0, 0, 1],
  ],
  [
    [1, 0, 0],
    [1, 0, 1],
  ],
  [
    [0, 1, 0],
    [0, 1, 1],
  ],
  [
    [1, 1, 0],
    [1, 1, 1],
  ],
];

export const carp = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export const boy = (a) => Math.hypot(...a);

export const bir = (a) => {
  const l = boy(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export const kutuUv = (p, n) => {
  const a = n.map(Math.abs);
  return a[1] > a[0] && a[1] > a[2] ? [p[0], p[2]] : a[0] > a[2] ? [p[2], p[1]] : [p[0], p[1]];
};

export const ton = (r, k = 0.08) => {
  const a = 0.5 + (r() - 0.5) * k * 2;
  return [a, a, a, r()];
};

// Kemer çizgileri: tabanı y0'da, genişlik w, soldan sağa
export const yuvarlak = (cx, y0, w, h, s = 14) => {
  const r = w / 2;
  const l = [[cx - r, y0]];
  for (let i = 0; i <= s; i++) {
    const a = PI - (PI * i) / s;
    l.push([cx + cos(a) * r, y0 + h - r + sin(a) * r]);
  }
  l.push([cx + r, y0]);
  return l;
};

export const babur = (cx, y0, w, h, s = 9) => {
  const r = w / 2;
  const k = r * 1.12;
  const q = [];
  for (let i = 0; i <= s; i++) {
    const t = i / s;
    const x = -r + r * (1 - Math.pow(1 - t, 1.0));
    const yy = Math.pow(1 - Math.pow(1 - t, 2.55), 1 / 1.9);
    q.push([x, (yy * 0.86 + 0.14 * Math.pow(t, 2.2)) * k]);
  } // yanları dolgun, tepesi sivri

  const ust = q.map(([x, y]) => [cx + x, y0 + h - k + y]);
  return [
    [cx - r, y0],
    ...ust,
    ...ust
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [2 * cx - x, y]),
    [cx + r, y0],
  ];
};

export const yamuk = (cx, y0, w0, w1, h) => [
  [cx - w0 / 2, y0],
  [cx - w1 / 2, y0 + h],
  [cx + w1 / 2, y0 + h],
  [cx + w0 / 2, y0],
];

export const dort = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

// Uzaklık fonksiyonu parçaları
export const S = {
  top: (x, y, z, c, r) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r,
  elips: (x, y, z, c, r) => {
    const a = (x - c[0]) / r[0];
    const b = (y - c[1]) / r[1];
    const d = (z - c[2]) / r[2];
    const k0 = Math.hypot(a, b, d);
    const k1 = Math.hypot(a / r[0], b / r[1], d / r[2]);
    return k0 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  },
  kapsul: (x, y, z, a, b, r0, r1 = r0) => {
    const p = [x - a[0], y - a[1], z - a[2]];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const t = kis((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]));
    return Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - (r0 + (r1 - r0) * t);
  },
  kutu: (x, y, z, c, b, r = 0) => {
    const q = [Math.abs(x - c[0]) - b[0] + r, Math.abs(y - c[1]) - b[1] + r, Math.abs(z - c[2]) - b[2] + r];
    return (
      Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r
    );
  },
  kat: (a, b, k) => {
    const h = kis(0.5 + (0.5 * (b - a)) / k);
    return b + (a - b) * h - k * h * (1 - h);
  },
  oy: (a, b, k) => -S.kat(-a, b, k),
};

// Yivli sütun, attika kaidesi ve Korint başlığı (y: 0..h)
export function sutun(Y, mat, h, r, o = {}) {
  const kb = o.kaide === false ? 0 : r * 1.0;
  const hb = o.baslik === 'dor' ? r * 1.1 : o.baslik === false ? 0 : r * 2.3;
  const s = o.seg ?? 28;
  const col = o.col;
  const a0 = o.a0 ?? 0;
  const a1 = o.a1 ?? PI * 2;

  if (kb) {
    Y.dolan(
      mat,
      [
        [r * 1.42, 0],
        [r * 1.42, kb * 0.28],
        [r * 1.38, kb * 0.3],
        [r * 1.42, kb * 0.42],
        [r * 1.34, kb * 0.56],
        [r * 1.16, kb * 0.62],
        [r * 1.14, kb * 0.74],
        [r * 1.24, kb * 0.8],
        [r * 1.22, kb * 0.94],
        [r * 1.05, kb],
      ],
      { seg: s, a0, a1, col },
    );
  }

  const g = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    g.push([r * (1 - 0.14 * t * t), kb + (h - kb - hb) * t]);
  }
  g.push([r * 0.95, h - hb], [r * 0.95, h - hb + r * 0.1], [r * 0.86, h - hb + r * 0.12]);
  Y.dolan(mat, g, { seg: s, a0, a1, col });

  if (o.baslik === false) return;

  if (o.baslik === 'dor') {
    Y.dolan(
      mat,
      [
        [r * 0.86, h - hb],
        [r * 0.88, h - hb * 0.6],
        [r * 1.2, h - hb * 0.35],
        [r * 1.24, h - hb * 0.3],
      ],
      { seg: s, a0, a1, col },
    );

    Y.kutu(mat, -r * 1.28, h - hb * 0.3, a1 - a0 > 4 ? -r * 1.28 : -0.1, r * 1.28, h, r * 1.28, { col });
    return;
  }

  Y.al(0, h - hb, 0, 0, () => korint(Y, mat, r * 0.86, hb, o));
}

export function korint(Y, mat, r, h, o = {}) {
  const col = o.col;
  const a0 = o.a0 ?? 0;
  const a1 = o.a1 ?? PI * 2;
  const tam = a1 - a0 > 6;

  Y.dolan(
    mat,
    [
      [r, 0],
      [r * 1.02, h * 0.5],
      [r * 1.22, h * 0.82],
      [r * 1.3, h * 0.86],
    ],
    { seg: 16, a0, a1, col },
  );

  const yap = (a, y0, y1, en, tas) => {
    if (!tam && (a < a0 - 0.05 || a > a1 + 0.05)) return;
    const S0 = sin(a);
    const C0 = cos(a);
    Y.orgu(mat, 4, 6, (i, j) => {
      const t = j / 6;
      const s = (i / 4 - 0.5) * 2;
      const w = en * (0.75 + 0.45 * sin(t * PI * 0.8)) * (t > 0.86 ? 0.55 : 1);
      const don = Math.pow(t, 3);
      const d = r * 1.06 + tas * don + (1 - s * s) * r * 0.1;
      const y = y0 + (y1 - y0) * (t < 0.88 ? t : 0.88 - (t - 0.88) * 0.9);
      return { p: [S0 * d + C0 * s * w, y, C0 * d - S0 * s * w], c: col };
    });
  };

  for (let i = 0; i < 8; i++) {
    yap((i * PI) / 4, 0, h * 0.4, r * 0.36, r * 0.34);
    yap(((i + 0.5) * PI) / 4, h * 0.05, h * 0.68, r * 0.34, r * 0.42);
  }

  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2;
    if (!tam && (a < a0 - 0.05 || a > a1 + 0.05)) continue;
    const S0 = sin(a);
    const C0 = cos(a);

    for (const z of [-1, 1]) {
      for (let q = 0; q < 7; q++) {
        const f = (w) => {
          const t = w / 7;
          const d = r * (1.15 + 0.62 * t);
          const y = h * (0.52 + 0.36 * Math.sqrt(t));
          const e = r * 0.42 * (1 - t) * z;
          return [S0 * d + C0 * e, y, C0 * d - S0 * e];
        };
        const A = f(q);
        const B = f(q + 1);
        const kal = r * 0.09;
        Y.dort(
          mat,
          [A[0], A[1] - kal, A[2]],
          [B[0], B[1] - kal, B[2]],
          [B[0], B[1] + kal, B[2]],
          [A[0], A[1] + kal, A[2]],
          { col },
        );
        Y.dort(
          mat,
          [B[0], B[1] - kal, B[2]],
          [A[0], A[1] - kal, A[2]],
          [A[0], A[1] + kal, A[2]],
          [B[0], B[1] + kal, B[2]],
          { col },
        );
      }
    }

    Y.al(S0 * r * 1.68, h * 0.8, C0 * r * 1.68, a + PI / 2, () =>
      Y.al(
        0,
        0,
        0,
        0,
        () =>
          Y.dolan(
            mat,
            [
              [0, -r * 0.13],
              [r * 0.2, -r * 0.13],
              [r * 0.2, r * 0.13],
              [0, r * 0.13],
            ],
            { seg: 10, col },
          ),
        1,
        0,
        PI / 2,
      ),
    );
  }

  // Abaküs: kenarları içe kavisli
  const ab = [];

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 6; j++) {
      const t = j / 6;
      const a = -PI / 4 + (i * PI) / 2;
      const b = a + PI / 2;
      const R = r * 1.86;
      const ic = 1 - 0.26 * sin(PI * t);
      ab.push([kar(sin(a), sin(b), t) * R * ic, kar(cos(a), cos(b), t) * R * ic]);
    }
  }

  const T = ab.map(([x, z]) => (tam ? [x, z] : [x, Math.max(z, -r * 0.1)]));

  Y.silme(
    mat,
    [
      [-0.02, h * 0.86],
      [0, h * 0.88],
      [r * 0.06, h * 0.94],
      [r * 0.08, h],
    ],
    T,
    { col },
  );

  const kp = T.map(([x, z]) => [x, z]);

  for (let i = 1; i < kp.length - 1; i++) {
    Y.dort(
      mat,
      [kp[0][0], h * 0.86, kp[0][1]],
      [kp[i + 1][0], h * 0.86, kp[i + 1][1]],
      [kp[i][0], h * 0.86, kp[i][1]],
      [kp[i][0], h * 0.86, kp[i][1]],
      { col },
    );
  }
}
