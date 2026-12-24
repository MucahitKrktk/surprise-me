// Dokuz top: aynı renkte ama farklı görünen toplar
import { css, hex } from '../renk.js';
import { daire } from '../cizim.js';

export const TOP = [244, 209, 158];

export const CIZGI = [
  [232, 40, 52],
  [28, 178, 74],
  [44, 70, 214],
];

export const ZEMIN = '#e9e5dc';

// Her topun önünden iki çizgi rengi geçer, üçüncüsü arkada kalır
export const DIZI = [
  [0, 2],
  [1, 2],
  [0, 1],
  [1, 2],
  [0, 1],
  [0, 2],
  [0, 1],
  [0, 2],
  [1, 2],
];

const golge = (c, x, y, r) => {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff6');
  g.addColorStop(0.45, '#fff0');
  g.addColorStop(1, '#5a3a1444');
  c.fillStyle = g;
  daire(c, x, y, r);
  c.fill();
};

export default {
  id: 'toplar',
  ad: 'Dokuz top',
  zemin: ZEMIN,
  canli: (k) =>
    k.veri.top?.some((t) => t.geri > 0) ||
    Math.abs((k.veri.hedef ?? 0) - (k.veri.acik ?? 0)) > 0.001 ||
    k.veri.tut >= 0,
  kur(k) {
    k.veri = { acik: 0, hedef: 0, tut: -1 };
  },

  boyut(k) {
    const v = k.veri;
    const dik = k.w < k.h * 1.05;
    v.dik = dik;
    v.A = dik ? [0, 0, k.w, k.h * 0.8] : [0, 0, k.w * 0.8, k.h];
    const [, , W, H] = v.A;
    v.s = Math.max(3, Math.round(Math.min(W, H) / 130));
    v.r = Math.min(W / 3, H / 3) * 0.36;
    v.top = DIZI.map((on, i) => {
      const x = W * (0.5 + ((i % 3) - 1) * (dik ? 0.31 : 0.29));
      const y = H * (0.5 + (Math.floor(i / 3) - 1) * 0.315);
      return { on, x, y, x0: x, y0: y, geri: 0 };
    });
  },

  ciz(k, dt) {
    const { c, w, h, veri: v } = k;
    const [, , W, H] = v.A;
    v.acik += Math.sign(v.hedef - v.acik) * Math.min(Math.abs(v.hedef - v.acik), dt * 1.1);
    c.fillStyle = ZEMIN;
    c.fillRect(0, 0, w, h);
    const kay = -(W + 20) * v.acik * v.acik * (3 - 2 * v.acik);
    const s = v.s;

    const cizgiler = (hangi) => {
      for (const i of hangi) {
        c.fillStyle = css(CIZGI[i]);
        for (let y = i * s; y < H; y += s * 3) {
          c.fillRect(kay, y, W, Math.min(s, H - y));
        }
      }
    };
    cizgiler([0, 1, 2]);
    v.top.forEach((t, i) => {
      if (i !== v.tut && (t.x !== t.x0 || t.y !== t.y0) && t.geri > 0) {
        t.geri = Math.max(0, t.geri - dt * 2.5);
      }
    });

    for (const t of v.top) {
      c.fillStyle = css(TOP);
      daire(c, t.x, t.y, v.r);
      c.fill();
      if (k.adim < 2) {
        golge(c, t.x, t.y, v.r);
      }
      c.save();
      c.beginPath();
      c.rect(kay, 0, W, H);
      c.clip();
      daire(c, t.x, t.y, v.r + 0.5);
      c.clip();
      cizgiler(t.on);
      c.restore();
    }
  },

  bas(k, x, y) {
    const v = k.veri;
    for (let i = v.top.length - 1; i >= 0; i--) {
      if (Math.hypot(x - v.top[i].x, y - v.top[i].y) < v.r) {
        v.tut = i;
        v.fark = [v.top[i].x - x, v.top[i].y - y];
        return;
      }
    }
  },

  oyna(k, x, y) {
    const v = k.veri;
    if (v.tut < 0) return;
    const t = v.top[v.tut];
    t.x = Math.min(k.w, Math.max(0, x + v.fark[0]));
    t.y = Math.min(k.h, Math.max(0, y + v.fark[1]));
    k.ciz();
    if (k.adim === 0 || k.adim === 1) {
      const [, , W, H] = v.A;
      if (t.x > W + v.r * 0.3 || t.y > H + v.r * 0.3) {
        k.adimaGit(2);
      }
    }
  },

  birak(k) {
    k.veri.tut = -1;
  },

  adimlar: [
    {
      y: 'Kaç farklı renkte top var?',
      d: [
        [
          'Üç',
          (k) => {
            k.veri.c = 'Üç değil.';
            k.ileri();
          },
        ],
        [
          'Altı',
          (k) => {
            k.veri.c = 'Altı değil.';
            k.ileri();
          },
          { ince: 1 },
        ],
        [
          'Bir',
          (k) => {
            k.veri.c = 'Doğru.';
            k.ileri();
          },
          { ince: 1 },
        ],
      ],
    },
    {
      y: (k) => `${k.veri.c} Hepsi aynı bej. Bir topu tut, çizgilerin dışındaki boşluğa çek.`,
      d: [
        [
          'Çizgileri kaldır',
          (k) => {
            k.veri.hedef = 1;
            k.adimaGit(2);
          },
        ],
      ],
    },
    {
      y: () =>
        `Dokuzunun da rengi ${hex(TOP)}.<small>Göz, ince ayrıntının biçimini iyi, rengini kötü görür. Topun üstünden geçen çizgilerin rengi topa bulaşır.</small>`,
      olc: true,
      d: (k) => [
        ['Devam'],
        [
          k.veri.hedef ? 'Çizgileri geri koy' : 'Çizgileri kaldır',
          (q) => {
            q.veri.hedef = 1 - q.veri.hedef;
            q.adimaGit(2);
          },
        ],
      ],
    },
  ],
};
