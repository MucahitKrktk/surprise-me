// Son kart: dönen sarmal, ardından ekranın dışına bakmak
import { arti, TAU, tuvalYap } from '../cizim.js';

// sn, sarmal kolu, tur/sn
export const SURE = 32;
export const KOL = 5;
export const DEVIR = 0.42;

function sarmal(R) {
  const N = Math.round(R * 2);
  const t = tuvalYap(N, N);
  const c = t.getContext('2d');
  const d = c.createImageData(N, N);

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const X = x + 0.5 - R;
      const Y = y + 0.5 - R;
      const r = Math.hypot(X, Y) / R;
      const a = Math.atan2(Y, X);
      const s = Math.sin(KOL * a + 13 * Math.log(r + 0.03));
      const k = Math.min(1, Math.max(0, 0.5 + s * R * r * 0.045));
      const v = 58 + 168 * k;
      const i = (y * N + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
  }

  c.putImageData(d, 0, 0);
  return t;
}

export default {
  id: 'duvar',
  ad: 'Son kart',
  zemin: '#8f8f8f',
  canli: (k) => k.adim === 1,
  kur(k) {
    k.veri = {};
  },

  boyut(k) {
    k.veri.R = Math.hypot(k.w, k.h) / 2;
    const o = Math.min(1, 620 / k.veri.R);
    k.veri.s = sarmal(k.veri.R * o);
  },

  ciz(k) {
    const { c, w, h, veri: v } = k;
    c.save();
    c.translate(w / 2, h / 2);
    if (k.adim === 1) {
      c.rotate(k.ta * DEVIR * TAU);
    }
    c.drawImage(v.s, -v.R, -v.R, v.R * 2, v.R * 2);
    c.restore();
    c.fillStyle = '#f3f1ea';
    c.beginPath();
    c.arc(w / 2, h / 2, 25, 0, TAU);
    c.fill();
    arti(c, w / 2, h / 2, 16, k.adim === 1 ? k.ta / SURE : null);
  },

  adimlar: [
    {
      y: 'Son şey ekranda değil. Artıya bak, halka kapanınca elinin üstüne bak.<small>Miden bulanırsa gözünü kapat, hemen geçer.</small>',
      d: [['Döndür']],
    },
    { y: 'Artıya bak. Halka kapanınca elinin üstüne bak.', oto: SURE, sessiz: true, d: [] },
    { y: 'Şimdi elinin üstüne bak.', oto: 13, son: true, d: [] },
    {
      y: 'Elin kıpırdamadı.<small>Dönmeye alışan beynin, duran her şeye tersini ekledi. Aristoteles aynı şeyi akan suya baktıktan sonra yazmıştı. Bugün gördüklerinin çoğu ekranda yoktu, onları sen gördün.</small>',
      son: true,
      d: [
        [
          'Baştan',
          (k) => {
            k.kayma = 0;
            k.sahneye(0);
          },
        ],
      ],
    },
  ],
};
