// Renkli halka: dönünce renk değişimi gözden kaçar
import { lch, css } from '../renk.js';
import { daire, TAU, arti } from '../cizim.js';

// renk turu/sn, halka turu/sn
export const ZEMIN = '#26272b';
export const ADET = 150;
export const DONGU = 0.62;
export const DEVIR = 0.36;
const TEKER = Array.from({ length: 180 }, (_, i) => css(lch(0.74, 0.155, i * 2)));

const rast = (n) => {
  let s = n;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

export const renk = (faz, t) => (((faz + t * DONGU) % 1) + 1) % 1; // dönmeye bağlı değil

export const BENEK = (() => {
  const r = rast(71);
  const l = [];
  let den = 0;
  while (l.length < ADET && den++ < 60000) {
    const a = r() * TAU;
    const d = 0.6 + r() * 0.36;
    if (l.every((q) => Math.hypot(Math.cos(a) * d - q.x, Math.sin(a) * d - q.y) > 0.085)) {
      l.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, a, d, faz: r() });
    }
  }
  return l;
})();

const tut = (b, k) => {
  const v = k.veri;
  v.don = b;
  if (!b && k.adim === 0 && v.sure > 2.2) {
    k.ileri();
  }
};

export default {
  id: 'halka',
  ad: 'Renkli halka',
  zemin: ZEMIN,
  canli: true,
  kur(k) {
    k.veri = { aci: 0, hiz: 0, don: false, kayit: [], z: 0, sure: 0 };
  },

  ciz(k, dt) {
    const { c, w, h, veri: v } = k;
    const serit = k.adim === 1;
    const boy = serit ? Math.min(74, h * 0.13) : 0;
    v.z += dt;
    if (v.don) {
      v.sure += dt;
    }
    v.hiz += ((v.don ? DEVIR : 0) - v.hiz) * Math.min(1, dt * 9);
    v.aci += v.hiz * TAU * dt;
    v.kayit.push([v.z, v.don]);
    while (v.kayit[0][0] < v.z - 12) {
      v.kayit.shift();
    }
    c.fillStyle = ZEMIN;
    c.fillRect(0, 0, w, h);
    const H = h - boy * 1.7;
    const R = Math.min(w, H) * 0.49;
    const x0 = w / 2;
    const y0 = H / 2;

    for (const b of BENEK) {
      c.fillStyle = TEKER[Math.floor(renk(b.faz, v.z) * 180)];
      daire(c, x0 + Math.cos(b.a + v.aci) * b.d * R, y0 + Math.sin(b.a + v.aci) * b.d * R, R * 0.033);
      c.fill();
    }
    arti(c, x0, y0, Math.max(14, R * 0.055), null, '#f3f1ea');

    if (serit) {
      const W = Math.min(w - 40, 1000);
      const X = (w - W) / 2;
      const Y = h - boy * 1.25;
      const n = Math.ceil(W / 2);
      const b = BENEK[0];
      for (let i = 0; i < n; i++) {
        const t = v.z - 12 * (1 - i / n);
        if (t < 0) continue;
        c.fillStyle = TEKER[Math.floor(renk(b.faz, t) * 180)];
        c.fillRect(X + (i * W) / n, Y, W / n + 0.6, boy * 0.62);
      }
      c.fillStyle = '#f3f1ea';
      let bas = null;

      for (const [t, d] of [...v.kayit, [v.z, false]]) {
        if (d && bas === null) {
          bas = t;
        }
        if (!d && bas !== null) {
          const a = X + W * (1 - (v.z - bas) / 12);
          const e = X + W * (1 - (v.z - t) / 12);
          c.fillRect(a, Y + boy * 0.72, Math.max(2, e - a), 5);
          bas = null;
        }
      }
    }
  },

  adimlar: [
    {
      y: 'Benekler durmadan renk değiştiriyor. Artıya bak, sonra düğmeyi basılı tut: halka dönsün.',
      d: [['Basılı tut', tut, { tut: 1 }]],
    },
    {
      y: 'Dönerken renkler donmuş gibi. Oysa hiç durmadılar.<small>Alttaki şerit tek bir beneğin son 12 saniyelik rengi, beyaz çizgi halkanın döndüğü an. Benek yer değiştirdikçe gözün aynı noktası onu izleyemez, değişim de gözden kaçar.</small>',
      d: [
        ['Basılı tut', tut, { tut: 1 }],
        ['Devam', (k) => k.sahneye(5)],
      ],
    },
  ],
};
