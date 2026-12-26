// Küçük hesap araçları ve yolculuğun planı. Çizimden habersiz, bu yüzden test edilebilir
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ara = (a, b, t) => a + (b - a) * t;
export const yum = (a, b, x) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Tekrarlanabilir rastgele sayı
export function rastgele(tohum) {
  let a = tohum;
  return () => {
    a = (a * 16807) % 2147483647;
    return (a & 0xfffffff) / 0x10000000;
  };
}

// gecis: bu dünyaya nasıl girilir. cevap: "Zambak mı?" sorusunun o dünyadaki karşılığı
export const DUNYALAR = [
  { id: 'nilufer', ad: 'Nilüfer', boy: 3.4, cevap: 'hayır', murekkep: '#fff8ea', renk: '#1f3f5c' },
  { id: 'muge', ad: 'Müge', boy: 3.4, gecis: 'gravur', cevap: 'hayır', murekkep: '#2a1a10', renk: '#ece0c6' },
  {
    id: 'arma',
    ad: 'Arma',
    boy: 3.4,
    gecis: 'dikis',
    cevap: 'hiç değil',
    murekkep: '#ffe3a0',
    renk: '#14235e',
  },
  {
    id: 'sogan',
    ad: 'Soğan',
    boy: 4.8,
    gecis: 'toprak',
    cevap: 'evet',
    murekkep: '#fff1da',
    renk: '#3a2317',
  },
  {
    id: 'acilis',
    ad: 'Açılış',
    boy: 5.2,
    gecis: 'filiz',
    cevap: 'evet',
    murekkep: '#3d0a24',
    renk: '#e9efdc',
  },
  {
    id: 'polen',
    ad: 'Polen',
    boy: 3.8,
    gecis: 'yaklas',
    cevap: 'evet, tozu',
    murekkep: '#ffffff',
    renk: '#1b1b1b',
  },
  { id: 'gece', ad: 'Gece', boy: 4.6, gecis: 'uzaklas', cevap: 'evet', murekkep: '#e6e6ff', renk: '#0d0f33' },
  {
    id: 'yazi',
    ad: 'Yazı',
    boy: 4.4,
    gecis: 'harf',
    cevap: 'evet, yazılı',
    murekkep: '#7a0030',
    renk: '#ffd3de',
  },
  {
    id: 'sut',
    ad: 'Süt',
    boy: 4.8,
    gecis: 'yildiz',
    cevap: 'öyle anlatılır',
    murekkep: '#fdf6e6',
    renk: '#070a1c',
  },
  { id: 'son', ad: 'Su', boy: 1.6, gecis: 'damla', cevap: 'hayır', murekkep: '#fff8ea', renk: '#1f3f5c' },
];

export const KAPI = 1.4; // geçişin boyu (ekran yüksekliği)

export function rotaKur(dunyalar = DUNYALAR) {
  const parca = [];
  let u = 0;
  dunyalar.forEach((d, i) => {
    if (i) {
      parca.push({ tur: 'kapi', i, bas: u, son: (u += KAPI) });
    }
    parca.push({ tur: 'dunya', i, bas: u, son: (u += d.boy) });
  });
  return { parca, toplam: u };
}

// a: görünen dünya, b: gelen dünya, m: geçişin ilerlemesi, p: dünyanın içindeki yer
export function bul(rota, u) {
  const x = kis(u, 0, rota.toplam - 1e-6);
  const q = rota.parca.find((r) => x < r.son);
  const k = (x - q.bas) / (q.son - q.bas);
  return q.tur === 'dunya'
    ? { a: q.i, b: null, m: 0, p: k, simdi: q.i }
    : { a: q.i - 1, b: q.i, m: k, p: 0, simdi: k < 0.5 ? q.i - 1 : q.i };
}

export function hedef(rota, i, p = 0.06) {
  const q = rota.parca.find((r) => r.tur === 'dunya' && r.i === i);
  return ara(q.bas, q.son, p);
}

// Diktiğin soğan gerçek günlerle büyür
export const GUN = 86400000;
export function evre(dikim, simdi) {
  const gun = Math.max(0, Math.floor((simdi - dikim) / GUN));
  const boy = kis((simdi - dikim) / GUN / 6);
  const ad = gun < 1 ? 'soğan' : gun < 4 ? 'filiz' : gun < 6 ? 'tomurcuk' : gun < 14 ? 'çiçek' : 'uyku';
  return { gun, ad, boy: ad === 'uyku' ? 0 : boy };
}
