// Duran resim: hareket etmeyen ama dönüyor görünen tekerler
import { daire, TAU } from '../cizim.js';
import { bin } from '../renk.js';

// Duran resim: siyah → lacivert → beyaz → sarı sırası gözde dönme uyandırır. Yönü sıranın yönü belirler
export const SIRA = ['#0b0b10', '#2c4bb8', '#ffffff', '#e4cf2b'];

export function teker(c, x, y, R, yon, faz = 0) {
  const N = 20;
  const halka = 7;
  let d = R;

  for (let q = 0; q < halka; q++) {
    const e = d * 0.775;
    const kay = (q % 2) * 0.5 + faz;

    for (let i = 0; i < N; i++) {
      const p = (u) => ((yon * (i + kay + u)) / N) * TAU;

      const dilim = (u0, u1, f) => {
        const a = p(u0);
        const b = p(u1);
        c.fillStyle = f;
        c.beginPath();
        c.arc(x, y, d, Math.min(a, b), Math.max(a, b));
        c.arc(x, y, e, Math.max(a, b), Math.min(a, b), true);
        c.closePath();
        c.fill();
      };

      dilim(0, 0.505, SIRA[1]);
      dilim(0.5, 1.005, SIRA[3]);
    }

    for (let i = 0; i < N; i++) {
      for (const [u, f] of [
        [0, SIRA[0]],
        [0.5, SIRA[2]],
      ]) {
        const a = ((yon * (i + kay + u)) / N) * TAU;
        const m = (d + e) / 2;
        const bo = (d - e) / 2;
        const en = ((m * TAU) / N) * 0.115;
        c.save();
        c.translate(x + Math.cos(a) * m, y + Math.sin(a) * m);
        c.rotate(a);
        c.fillStyle = f;
        c.beginPath();
        c.ellipse(0, 0, bo, en, 0, 0, TAU);
        c.fill();
        c.restore();
      }
    }

    d = e;
  }

  c.fillStyle = SIRA[0];
  daire(c, x, y, d);
  c.fill();
}

export function yerlesim(w, h) {
  const n = w > h ? Math.max(3, Math.round((w / h) * 2.05)) : 2;
  const R = Math.min(w / n / 2, 260);
  const sat = Math.max(1, Math.round(h / (R * 2) - 0.12));
  const l = [];

  for (let j = -1; j <= sat; j++) {
    for (let i = -1; i <= n; i++) {
      l.push([
        w / 2 + (i - (n - 1) / 2) * R * 2,
        h / 2 + (j - (sat - 1) / 2) * R * 2,
        R * 0.985,
        (i + j) % 2 ? 1 : -1,
      ]);
    }
  }

  return l;
}

export default {
  id: 'resim',
  ad: 'Duran resim',
  zemin: '#9fb39a',
  canli: false,

  ciz(k) {
    const { c, w, h } = k;
    c.fillStyle = '#a9b7a0';
    c.fillRect(0, 0, w, h);
    for (const [x, y, R, yon] of yerlesim(w, h)) {
      if (x + R > 0 && x - R < w && y + R > 0 && y - R < h) {
        teker(c, x, y, R, yon);
      }
    }
  },

  adimlar: [
    {
      y: 'Bu bir resim, hareket etmiyor. Gözünü üstünde yavaşça gezdir.',
      d: [
        [
          'Kareleri karşılaştır',
          (k) => {
            const a = k.oku();
            const v0 = k.veri;
            k.dugmeler([]);
            k.yaz('Üç saniye bekle, ilk kareyle sonuncusunu karşılaştırıyorum.');

            setTimeout(() => {
              if (k.veri !== v0) return;

              k.tara((b) => {
                let n = 0;
                for (let i = 0; i < b.length; i += 4) {
                  if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) {
                    n++;
                  }
                }
                k.veri.n = [b.length / 4, n];
                k.ileri();
              });
            }, 1900);
          },
        ],
      ],
    },
    {
      y: (k) =>
        `Üç saniyede değişen piksel: ${bin(k.veri.n[1])}.<small>Ekran görüntüsünü al, o da döner. Kâğıda bas, yine döner. En yaygın açıklama şu: siyahla beyaz, aradaki renklerden daha çabuk işleniyor, beyin bu gecikmeyi hareket sanıyor. Tek noktaya kıpırdamadan bakarsan durur.</small>`,
      d: [['Devam']],
    },
  ],
};
