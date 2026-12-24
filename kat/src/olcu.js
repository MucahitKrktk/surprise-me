// Kalınlık hesabı: 0,1 milimetrelik bir kâğıt her katta iki kat kalınlaşır
export const KALINLIK = 1e-4; // metre
export const ISIK_YILI = 9.4607e15; // metre

export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ara = (a, b, t) => a + (b - a) * t;
export const yum = (a, b, x) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const metre = (kat) => KALINLIK * 2 ** kat;

// Verilen uzunluğu geçmek için gereken en az kat
export const kacKat = (m) => Math.max(0, Math.ceil(Math.log2(m / KALINLIK) - 1e-9));

const sayi = (x) => {
  const hane = x >= 100 ? 0 : x >= 10 ? 1 : 2;
  return x.toLocaleString('tr-TR', { maximumFractionDigits: hane });
};

const BIRIM = [
  [1e9 * ISIK_YILI, 'milyar ışık yılı'],
  [1e6 * ISIK_YILI, 'milyon ışık yılı'],
  [1e3 * ISIK_YILI, 'bin ışık yılı'],
  [0.1 * ISIK_YILI, 'ışık yılı', ISIK_YILI],
  [1e12, 'milyar km'],
  [1e9, 'milyon km'],
  [1e3, 'km'],
  [1, 'm'],
  [1e-2, 'cm'],
  [0, 'mm', 1e-3],
];

export function uzunluk(m) {
  const [alt, ad, bolen = alt] = BIRIM.find(([b]) => m >= b * 0.99999);
  return `${sayi(m / bolen)} ${ad}`;
}

export const katYaz = (kat) => uzunluk(metre(kat));
