// Kör nokta: sağ gözün görmediği yeri bulur ve ölçer
import { hesapla, ortalama } from '../kor.js';
import { arti, daire, MUREKKEP, TAU } from '../cizim.js';
import { yum } from '../renk.js';

const Z = '#f3f1ea';
const T = '#d8432b';

const cizgi = (c, a, b, y, kal) => {
  c.lineWidth = kal;
  c.beginPath();
  c.moveTo(a, y);
  c.lineTo(b, y);
  c.stroke();
};

const bas = (k) => {
  const v = k.veri;
  if (k.adim !== 1) return false;

  if (!v.x1) {
    if (v.x < v.ilk * 1.05) return true;
    v.x1 = v.x;
    k.yaz('Kayboldu. Yeniden göründüğü an bir daha bas.');
    k.dugmeler([['Göründü', bas]]);
  } else {
    const s = hesapla(v.x1, v.x, v.hiz);
    if (s) {
      v.k = s;
      v.olculdu = true;
      k.adimaGit(2);
    } else {
      k.adimaGit(4);
    }
  }

  return true;
};

export default {
  id: 'kor',
  ad: 'Kör nokta',
  zemin: Z,
  canli: (k) => k.adim === 1 || (k.adim >= 2 && k.ta < 1.2),
  kur(k) {
    k.veri = {};
  },

  boyut(k) {
    const v = k.veri;
    const dar = k.w < 620;
    v.X = Math.max(26, k.w * (dar ? 0.1 : 0.16));
    v.ilk = (k.w - v.X) * 0.22;
    v.hiz = (k.w - v.X) * 0.062;
    v.r = Math.max(7, Math.min(13, k.w * 0.009));
    v.k ??= ortalama(Math.min((k.w - v.X) * 0.52, k.w));
  },

  tus(k, e) {
    if (e.key === ' ' && k.adim === 1) {
      if (!e.repeat) {
        bas(k);
      }
      return true;
    }
    return false;
  },

  bas(k) {
    bas(k);
  },

  ciz(k) {
    const { c, w, h, veri: v } = k;
    const y = h * 0.5;
    const n = k.adim;
    c.fillStyle = Z;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = MUREKKEP;
    const q = v.k;
    const cx = v.X + q.m;
    const cy = y + q.y;

    if (n === 1) {
      v.x = v.ilk + k.ta * v.hiz;
      if (v.X + v.x > w - v.r) {
        k.adimaGit(4);
        return;
      }
      c.fillStyle = T;
      daire(
        c,
        v.X + v.x,
        y + (v.x / Math.tan((15.5 * Math.PI) / 180)) * Math.tan((1.5 * Math.PI) / 180),
        v.r,
      );
      c.fill();
    }

    if (n === 2) {
      const a = yum(0, 1, k.ta);
      c.fillStyle = T;
      c.beginPath();
      c.ellipse(cx, cy, (q.w / 2) * a, (q.h / 2) * a, 0, 0, TAU);
      c.fill();
    }

    if (n === 3 || n === 5) {
      const kal = Math.max(10, q.h * 0.26);
      const bos = q.w * 0.36;
      c.strokeStyle = T;
      cizgi(c, Math.max(v.X + q.m * 0.35, 0), cx - bos, cy, kal);
      cizgi(c, cx + bos, w, cy, kal);
      if (n === 5) {
        const b = Math.min(24, q.w * 0.17);
        c.fillStyle = MUREKKEP;
        c.font = `640 ${b}px "Atkinson Hyperlegible Next Variable", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('burası boş', cx, cy);
      }
    }

    arti(c, v.X, y, 20);
  },

  adimlar: [
    {
      y: 'Sol gözünü elinle kapat. Sağ gözünle artıya bak, başını oynatma.<small>Telefondaysan yan çevir, yüzüne bir karış kadar yaklaştır.</small>',
      d: [['Kapattım']],
    },
    {
      y: 'Artıya bak. Kırmızı benek sağa gidiyor, kaybolduğu an boşluk tuşuna bas ya da dokun.',
      ilk: (k) => {
        k.veri.x1 = 0;
        k.veri.x = 0;
      },
      d: [['Kayboldu', bas]],
    },
    {
      y: (k) =>
        `Sağ gözünün kör noktası bu.${k.veri.olculdu ? ` Yaklaşık ${k.veri.k.derece.toFixed(1).replace('.', ',')} derece.` : ''}<small>Göz siniri buradan çıkar, ışığı algılayan hücre yoktur. Gökyüzünde yan yana on dolunayı örter.${k.veri.olculdu ? ' Genişliğini sen ölçtün, boyunu ortalamadan aldım.' : ''}</small>`,
      d: [['Peki neden görmüyorum?']],
    },
    {
      y: 'Sol gözün yine kapalı, sağ gözünle artıya bak. Çizgi kopuk mu?',
      d: [
        ['Kopuk değil', (k) => k.adimaGit(5)],
        [
          'Kopuk',
          (k) => {
            k.yaz(
              'Boşluk kör noktana tam oturmamış. Artıya bakarken başını ekrana yavaşça yaklaştır, uzaklaştır: bir yerde çizgi birleşecek.',
            );
            k.dugmeler([['Birleşti', (q) => q.adimaGit(5)]]);
          },
          { ince: 1 },
        ],
      ],
    },
    {
      y: 'Bu ölçüm tutmadı, gözün artıdan kaymış olabilir. Ortalama bir göze göre de devam edebiliriz.',
      d: [
        ['Yeniden dene', (k) => k.adimaGit(1)],
        [
          'Ortalamayla devam',
          (k) => {
            k.veri.k = ortalama(Math.min((k.w - k.veri.X) * 0.52, k.w));
            k.veri.olculdu = false;
            k.adimaGit(3);
          },
          { ince: 1 },
        ],
      ],
    },
    {
      y: 'İki gözünle doğrudan bak: ortası boş.<small>Beynin orada bir şey görmediğini sana söylemedi. Çizgiyi kendi tamamladı. Bunu her gün, tek gözünü kapattığın her an yapıyor.</small>',
      d: [['Devam']],
    },
  ],
};
