// Botun aklı: soruyu anlar, cevap seçer, sayma oyununu yürütür
import { BILGI, SOHBET, YER_SOZU, ONERILER, ONERI_SAYFA } from './bilgi.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export const sade = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (h) => HARF[h])
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9,. ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function yakin(a, b) {
  // tek harf hatasını hoş gör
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
    } else if (a.length > b.length) {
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

function puan(w, kalip) {
  const tam = kalip.endsWith(' ');
  const kok = kalip.trim().split(' ');
  let p = 0;
  let son = -1;

  for (const k of kok) {
    let b = -1;
    let hata = 0;

    for (let i = son + 1; i < w.length; i++) {
      if (tam || k.length <= 2 ? w[i] === k : w[i].startsWith(k)) {
        b = i;
        hata = 0;
        break;
      }
      if (b < 0 && k.length >= 5 && yakin(w[i].slice(0, k.length), k)) {
        b = i;
        hata = 1;
      }
    }

    if (b < 0) return 0;
    p += k.length - hata * 1.5;
    son = b;
  }

  return p + (kok.length - 1) * 2;
}

const enIyi = (w, l) => Math.max(0, ...l.map((k) => puan(w, k)));

const YERLER = [
  ['ebru'],
  ['goz'],
  ['sut', 'damla'],
  ['yildirim', 'simsek'],
  ['cam', 'bardak', 'cay'],
  ['isik', 'isig'],
  ['molekul', 'retinal'],
];

const GIT = ['gotur', 'git', 'gidelim', 'isinla', 'gec', 'don', 'gidebil'];

const BILMEM = [
  'Şey… onu bilmiyorum. Uydurmak istemem. Bulunduğumuz yeri sor, orada iyiyim.',
  'Güzel soru. Cevap dilimin ucunda bile değil.',
  'Onu bilsem üç nokta olmazdım, ünlem olurdum.',
];

const DEDIN = [
  'Şey… tam anlayamadım. “Neler yapabilirsin?” dersen anlatırım.',
  'Devam et, dinliyorum…',
  'Hmm…',
];

export class Zihin {
  constructor({ rastgele = Math.random, simdi = () => performance.now(), hafiza = {} } = {}) {
    this.r = rastgele;
    this.simdi = simdi;
    this.hafiza = hafiza;
    this.sonlar = new Map();
    this.say = null;
  }

  sec(l) {
    if (l.length === 1) return l[0];
    let i;
    do {
      i = Math.floor(this.r() * l.length);
    } while (i === this.sonlar.get(l));
    this.sonlar.set(l, i);
    return l[i];
  }

  oneriler(d) {
    return ONERILER[d] ?? ONERI_SAYFA;
  }

  yanitla(ham, b = { dunya: -1 }) {
    const y = this.dusun(ham, b);
    return {
      sekil: 'yuz',
      oneriler: this.oneriler(b.dunya),
      eylem: null,
      ...y,
      metin: y.metin
        .replace('{ad}', this.hafiza.ad ? ` ${this.hafiza.ad}` : '')
        .replace('{yer}', YER_SOZU[b.dunya] ?? 'Bir cümlenin sonundasın. Benim eski yerim.'),
    };
  }

  dusun(ham, b) {
    const w = sade(ham).replace(/[,.]/g, ' ').split(' ').filter(Boolean);
    if (!w.length)
      return /^[.…\s]+$/.test(ham) && /[.…]/.test(ham)
        ? { metin: 'Aa, bu benim.', sekil: 'gulen' }
        : { metin: 'Bir şey demedin. Ben de öyle yaparım bazen…', sekil: 'nokta' };

    // Sayma oyunu: içinden on saniye say
    if (this.say !== null) {
      if (enIyi(w, ['vazgec', 'birak', 'pes'])) {
        this.say = null;
        return { metin: 'Peki. Saat zaten durmadı.', sekil: 'nokta' };
      }

      const s = (this.simdi() - this.say) / 1000;
      const f = Math.abs(s - 10);
      this.say = null;

      const o =
        f < 0.3
          ? 'İçinde saat mi var?'
          : f < 1
            ? 'Çok iyi.'
            : s < 10
              ? 'Acele ettin.'
              : s > 20
                ? 'Uyudun sandım.'
                : 'Biraz daldın.';

      return {
        metin: `${s.toLocaleString('tr', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} saniye. ${o}`,
        sekil: f < 1 ? 'gulen' : 'saskin',
        oneriler: ['Sayma oyunu', ...this.oneriler(b.dunya).slice(0, 2)],
      };
    }

    if (enIyi(w, ['sayma', 'oyun', 'oyna', 'sayalim'])) {
      this.say = this.simdi();
      return {
        metin: 'İçinden 10 saniye say. Bitince “bitti” de. Başladı.',
        sekil: 'bekle',
        oneriler: ['Bitti', 'Vazgeçtim'],
      };
    }
    const ad = ham.trim().match(/(?:benim ad[ıi]m|ad[ıi]m|ismim)\s+(\p{L}{2,18})[.!]?$/iu);
    if (ad && !/^(ne|kim|neydi)$/i.test(ad[1])) {
      const a = ad[1][0].toLocaleUpperCase('tr') + ad[1].slice(1);
      this.hafiza.ad = a;
      return { metin: `Memnun oldum ${a}…`, sekil: 'gulen', eylem: { tur: 'hatirla' } };
    }
    if (enIyi(w, ['adim ne', 'adimi', 'beni tani', 'beni hatirla']))
      return this.hafiza.ad
        ? { metin: `${this.hafiza.ad}. Bunu unutmadım.`, sekil: 'gulen' }
        : { metin: 'Söylemedin ki. “Adım …” diye yaz, aklımda tutarım.' };
    const git = (dunya, metin, sonra) => ({ metin, sekil: 'asagi', eylem: { tur: 'git', dunya, sonra } });
    const istek = (d, l, tur, metin) =>
      enIyi(w, l)
        ? b.dunya === d
          ? { metin, sekil: 'saskin', eylem: { tur } }
          : git(d, 'O başka yerde. Gidelim…', tur)
        : null;
    if (enIyi(w, ['zamani durdur', 'durdur', 'dondur', 'dur ']))
      return {
        metin: 'Durdu. Üç nokta kadar… Devam etmek için kaydır.',
        sekil: 'bekle',
        eylem: { tur: 'dur' },
      };

    const e =
      istek(1, ['goz kirp ', 'kirpsana'], 'kirp', 'Kırptı.') ??
      istek(3, ['dusur', 'cakt', 'yildirim at'], 'dusur', 'Geliyor…') ??
      istek(
        4,
        ['daha kir', 'kirsana', 'yeniden kir', 'bardak kir', 'bardagi kir'],
        'kir',
        'Bir bardak daha gitti.',
      ) ??
      istek(6, ['foton yolla', 'foton gonder', 'foton at'], 'foton', 'Yolda.');

    if (e) return e;
    if (enIyi(w, ['basa don', 'en bas', 'bastan', 'ilk sayfa'])) return git(-1, 'Başa sarıyorum…');
    if (enIyi(w, ['en son', 'sona git', 'sonuna'])) return git(7, 'Sona gidiyoruz. Bana göre değil ama…');
    if (enIyi(w, ['sasirt', 'rastgele', 'surpriz'])) {
      let d;
      do {
        d = Math.floor(this.r() * 7);
      } while (d === b.dunya);
      return git(d, 'Bir saniye…');
    }
    if (enIyi(w, ['sonra ne', 'sirada', 'sonraki', 'devam', 'ilerle', 'inelim', 'asagi in']))
      return git(Math.min(7, b.dunya + 1), 'Bakalım…');
    if (enIyi(w, ['onceki', 'geri don', 'geri git']))
      return git(Math.max(-1, b.dunya - 1), 'Geri sarıyorum…');
    if (enIyi(w, ['sesi kapat', 'sessiz ol', 'sesi kis']))
      return { metin: 'Kapattım.', eylem: { tur: 'ses', acik: false } };
    if (enIyi(w, ['sesi ac', 'ses ac', 'muzik']))
      return { metin: 'Açtım.', sekil: 'gulen', eylem: { tur: 'ses', acik: true } };

    const yp = YERLER.map((k) => enIyi(w, k));
    const yi = yp.indexOf(Math.max(...yp));
    const gitmek = enIyi(w, GIT);

    if (gitmek && yp[yi]) return yi === b.dunya ? { metin: 'Zaten buradayız.' } : git(yi, 'Tutun…');
    if (gitmek && this.konu != null && enIyi(w, ['ora', 'oraya']))
      return this.konu === b.dunya ? { metin: 'Zaten buradayız.' } : git(this.konu, 'Tutun…');
    let en = { p: 0 };
    for (const k of SOHBET) {
      const p = enIyi(w, k.k);
      if (p > en.p) {
        en = { p, k };
      }
    }
    for (const k of BILGI) {
      const t = enIyi(w, k.k);
      const p = t && t + (t >= 5 ? 4 : 0.5) + (k.d === b.dunya ? 2 : 0);
      if (p > en.p) {
        en = { p, k };
      }
    }

    if (en.k) {
      const k = en.k;
      const o = { metin: this.sec(k.y), sekil: k.s ?? 'yuz' };
      this.konu = k.d ?? null;
      if (k.o) {
        o.oneriler = k.o;
      } else if (k.d != null && k.d !== b.dunya) {
        o.oneriler = ['Oraya götür', ...this.oneriler(b.dunya).slice(0, 2)];
      }
      return o;
    }

    if (w.length === 1 && ['evet', 'tamam', 'olur', 'ok', 'aynen'].includes(w[0]))
      return { metin: 'Tamam…', sekil: 'gulen' };
    if (w.length === 1 && ['hayir', 'yok', 'yo'].includes(w[0])) return { metin: 'Peki…', sekil: 'nokta' };
    const soru =
      /\?|\bm[iıuü]\b/.test(ham.toLocaleLowerCase('tr')) ||
      ['ne', 'neden', 'nasil', 'kim', 'kac', 'nerede', 'hangi'].some((q) => w.includes(q));
    return soru ? { sekil: 'saskin', metin: this.sec(BILMEM) } : { sekil: 'bekle', metin: this.sec(DEDIN) };
  }
}
