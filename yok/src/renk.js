// Renk hesabı: sRGB ↔ OKLab, Türkçe renk adı, piksel sayımı
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const kar = (a, b, t) => a + (b - a) * t;

export const yum = (a, b, x) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const dog = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const eg = (c) => Math.round(255 * kis(c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));

export function lab([r, g, b]) {
  r = dog(r);
  g = dog(g);
  b = dog(b);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function rgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    eg(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    eg(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    eg(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export const lch = (L, C, H) =>
  rgb([L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)]);
export const css = (q) => `rgb(${q[0]} ${q[1]} ${q[2]})`;

export const hex = (q) =>
  '#' +
  [0, 1, 2]
    .map((i) => q[i].toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

export function renkAdi(q) {
  const [L, a, b] = lab(q);
  const C = Math.hypot(a, b);
  const H = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;

  if (C < 0.022)
    return L > 0.96 ? 'beyaz' : L > 0.82 ? 'açık gri' : L > 0.5 ? 'gri' : L > 0.24 ? 'koyu gri' : 'siyah';

  const ad =
    H < 12
      ? 'pembe'
      : H < 38
        ? 'kırmızı'
        : H < 62
          ? 'turuncu'
          : H < 88
            ? L > 0.75 && C < 0.09
              ? 'bej'
              : 'hardal'
            : H < 115
              ? 'sarı'
              : H < 165
                ? 'yeşil'
                : H < 215
                  ? 'turkuaz'
                  : H < 270
                    ? 'mavi'
                    : H < 312
                      ? 'mor'
                      : 'eflatun';

  return ad;
}

// Dürüst sayım: kartın her pikseline bakar
export const yesilMi = (r, g, b) => g > r + 6 && g > b + 6;
export const renkliMi = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) > 6;

export function say(v, kural) {
  let n = 0;
  for (let i = 0; i < v.length; i += 4) {
    if (kural(v[i], v[i + 1], v[i + 2])) {
      n++;
    }
  }
  return n;
}

export const bin = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
