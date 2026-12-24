// Şehrin planı: kıyı, tepeler, hatlar, zaman çizelgesi, kamera. Çizimden bağımsız, saf hesap.
// x doğu, z güney, y yukarı. Ölçek oyuncak maket ölçeği, yönler gerçek.
import { CatmullRomCurve3, Vector3 } from 'three';

export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const duz = (x, a, b) => kis((x - a) / (b - a));

export const ara = (x, a, b) => {
  const t = duz(x, a, b);
  return t * t * (3 - 2 * t);
};

export const kar = (a, b, t) => a + (b - a) * t;

// Su: yarıçaplı çizgiler [x, z, yarı genişlik]
const SU = [
  [
    [60, -1500, 90],
    [30, -420, 78],
    [0, -230, 80],
    [-5, -70, 78],
    [10, 60, 80],
    [20, 140, 102],
    [40, 235, 165],
    [60, 430, 270],
    [100, 1500, 900],
  ],
  [
    [-60, 94, 34],
    [-125, 94, 28],
    [-235, 94, 30],
    [-330, 72, 26],
    [-400, 34, 22],
    [-440, -30, 17],
    [-452, -120, 9],
    [-440, -190, 3],
  ],
  [
    [-1500, 640, 200],
    [-520, 440, 100],
    [40, 440, 120],
  ],
];

// Kıyıya uzaklık: karada artı, suda eksi
export function kiyi(x, z) {
  let m = 1e9;

  for (const l of SU) {
    for (let i = 0; i < l.length - 1; i++) {
      const a = l[i];
      const b = l[i + 1];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const t = kis(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));

      m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - (a[2] + (b[2] - a[2]) * t));
    }
  }

  return m;
}

const TEPE = [
  [-178, -12, 21, 62],
  [-235, 12, 20, 34],
  [-195, -225, 26, 95],
  [-330, -160, 24, 120],
  [-212, 182, 17, 52],
  [-125, 215, 10, 45],
  [-360, 210, 16, 90],
  [165, -70, 24, 95],
  [226, -112, 34, 42],
  [215, 60, 10, 80],
  [-507, -82, 40, 40],
  [-300, -20, 18, 60],
  [330, -200, 30, 150],
  [-560, 120, 22, 110],
  [-420, -330, 30, 160],
];

export function hamYuk(x, z) {
  const k = kiyi(x, z);
  if (k <= 0) return -5 - 15 * ara(-k, 0, 42);
  let h = 0;
  for (const [a, b, g, r] of TEPE) {
    h += g * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
  }
  h += 1.6 * Math.sin(x * 0.03) * Math.cos(z * 0.027) * ara(k, 20, 90);
  return 2.2 + Math.max(0, h) * ara(k, 3, 46);
}

// Hatlar. nokta: [x, z, y] (y yoksa zemin). bin/in: yolcunun bindiği ve indiği nokta.
export const HATLAR = [
  {
    id: 'otobus',
    kod: 'Otobüs',
    ad: 'Otobüs',
    renk: '#f5b800',
    yazi: '#1c1a14',
    boy: 3.4,
    tavan: 3.55,
    bin: [-101, -62],
    in: [-184, -206],
    cik: 26,
    gir: 60,
    nokta: [
      [-104, 6],
      [-102, -30],
      [-101, -62],
      [-103, -88],
      [-126, -128],
      [-160, -172],
      [-184, -206],
      [-206, -228],
      [-240, -246],
    ],
    durak: [
      ['Beşiktaş', 0],
      ['Barbaros Bulvarı', 0.42],
      ['Zincirlikuyu', 1],
    ],
    gecis: [[-186, null, -214]],
  },
  {
    id: 'metrobus',
    kod: 'Metrobüs',
    ad: 'Metrobüs',
    renk: '#e4571b',
    yazi: '#ffffff',
    boy: 4.8,
    tavan: 3.65,
    bin: [-187, -222],
    in: [197, 150],
    gir: 90,
    cik: 40,
    nokta: [
      [-330, -224],
      [-260, -222],
      [-187, -222],
      [-150, -225, 28],
      [-95, -226, 32],
      [0, -226, 35],
      [95, -226, 32],
      [134, -216, 27],
      [166, -160],
      [180, -70],
      [193, 30],
      [198, 105],
      [197, 150],
      [196, 205],
    ],
    durak: [
      ['Zincirlikuyu', 0],
      ['15 Temmuz Şehitler Köprüsü', 0.12],
      ['Altunizade', 0.62],
      ['Söğütlüçeşme', 1],
    ],
    gecis: [[190, null, 153]],
  },
  {
    id: 'marmaray',
    kod: 'Marmaray',
    ad: 'Marmaray',
    renk: '#2f6f8f',
    yazi: '#ffffff',
    boy: 5.4,
    tavan: 3.7,
    bin: [184, 152],
    in: [-226, 262],
    gir: 70,
    cik: 95,
    yan: 1,
    nokta: [
      [190, 260],
      [186, 205],
      [184, 152],
      [181, 118],
      [172, 92, -2],
      [148, 68, -14],
      [104, 50, -23],
      [50, 54, -30],
      [0, 85, -33],
      [-50, 122, -31],
      [-100, 158, -27],
      [-165, 212, -23],
      [-226, 262, -20],
      [-290, 296, -24],
      [-350, 300, -28],
    ],
    durak: [
      ['Söğütlüçeşme', 0],
      ['Üsküdar', 0.24],
      ['Sirkeci', 0.7],
      ['Yenikapı', 1],
    ],
    gecis: [[-232, -14, 266]],
  },
  {
    id: 'metro',
    kod: 'M2',
    ad: 'Metro',
    renk: '#0b8a4b',
    yazi: '#ffffff',
    boy: 4.6,
    tavan: 3.6,
    bin: [-238, 266],
    in: [-172, -60],
    gir: 40,
    cik: 70,
    yan: -1,
    nokta: [
      [-238, 330, -11],
      [-238, 266, -11],
      [-237, 210, -8],
      [-236, 168, 3],
      [-235, 138, 12],
      [-235, 94, 15],
      [-235, 52, 14],
      [-233, 26, 9],
      [-222, 0, 5],
      [-196, -34, 4],
      [-172, -60, 4],
      [-150, -86, 0],
      [-120, -130, -6],
    ],
    durak: [
      ['Yenikapı', 0],
      ['Vezneciler', 0.2],
      ['Haliç', 0.47],
      ['Şişhane', 0.72],
      ['Taksim', 1],
    ],
    gecis: [
      [-166, 8, -66],
      [-157, 14, -62],
      [-156, null, -54],
    ],
  },
  {
    id: 'nostaljik',
    kod: 'T2',
    ad: 'Nostaljik tramvay',
    renk: '#c4142b',
    yazi: '#ffffff',
    boy: 3.4,
    tavan: 3.7,
    bin: [-163, -50],
    in: [-181, 17],
    gir: 34,
    cik: 14,
    nokta: [
      [-140, -88],
      [-154, -70],
      [-163, -50],
      [-171, -20],
      [-181, 17],
      [-188, 34],
    ],
    durak: [
      ['Taksim', 0],
      ['Galatasaray', 0.5],
      ['Tünel', 1],
    ],
    gecis: [[-178, null, 25]],
  },
  {
    id: 'tunel',
    kod: 'F2',
    ad: 'Tünel',
    renk: '#7d5038',
    yazi: '#ffffff',
    boy: 3,
    tavan: 3.4,
    bin: [-172, 27],
    in: [-134, 54],
    gir: 0,
    cik: 0,
    yan: -1,
    nokta: [
      [-182, 20, 11],
      [-172, 27, 7],
      [-150, 42.6, -4],
      [-134, 54, -11],
      [-126, 60, -13.5],
    ],
    durak: [
      ['Beyoğlu', 0],
      ['Karaköy', 1],
    ],
    gecis: [[-128, null, 56]],
  },
  {
    id: 'tramvay',
    kod: 'T1',
    ad: 'Tramvay',
    renk: '#1f6fd0',
    yazi: '#ffffff',
    boy: 4,
    tavan: 3.6,
    bin: [-122, 57],
    in: [-124, 134],
    gir: 60,
    cik: 60,
    nokta: [
      [-98, -10],
      [-102, 20],
      [-113, 44],
      [-122, 57, 3.4],
      [-125, 68, 7.4],
      [-125, 94, 12.6],
      [-125, 120, 7.4],
      [-124, 134, 3.4],
      [-114, 146],
      [-101, 162],
      [-96, 200],
    ],
    durak: [
      ['Karaköy', 0],
      ['Eminönü', 1],
    ],
    gecis: [[-130, null, 139]],
  },
  {
    id: 'halic',
    kod: 'T5',
    ad: 'Haliç tramvayı',
    renk: '#7a4fb5',
    yazi: '#ffffff',
    boy: 3.6,
    tavan: 3.6,
    bin: [-138, 133],
    in: [-440, 21],
    gir: 0,
    cik: 45,
    nokta: [
      [-112, 134.5],
      [-138, 133],
      [-180, 131],
      [-235, 133],
      [-325, 108],
      [-398, 71],
      [-428, 43],
      [-440, 21],
      [-458, -12],
      [-466, -50],
    ],
    durak: [
      ['Eminönü', 0],
      ['Fener', 0.4],
      ['Balat', 0.55],
      ['Eyüpsultan Teleferik', 1],
    ],
    gecis: [[-447, null, 27]],
  },
  {
    id: 'teleferik',
    kod: 'TF2',
    ad: 'Teleferik',
    renk: '#0f9d94',
    yazi: '#ffffff',
    boy: 4.6,
    tavan: 3.2,
    bin: [-455, 26],
    in: [-455, 26],
    tepe: [-506, -74],
    gir: 0,
    cik: 0,
    nokta: [
      [-455, 26, 8],
      [-468, 0, 22],
      [-487, -37, 38],
      [-506, -74, 49],
    ],
    durak: [
      ['Eyüp', 0],
      ['Piyer Loti', 0.5],
      ['Eyüp', 1],
    ],
    gecis: [
      [-441, 6, 30],
      [-430, 3, 22],
    ],
  },
  {
    id: 'vapur',
    kod: 'Vapur',
    ad: 'Vapur',
    renk: '#17335c',
    yazi: '#ffffff',
    boy: 7.4,
    tavan: 6.7,
    bin: [-419, 12],
    in: [-70, -66],
    gir: 0,
    cik: 0,
    su: 1,
    nokta: [
      [-430, -8, 0],
      [-419, 12, 0],
      [-396, 37, 0],
      [-330, 73, 0],
      [-235, 95, 0],
      [-160, 94, 0],
      [-90, 95, 0],
      [-35, 104, 0],
      [14, 98, 0],
      [32, 66, 0],
      [22, 20, 0],
      [0, -22, 0],
      [-38, -56, 0],
      [-70, -66, 0],
      [-84, -70, 0],
    ],
    durak: [
      ['Eyüpsultan', 0],
      ['Karaköy', 0.5],
      ['Kız Kulesi', 0.72],
      ['Beşiktaş', 1],
    ],
    gecis: [[-84, 3.2, -62]],
  },
];

const ADIM = 2;

export class Yol {
  constructor(h) {
    const v = h.nokta.map(([x, z, y]) => new Vector3(x, y ?? 0, z));
    const c = new CatmullRomCurve3(v, false, 'centripetal');
    const n = Math.ceil(c.getLength() / ADIM);

    c.arcLengthDivisions = n * 4;
    c.updateArcLengths();

    this.n = n;
    this.p = [];
    this.L = c.getLength();
    this.d = this.L / n;

    for (let i = 0; i <= n; i++) {
      const u = c.getUtoTmapping(i / n);
      const q = c.getPoint(u);
      const f = u * (v.length - 1);
      const k = Math.min(Math.floor(f), v.length - 2);
      const t = f - k;
      const z = h.su ? 0 : Math.max(2.4, hamYuk(q.x, q.z));

      const deg = (j) => h.nokta[j][2] ?? z;
      this.p.push([
        q.x,
        h.tepe || h.id === 'tunel'
          ? q.y
          : h.nokta[k][2] === undefined && h.nokta[k + 1][2] === undefined
            ? z
            : kar(deg(k), deg(k + 1), t * t * (3 - 2 * t)),
        q.z,
      ]);
    }

    if (!h.su && h.id !== 'teleferik') {
      for (let g = 0; g < 14; g++) {
        const y = this.p.map((q) => q[1]);
        for (let i = 1; i < n; i++) {
          this.p[i][1] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4;
        }
      }
    }
  }

  yer(s) {
    const f = kis(s / this.d, 0, this.n);
    const i = Math.min(Math.floor(f), this.n - 1);
    const t = f - i;
    const a = this.p[i];
    const b = this.p[i + 1];
    const fazla = s < 0 ? s : s > this.L ? s - this.L : 0;
    const L = this.d;

    const g = fazla / L;
    return [kar(a[0], b[0], t + g), kar(a[1], b[1], t + g), kar(a[2], b[2], t + g)];
  }

  yon(s, e = 1.5) {
    const a = this.yer(s - e);
    const b = this.yer(s + e);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const L = Math.hypot(...d) || 1;
    return d.map((q) => q / L);
  }

  bul(x, z) {
    let en = 0;
    let m = 1e9;
    this.p.forEach((q, i) => {
      const d = (q[0] - x) ** 2 + (q[2] - z) ** 2;
      if (d < m) {
        m = d;
        en = i;
      }
    });
    return en * this.d;
  }
}

export const YOL = HATLAR.map((h) => new Yol(h));

HATLAR.forEach((h, i) => {
  h.s0 = YOL[i].bul(...h.bin);
  h.s1 = h.tepe ? YOL[i].L : YOL[i].bul(...h.in);
});

// Yola yakın zemin yola uyar; köprü ve tünel üstü kendi hâlinde kalır.
const HUCRE = 10;
const izgara = new Map();

YOL.forEach((y, i) => {
  if (HATLAR[i].su || HATLAR[i].tepe) return;
  y.tur = y.p.map(([x, h, z]) => {
    const f = h - hamYuk(x, z);
    return f > 3.2 ? 'kopru' : f < -5.5 || HATLAR[i].id === 'tunel' ? 'tunel' : 'yer';
  });
  y.p.forEach((q, k) => {
    if (y.tur[k] === 'tunel') return;
    const a = `${Math.floor(q[0] / HUCRE)},${Math.floor(q[2] / HUCRE)}`;
    if (!izgara.has(a)) {
      izgara.set(a, []);
    }
    izgara.get(a).push([q[0], q[1], q[2], y.tur[k], i]);
  });
});

export function yolaUzak(x, z, yalnizYer = false) {
  let m = 99;
  let h = 0;
  const a = Math.floor(x / HUCRE);
  const b = Math.floor(z / HUCRE);

  for (let i = a - 2; i <= a + 2; i++) {
    for (let j = b - 2; j <= b + 2; j++) {
      for (const q of izgara.get(`${i},${j}`) ?? []) {
        if (yalnizYer && q[3] !== 'yer') continue;
        const d = Math.hypot(x - q[0], z - q[2]);
        if (d < m) {
          m = d;
          h = q[1];
        }
      }
    }
  }

  return [m, h];
}

export function yuk(x, z) {
  const h = hamYuk(x, z);
  if (h < 0) return h;
  const [d, y] = yolaUzak(x, z, true);
  return d > 15 ? h : kar(y - 0.12, h, ara(d, 5.5, 15));
}

// Tünellerin kesiti: kamera tarafında kalan toprağın hattan uzaklığı (artı = kesilir)
export const KESIT = [2, 3, 5];

const kesPar = KESIT.map((i) => {
  const y = YOL[i];
  const l = [];
  y.p.forEach((q, k) => {
    if (k % 2 === 0 || k === y.n) {
      l.push([q[0], q[2], y.tur[k] === 'tunel']);
    }
  });
  return { l, yan: HATLAR[i].yan };
});

export function kesit(j, x, z) {
  const { l, yan } = kesPar[j];
  let m = 1e9;
  let o = -90;

  for (let i = 0; i < l.length - 1; i++) {
    if (!l[i][2] && !l[i + 1][2]) continue;

    const a = l[i];
    const b = l[i + 1];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const LL = dx * dx + dz * dz;
    const t = ((x - a[0]) * dx + (z - a[1]) * dz) / LL;
    const k = kis(t);
    const d = Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k);

    if (d < m) {
      m = d;
      const L = Math.sqrt(LL);
      const sag = ((x - a[0]) * -dz + (z - a[1]) * dx) / L;
      const fazla = Math.abs(t - k) * L;
      o = -yan * sag - fazla * 1.6;
    }
  }

  return Math.min(o + 5.2, 165);
}

// Zaman çizelgesi (ekran yüksekliği cinsinden)
export const KAPAK = 1.4;
export const SON = 5.2;
export const BAS = HATLAR.reduce((l, h) => [...l, l.at(-1) + h.boy], [KAPAK]);
export const YOLSONU = BAS.at(-1);
export const TOPLAM = YOLSONU + SON;
const YURU0 = 0.3;
const YURU1 = 0.42; // biniş ve iniş payı (ekran)

export function konum(u) {
  if (u < KAPAK) return { i: -1, p: u / KAPAK };
  for (let i = 0; i < HATLAR.length; i++) {
    if (u < BAS[i + 1]) return { i, p: (u - BAS[i]) / HATLAR[i].boy };
  }
  return { i: HATLAR.length, p: kis((u - YOLSONU) / SON) };
}

const yumus = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const hafif = (t) =>
  t < 0.12 ? (t * t) / (0.24 * 0.88) : t > 0.88 ? 1 - (1 - t) ** 2 / (0.24 * 0.88) : (t - 0.06) / 0.88;
export function surus(i, u) {
  return hafif(duz(u, BAS[i] + YURU0, BAS[i + 1] - YURU1));
}

// Aracın hat üstündeki yeri. Görünmüyorsa null.
export function aracYeri(i, u) {
  const h = HATLAR[i];
  const du = u - BAS[i];
  const sd = u - BAS[i + 1];

  if (h.tepe) {
    const t = surus(i, u);
    return h.s1 * (t < 0.5 ? yumus(kis(t / 0.44)) : 1 - yumus(kis((t - 0.56) / 0.44)));
  }
  if (du < 0) {
    if (!h.gir) return h.s0;
    const t = duz(du, -1.25, -0.12);
    return t <= 0 ? null : h.s0 - h.gir * (1 - t) ** 2;
  }
  if (sd > 0) {
    if (!h.cik) return h.s1;
    const t = duz(sd, 0.12, 1.3);
    return t >= 1 ? null : h.s1 + h.cik * t * t;
  }
  return kar(h.s0, h.s1, surus(i, u));
}

export const BANK = [-92.6, 4.2, -56.5]; // Akbil'in durağı

const tavanda = (i, s) => {
  const p = YOL[i].yer(s);
  return [p[0], p[1] + HATLAR[i].tavan, p[2]];
};

const zipYol = HATLAR.map((h, i) => {
  const a = tavanda(i, h.tepe ? 0 : h.s1);
  const b = i + 1 < HATLAR.length ? tavanda(i + 1, HATLAR[i + 1].s0) : BANK;
  return [a, ...h.gecis.map(([x, y, z]) => [x, y ?? yuk(x, z) + 0.1, z]), b];
});

const ILK = [BANK, tavanda(0, HATLAR[0].s0)];

function zipla(l, t) {
  const n = l.length - 1;
  const f = kis(t, 0, 0.99999) * n;
  const k = Math.floor(f);
  const q = f - k;
  const a = l[k];
  const b = l[k + 1];
  const e = q * q * (3 - 2 * q);
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const y = Math.max(1.6, Math.min(5, d * 0.22)) * 4 * q * (1 - q);
  return {
    x: kar(a[0], b[0], e),
    y: kar(a[1], b[1], e) + y,
    z: kar(a[2], b[2], e),
    taban: kar(a[1], b[1], e),
    yon: Math.atan2(b[0] - a[0], b[2] - a[2]),
    q,
  };
}

export function yolcu(u) {
  if (u < BAS[0] - 0.02) {
    const t = duz(u, BAS[0] - 0.26, BAS[0] - 0.02);
    return t <= 0
      ? { x: BANK[0], y: BANK[1], z: BANK[2], taban: BANK[1], arac: -1, hava: 0, yon: 1.2 }
      : { ...zipla(ILK, t), arac: -1, hava: 1 };
  }
  if (u >= YOLSONU)
    return { x: BANK[0], y: BANK[1], z: BANK[2], taban: BANK[1], arac: -1, hava: 0, yon: 1.2 };

  const i = Math.max(0, konum(u).i);
  const son = BAS[i + 1];
  const n = zipYol[i].length - 1;
  const t = duz(u, son - 0.12 - 0.09 * n, son - 0.03);

  if (t > 0) {
    if (t >= 1) {
      const b = zipYol[i].at(-1);
      return {
        x: b[0],
        y: b[1],
        z: b[2],
        taban: b[1],
        arac: i + 1 < HATLAR.length ? i + 1 : -1,
        hava: 0,
        yon: 0,
      };
    }

    return { ...zipla(zipYol[i], t), arac: -1, hava: 1 };
  }

  const p = tavanda(i, aracYeri(i, u));
  const d = YOL[i].yon(aracYeri(i, u));
  return { x: p[0], y: p[1], z: p[2], taban: p[1], arac: i, hava: 0, yon: Math.atan2(d[0], d[2]) };
}

// Kamera: yolcunun çevresinde [p, azimut°, yükseliş°, uzaklık, yukarı kayma]. Hepsi tek eğri, kesme yok.
export const KAMERA = {
  kapak: [
    [0, 68, 4, 34, 2.6],
    [0.75, 62, 6, 42, 3],
  ],
  otobus: [
    [0.02, 58, 8, 46, 2],
    [0.3, 46, 17, 74, 3],
    [0.62, 36, 24, 92, 4],
    [0.95, 26, 19, 66, 3],
  ],
  metrobus: [
    [0.12, 20, 15, 80, 5],
    [0.26, 12, 9, 150, 14],
    [0.42, 16, 7, 165, 12],
    [0.56, 30, 15, 120, 6],
    [0.72, 44, 22, 98, 4],
    [0.95, 42, 14, 62, 3],
  ],
  marmaray: [
    [0.1, 14, 12, 66, 3],
    [0.2, -14, 11, 78, 3],
    [0.33, 2, 9, 96, 8],
    [0.45, 26, 7, 136, 18],
    [0.6, 30, 7, 136, 18],
    [0.74, 36, 9, 96, 8],
    [0.94, 48, 9, 70, 4],
  ],
  metro: [
    [0.08, 70, 9, 72, 5],
    [0.24, 88, 9, 86, 7],
    [0.38, 84, 10, 104, 6],
    [0.5, 72, 11, 128, 6],
    [0.64, 72, 10, 92, 7],
    [0.8, 58, 11, 82, 7],
    [0.96, 30, 22, 70, 5],
  ],
  nostaljik: [
    [0.09, -8, 27, 58, 2],
    [0.32, -14, 22, 52, 2],
    [0.56, -15, 12, 44, 2.5],
    [0.85, -23, 14, 46, 2],
  ],
  tunel: [
    [0.08, -34, 10, 54, 1],
    [0.5, -37, 8, 62, 2],
    [0.92, -48, 10, 54, 2],
  ],
  tramvay: [
    [0.18, -66, 9, 66, 2],
    [0.45, -78, 6, 78, 3],
    [0.7, -66, 8, 76, 3],
    [0.95, -34, 15, 62, 3],
  ],
  halic: [
    [0.2, -14, 19, 80, 4],
    [0.55, -4, 21, 92, 4],
    [0.92, -20, 15, 62, 4],
  ],
  teleferik: [
    [0.1, -34, 9, 50, 2],
    [0.32, -88, 10, 60, 2],
    [0.47, -118, 9, 62, 1],
    [0.56, -112, 8, 66, 1],
    [0.8, -70, 11, 62, 2],
    [0.96, -44, 13, 62, 2],
  ],
  vapur: [
    [0.08, -58, 13, 70, 1],
    [0.24, -86, 9, 84, 3],
    [0.33, -90, 2.6, 80, 2],
    [0.44, -88, 2.2, 80, 1.5],
    [0.52, -40, 9, 96, 3],
    [0.63, 6, 7, 122, 6],
    [0.71, 8, 7, 126, 6],
    [0.86, 62, 8, 88, 3],
    [0.985, 62, 7, 52, 3],
  ],
  son: [
    [0.05, 62, 6, 43, 3],
    [0.14, 56, 10, 52, 3],
    [0.42, 0, 86, 1250, 0],
    [1, 0, 86, 1250, 0],
  ],
};

const ANAHTAR = [];
KAMERA.kapak.forEach(([p, ...k]) => ANAHTAR.push([p * KAPAK, ...k]));
HATLAR.forEach((h, i) => KAMERA[h.id].forEach(([p, ...k]) => ANAHTAR.push([BAS[i] + p * h.boy, ...k])));
KAMERA.son.forEach(([p, ...k]) => ANAHTAR.push([YOLSONU + p * SON, ...k]));

// Aşmayan yumuşak ara değer (monoton kübik)
const EGIM = [1, 2, 3, 4].map((c) => {
  const n = ANAHTAR.length;
  const d = [];
  const m = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ANAHTAR[i + 1][c] - ANAHTAR[i][c]) / (ANAHTAR[i + 1][0] - ANAHTAR[i][0]));
  }
  m[0] = 0;
  m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  }
  return m;
});

export function kamera(u) {
  const A = ANAHTAR;
  const n = A.length;
  if (u <= A[0][0]) return A[0].slice(1);
  if (u >= A[n - 1][0]) return A[n - 1].slice(1);

  let i = 0;
  while (A[i + 1][0] < u) {
    i++;
  }
  const h = A[i + 1][0] - A[i][0];
  const t = (u - A[i][0]) / h;
  const t2 = t * t;
  const t3 = t2 * t;

  return [1, 2, 3, 4].map(
    (c, k) =>
      (2 * t3 - 3 * t2 + 1) * A[i][c] +
      (t3 - 2 * t2 + t) * h * EGIM[k][i] +
      (3 * t2 - 2 * t3) * A[i + 1][c] +
      (t3 - t2) * h * EGIM[k][i + 1],
  );
}

export const MERKEZ = [-140, 0, 40];
export const haritaya = (u) => ara(u, YOLSONU + 0.14 * SON, YOLSONU + 0.4 * SON);

export function hedef(u) {
  const y = yolcu(u);
  const h = haritaya(u);
  const [, , , k] = kamera(u);
  return [kar(y.x, MERKEZ[0], h), kar(y.taban - 1 + k, 0, h), kar(y.z, MERKEZ[2], h)];
}

export function goz(u, uzat = 1) {
  const [az, el, d] = kamera(u);
  const T = hedef(u);
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  const r = d * uzat;
  return [T[0] + r * Math.sin(a) * Math.cos(e), T[1] + r * Math.sin(e), T[2] + r * Math.cos(a) * Math.cos(e)];
}

// Kesitin açıklığı: [kanal, uzaklık]. Uzaklık 0'a inince toprak hatta kadar açılmıştır.
const ACIK = [
  [0, 2, 0.05, 0.19, 1.0, 1.08],
  [1, 3, -0.16, -0.03, 0.27, 0.4],
  [1, 3, 0.52, 0.64, 1.02, 1.15],
  [2, 5, -0.12, 0.06, 0.96, 1.12],
];

export function kesitAc(u) {
  const en = [200, 200, 200];
  for (const [k, i, a, b, c, d] of ACIK) {
    const p = (u - BAS[i]) / HATLAR[i].boy;
    if (p < a - 0.001 || p > d) continue;
    const o = Math.min(ara(p, a, b), 1 - ara(p, c, d));
    en[k] = Math.min(en[k], 170 * (1 - o) ** 2);
  }
  return en;
}

// Rota yukarıdan bakınca bir kediye dönüşür. Kapalı çizgi, durak alttan başlar.
const KEDI = [
  [0.05, -1],
  [-0.3, -1.0],
  [-0.52, -0.98],
  [-0.64, -0.8],
  [-0.6, -0.46],
  [-0.45, -0.12],
  [-0.37, 0.1],
  [-0.5, 0.28],
  [-0.56, 0.5],
  [-0.55, 0.72],
  [-0.52, 1.02],
  [-0.5, 1.03],
  [-0.3, 0.86],
  [-0.19, 0.8],
  [0, 0.82],
  [0.19, 0.8],
  [0.3, 0.86],
  [0.5, 1.03],
  [0.52, 1.02],
  [0.55, 0.72],
  [0.56, 0.5],
  [0.5, 0.28],
  [0.37, 0.1],
  [0.45, -0.12],
  [0.58, -0.42],
  [0.63, -0.7],
  [0.78, -0.74],
  [0.92, -0.58],
  [0.93, -0.34],
  [0.86, -0.14],
  [0.92, -0.02],
  [1.04, -0.08],
  [1.14, -0.32],
  [1.12, -0.66],
  [0.94, -0.9],
  [0.68, -1.0],
  [0.36, -1.0],
];

export function kediCizgisi(n) {
  const c = new CatmullRomCurve3(
    KEDI.map(([x, y]) => new Vector3(x, y, 0)),
    true,
    'catmullrom',
    0.4,
  );
  c.arcLengthDivisions = 1200;
  return Array.from({ length: n }, (_, i) => {
    const q = c.getPointAt((i / n) % 1);
    return [q.x, q.y];
  });
}
