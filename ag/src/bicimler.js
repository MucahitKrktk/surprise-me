// İpliklerin aldığı biçimler. Hepsi aynı N iplikle kurulur; bölüm değişince aynı iplik yeni yerine gider.
import { hex } from './iplik.js';

export const N = 6000;
export const TEL = 60; // uzun iplik sayısı
export const PAY = N / TEL; // her uzun ipliğin parça sayısı

export const BOYA = {
  kok: '#b0101c',
  yun: '#f6f1e7',
  kar: '#e6ecee',
  civit: '#17256b',
  muhabbet: '#f2b300',
  gece: '#0c0c10',
  gul: '#f3a6b8',
  is: '#17151a',
  gok: '#7cc3ea',
  cam: '#0f6b4f',
  nar: '#e2293a',
};

const R = Object.fromEntries(Object.entries(BOYA).map(([k, v]) => [k, hex(v)]));
export { R };

export const rast = (t) => () => {
  t = (t + 0x6d2b79f5) | 0;
  let x = Math.imul(t ^ (t >>> 15), 1 | t);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

const TAU = Math.PI * 2;
const kar = (a, b, k) => a + (b - a) * k;

const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Uzun iplikleri parçalara böl: f(tel, u) → [x,y,z]
function teller(d, f, w, renk, o = () => 1) {
  const p = new Array(12);

  for (let s = 0; s < TEL; s++) {
    const W = w(s);
    for (let j = 0; j < PAY; j++) {
      for (let k = 0; k < 4; k++) {
        const q = f(s, (j + k / 3) / PAY);
        p[k * 3] = q[0];
        p[k * 3 + 1] = q[1];
        p[k * 3 + 2] = q[2];
      }
      d.koy(s * PAY + j, p, W, renk(s, j), o(s, j));
    }
  }
}

const TOHUM = (() => {
  const r = rast(11);

  return Array.from({ length: TEL }, () => {
    const e = [];
    for (let a = 0; a < 3; a++) {
      e.push(Array.from({ length: 3 }, () => [1 + Math.floor(r() * 6), r() * TAU, r() - 0.5]));
    }
    const z = r() * 2 - 1;
    const f = r() * TAU;
    const q = Math.sqrt(1 - z * z);

    return { e, eksen: [q * Math.cos(f), q * Math.sin(f), z], r: r(), r2: r(), r3: r() };
  });
})();

const carpraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const birim = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function kaos(s, u, r, d = 1) {
  const { e } = TOHUM[s];
  const o = [0, 0, 0];
  for (let a = 0; a < 3; a++) {
    for (const [f, faz, g] of e[a]) {
      o[a] += Math.sin(f * u * TAU + faz) * g * 1.7;
    }
  }
  return [o[0] * r * d, o[1] * r * 1.12 * d, o[2] * r];
}

function sarim(s, u, r) {
  // Yumak: 10'arlı tel demetleri, her demet kendi ekseninde
  const g = TOHUM[Math.floor(s / 6)].eksen;
  const a = birim(carpraz(g, Math.abs(g[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0]));
  const b = carpraz(g, a);
  const c = ((s % 6) - 2.5) * 0.115 + (u - 0.5) * 0.09;
  const R0 = r * (0.93 + 0.012 * Math.floor(s / 6));
  const q = Math.sqrt(1 - c * c) * R0;
  const t = u * TAU * 1.02 + s;
  return [0, 1, 2].map((i) => a[i] * Math.cos(t) * q + b[i] * Math.sin(t) * q + g[i] * c * R0);
}

// duzen: 0 karmaşa, 1 düzgün sarılmış yumak
export function yumak(d, y, duzen) {
  const r = y.r;

  teller(
    d,
    (s, u) => {
      let p;

      if (s === TEL - 1) {
        // dışarı sarkan uç
        const t = u;
        p = [
          kar(0, y.kuyruk[0] - y.x, t) + Math.sin(t * 9) * 0.5 * (1 - t),
          kar(-r * 0.95, y.kuyruk[1] - y.y, t * t),
          r * 0.5 * (1 - t) + Math.sin(t * 7) * 0.4,
        ];
      } else {
        const a = kaos(s, u, r, y.dar);
        if (duzen <= 0) {
          p = a;
        } else {
          const b = sarim(s, u, r);
          const k = ss(0, 1, duzen);
          p = [kar(a[0], b[0], k), kar(a[1], b[1], k), kar(a[2], b[2], k)];
        }
      }

      return [p[0] + y.x, p[1] + y.y, p[2]];
    },
    (s) => (s === TEL - 1 ? 0.045 : kar(0.03, 0.052, duzen) * (r / 2.6)),
    (s) => {
      const k = 0.86 + TOHUM[s].r * 0.16;
      return R.yun.map((v) => v * k);
    },
  );
}

// Aynı 60 telden bükülmüş halat, düğüm atılmış. sok: 0..1 ne kadarı söküldü
const dugumYol = (t) => {
  const r = 2 + 0.86 * Math.cos(3 * t);
  return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.86 * Math.sin(3 * t)];
};

export function dugum(d, y, sok = 0) {
  const S = y.r / 2.95;

  teller(
    d,
    (s, u) => {
      const t = u * TAU;
      const c = dugumYol(t);
      const c2 = dugumYol(t + 0.002);
      const T = birim([c2[0] - c[0], c2[1] - c[1], c2[2] - c[2]]);
      let n = birim([c[0] - 2 * Math.cos(2 * t), c[1] - 2 * Math.sin(2 * t), c[2]]);
      const b = birim(carpraz(T, n));
      n = carpraz(b, T);
      const kol = s % 3;
      const i = Math.floor(s / 3);
      const A = t * 7 + (kol * TAU) / 3;
      const ic = i >= 14;
      const B = t * 16 + (i / (ic ? 6 : 14)) * TAU;
      const q = ic ? 0.09 : 0.2;
      const N1 = Math.cos(A) * 0.235 + Math.cos(B) * q;
      const B1 = Math.sin(A) * 0.235 + Math.sin(B) * q;
      const p = [0, 1, 2].map((k) => (c[k] + n[k] * N1 + b[k] * B1) * S);

      if (sok > 0) {
        const sira = ((s * 37) % TEL) / TEL; // hangi tel önce çekiliyor
        const k = ss(0, 1, (sok * 1.36 - sira) / 0.25 - (1 - u) * 0.25 + 0.0);

        if (k > 0) {
          const yy = -y.y - y.H * 1.25;
          const q2 = [
            (TOHUM[s].r - 0.5) * y.r * 2.6 + Math.sin(u * 5 + s) * 1.6,
            yy - u * 1.5,
            (TOHUM[s].r2 - 0.5) * 3,
          ];
          const g = k * k;
          p[0] = kar(p[0], q2[0], k) + Math.sin(u * 11 + s) * Math.sin(k * Math.PI) * 0.8;
          p[1] = kar(p[1], q2[1], g) + Math.sin(k * Math.PI) * Math.sin(u * 7 + s * 2) * 0.5;
          p[2] = kar(p[2], q2[2], k);
        }
      }

      return [p[0] + y.x, p[1] + y.y, p[2]];
    },
    () => 0.05 * S,
    (s) => {
      const k = 0.84 + TOHUM[s].r * 0.18;
      return R.yun.map((v) => v * k);
    },
  );
}

// Çarpı işi harf: piksel başına iki iplik. i'den başlar, yeni i döner.
const cp = new Array(12);

export function capraz(d, i, x, y, z, b, w, renk, o = 1) {
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const t = (k / 3) * 2 - 1;
      cp[k * 3] = x + t * b * 0.42;
      cp[k * 3 + 1] = y + t * s * b * 0.42;
      cp[k * 3 + 2] = z + (1 - t * t) * b * 0.25 + (s > 0 ? w * 1.3 : 0);
    }
    d.koy(i++, cp, w, renk, o);
  }
  return i;
}

export function harfDik(d, i, g, x, y, z, b, renk, o = 1, son = N) {
  for (const [px, py] of g.n) {
    if (i + 2 > son) break;
    i = capraz(d, i, x + (px + 0.5 - g.en / 2) * b, y - (py + 5) * b, z, b, b * 0.2, renk, o);
  }
  return i;
}

const yay = new Array(12);

export function kavis(d, i, a, b, e, w, renk, o = 1) {
  for (let k = 0; k < 4; k++) {
    const t = k / 3;
    const m = 4 * t * (1 - t);
    for (let q = 0; q < 3; q++) {
      yay[k * 3 + q] = kar(a[q], b[q], t) + e[q] * m;
    }
  }
  d.koy(i, yay, w, renk, o);
}

export function kalaniGizle(d, i, x = 0, y = 0) {
  for (; i < N; i++) {
    d.bos(i, x + Math.sin(i) * 2, y + Math.cos(i * 1.7) * 2, -2);
  }
}

// Harfler, ağın onları koyduğu yerde. yer: [[x,y,z]...], bag: [[a,b,p]...]
export function harfler(d, kan, abece, yer, bag, y, don) {
  let i = 0;
  const c = Math.cos(don);
  const s = Math.sin(don);
  // Merkeze yığılan harfler okunabilsin diye uzaklık yumuşatılır, yönler aynı kalır
  const ac = (v) => {
    const l = Math.hypot(...v) || 1;
    const k = l ** -0.5;
    return v.map((q) => q * k);
  };
  const P = yer
    .map(ac)
    .map(([a, b, e]) => [(a * c + e * s) * y.r + y.x, b * y.r * y.boy + y.y, (-a * s + e * c) * y.r * 0.5]);
  abece.forEach((h, k) => {
    const u = 'aeıioöuüâ'.includes(h);
    i = harfDik(d, i, kan.harf(h), P[k][0], P[k][1], P[k][2], y.b, u ? R.nar : R.civit);
  });
  const r = rast(4);

  for (const [a, b, p] of bag) {
    const n = Math.min(16, Math.round(p * 24));
    const u = 'aeıioöuüâ'.includes(abece[b]);

    for (let k = 0; k < n && i < N; k++) {
      const g = 0.2 + r() * 0.5;

      kavis(
        d,
        i++,
        [P[a][0], P[a][1], P[a][2] - 0.5],
        [P[b][0], P[b][1], P[b][2] - 0.5],
        [(r() - 0.5) * g * 1.6, (r() - 0.5) * g * 1.6, -1.2 - r()],
        [0.012, 0.004],
        u ? R.nar : R.civit,
        0.42,
      );
    }
  }

  kalaniGizle(d, i, y.x, y.y);
}

// Cümle ve harflerin birbirine attığı yaylar
const KATR = [R.muhabbet, R.gul, R.gok];

export function dikkat(d, kan, cumle, A, y, odak) {
  const s = [...cumle];
  const en = Math.max(26, kan.olcu(s));
  const b = Math.min(0.085, (y.en * 2) / en);
  let x = y.x - (kan.olcu(s) * b) / 2;
  let i = 0;
  const X = s.map((h) => {
    const g = kan.harf(h);
    const m = x + (g.en * b) / 2;
    x += g.en * b;
    return m;
  });
  const Y = y.y;
  s.forEach((h, k) => {
    i = harfDik(d, i, kan.harf(h), X[k], Y - 4.5 * b, 0, b, odak === k ? R.muhabbet : R.yun, 1, 3000);
  });
  const l = [];

  for (let t = 1; t <= s.length; t++) {
    for (let kat = 0; kat < A[t].length; kat++) {
      for (let h = 0; h < A[t][kat].length; h++) {
        for (let q = 1; q < t; q++) {
          const w = A[t][kat][h][q];
          if (w > 0.05) {
            l.push([w, t - 1, q - 1, kat, h]);
          }
        }
      }
    }
  }

  l.sort((a, c) => c[0] - a[0]);
  const pay = [0, 0, 0];

  for (const [w, t, q, kat, h] of l) {
    if (i >= N) break;
    if (odak < 0 && ++pay[kat] > 420) continue;
    const secili = odak < 0 || odak === t;
    const m = Math.abs(X[t] - X[q]);
    const taban = Y + b * 3.4;
    const n = secili ? Math.max(1, Math.round(w * (odak < 0 ? 3 : 7))) : 1;

    for (let k = 0; k < n && i < N; k++) {
      kavis(
        d,
        i++,
        [X[t] + (h - 1.5) * b * 0.8, taban, kat * 0.12],
        [X[q] + (h - 1.5) * b * 0.8, taban, kat * 0.12],
        [0, Math.min(y.tepe, 0.22 + m * (0.4 + kat * 0.09) + k * 0.05 + h * 0.03), kat * 0.35],
        secili ? 0.007 + w * 0.028 : 0.006,
        KATR[kat],
        secili ? 0.95 : 0.1,
      );
    }
  }

  kalaniGizle(d, i, y.x, Y);
  return X;
}

// Gözün içi: ilmekler → 96 → 48 → 10; ipliğin kalınlığı o an gerçekten taşıdığı sinyal
export function goz(d, G, a, T, y) {
  const x = a[0];
  const h = 1 / T.s; // normal ızgaranın çizimdeki hücre boyu (0..1 alan)
  const kon = (k) => {
    const gx = ((k % 20) + 0.5 - 10) * h + T.mx;
    const gy = (Math.floor(k / 20) + 0.5 - 10) * h + T.my;
    return [y.kx + (gx - 0.5) * y.kb, y.ky - (gy - 0.5) * y.kb, 0];
  };
  let i = 0;
  const b = h * y.kb;
  for (let k = 0; k < 400 && T.dolu; k++) {
    if (x[k] > 0.04) {
      const p = kon(k);
      i = capraz(d, i, p[0], p[1], 0, b, b * (0.012 + 0.205 * x[k]), R.is);
    }
  }
  const dg = (l, k) => y.dugum(l, k, G.boy[l]);
  const yol = [1500, 900, 480];

  for (let l = 0; l < 3 && T.dolu; l++) {
    const n = G.boy[l];
    const m = G.boy[l + 1];
    const e = [];
    for (let q = 0; q < m; q++) {
      for (let k = 0; k < n; k++) {
        const c = G.W[l][q * n + k] * a[l][k];
        if (Math.abs(c) > 1e-3) {
          e.push([c, k, q]);
        }
      }
    }
    e.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
    const enb = Math.abs(e[0]?.[0] ?? 1);

    for (const [c, k, q] of e.slice(0, yol[l])) {
      const p = l ? dg(l, k) : kon(k);
      const r = dg(l + 1, q);
      const v = Math.abs(c) / enb;

      const yy = [0, 1, 2, 3].flatMap((j) => {
        const t = j / 3;
        const e = t * t * (3 - 2 * t);
        return [kar(p[0], r[0], y.dik ? e : t), kar(p[1], r[1], y.dik ? t : e), -0.3 + (j % 3 ? v * 0.3 : 0)];
      });
      d.koy(i++, yy, 0.003 + v * 0.028, c > 0 ? R.kok : R.yun, 0.25 + 0.75 * v);
    }
  }

  for (let l = 1; l < 4; l++) {
    const z = l < 3 ? a[l] : a[4];
    const m = Math.max(...z, 1e-6);
    for (let k = 0; k < z.length; k++) {
      const p = dg(l, k);
      const v = T.dolu ? z[k] / m : 0;
      const u = l === 3 ? 0.1 + 0.16 * v : (0.03 + 0.09 * v) * y.nb;
      i = capraz(d, i, p[0], p[1], 0.05, u, u * 0.22, l === 3 && v > 0.99 ? R.kok : R.is);
    }
  }

  kalaniGizle(d, i, y.x, y.y);
}

// Hayal: her iplik bir noktanın gürültüden biçime yolu
export function hayal(d, yol, y, renk, tam) {
  const r = rast(8);

  for (let i = 0; i < N; i++) {
    const p = [];
    const z0 = (r() - 0.5) * 3 - 1.2;
    const e = [(r() - 0.5) * 0.14, (r() - 0.5) * 0.14];
    for (let k = 0; k < 4; k++) {
      const j = tam ? k : 0;
      p.push(
        yol[i * 8 + j * 2] * y.r + y.x + (tam ? 0 : e[0] * (k - 1.5)),
        yol[i * 8 + j * 2 + 1] * y.r + y.y + (tam ? 0 : e[1] * (k - 1.5)),
        tam ? [z0 - 1, z0 * 0.4 - 0.9, -0.45, 0][k] : z0,
      );
    }
    const c = renk(i, r());
    d.koy(i, p, tam ? [0.001, 0.003, 0.014, 0.04].map((v) => (v * y.r) / 2.2) : 0.017, c, tam ? 1 : 0.8);
  }
}

// Kilim: 45 ilmek en, her seçim iki sıra
export const KE = 45;
export const KS = 60;

export const KPAL = [
  ['#b0101c', '#17256b', '#f2b300', '#b0101c', '#0f6b4f', '#f6f1e7'],
  ['#17151a', '#f6f1e7', '#e2293a', '#17151a', '#f6f1e7', '#7cc3ea'],
];

export function kilimRenk(sira, x, satirlar) {
  const s = satirlar[sira];
  const c = Math.abs(x - (KE - 1) / 2);
  const m = (((c - s.o) % 18) + 18) % 18;
  return KPAL[s.bildi ? 0 : 1][Math.floor(m / 3)];
}

export function kilim(d, satirlar, y) {
  let i = 0;
  const a = y.en / KE;
  const b = y.boy / KS;
  const x0 = y.x - y.en / 2;
  const y0 = y.y - y.boy / 2;

  for (let k = 0; k <= KE; k++) {
    kavis(
      d,
      i++,
      [x0 + k * a, y0 - 0.32, -0.05],
      [x0 + k * a, y0 + y.boy + 0.32, -0.05],
      [0, 0, 0],
      0.011,
      R.yun,
    );
  }

  const p = new Array(12);

  for (let s = 0; s < KS; s++) {
    for (let x = 0; x < KE; x++) {
      for (let k = 0; k < 2; k++) {
        if (i >= N) return;
        if (!satirlar[s]) {
          d.bos(i++, x0 + (x < KE / 2 ? -3 : y.en + 3), y0 + s * b, 1);
          continue;
        }
        const yy = y0 + (s + 0.25 + k * 0.5) * b;
        const kk = (x + k + s) % 2;
        for (let q = 0; q < 4; q++) {
          p[q * 3] = x0 + (x + q / 3) * a;
          p[q * 3 + 1] = yy;
          p[q * 3 + 2] = (kk ? 0.045 : 0.015) * Math.sin((q / 3) * Math.PI) + 0.02;
        }
        d.koy(i++, p, b * 0.3, hex2(kilimRenk(s, x, satirlar)));
      }
    }
  }

  kalaniGizle(d, i, y.x, y.y);
}

const HB = new Map();

const hex2 = (h) => {
  if (!HB.has(h)) {
    HB.set(h, hex(h));
  }
  return HB.get(h);
};
