// Kör nokta: basılan anlardan yerini ve boyunu çıkar. Ortalama: merkez 15,5°, en 5,5°, boy 7°, 1,5° aşağıda
export const ACI = 15.5;
export const EN = 5.5;
export const BOY = 7;
export const ALT = 1.5;
export const GECIKME = 0.3;
const tg = (d) => Math.tan((d * Math.PI) / 180);

export function hesapla(x1, x2, hiz) {
  // artıdan uzaklıklar (px), hiz px/sn
  const a = x1 - hiz * GECIKME;
  const b = x2 - hiz * GECIKME;
  const m = (a + b) / 2;
  const w = b - a;
  const oran = w / m;

  if (!(a > 0) || oran < 0.1 || oran > 0.75) return null;
  const uzak = m / tg(ACI);
  return {
    m,
    w,
    h: (w * BOY) / EN,
    y: uzak * tg(ALT),
    uzak,
    derece: (2 * Math.atan(w / 2 / uzak) * 180) / Math.PI,
  };
}

export const ortalama = (m) => {
  const u = m / tg(ACI);
  return { m, w: 2 * u * tg(EN / 2), h: 2 * u * tg(BOY / 2), y: u * tg(ALT), uzak: u, derece: EN };
};
