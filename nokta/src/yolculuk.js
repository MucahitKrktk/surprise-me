// Kaydırma konumunu "hangi dünyadayım, ne kadar içindeyim" bilgisine çevirir.
// Saf fonksiyonlar: DOM ya da three.js bilmez, bu yüzden test edilebilir.
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const kar = (a, b, t) => a + (b - a) * t;

export const yumusak = (a, b, x) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const GIRIS = 0.25; // ilk sayfanın kıpırdamadan durduğu mesafe
export const KAPI = 1.35; // bir dünyadan öbürüne düşüş
export const SON = 0.35;

export function rotaKur(boylar) {
  const parcalar = [];
  let u = 0;
  const ekle = (p, boy) => {
    parcalar.push({ ...p, bas: u, son: u + boy, boy });
    u += boy;
  };
  ekle({ tur: 'bas' }, GIRIS);
  ekle({ tur: 'giris' }, KAPI);
  boylar.forEach((boy, i) => {
    ekle({ tur: 'dunya', i }, boy);
    if (i < boylar.length - 1) {
      ekle({ tur: 'kapi', i }, KAPI);
    }
  });
  ekle({ tur: 'cikis' }, KAPI);
  ekle({ tur: 'son' }, SON);
  return { parcalar, toplam: u, adet: boylar.length };
}

export function bul(rota, u) {
  const x = kis(u, 0, rota.toplam - 1e-6);
  const p = rota.parcalar.find((q) => x < q.son) ?? rota.parcalar.at(-1);
  const k = (x - p.bas) / p.boy;
  const son = rota.adet - 1;

  switch (p.tur) {
    case 'bas':
      return { tur: 'bas', a: null, b: 0, m: 0, dunya: -1, p: 0 };
    case 'giris':
      return { tur: 'giris', a: null, b: 0, m: k, dunya: k > 0.5 ? 0 : -1, p: 0 };
    case 'dunya':
      return { tur: 'dunya', a: p.i, b: null, m: 0, dunya: p.i, p: k };
    case 'kapi':
      return { tur: 'kapi', a: p.i, b: p.i + 1, m: k, dunya: k > 0.5 ? p.i + 1 : p.i, p: k > 0.5 ? 0 : 1 };
    case 'cikis':
      return { tur: 'cikis', a: null, b: son, m: 1 - k, dunya: k > 0.5 ? rota.adet : son, p: 1 };
    default:
      return { tur: 'son', a: null, b: son, m: 0, dunya: rota.adet, p: 1 };
  }
}

// Bir dünyanın kendi ömrü: gövde (p), girerken (gir) ve çıkarken (cik).
export function omur(rota, i, u) {
  const g = rota.parcalar.find((q) => q.tur === 'dunya' && q.i === i);
  return {
    p: kis((u - g.bas) / g.boy),
    gir: kis((u - (g.bas - KAPI)) / KAPI),
    cik: kis((u - g.son) / KAPI),
  };
}

// Bir dünyaya gitmek için kaydırılacak yer (birim: ekran yüksekliği).
export function hedef(rota, i, p = 0.1) {
  if (i < 0) return 0;
  if (i >= rota.adet) return rota.toplam;
  const g = rota.parcalar.find((q) => q.tur === 'dunya' && q.i === i);
  return g.bas + g.boy * p;
}

// Daire kapının geometrisi. Birimler ekran yüksekliği, orijin ekranın ortası.
// kapı: {x, y, r} = önceki dünyadaki noktanın yeri ve yarıçapı.
export function kapiGeometrisi(kapi, m, en) {
  const rMax = 0.5 * Math.hypot(en, 1) * 1.12;
  const r0 = kis(kapi.r, 0.004, rMax * 0.9);
  const e = m * m * (3 - 2 * m);
  const r = r0 * Math.pow(rMax / r0, e);
  // Merkez, daire büyüdükçe ortaya kayar; kayma daire büyüklüğüyle orantılı.
  const c = 1 - kis((r - r0) / (rMax * 0.6 - r0));
  return {
    x: kapi.x * c,
    y: kapi.y * c,
    r,
    buyutme: r / r0,
    icOlcek: kar(0.5 / r, 1, e * e),
    e,
  };
}
