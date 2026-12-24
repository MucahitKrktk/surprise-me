// Dünyaların sırası, boyu (ekran yüksekliği cinsinden), içinde geçen gerçek süre ve arayüz renkleri.
export const DUNYALAR = [
  { id: 'ebru', ad: 'Ebru', boy: 4.8, sure: 1, murekkep: '#15161c', zemin: '#f3e9d4', vurgu: '#c02a2b' },
  { id: 'goz', ad: 'Göz', boy: 4.8, sure: 0.3, murekkep: '#ffe9dc', zemin: '#2a0d08', vurgu: '#f0a13c' },
  {
    id: 'sut',
    ad: 'Süt damlası',
    boy: 4.8,
    sure: 0.05,
    murekkep: '#fff4ec',
    zemin: '#5a0210',
    vurgu: '#ffd2cc',
  },
  {
    id: 'yildirim',
    ad: 'Yıldırım',
    boy: 4.8,
    sure: 0.02,
    murekkep: '#efeaff',
    zemin: '#0b0720',
    vurgu: '#b9a4ff',
  },
  {
    id: 'cam',
    ad: 'Kırılan bardak',
    boy: 4.8,
    sure: 5e-3,
    birim: 1e-4,
    murekkep: '#04302b',
    zemin: '#eafaf4',
    vurgu: '#b8200c',
  },
  { id: 'isik', ad: 'Işık', boy: 4.8, sure: 3e-8, murekkep: '#eef6ff', zemin: '#03040c', vurgu: '#7fe7ff' },
  {
    id: 'molekul',
    ad: 'Molekül',
    boy: 5,
    sure: 2e-13,
    murekkep: '#1b1a4e',
    zemin: '#ffe3e8',
    vurgu: '#1b1a4e',
  },
];

export const KAPAK = 1.1;
export const SON = 1;
export const BASLAR = DUNYALAR.reduce((l, d) => [...l, l.at(-1) + d.boy], [KAPAK]);
export const TOPLAM = BASLAR.at(-1) + SON;

// y: ekran yüksekliği cinsinden kaydırma (0 .. TOPLAM)
export function konum(y) {
  if (y < KAPAK) return { dunya: -1, p: Math.max(0, y / KAPAK) };
  for (let i = 0; i < DUNYALAR.length; i++) {
    if (y < BASLAR[i + 1]) return { dunya: i, p: (y - BASLAR[i]) / DUNYALAR[i].boy };
  }
  return { dunya: DUNYALAR.length, p: Math.min(1, (y - BASLAR.at(-1)) / SON) };
}

export const yer = (i) => (i < 0 ? 0 : i >= DUNYALAR.length ? TOPLAM : BASLAR[i] + DUNYALAR[i].boy * 0.09);

const BIRIM = [
  [1, 'saniye'],
  [1e-3, 'milisaniye'],
  [1e-6, 'mikrosaniye'],
  [1e-9, 'nanosaniye'],
  [1e-12, 'pikosaniye'],
  [1e-15, 'femtosaniye'],
];

// Birim dünyanın süresine göre seçilir, böylece sayaç akarken birim değişmez.
export function sureYaz(t, tam = t) {
  const [k, ad] = BIRIM.find(([b]) => tam >= b * 0.9999) ?? BIRIM.at(-1);
  const v = t / k;
  const b = tam / k < 10 ? 2 : tam / k < 100 ? 1 : 0;
  return [v.toLocaleString('tr', { minimumFractionDigits: b, maximumFractionDigits: b }), ad];
}
