// Bardağın biçimi ve kırıkların hesabı
import { Delaunay } from 'd3-delaunay';

// İnce belli bardağın dış çizgisi: [yarıçap, yükseklik], tabanın ortasından ağza.
export const PROFIL = [
  [0, 0],
  [0.14, 0],
  [0.265, 0.004],
  [0.29, 0.05],
  [0.283, 0.17],
  [0.245, 0.35],
  [0.208, 0.52],
  [0.222, 0.65],
  [0.272, 0.82],
  [0.315, 0.97],
  [0.322, 1.03],
];

const KAT = 1.5;

export function egri(profil = PROFIL, n = 120) {
  const nk = [];
  const cr = (a, b, c, d, t) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  const P = (i) => profil[Math.max(0, Math.min(profil.length - 1, i))];
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * (profil.length - 1);
    const k = Math.min(Math.floor(f), profil.length - 2);
    const t = f - k;
    nk.push([
      Math.max(0, cr(P(k - 1)[0], P(k)[0], P(k + 1)[0], P(k + 2)[0], t)) * KAT,
      Math.max(0, cr(P(k - 1)[1], P(k)[1], P(k + 1)[1], P(k + 2)[1], t)) * KAT,
    ]);
  }
  let L = 0;
  return nk.map(([r, y], i) => {
    if (i) {
      L += Math.hypot(r - nk[i - 1][0], y - nk[i - 1][1]);
    }
    return { r, y, s: L };
  });
}

const EGRI = egri();
export const BOY = EGRI.at(-1).s;

export function noktada(s, ic = 0) {
  const e = EGRI;
  let k = 1;
  while (k < e.length - 1 && e[k].s < s) {
    k++;
  }
  const a = e[k - 1];
  const b = e[k];
  const t = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1)));

  const dr = b.r - a.r;
  const dy = b.y - a.y;
  const L = Math.hypot(dr, dy) || 1;

  // Dışa bakan normal: çizginin sağı
  const nr = dy / L;
  const ny = -dr / L;
  return { r: Math.max(0, a.r + dr * t - nr * ic), y: a.y + dy * t - ny * ic, nr, ny };
}

export const sBul = (y) => {
  let en = EGRI[30];
  for (const e of EGRI) {
    if (e.s > 0.4 && Math.abs(e.y - y) < Math.abs(en.y - y)) {
      en = e;
    }
  }
  return en.s;
};

const EN = 0.4; // açının yüzeydeki ortalama karşılığı

// Camı, vurulan yere yaklaştıkça ufalan parçalara böler. Parçaların toplamı bardağın tamamıdır.
export function parcala({ a0 = 0, s0 = 1, n = 240, rastgele = Math.random } = {}) {
  const W = Math.PI * 2 * EN;
  const ns = [];

  for (let i = 0; i < n; i++) {
    if (i < n * 0.5) {
      const m = 0.05 + 1.0 * rastgele() ** 1.5;
      const q = rastgele() * 6.283;
      const s = s0 + Math.sin(q) * m;
      if (s < 0.02 || s > BOY - 0.02) {
        i -= rastgele() < 0.7 ? 1 : 0;
        continue;
      }
      ns.push([(((a0 * EN + Math.cos(q) * m) % W) + W) % W, s]);
    } else {
      ns.push([rastgele() * W, 0.02 + rastgele() * (BOY - 0.04)]);
    }
  }

  const N = ns.length;
  const hep = [...ns, ...ns.map(([x, y]) => [x - W, y]), ...ns.map(([x, y]) => [x + W, y])];
  const v = Delaunay.from(hep).voronoi([-W, 0, 2 * W, BOY]);
  return ns.map((c, i) => ({
    merkez: [c[0] / EN, c[1]],
    kenar: v
      .cellPolygon(i)
      .slice(0, -1)
      .map(([x, s]) => [x / EN, s]),
  }));
}

export const alan = (k) => {
  let a = 0;
  for (let i = 0; i < k.length; i++) {
    const [x, y] = k[i];
    const [u, w] = k[(i + 1) % k.length];
    a += x * w - u * y;
  }
  return Math.abs(a / 2);
};

export function geometriVerisi(parcalar, rastgele = Math.random, kalin = 0.03) {
  const P = [];
  const M = [];
  const O = [];
  const T = [];

  const yer = ([a, s], ic) => {
    const q = noktada(s, ic);
    return {
      p: [Math.cos(a) * q.r, q.y, Math.sin(a) * q.r],
      n: [Math.cos(a) * q.nr, q.ny, Math.sin(a) * q.nr],
    };
  };

  for (const { merkez, kenar } of parcalar) {
    const ince = [];
    for (let i = 0; i < kenar.length; i++) {
      const a = kenar[i];
      const b = kenar[(i + 1) % kenar.length];
      const m = Math.max(1, Math.ceil(Math.hypot((b[0] - a[0]) * EN, b[1] - a[1]) / 0.07));
      for (let j = 0; j < m; j++) {
        ince.push([a[0] + ((b[0] - a[0]) * j) / m, a[1] + ((b[1] - a[1]) * j) / m]);
      }
    }
    const o = yer(merkez, kalin / 2).p;
    const r = [rastgele() * 2 - 1, rastgele() * 2 - 1, rastgele() * 2 - 1, rastgele()];
    const koy = (p, n, k) => {
      P.push(...p);
      M.push(...n, k);
      O.push(...o);
      T.push(...r);
    };
    const orta = (c, t) => [merkez[0] + (c[0] - merkez[0]) * t, merkez[1] + (c[1] - merkez[1]) * t];

    for (let i = 0; i < ince.length; i++) {
      const a = ince[i];
      const b = ince[(i + 1) % ince.length];
      const ao = orta(a, 0.5);
      const bo = orta(b, 0.5);

      for (const [ic, yon] of [
        [0, 1],
        [kalin, -1],
      ]) {
        const k = [merkez, ao, bo, ao, a, b, ao, b, bo].map((x) => yer(x, ic));
        for (const x of k) {
          koy(
            x.p,
            x.n.map((c) => c * yon),
            0,
          );
        }
      }

      const A = yer(a, 0);
      const B = yer(b, 0);
      const C = yer(b, kalin);
      const D = yer(a, kalin);

      const u = B.p.map((x, j) => x - A.p[j]);
      const w = D.p.map((x, j) => x - A.p[j]);
      const c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const L = Math.hypot(...c) || 1;
      for (const x of [A, B, C, A, C, D]) {
        koy(
          x.p,
          c.map((j) => j / L),
          1,
        );
      }
    }
  }

  return {
    konum: new Float32Array(P),
    normal: new Float32Array(M),
    merkez: new Float32Array(O),
    tohum: new Float32Array(T),
  };
}
