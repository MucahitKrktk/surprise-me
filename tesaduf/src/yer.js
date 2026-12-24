// Binanın ölçüleri, dairelerdeki noktalar ve bir noktadan ötekine yürüme yolu.
import { DAIRE } from './sakinler.js';

export const KH = 3.1; // kat yüksekliği
export const OE = 8.2; // oda eni
export const ME = 3.4; // merdiven boşluğu eni
export const DR = 4.2; // derinlik
export const DV = 0.2; // duvar
export const KAT = 5;
export const ortaX = { sol: -(ME / 2 + DV + OE / 2), sag: ME / 2 + DV + OE / 2 };
const PI = Math.PI;
const Y = PI / 2;

// x: -4 dış duvar, +4 merdiven tarafı (sağ dairelerde aynalanır); z: 0 arka duvar, 4 kesik ön yüz
// [x, z, dönüş, yükseklik]
export const NOKTA = {
  Z: {
    yatak: [-3.0, 0.7, 0, 0.55],
    kapi: [3.2, 3.4, -0.3],
    kasa: [0.2, 1.6, 0],
    defter: [0.2, 1.6, 0],
    tabure: [2.1, 2.2, -0.5, 0.52],
    raf: [1.6, 1.0, PI],
    kedi: [1.05, 2.3, 0.4, 1.02],
  },
  K: {
    yatak: [-3.0, 0.7, 0, 0.55],
    divan: [-0.9, 1.0, 0.1, 0.5],
    masa: [0.7, 2.5, Y, 0.52],
    masa2: [2.1, 2.5, -Y, 0.52],
    ocak: [2.9, 1.1, PI],
    kedi: [-0.25, 1.0, 0.5, 0.52],
  },
  1: {
    piyano: [-2.72, 1.9, -Y, 0.55],
    piyanoustu: [-3.62, 1.5, 1.2, 1.32],
    pencere: [-1.9, 0.75, PI],
    koltuk: [-0.8, 1.0, 0.25, 0.5],
    cicek: [0.3, 0.95, PI],
    ocak: [1.45, 1.1, PI],
    masa: [0.75, 2.6, Y, 0.52],
    yatak: [3.0, 0.7, 0, 0.55],
    kapi: [2.9, 2.9, Y],
    esik: [3.75, 2.9, -Y],
    kedi: [-0.1, 1.5, 0.3, 0.03],
  },
  2: {
    yatak: [-3.0, 0.7, 0, 0.55],
    koltuk: [0.35, 1.0, -0.35, 0.5],
    masa: [0.9, 2.6, Y, 0.52],
    ocak: [2.2, 1.1, PI],
    ayna: [3.55, 1.0, PI],
    kedi: [-2.15, 0.9, 0.2, 0.62],
  },
  3: {
    yatak: [-3.0, 0.7, 0, 0.45],
    kucukyatak: [-3.0, 0.7, 0, 1.62],
    oyun: [-0.9, 2.6, 0.4],
    dinle: [-2.7, 2.9, 0.9],
    koltuk: [-0.1, 1.0, 0, 0.5],
    masa: [1.0, 2.5, Y, 0.52],
    masa2: [2.4, 2.5, -Y, 0.52],
    ocak: [2.9, 1.1, PI],
    kedi: [-1.7, 2.35, 0.6, 0.03],
  },
  4: {
    yatak: [-3.0, 0.7, 0, 0.55],
    saat: [-1.7, 0.85, PI],
    koltuk: [-0.7, 1.05, 0.4, 0.5],
    masa: [1.1, 2.4, Y, 0.52],
    misafir: [2.5, 2.4, -Y, 0.52],
    ocak: [2.9, 1.1, PI],
    kedi: [0.1, 1.9, -0.5, 0.03],
  },
  5: {
    yatak: [-3.0, 0.7, 0, 0.55],
    masa: [-0.8, 1.5, Y, 0.52],
    masaustu: [0.35, 1.2, -0.7, 0.8],
    ocak: [2.8, 1.1, PI],
    kapi: [3.4, 2.9, Y],
  },
  6: {
    yatak: [-3.0, 0.55, 0, 0.55],
    yatak2: [-3.0, 1.1, 0, 0.55],
    koltuk: [-0.9, 1.0, 0, 0.5],
    pencere: [0.75, 0.75, PI],
    masa: [0.2, 2.7, Y, 0.52],
    ocak: [2.2, 1.1, PI],
    buzdolabi: [3.35, 1.15, PI],
    kedi: [1.5, 0.5, 0.6, 0.95],
    kedi2: [-0.25, 1.0, 0.3, 0.52],
  },
  7: {
    yatak: [-3.0, 0.7, 0, 0.55],
    pencere: [-1.4, 0.75, PI],
    daktilo: [-0.75, 1.7, Y, 0.52],
    masaustu: [0.35, 1.35, -0.8, 0.8],
    kitaplik: [1.35, 1.0, PI],
    masa: [1.35, 2.8, Y, 0.52],
    ocak: [2.95, 1.1, PI],
  },
  8: {
    kedi: [-0.4, 2.2, 0.3, 0.03],
    pencere: [-0.9, 0.8, PI],
    sen: [-0.2, 2.0, 0.1],
    hos1: [1.3, 2.3, -1.1],
    hos2: [2.1, 2.9, -1.3],
    hos3: [2.7, 2.1, -1.2],
  },
};

const MERDIVEN = {
  0: [0, 3.2, 0.3],
  1: [0.1, 3.2, -0.4],
  2: [-0.3, 3.2, Y],
  '2b': [0.3, 3.2, -Y],
  3: [-0.7, 3.2, -Y],
};

const CATI = {
  ip: [-5.4, 2.2, PI],
  korkuluk: [5.0, 3.5, 0.2],
  korkuluk2: [5.8, 3.5, -0.1],
  kumes: [8.0, 2.3, 2.6],
  kedi: [-1.2, 3.7, 0.4],
};

export const DIS = -19; // sokağın sahne dışı ucu

// "4:masa" ya da kendi dairesinde "masa" → dünya konumu
export function yer(ad, daire) {
  if (ad === 'sokak') return { tur: 'sokak', k: 0, x: DIS, y: 0, z: 6, r: 0, h: 0 };
  let [d, n] = ad.includes(':') ? ad.split(':') : [daire, ad];
  if (d === 'merdiven') {
    const [x, z, r] = MERDIVEN[n];
    const k = parseInt(n, 10);
    return { tur: 'merdiven', k, x, y: k * KH, z, r, h: 0 };
  }
  if (d === 'cati') {
    const [x, z, r] = CATI[n];
    return { tur: 'cati', k: KAT, x, y: KAT * KH, z, r, h: 0 };
  }
  const q = NOKTA[d]?.[n];
  if (!q) {
    throw new Error(`Bilinmeyen yer: ${ad} (${daire})`);
  }
  const { kat, yan } = DAIRE[d];
  const s = yan === 'sag' ? -1 : 1;

  return {
    tur: 'oda',
    daire: d,
    yan,
    k: kat,
    x: ortaX[yan] + q[0] * s,
    y: kat * KH,
    z: q[1],
    r: q[2] * s,
    h: q[3] ?? 0,
  };
}

const SX = 1.15;

function sahanliga(a) {
  const y = a.k * KH;
  if (a.tur === 'merdiven') return [[a.x, y, a.z]];
  if (a.tur === 'sokak')
    return [
      [a.x, 0, a.z],
      [0, 0, 6],
      [0, 0, 3.3],
    ];
  if (a.tur === 'cati')
    return [
      [a.x, y, a.z],
      [0, y, 3.3],
    ];
  const e = a.yan === 'sol' ? -1 : 1;
  return [
    [a.x, y, a.z],
    [a.x, y, 3.4],
    [e * (ME / 2 + 0.35), y, 3.3],
    [e * 0.9, y, 3.3],
  ];
}

export function yol(a, b) {
  let p;

  if (a.tur === 'oda' && b.tur === 'oda' && a.daire === b.daire) {
    p =
      Math.abs(a.x - b.x) < 0.9
        ? [
            [a.x, a.y, a.z],
            [b.x, b.y, b.z],
          ]
        : [
            [a.x, a.y, a.z],
            [a.x, a.y, 3.4],
            [b.x, b.y, 3.4],
            [b.x, b.y, b.z],
          ];
  } else if (a.tur === b.tur && a.tur !== 'oda' && a.k === b.k) {
    p = [
      [a.x, a.y, a.z],
      [b.x, b.y, b.z],
    ];
  } else {
    p = sahanliga(a);
    const yukari = b.k > a.k;

    for (let k = a.k; k !== b.k; k += yukari ? 1 : -1) {
      const t = Math.min(k, yukari ? k : k - 1) * KH;
      const u = [
        [-SX, t, 3.1],
        [-SX, t, 0.7],
        [SX, t + KH / 2, 0.7],
        [SX, t + KH / 2, 1.85],
        [-SX, t + KH, 1.85],
        [-SX, t + KH, 3.1],
      ];
      p.push(...(yukari ? u : u.reverse()));
    }

    p.push(...sahanliga(b).reverse());
  }

  const boy = [0];
  for (let i = 1; i < p.length; i++) {
    boy.push(boy[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]));
  }
  return { p, boy, L: boy.at(-1) };
}

// Yolda d metre yürüyünce neredeyiz?
export function yolda(y, d) {
  const { p, boy } = y;
  let i = 1;
  while (i < p.length - 1 && boy[i] < d) {
    i++;
  }
  const n = boy[i] - boy[i - 1];
  const k = n > 0 ? Math.min(1, Math.max(0, (d - boy[i - 1]) / n)) : 1;
  const a = p[i - 1];
  const b = p[i] ?? a;
  return {
    x: a[0] + (b[0] - a[0]) * k,
    y: a[1] + (b[1] - a[1]) * k,
    z: a[2] + (b[2] - a[2]) * k,
    r: Math.atan2(b[0] - a[0], b[2] - a[2]),
  };
}
