// Yolculuğun planı: hangi kaydırma konumunda hangi dünyadayız, kaçıncı kattayız.
// Çizimden habersiz, bu yüzden test edilebilir.
import { ara, kis, yum } from './olcu.js';

// kat: [girişteki, çıkıştaki] kat sayısı; gecis: bu dünyaya nasıl girilir
export const DUNYALAR = [
  { id: 'sayfa', ad: 'Sayfa', kat: [0, 7], boy: 5, renk: '#ff5b2e', murekkep: '#1d1410' },
  {
    id: 'hayvan',
    ad: 'Origami',
    kat: [14, 16],
    boy: 4.4,
    gecis: 'katla',
    renk: '#f7b92f',
    murekkep: '#2b1603',
  },
  {
    id: 'sehir',
    ad: 'Açılır kitap',
    kat: [20, 23],
    boy: 4.6,
    gecis: 'katla',
    renk: '#ff8fa8',
    murekkep: '#1c1c5e',
  },
  {
    id: 'dag',
    ad: 'Buruşuk dağ',
    kat: [26, 27],
    boy: 4.4,
    gecis: 'burustur',
    renk: '#cfe6ea',
    murekkep: '#17304f',
  },
  {
    id: 'isik',
    ad: 'Işık kutusu',
    kat: [30, 32],
    boy: 4.4,
    gecis: 'yirt',
    renk: '#0c1030',
    murekkep: '#fff3d6',
  },
  { id: 'ay', ad: 'Gazete', kat: [41, 42], boy: 4.2, gecis: 'katla', renk: '#e9e0c9', murekkep: '#191713' },
  { id: 'gunes', ad: 'Ateş', kat: [50, 51], boy: 3.8, gecis: 'yak', renk: '#c22a05', murekkep: '#fff1c9' },
  {
    id: 'galaksi',
    ad: 'Kıvrım',
    kat: [82, 83],
    boy: 4.4,
    gecis: 'kes',
    renk: '#101a44',
    murekkep: '#ffeccb',
  },
  {
    id: 'son',
    ad: 'Altı üstü',
    kat: [103, 0],
    boy: 3.4,
    gecis: 'uzaklas',
    renk: '#ff5b2e',
    murekkep: '#1d1410',
  },
];

export const KAPI = 1.5; // bir dünyadan öbürüne geçişin boyu (ekran yüksekliği)

// İlk sayfadaki yedi katın kaydırma payları
const ILK = [0.04, 0.2];
const ADIM = 0.066;
export const ilkKat = (i) =>
  i === 0 ? ILK : [ILK[1] + (i - 1) * ADIM, ILK[1] + (i - 1) * ADIM + ADIM * 1.05];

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

// u: kaydırma konumu. a: görünen dünya, b: gelen dünya, m: geçişin ilerlemesi, p: dünyanın içindeki yer
export function bul(rota, u) {
  const x = kis(u, 0, rota.toplam - 1e-6);
  const q = rota.parca.find((r) => x < r.son);
  const k = (x - q.bas) / (q.son - q.bas);
  return q.tur === 'dunya'
    ? { a: q.i, b: null, m: 0, p: k, simdi: q.i }
    : { a: q.i - 1, b: q.i, m: k, p: 0, simdi: k < 0.5 ? q.i - 1 : q.i };
}

export function katAt(yer, dunyalar = DUNYALAR) {
  if (yer.b !== null) {
    return ara(dunyalar[yer.a].kat[1], dunyalar[yer.b].kat[0], yer.m);
  }
  if (yer.a === 0) {
    let n = 0;
    for (let i = 0; i < 7; i++) {
      n += yum(...ilkKat(i), yer.p);
    }
    return n;
  }
  const [k0, k1] = dunyalar[yer.a].kat;
  if (yer.a === dunyalar.length - 1) {
    return ara(k0, k1, yum(0.1, 0.52, yer.p) ** 0.6);
  }
  return ara(k0, k1, yum(0.12, 0.8, yer.p));
}

export function hedef(rota, i, p = 0.02) {
  const q = rota.parca.find((r) => r.tur === 'dunya' && r.i === i);
  return ara(q.bas, q.son, p);
}
