// Saf zaman: hangi saatte kim nerede? Saat ileri de geri de sarılsa aynı an hep aynı.
import { SAKIN, KEDI } from './sakinler.js';
import { yer, yol, yolda } from './yer.js';

export const GUN = 1440;

export const dk = (s) => {
  const [a, b] = s.split('.').map(Number);
  return a * 60 + b;
};

export const yaz = (t) => {
  const m = ((Math.floor(t) % GUN) + GUN) % GUN;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
};

const hazirla = (gun, daire) =>
  gun.map(([s, y, poz, soz], i, l) => ({
    t: dk(s),
    son: i + 1 < l.length ? dk(l[i + 1][0]) : GUN + dk(l[0][0]),
    yer: yer(y, daire),
    poz,
    soz,
  }));

export const PROGRAM = Object.fromEntries([
  ...Object.entries(SAKIN).map(([k, v]) => [k, hazirla(v.gun, v.daire)]),
  ['kedi', hazirla(KEDI.gun, null)],
]);

for (const l of Object.values(PROGRAM)) {
  l.forEach((e, i) => {
    const o = l[(i - 1 + l.length) % l.length];
    e.once = o;
    e.yol = yol(o.yer, e.yer);
  });
}

export function madde(kim, t) {
  const m = ((t % GUN) + GUN) % GUN;
  const l = PROGRAM[kim];
  let i = l.length - 1;
  while (i > 0 && l[i].t > m) {
    i--;
  }
  return l[i];
}

// hiz: bir gerçek saniyede geçen dakika. Hızlı sararken yürüyüşler görünür kalsın diye uzar.
export function durum(kim, t, hiz = 1 / 60) {
  const m = ((t % GUN) + GUN) % GUN;
  const e = madde(kim, t);
  const adim = kim === 'kedi' ? 3.4 : 2.1;
  const sure = Math.min((e.yol.L / adim) * Math.max(1 / 60, Math.abs(hiz) * 0.28), (e.son - e.t) * 0.45, 28);
  const g = m - e.t;
  if (g < sure && e.yol.L > 0.05) {
    const d = (g / sure) * e.yol.L;
    return { ...yolda(e.yol, d), poz: 'yuru', yurudu: d, h: 0, e, varis: false, tur: 'yol', gorunur: true };
  }
  const y = e.yer;

  return {
    x: y.x,
    y: y.y,
    z: y.z,
    r: y.r,
    h: y.h,
    poz: e.poz,
    yurudu: 0,
    e,
    varis: true,
    tur: y.tur,
    daire: y.daire,
    k: y.k,
    gorunur: y.tur !== 'sokak',
  };
}

export const uyuyor = (d) => d.varis && d.poz === 'yatar';

// Gün ışığı 0..1 ve güneşin yönü
export function gunes(t) {
  const s = (((t % GUN) + GUN) % GUN) / 60;
  const y = Math.sin(((s - 6.4) / 13) * Math.PI);
  const isik = s > 5 && s < 21 ? Math.min(1, Math.max(0, (y + 0.22) / 0.55)) : 0;
  return { s, isik, yuk: y, yon: (s - 13) / 6.5 };
}
