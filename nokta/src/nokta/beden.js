// Nokta'nın bedeni: 44 küçük daire. Duygusuna göre bir noktalama işaretine dizilirler.
const N = 44;
const T = Math.PI * 2;
const say = (n, f) => Array.from({ length: n }, (_, i) => f(n === 1 ? 0 : i / (n - 1), i));

const top = (n, x, y, r) =>
  say(n, (_, i) => {
    const a = (i / n) * T;
    const k = i % 3 === 0 ? 0 : 0.42;
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, r * (k ? 0.6 : 1)];
  });

const cizgi = (n, noktalar, r0, r1 = r0) =>
  say(n, (t) => {
    const u = t * (noktalar.length - 1);
    const i = Math.min(noktalar.length - 2, Math.floor(u));
    const f = u - i;
    const a = noktalar[i];
    const b = noktalar[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, r0 + (r1 - r0) * t];
  });

const yay = (n, cx, cy, R, a0, a1, r0, r1 = r0) =>
  say(n, (t) => [
    cx + Math.cos(a0 + (a1 - a0) * t) * R,
    cy + Math.sin(a0 + (a1 - a0) * t) * R,
    r0 + (r1 - r0) * t,
  ]);

// Birim: 1 = kutunun yarısı. y aşağı.
export const SEKILLER = {
  nokta: () => top(N, 0, 0, 0.42),
  soru: () => [
    ...top(9, 0, 0.62, 0.15),
    ...yay(24, 0, -0.32, 0.36, Math.PI * 1.02, Math.PI * 2.32, 0.115, 0.13),
    ...cizgi(
      11,
      [
        [0.19, -0.02],
        [0.02, 0.12],
        [0, 0.32],
      ],
      0.13,
      0.11,
    ),
  ],
  unlem: () => [
    ...top(10, 0, 0.6, 0.16),
    ...cizgi(
      34,
      [
        [0, -0.68],
        [0, 0.24],
      ],
      0.2,
      0.09,
    ),
  ],
  uc: () => [...top(14, -0.58, 0, 0.2), ...top(15, 0, 0, 0.2), ...top(15, 0.58, 0, 0.2)],
  virgul: () => [
    ...top(24, 0, -0.1, 0.32),
    ...cizgi(
      20,
      [
        [0.2, -0.02],
        [0.2, 0.32],
        [-0.1, 0.66],
      ],
      0.2,
      0.03,
    ),
  ],
  ikinokta: () => [...top(22, 0, -0.4, 0.23), ...top(22, 0, 0.4, 0.23)],
  kalp: () =>
    say(N, (_, i) => {
      const a = (i / N) * T;
      const k = i % 2 ? 0.5 : 0.93;
      return [
        0.037 * 16 * Math.sin(a) ** 3 * k,
        -0.037 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k,
        0.15,
      ];
    }),
  asagi: () => [
    ...cizgi(
      20,
      [
        [0, -0.66],
        [0, 0.56],
      ],
      0.11,
    ),
    ...cizgi(
      24,
      [
        [-0.42, 0.16],
        [0, 0.6],
        [0.42, 0.16],
      ],
      0.11,
    ),
  ],
  zz: () => [
    ...cizgi(
      28,
      [
        [-0.6, -0.12],
        [0.02, -0.12],
        [-0.6, 0.6],
        [0.02, 0.6],
      ],
      0.085,
    ),
    ...cizgi(
      16,
      [
        [0.22, -0.62],
        [0.6, -0.62],
        [0.22, -0.18],
        [0.6, -0.18],
      ],
      0.06,
    ),
  ],
  gulen: () => [
    ...top(9, -0.42, -0.26, 0.14),
    ...top(9, -0.42, 0.26, 0.14),
    ...yay(26, -0.1, 0, 0.6, -0.95, 0.95, 0.09),
  ],
  tirnak: () =>
    [-0.32, 0.32].flatMap((x) => [
      ...top(12, x, -0.12, 0.2),
      ...cizgi(
        10,
        [
          [x + 0.13, -0.06],
          [x + 0.12, 0.16],
          [x - 0.07, 0.36],
        ],
        0.12,
        0.03,
      ),
    ]),
  kare: () => say(N, (_, i) => [((i % 7) / 6 - 0.5) * 0.62, (Math.floor(i / 7) / 6 - 0.5) * 0.62, 0.13]),
  dalga: () => say(N, (t) => [(t - 0.5) * 1.4, Math.sin(t * T * 1.5) * 0.3, 0.1]),
};

// Her dünyada başka bir maddeden yapılmış.
export const MADDE = {
  sayfa: { renk: '#17150f' },
  karadelik: { renk: '#050303', kenar: '#ffab5e', hale: 'rgba(255,140,50,.95)' },
  deniz: { renk: '#ffe3ae', hale: 'rgba(255,196,110,.95)' },
  cini: { renk: '#12388f', ic: '#cf3a22' },
  aycicegi: { renk: '#3a1604' },
  sehir: { renk: '#ffcdb8', piksel: 22 },
  ses: { renk: '#f7e7ad', tane: 7 },
  atom: { renk: '#17150f', tane: 5, titre: true },
};

export class Beden {
  constructor(tuval, boy = 84) {
    this.tuval = tuval;
    this.boy = boy;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    tuval.width = tuval.height = boy * this.dpr;
    this.c = tuval.getContext('2d');
    this.kucuk = document.createElement('canvas');
    this.p = SEKILLER.nokta().map(([x, y, r]) => ({ x, y, r, vx: 0, vy: 0, s: Math.random() }));
    this.tane = Array.from({ length: N * 8 }, () => [
      Math.random() * T,
      Math.sqrt(Math.random()),
      Math.random(),
    ]);
    this.sekil('nokta');
    this.madde = 'sayfa';
    this.enerji = 0;
  }

  sekil(ad, sure = 0) {
    this.ad = SEKILLER[ad] ? ad : 'nokta';
    this.h = SEKILLER[this.ad]();
    clearTimeout(this.zam);
    if (sure) {
      this.zam = setTimeout(() => this.sekil('nokta'), sure);
    }
  }

  guncelle(t, dt) {
    const d = Math.min(dt, 0.033);
    this.enerji *= Math.exp(-d * 3);

    this.p.forEach((q, i) => {
      const [x, y, r] = this.h[i % this.h.length];
      const sert = 150 + q.s * 130;
      let hy = y;
      if (this.ad === 'uc') {
        hy += Math.sin(t * 6 - Math.round(x * 1.8) * 0.9) * 0.13;
      }
      if (this.ad === 'dalga') {
        hy = Math.sin(x * 6 - t * 7) * 0.3;
      }
      if (this.ad === 'zz') {
        hy += Math.sin(t * 1.6 + x) * 0.05;
      }
      const nefes = 1 + Math.sin(t * 1.7) * 0.025;
      q.vx += ((x * nefes - q.x) * sert - q.vx * 17) * d;
      q.vy += ((hy * nefes - q.y) * sert - q.vy * 17) * d;
      q.x += q.vx * d;
      q.y += q.vy * d;
      q.r += (r - q.r) * (1 - Math.exp(-d * 10));
    });

    this.ciz(t);
  }

  ciz(t) {
    const { c, boy, dpr } = this;
    const m = MADDE[this.madde] ?? MADDE.sayfa;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.tuval.width, this.tuval.height);
    const b = boy / 2;
    const o = b * 0.72;
    const daireler = (k, ek, olcek = o, mer = b) => {
      k.beginPath();
      for (const q of this.p) {
        const r = Math.max(0.1, q.r * olcek + ek);
        k.moveTo(mer + q.x * olcek + r, mer + q.y * olcek);
        k.arc(mer + q.x * olcek, mer + q.y * olcek, r, 0, T);
      }
      k.fill();
    };

    if (m.piksel) {
      const n = m.piksel;
      this.kucuk.width = this.kucuk.height = n;
      const k = this.kucuk.getContext('2d', { willReadFrequently: true });
      k.fillStyle = m.renk;
      daireler(k, 0, n * 0.36, n / 2);
      const v = k.getImageData(0, 0, n, n);
      for (let i = 3; i < v.data.length; i += 4) {
        v.data[i] = v.data[i] > 110 ? 255 : 0;
      }
      k.putImageData(v, 0, 0);
      c.imageSmoothingEnabled = false;
      c.drawImage(this.kucuk, 0, 0, this.tuval.width, this.tuval.height);
      return;
    }

    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (m.tane) {
      c.fillStyle = m.renk;
      c.beginPath();
      let i = 0;

      for (const q of this.p) {
        for (let j = 0; j < m.tane; j++) {
          const [a, u, s] = this.tane[i++];
          const tt = m.titre ? Math.sin(t * 3 + a * 9) * 0.06 : 0;
          const R = q.r * o * (u + tt);
          const x = b + q.x * o + Math.cos(a + t * 0.25 * (s - 0.5)) * R;
          const y = b + q.y * o + Math.sin(a + t * 0.25 * (s - 0.5)) * R;
          const r = 0.6 + s * 0.75;
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, T);
        }
      }

      c.fill();
      return;
    }

    if (m.hale) {
      c.save();
      c.shadowColor = m.hale;
      c.shadowBlur = (13 + Math.sin(t * 2.3) * 3) * dpr;
      c.fillStyle = m.kenar ?? m.renk;
      daireler(c, m.kenar ? 1.6 : 0);
      c.restore();
    }
    c.fillStyle = m.renk;
    daireler(c, 0);
    if (m.ic) {
      c.fillStyle = m.ic;
      daireler(c, -o * 0.085);
    }
  }
}
