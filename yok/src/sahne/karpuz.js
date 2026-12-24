// Karpuz: siyah beyaz resmi renkli gösteren ardıl görüntü
import { lab, rgb, kis, say, renkliMi, bin, yum } from '../renk.js';
import { arti, daire, tuvalYap, TAU } from '../cizim.js';

export const SURE = 22;

// Resim: sarı duvar, turkuaz örtü, karpuz ve peynir. 1200×760 düzleminde
export function resim(c, W, H) {
  const o = Math.max(W / 1200, H / 760);
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(o, o);
  c.translate(-600, -380);

  // duvar
  let g = c.createLinearGradient(0, -200, 0, 430);
  g.addColorStop(0, '#f6b51e');
  g.addColorStop(1, '#ffd24a');
  c.fillStyle = g;
  c.fillRect(-900, -900, 3000, 1330);

  g = c.createLinearGradient(0, 420, 0, 800);
  g.addColorStop(0, '#119c97');
  g.addColorStop(1, '#0b7f86');
  c.fillStyle = g;
  c.fillRect(-900, 420, 3000, 1300);

  c.fillStyle = '#fff';
  c.globalAlpha = 0.16;
  for (let i = -14; i < 28; i++) {
    c.beginPath();
    const x = 600 + (i - 6.5) * 74;
    c.moveTo(x, 420);
    c.lineTo(600 + (x - 600) * 2.6, 1200);
    c.lineTo(600 + (x + 30 - 600) * 2.6, 1200);
    c.lineTo(x + 30, 420);
    c.fill();
  }
  for (const [y, b] of [
    [446, 13],
    [492, 18],
    [556, 25],
    [640, 34],
    [752, 46],
  ]) {
    c.fillRect(-900, y, 3000, b);
  }
  c.globalAlpha = 1;

  // tabak
  c.fillStyle = '#04383d';
  c.globalAlpha = 0.34;
  c.beginPath();
  c.ellipse(612, 622, 520, 66, 0, 0, TAU);
  c.fill();
  c.globalAlpha = 1;

  g = c.createLinearGradient(100, 0, 1100, 0);
  g.addColorStop(0, '#fdfcf7');
  g.addColorStop(1, '#d9dcd6');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(600, 600, 500, 72, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#eceee8';
  c.beginPath();
  c.ellipse(600, 594, 420, 50, 0, 0, TAU);
  c.fill();

  const dilim = (x, y, r, a, don) => {
    c.save();
    c.translate(x, y);
    c.rotate(don);
    c.fillStyle = '#062b14';
    c.globalAlpha = 0.25;
    c.beginPath();
    c.ellipse(20, 6, r * 0.9, 20, -don, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
    const yar = (R, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.arc(0, -r, R, a, Math.PI - a);
      c.closePath();
      c.fill();
    };

    yar(r, '#12602b');
    c.save();
    c.beginPath();
    c.arc(0, -r, r, a, Math.PI - a);
    c.closePath();
    c.clip();
    c.strokeStyle = '#0a3f1c';
    c.lineWidth = 11;
    for (let i = 0; i < 22; i++) {
      const q = a + ((Math.PI - 2 * a) * (i + 0.5)) / 22;
      c.beginPath();
      c.moveTo(Math.cos(q) * r * 1.02, -r + Math.sin(q) * r * 1.02);
      c.lineTo(Math.cos(q + 0.02) * r * 0.95, -r + Math.sin(q + 0.02) * r * 0.95);
      c.stroke();
    }
    c.restore();
    yar(r * 0.945, '#9ed06a');
    yar(r * 0.915, '#f2f6d8');
    const k = c.createRadialGradient(0, -r, r * 0.1, 0, -r, r * 0.88);
    k.addColorStop(0, '#f5243d');
    k.addColorStop(0.75, '#ee2a43');
    k.addColorStop(0.94, '#f7586a');
    k.addColorStop(1, '#ffb0a8');
    yar(r * 0.88, k);

    for (const [q, m] of [
      [0.24, 0.62],
      [0.36, 0.72],
      [0.47, 0.6],
      [0.585, 0.72],
      [0.7, 0.6],
      [0.8, 0.71],
      [0.42, 0.4],
      [0.56, 0.42],
      [0.66, 0.36],
      [0.31, 0.46],
    ]) {
      const e = a + (Math.PI - 2 * a) * q;
      const X = Math.cos(e) * r * m;
      const Y = -r + Math.sin(e) * r * m;
      if (Y < -r + Math.sin(a) * r * 0.9 + 16) continue;
      c.save();
      c.translate(X, Y);
      c.rotate(e - Math.PI / 2);
      c.fillStyle = '#2a0d10';
      c.beginPath();
      c.ellipse(0, 0, 8.5, 14, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#fff8';
      c.beginPath();
      c.ellipse(-3, -5, 2, 4, 0, 0, TAU);
      c.fill();
      c.restore();
    }

    c.restore();
  };

  dilim(560, 612, 440, 0.12, -0.03);

  // peynir
  const p = (l, f) => {
    c.fillStyle = f;
    c.beginPath();
    l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  };
  p(
    [
      [800, 520],
      [968, 500],
      [1040, 530],
      [870, 556],
    ],
    '#fffef8',
  );
  p(
    [
      [800, 520],
      [870, 556],
      [870, 636],
      [800, 596],
    ],
    '#dfe0d8',
  );
  p(
    [
      [870, 556],
      [1040, 530],
      [1040, 604],
      [870, 636],
    ],
    '#f1f1e8',
  );
  c.fillStyle = '#d5d6cc';

  for (const [x, y, r] of [
    [902, 590, 6],
    [950, 572, 4],
    [1000, 578, 7],
    [972, 606, 4],
    [925, 616, 4],
  ]) {
    daire(c, x, y, r);
    c.fill();
  }

  c.restore();
}

// Bakılacak resim: renklerin tersi, neredeyse eş parlaklıkta. Görülecek resim: yalnız parlaklık
export function cevir(q) {
  const [L, a, b] = lab(q);
  const u = Math.min(1, 0.15 / (Math.hypot(a, b) + 1e-6));
  return [
    rgb([0.72 + (L - 0.7) * 0.12, -a * u * 1.05, -b * u * 1.05]),
    (() => {
      const g = rgb([kis(L * 0.94 + 0.03), 0, 0]);
      return [g[0], g[0], g[0]];
    })(),
  ];
}

export default {
  id: 'karpuz',
  ad: 'Karpuz',
  zemin: '#b4b4b4',
  canli: (k) => k.adim === 1,

  boyut(k) {
    const v = k.veri;
    const W = Math.min(1100, Math.round(k.w));
    const H = Math.round((W * k.h) / k.w);
    const a = tuvalYap(W, H);
    const x = a.getContext('2d', { willReadFrequently: true });
    resim(x, W, H);
    const d = x.getImageData(0, 0, W, H);
    const t = tuvalYap(W, H);
    const g = tuvalYap(W, H);
    const T = x.createImageData(W, H);
    const G = x.createImageData(W, H);
    const bel = new Map();

    for (let i = 0; i < d.data.length; i += 4) {
      const an = (d.data[i] << 16) | (d.data[i + 1] << 8) | d.data[i + 2];
      let q = bel.get(an);
      if (!q) {
        bel.set(an, (q = cevir([d.data[i], d.data[i + 1], d.data[i + 2]])));
      }
      for (let j = 0; j < 3; j++) {
        T.data[i + j] = q[0][j];
        G.data[i + j] = q[1][j];
      }
      T.data[i + 3] = G.data[i + 3] = 255;
    }

    t.getContext('2d').putImageData(T, 0, 0);
    g.getContext('2d').putImageData(G, 0, 0);
    Object.assign(v, { renkli: a, ters: t, gri: g });
  },

  ciz(k) {
    const { c, w, h, veri: v } = k;
    c.imageSmoothingEnabled = true;
    const n = k.adim;
    c.drawImage(n === 5 ? v.renkli : n < 2 ? v.ters : v.gri, 0, 0, w, h);
    if (n < 3) {
      c.fillStyle = '#f4f4f4';
      daire(c, w / 2, h * 0.52, 22);
      if (n < 2) {
        c.fill();
      }
      arti(c, w / 2, h * 0.52, 15, n === 1 ? k.ta / SURE : null);
    }
  },

  adimlar: [
    {
      y: 'Bu resmin renkleri ters. Artıya bakacaksın, halka kapanana kadar gözünü hiç kıpırdatma.',
      d: [['Bakıyorum']],
    },
    { y: 'Artıya bak. Sayaç değişince de bakmaya devam et.', oto: SURE, sessiz: true, d: [] },
    { y: 'Artıda kal.', oto: 6, sessiz: true, d: [] },
    {
      y: 'Karpuz kırmızıydı, duvar sarı. Şimdi gözünü gezdir, renkler uçacak.',
      d: [
        [
          'Renkli pikselleri say',
          (k) =>
            k.tara((v) => {
              k.veri.n = [v.length / 4, say(v, renkliMi)];
              k.ileri();
            }),
        ],
        ['Bir daha', (k) => k.adimaGit(1), { ince: 1 }],
      ],
    },
    {
      y: (k) =>
        `${bin(k.veri.n[0])} pikselin ${bin(k.veri.n[1])} tanesi renkli. Resim siyah beyaz.<small>Yirmi saniye camgöbeğine bakan göz ona karşı körelir. Ardından gelen gride eksik kalan rengi, yani kırmızıyı görür.</small>`,
      olc: true,
      d: [
        ['Devam', (k) => k.sahneye(4)],
        ['Aslını göster', (k) => k.adimaGit(5), { ince: 1 }],
      ],
    },
    {
      y: 'Resmin aslı bu. Gözünün boyadığı ne kadar yakındı?',
      olc: true,
      d: [['Devam'], ['Bir daha', (k) => k.adimaGit(1), { ince: 1 }]],
    },
  ],
};
