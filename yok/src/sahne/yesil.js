// Yeşil top: ekranda olmayan bir top
import { lab, rgb, css, kar, say, yesilMi, bin } from '../renk.js';
import { arti, TAU, tuvalYap } from '../cizim.js';

export const GRI = [186, 186, 186];

export const LILA = rgb([
  lab(GRI)[0] + 0.005,
  0.158 * Math.cos((328 * Math.PI) / 180),
  0.158 * Math.sin((328 * Math.PI) / 180),
]);

export const ADET = 12;
export const ADIM = 0.105;

export function benek(R) {
  const t = tuvalYap(R * 2, R * 2);
  const c = t.getContext('2d');
  const d = c.createImageData(t.width, t.height);
  const a = lab(GRI);
  const b = lab(LILA);
  for (let y = 0; y < t.height; y++) {
    for (let x = 0; x < t.width; x++) {
      const r = Math.hypot(x + 0.5 - R, y + 0.5 - R) / R;
      const f = r < 1 ? Math.cos((r * Math.PI) / 2) ** 2 : 0;
      const q = rgb([0, 1, 2].map((i) => kar(a[i], b[i], f)));
      const i = (y * t.width + x) * 4;
      d.data.set([...q, r < 1 ? 255 : 0], i);
    }
  }
  c.putImageData(d, 0, 0);
  return t;
}

export default {
  id: 'yesil',
  ad: 'Yeşil top',
  zemin: css(GRI),
  canli: true,

  boyut(k) {
    k.veri.r = Math.min(k.w, k.h) * 0.36;
    k.veri.R = k.veri.r * 0.25;
    k.veri.b = benek(k.veri.R * k.d);
  },

  ciz(k) {
    const { c, w, h, veri: v } = k;
    c.fillStyle = css(GRI);
    c.fillRect(0, 0, w, h);
    const bos = Math.floor(k.t / ADIM) % ADET;
    for (let i = 0; i < ADET; i++) {
      if (i !== bos) {
        const a = (i / ADET) * TAU - TAU / 4;
        c.drawImage(v.b, w / 2 + Math.cos(a) * v.r - v.R, h / 2 + Math.sin(a) * v.r - v.R, v.R * 2, v.R * 2);
      }
    }
    arti(c, w / 2, h / 2, Math.max(14, v.r * 0.07));
  },

  adimlar: [
    { y: 'Artıya bak, gözünü ayırma. Birazdan yeşil bir top dolaşacak.', d: [['Gördüm']] },
    {
      y: 'Karttaki bütün pikselleri sayalım. Kaçı yeşil?',
      d: [
        [
          'Yeşilleri say',
          (k) =>
            k.tara((v) => {
              k.veri.n = [v.length / 4, say(v, yesilMi)];
              k.ileri();
            }),
        ],
      ],
    },
    {
      y: (k) =>
        `${bin(k.veri.n[0])} piksele baktım. Yeşil olan: ${bin(k.veri.n[1])}.<small>Her an bir pembe daire sönüyor, hepsi bu. Pembeye alışan gözün, boşalan yere tersini koyuyor. Artıya kıpırdamadan bakarsan pembeler de silinir, geriye yalnız olmayan top kalır.</small>`,
      olc: true,
      d: [['Devam']],
    },
  ],
};
