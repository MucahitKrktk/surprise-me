// Bot Nokta’nın aklı: soruyu anlar ve cevap seçer
import { BILGI, SOHBET, YER_SOZU, ONERILER, ONERI_SAYFA } from './bilgi.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', i: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export const sade = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (h) => HARF[h])
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9+\-*/%., ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Bir harf hatasını hoş gör (yalnızca uzun köklerde).
function yakin(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let h = 0;

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++h > 1) return false;
    if (a[i] === b[j + 1] && a[i + 1] === b[j]) {
      i += 2;
      j += 2;
      continue;
    }
    if (a.length > b.length) {
      i++;
    } else if (b.length > a.length) {
      j++;
    } else {
      i++;
      j++;
    }
  }

  return h + (a.length - i) + (b.length - j) <= 1;
}

function kokPuani(kelimeler, kalip) {
  const tam = kalip.endsWith(' ');
  const kokler = kalip.trim().split(' ');
  let puan = 0;
  let son = -1;

  for (const k of kokler) {
    let b = -1;
    let hata = 0;

    for (let i = son + 1; i < kelimeler.length; i++) {
      const w = kelimeler[i];
      if (tam || k.length <= 2 ? w === k : w.startsWith(k)) {
        b = i;
        hata = 0;
        break;
      }
      if (b < 0 && k.length >= 5 && yakin(w.slice(0, k.length), k)) {
        b = i;
        hata = 1;
      }
    }

    if (b < 0) return 0;
    puan += k.length - hata * 1.5;
    son = b;
  }

  return puan + (kokler.length - 1) * 2;
}

const enIyi = (kelimeler, liste) => Math.max(0, ...liste.map((k) => kokPuani(kelimeler, k)));

const YERLER = [
  ['kara delig', 'kara delik', 'karadelik', 'uzay'],
  ['deniz', 'okyanus'],
  ['cini', 'karo', 'duvar'],
  ['aycice', 'cicek', 'cicege'],
  ['sehir', 'sehre', 'istanbul', 'galata'],
  ['ses dunya', 'sese', 'plaka', 'kum'],
  ['atom'],
];

const GIT = ['gotur', 'git', 'gidelim', 'gitmek', 'isinla', 'at beni', 'don', 'gec'];

// Yalnızca dört işlem: küçük, güvenli bir ayrıştırıcı (eval yok).
export function hesapla(s) {
  const t = s.replace(/,/g, '.').match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!t || t.length < 3 || !/\d/.test(t[0])) return null;
  let i = 0;
  const sayi = () => {
    const v = parseFloat(t[i++]);
    return v;
  };
  const carp = () => {
    let v = sayi();
    while (t[i] === '*' || t[i] === '/') {
      v = t[i++] === '*' ? v * sayi() : v / sayi();
    }
    return v;
  };
  let v = carp();
  while (t[i] === '+' || t[i] === '-') {
    v = t[i++] === '+' ? v + carp() : v - carp();
  }
  return i === t.length && !Number.isNaN(v) ? v : null;
}

// Her dünyada sesi başka çıkar.
export function agiz(metin, dunya) {
  switch (dunya) {
    case 0: // çekim uzatıyor
      return metin.replace(/([aeıioöuü])([^aeıioöuü\s]*)([.!?])$/i, (_, a, b, c) => a.repeat(4) + b + c);
    case 1:
      return metin.toLocaleLowerCase('tr').replace(/\. /g, '… ');
    case 3:
      return metin.replace(/\.$/, '!');
    case 4:
      return metin.toLocaleUpperCase('tr');
    case 5:
      return `Dınn. ${metin}`;
    case 6:
      return metin.length < 90 ? `${metin} Belki.` : metin;
    default:
      return metin;
  }
}

export class Zihin {
  constructor({ rastgele = Math.random, hafiza = {} } = {}) {
    this.r = rastgele;
    this.hafiza = hafiza;
    this.sonlar = new Map();
    this.oyun = null;
    this.bilinmeyen = 0;
  }

  sec(liste) {
    if (liste.length === 1) return liste[0];
    let i;
    do {
      i = Math.floor(this.r() * liste.length);
    } while (i === this.sonlar.get(liste));
    this.sonlar.set(liste, i);
    return liste[i];
  }

  oneriler(b) {
    return b.dunya >= 0 && b.dunya < 7 ? ONERILER[b.dunya] : ONERI_SAYFA;
  }

  doldur(s, b) {
    return s
      .replace(
        '{yer}',
        b.dunya >= 0 && b.dunya < 7 ? YER_SOZU[b.dunya] : 'Bembeyaz bir sayfadasın. Benim eski iş yerim.',
      )
      .replace('{ad}', this.hafiza.ad ? ` ${this.hafiza.ad}` : '')
      .replace('{derinlik}', (b.derinlik ?? 0).toLocaleString('tr'))
      .replace('{hz}', Math.round(b.hz ?? 0).toLocaleString('tr'))
      .replace('{aci}', (b.aci ?? 137.5).toLocaleString('tr', { maximumFractionDigits: 1 }))
      .replace('{kb}', (b.kb ?? 0).toLocaleString('tr'));
  }

  yanitla(ham, b = { dunya: -1 }) {
    const y = this.dusun(ham, b);
    return {
      sekil: 'nokta',
      oneriler: this.oneriler(b),
      eylem: null,
      ...y,
      metin: agiz(this.doldur(y.metin, b), y.duz ? -1 : b.dunya),
    };
  }

  dusun(ham, b) {
    const s = sade(ham);
    const w = s
      .replace(/[+*/%.,-]/g, ' ')
      .split(' ')
      .filter(Boolean);
    if (!w.length)
      return {
        metin: /^[.\s]+$/.test(ham) && ham.includes('.') ? 'Aa. Akraba.' : 'Bir şey yazmadın. Saygı duydum.',
        sekil: 'nokta',
      };

    if (this.oyun) {
      const o = this.oyunHamlesi(w);
      if (o) return o;
    }
    const ad = ham
      .trim()
      .match(/(?:benim ad[ıi]m|ad[ıi]m|ismim|bana)\s+([\p{L}]{2,18})(?:\s+(?:de|diyebilirsin))?[.!]?$/iu);

    if (
      ad &&
      !/^(ne|kim|neydi)$/i.test(ad[1]) &&
      (!/^bana/i.test(ham.trim()) || /\sde(\s|[.!]|$)/i.test(ham))
    ) {
      const a = ad[1][0].toLocaleUpperCase('tr') + ad[1].slice(1);
      this.hafiza.ad = a;
      return {
        metin: `Tanıştık, ${a}. Adının sonuna beni koyarsan imza gibi duruyor: ${a}.`,
        sekil: 'gulen',
        duz: true,
        eylem: { tur: 'hatirla' },
      };
    }

    if (enIyi(w, ['adim ne', 'adimi', 'ismimi', 'beni tani', 'beni hatirla'])) {
      return this.hafiza.ad
        ? { metin: `${this.hafiza.ad}. Unutmadım.`, sekil: 'gulen', duz: true }
        : { metin: 'Söylemedin ki. “Adım …” diye yaz, aklımda tutarım.', sekil: 'soru' };
    }

    if (/\d\s*[+*/-]\s*\d/.test(s)) {
      const v = hesapla(s);
      if (v !== null) {
        return Number.isFinite(v)
          ? {
              metin: `${v.toLocaleString('tr', { maximumFractionDigits: 6 })}. Ondalık ayırmak bir noktanın aile mesleği.`,
              sekil: 'ikinokta',
              duz: true,
            }
          : { metin: 'Sıfıra bölmek mi? İlk dünyadaki delik öyle açıldı.', sekil: 'unlem' };
      }
    }

    // Yolculuk istekleri
    const yer = YERLER.map((k) => enIyi(w, k));
    const enYer = yer.indexOf(Math.max(...yer));
    const gitmek = enIyi(w, GIT);
    if (enIyi(w, ['basa don', 'en bas', 'ilk sayfa', 'bastan', 'yukari cik']))
      return {
        metin: 'Çıkıyoruz. Kulakların tıkanırsa yutkun.',
        sekil: 'unlem',
        eylem: { tur: 'git', dunya: -1 },
      };
    if (enIyi(w, ['en son', 'sona git', 'sonuna', 'bitir']))
      return { metin: 'Sona gidiyoruz. Uzmanlık alanım.', sekil: 'asagi', eylem: { tur: 'git', dunya: 7 } };
    if (enIyi(w, ['sasirt', 'rastgele', 'surpriz'])) {
      let d;
      do {
        d = Math.floor(this.r() * 7);
      } while (d === b.dunya);
      return { metin: 'Gözünü kapat. Tamam, aç.', sekil: 'unlem', eylem: { tur: 'git', dunya: d } };
    }
    if (enIyi(w, ['sirada', 'sonraki', 'devam', 'ilerle', 'asagi in']) && !w.includes('ne')) {
      return { metin: 'Tutun.', sekil: 'asagi', eylem: { tur: 'git', dunya: Math.min(7, b.dunya + 1) } };
    }
    if (enIyi(w, ['onceki', 'geri don', 'geri git']))
      return {
        metin: 'Bir kat yukarı.',
        sekil: 'unlem',
        eylem: { tur: 'git', dunya: Math.max(-1, b.dunya - 1) },
      };
    if (gitmek && yer[enYer]) {
      return enYer === b.dunya
        ? { metin: 'Zaten buradayız.', sekil: 'virgul' }
        : { metin: 'Tutun, düşüyoruz.', sekil: 'asagi', eylem: { tur: 'git', dunya: enYer } };
    }

    // Dünyaya dokunan istekler
    if (enIyi(w, ['sesi kapat', 'sesi kis', 'sessiz ol', 'muzigi kapat', 'muzik kapat']))
      return { metin: 'Kıstım.', sekil: 'nokta', eylem: { tur: 'ses', acik: false } };
    if (enIyi(w, ['sesi ac', 'ses ac', 'muzik', 'sarki', 'melodi']))
      return { metin: 'Açtım. Her dünyanın sesi başka.', sekil: 'dalga', eylem: { tur: 'ses', acik: true } };
    if (enIyi(w, ['havai fisek', 'fisek', 'patlat', 'kutla'])) {
      return b.dunya === 4
        ? { metin: 'Üç, iki, bir.', sekil: 'unlem', eylem: { tur: 'fisek' } }
        : {
            metin: 'O şehirde olur. Götüreyim, orada atarız.',
            sekil: 'asagi',
            eylem: { tur: 'git', dunya: 4, sonra: 'fisek' },
          };
    }
    if (enIyi(w, ['elektronu olc', 'olc ', 'olcelim', 'olcer'])) {
      return b.dunya === 6
        ? { metin: 'Bak, tam şuradaymış.', sekil: 'unlem', eylem: { tur: 'olc' } }
        : {
            metin: 'Ölçülecek şey atomda. Gidelim.',
            sekil: 'asagi',
            eylem: { tur: 'git', dunya: 6, sonra: 'olc' },
          };
    }
    if (enIyi(w, ['oyun', 'oynayalim', 'sayi tut', 'tahmin'])) {
      this.oyun = { sayi: 1 + Math.floor(this.r() * 50), tur: 0 };
      return {
        metin: '1 ile 50 arasında bir sayı tuttum. Altı hakkın var.',
        sekil: 'soru',
        oneriler: ['25', '12', 'Vazgeçtim'],
        duz: true,
      };
    }

    // Bilgi ve sohbet: puanı en yüksek olan kazanır, bulunduğun dünya biraz öne geçer.
    let en = { p: 0 };
    for (const k of SOHBET) {
      const p = enIyi(w, k.k);
      if (p > en.p) {
        en = { p, k };
      }
    }
    for (const k of BILGI) {
      const t = enIyi(w, k.k);
      // Özel bir ad geçiyorsa (Galata, Germain) genel sohbet kalıbını geçsin.
      const p = t && t + (t >= 5 ? 4.5 : 0.5) + (k.d === b.dunya ? 2 : 0);
      if (p > en.p) {
        en = { p, k };
      }
    }

    if (en.k) {
      this.bilinmeyen = 0;
      const { k } = en;
      const o = {
        metin: this.sec(k.y),
        sekil: k.s ?? 'ikinokta',
        eylem: k.e ?? null,
        duz: k.d !== undefined || k.y[0].includes('{yer}'),
      };
      if (k.o) {
        o.oneriler = k.o;
      } else if (k.d != null && k.d !== b.dunya) {
        o.oneriler = ['Oraya götür', ...this.oneriler(b).slice(0, 2)];
      }
      this.konu = k.d ?? null;
      return o;
    }

    if (gitmek && this.konu != null && enIyi(w, ['ora', 'oraya'])) {
      return this.konu === b.dunya
        ? { metin: 'Zaten buradayız.', sekil: 'virgul' }
        : { metin: 'Tutun, düşüyoruz.', sekil: 'asagi', eylem: { tur: 'git', dunya: this.konu } };
    }
    if (w.length === 1 && ['evet', 'tamam', 'olur', 'ok', 'he', 'aynen'].includes(w[0]))
      return { metin: 'Anlaştık.', sekil: 'nokta' };
    if (w.length === 1 && ['hayir', 'yok', 'istemem', 'yo'].includes(w[0]))
      return { metin: 'Israr etmem. Nokta.', sekil: 'nokta' };

    this.bilinmeyen++;
    if (
      /\?|\bm[iıuü]\b|^(ne|neden|nasil|kim|kac|nerede|hangi)\b/.test(ham.toLocaleLowerCase('tr')) ||
      ['neden', 'nasil', 'kim', 'kac'].some((q) => w.includes(q))
    ) {
      return { sekil: 'soru', metin: this.sec(BILMEM) };
    }
    if (ham === ham.toLocaleUpperCase('tr') && /\p{L}{4}/u.test(ham))
      return { sekil: 'unlem', metin: 'Bağırma, buradayım.' };
    return { sekil: this.bilinmeyen > 2 ? 'uc' : 'virgul', metin: this.sec(DEDIN) };
  }

  oyunHamlesi(w) {
    if (enIyi(w, ['vazgec', 'bitir', 'birak', 'pes'])) {
      const { sayi } = this.oyun;
      this.oyun = null;
      return { metin: `Peki. ${sayi} tutmuştum.`, sekil: 'nokta', duz: true };
    }
    const n = w.map(Number).find((x) => Number.isInteger(x));
    if (n === undefined) return null;
    const o = this.oyun;
    o.tur++;

    if (n === o.sayi) {
      this.oyun = null;
      return {
        metin: `${n}. Bildin, hem de ${o.tur}. denemede.`,
        sekil: 'kalp',
        eylem: { tur: 'zipla' },
        oneriler: ['Bir daha oynayalım', 'Beni şaşırt'],
        duz: true,
      };
    }

    if (o.tur >= 6) {
      this.oyun = null;
      return {
        metin: `Hakkın bitti. ${o.sayi} idi.`,
        sekil: 'nokta',
        oneriler: ['Bir daha oynayalım'],
        duz: true,
      };
    }
    const f = Math.abs(n - o.sayi);

    return {
      metin:
        `${n < o.sayi ? 'Daha büyük' : 'Daha küçük'}. ${f <= 3 ? 'Çok yakın.' : f > 18 ? 'Epey uzak.' : ''} ${6 - o.tur} hakkın kaldı.`.replace(
          '  ',
          ' ',
        ),
      sekil: n < o.sayi ? 'unlem' : 'asagi',
      oneriler: ['Vazgeçtim'],
      duz: true,
    };
  }
}

const BILMEM = [
  'Bunu bilmiyorum. Uydurmak da istemem, noktayım sonuçta. Bulunduğumuz yerle ilgili sor, orada iyiyim.',
  'Güzel soru. Cevabı bende yok. Ama sonundaki işaret bana yakıştı.',
  'O kadarını bilmem. Yedi dünya biliyorum, gerisini cümlelerden duyuyorum.',
];

const DEDIN = [
  'Anladığımı söylesem yalan olur. Ama cümlenin sonunu tuttum.',
  'Bunu nereye bağlayacağımı bilemedim. “Neler yapabilirsin?” dersen anlatırım.',
  'Hm. Devam et, virgül olarak bekliyorum.',
];
