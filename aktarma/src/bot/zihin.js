// Akbil’in aklı: soruyu anlar, durakları tanır, yol tarif eder
import { BILGI, SOHBET, YER, SINAV, ONERI } from './bilgi.js';
import { HATLAR } from '../harita.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export const sade = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (h) => HARF[h])
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9,.\- ]/g, ' ')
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

// Durak listesi: aynı durak birden çok hatta geçebilir
export const DURAK = HATLAR.flatMap((h, i) => h.durak.map(([ad, f]) => ({ ad, i, f, k: sade(ad) })));

const TAKMA = {
  'piyer loti': 'piyer loti',
  'pierre loti': 'piyer loti',
  eyup: 'eyup',
  eyupsultan: 'eyup',
  'bogaz koprusu': '15 temmuz',
  'galata koprusu': 'karakoy',
  balat: 'balat',
  'kiz kulesi': 'kiz kulesi',
  istiklal: 'galatasaray',
  camlica: 'altunizade',
  tunel: 'tunel',
  levent: 'zincirlikuyu',
};

const HATK = [
  ['otobus'],
  ['metrobus'],
  ['marmaray', 'denizin alt', 'deniz dib'],
  ['metro ', 'metroy', 'metronun', 'm2'],
  ['nostaljik', 't2'],
  ['tunel', 'f2', 'funikuler'],
  ['t1'],
  ['t5'],
  ['teleferik', 'tf2'],
  ['vapur'],
];

export function duraklar(ham) {
  const s = ` ${sade(ham).replace(/[,.\-]/g, ' ')} `;
  const l = [];
  const ekle = (yer, ad) => {
    if (yer >= 0 && !l.some((q) => q.ad === ad || Math.abs(q.yer - yer) < 3)) {
      l.push({ yer, ad });
    }
  };

  for (const [t, a] of Object.entries(TAKMA)) {
    ekle(s.indexOf(` ${t}`), DURAK.find((d) => d.k.startsWith(a)).k);
  }
  for (const d of DURAK) {
    if (d.k.length < 5) continue;
    const k = d.k.split(' ')[0] === '15' ? '15 temmuz' : d.k.split(' ')[0];
    ekle(s.indexOf(` ${k}`), d.k);
  }
  return l.sort((a, b) => a.yer - b.yer).map((q) => q.ad);
}

// Haritamız tek yönlü bir halka: a'dan b'ye hangi hatlar?
export function rota(a, b) {
  let en = null;
  const n = HATLAR.length;

  for (const x of DURAK.filter((d) => d.k === a)) {
    for (const y of DURAK.filter((d) => d.k === b)) {
      const g = (y.i - x.i + n) % n;
      const geri = g === 0 && y.f < x.f;
      const u = geri ? n : g;
      if (!en || u < en.u || (u === en.u && y.f - x.f < en.d)) {
        en = { u, d: y.f - x.f, x, y };
      }
    }
  }

  if (!en) return null;
  const l = [];
  for (let q = 0; q <= en.u; q++) {
    l.push((en.x.i + q) % n);
  }
  if (l.length > 1 && en.x.f >= 0.999) {
    l.shift();
  }
  if (l.length > 1 && en.y.f <= 0.001) {
    l.pop();
  }
  return { hatlar: l, x: en.x, y: en.y };
}

const BILMEM = [
  'Onu bilmiyorum. Uydurup seni yanlış durakta indirmek istemem.',
  'Bu soru benim hattımın dışında kalıyor.',
  'Bilsem söylerdim. Miyav.',
];

const ANLA = [
  'Tam anlamadım. “Neler yapabilirsin?” dersen anlatırım.',
  'Dinliyordum ama bir kuş geçti. Tekrar söyler misin?',
];

export class Zihin {
  constructor({ rastgele = Math.random, hafiza = {} } = {}) {
    this.r = rastgele;
    this.hafiza = hafiza;
    this.sonlar = new Map();
    this.sinav = null;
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
    return ONERI[Math.max(0, Math.min(10, d))];
  }

  yanitla(ham, b = { hat: -1 }) {
    const y = this.dusun(ham, b);
    return {
      oneriler: this.oneriler(b.hat),
      eylem: null,
      ...y,
      metin: y.metin
        .replace('{ad}', this.hafiza.ad ? ` ${this.hafiza.ad}` : '')
        .replace('{yer}', YER[b.hat] ?? 'Beşiktaş durağındayız. Daha binmedik.'),
    };
  }

  dusun(ham, b) {
    const w = sade(ham).replace(/[,.]/g, ' ').split(' ').filter(Boolean);
    if (!w.length) return { metin: 'Miyav?' };

    if (this.sinav) {
      const s = this.sinav;
      const [, dogru, cevap] = SINAV[s.sira[s.n]];
      if (enIyi(w, ['vazgec', 'birak', 'pes'])) {
        this.sinav = null;
        return { metin: 'Peki, sınav iptal. Kopya zaten bendeydi.' };
      }

      const ok = dogru.some((d) => ` ${w.join(' ')}`.includes(` ${d}`));
      s.p += ok;
      s.n++;
      const bas = ok ? 'Doğru.' : `Değildi. Cevap: ${cevap}.`;
      if (s.n < 3) return { metin: `${bas} ${SINAV[s.sira[s.n]][0]}`, oneriler: ['Vazgeçtim'] };
      this.sinav = null;
      return {
        metin: `${bas} ${s.p}/3. ${['Bir tur daha binelim.', 'Biletçi olursun.', 'İyi. Müfettiş olabilirsin.', 'Hepsi doğru. Bu duraktaki yerimi sana bırakabilirim. Bırakmam ama bırakabilirim.'][s.p]}`,
        eylem: s.p === 3 ? { tur: 'miyav' } : null,
      };
    }

    if (enIyi(w, ['sinav', 'quiz', 'soru sor', 'yarisma', 'oyun'])) {
      const sira = SINAV.map((_, i) => i);
      for (let i = sira.length - 1; i > 0; i--) {
        const j = Math.floor(this.r() * (i + 1));
        [sira[i], sira[j]] = [sira[j], sira[i]];
      }
      this.sinav = { sira, n: 0, p: 0 };
      return { metin: `Üç soru. ${SINAV[sira[0]][0]}`, oneriler: ['Vazgeçtim'] };
    }
    const ad = ham.trim().match(/(?:benim ad[ıi]m|ad[ıi]m|ismim)\s+(\p{L}{2,18})[.!]?$/iu);
    if (ad && !/^(ne|kim|neydi)$/i.test(ad[1])) {
      const a = ad[1][0].toLocaleUpperCase('tr') + ad[1].slice(1);
      this.hafiza.ad = a;
      return { metin: `Memnun oldum ${a}. Kartına yazdım.`, eylem: { tur: 'hatirla' } };
    }
    if (enIyi(w, ['adim ne', 'beni tani', 'beni hatirla']))
      return {
        metin: this.hafiza.ad
          ? `${this.hafiza.ad}. Kediler unutmaz, unutmuş gibi yapar.`
          : 'Söylemedin ki. “Adım …” diye yaz.',
      };
    const istek = (d, l, tur, metin) =>
      enIyi(w, l)
        ? d === null || b.hat === d
          ? { metin, eylem: { tur } }
          : {
              metin: `O ${HATLAR[d].ad.toLocaleLowerCase('tr')} işi. Oraya gidiyorum, sonra yapıyorum.`,
              eylem: { tur: 'git', hat: d, f: 0.5, sonra: tur },
            }
        : null;

    const e =
      istek(4, ['can cal', 'cani cal', 'cani'], 'can', 'Çın çın.') ??
      istek(9, ['simit at', 'simit ver'], 'simit', 'Attım. Biri kaptı, ben değilim.') ??
      istek(9, ['duduk', 'duduğu cal'], 'duduk', 'Kulaklarını kapat.') ??
      istek(6, ['olta at', 'oltayi', 'balik tut'], 'olta', 'Attım, bekle…') ??
      istek(8, ['salla'], 'salla', 'Tutun.') ??
      istek(7, ['boya'], 'boya', 'Fırçayı aldım.') ??
      istek(5, ['1875e don', '1875 don', 'eskiye don', 'gecmise don'], 'sepya', 'Monokl takıldı.') ??
      istek(2, ['baliklari cagir', 'balik cagir', 'baliklara'], 'balik', 'Geliyorlar.') ??
      istek(1, ['sikis'], 'sikis', 'Arkalara doğru ilerleyelim.') ??
      istek(null, ['miyavla'], 'miyav', 'Miyav.');

    if (e) return e;
    if (enIyi(w, ['basa don', 'en bas', 'bastan', 'bir tur daha']))
      return { metin: 'Aynı durağa dönüyoruz. Zaten hep oraya dönüyoruz.', eylem: { tur: 'git', hat: -1 } };
    if (enIyi(w, ['sona git', 'en son', 'finale']))
      return { metin: 'Sonunu görmek istiyorsun. Tamam.', eylem: { tur: 'git', hat: 10 } };
    if (enIyi(w, ['kendi gitsin', 'otomatik', 'sen sur']))
      return { metin: 'Sürüyorum. Patim gaza yetişiyor.', eylem: { tur: 'sur', acik: true } };
    if (enIyi(w, ['dur ', 'durdur', 'durakta dur']))
      return { metin: 'Durduk.', eylem: { tur: 'sur', acik: false } };
    if (enIyi(w, ['sesi kapat', 'sessiz ol', 'sesi kis']))
      return { metin: 'Kapattım.', eylem: { tur: 'ses', acik: false } };
    if (enIyi(w, ['sesi ac', 'ses ac'])) return { metin: 'Açtım.', eylem: { tur: 'ses', acik: true } };
    if (enIyi(w, ['sonraki hat', 'sonraki arac', 'devam', 'sirada']))
      return { metin: 'Aktarma yapıyoruz.', eylem: { tur: 'git', hat: Math.min(10, b.hat + 1), f: 0.1 } };

    // Yol tarifi ve gitme
    const d = duraklar(ham);
    const adi = (k) => DURAK.find((q) => q.k === k).ad;
    const tarif = enIyi(w, [
      'nasil gid',
      'nasil git',
      'hangi hat',
      'giderim',
      'nereden bin',
      'tarif',
      'nasil varir',
    ]);
    const gitmek = enIyi(w, ['gotur', 'gidelim', 'git ', 'gecelim', 'gec ', 'isinla', 'gidebilir mi']);

    const simdi = b.hat < 0 || b.hat > 9 ? 'besiktas' : DURAK.filter((q) => q.i === b.hat)[0].k;

    if (d.length >= 2 || (d.length === 1 && tarif)) {
      const [x, y] = d.length >= 2 ? d : [simdi, d[0]];
      if (x === y) return { metin: 'Zaten oradasın. En kolay tarif buydu.' };
      const r = rota(x, y);
      if (r) {
        const o = r.hatlar.map((i) => HATLAR[i].kod);
        return {
          metin: `${adi(x)} → ${adi(y)}: ${o.join(', ')}. ${o.length > 3 ? 'Haritamız tek yönlü, gerçekte daha kısası var. Ama acelemiz ne?' : o.length === 1 ? 'Aktarma yok.' : `${o.length - 1} aktarma.`}`,
          oneriler: [`${adi(y)} durağına götür`, ...this.oneriler(b.hat).slice(0, 2)],
        };
      }
    }

    const hp = HATK.map((k) => enIyi(w, k));
    const hi = hp.indexOf(Math.max(...hp));
    if (gitmek && enIyi(w, ['galata kopru']))
      return { metin: 'Galata Köprüsü. Tutun, kesmeden gidiyoruz.', eylem: { tur: 'git', hat: 6, f: 0.45 } };
    if (gitmek && d.length === 1) {
      const q =
        DURAK.find((z) => z.k === d[0] && z.i >= Math.max(0, b.hat)) ?? DURAK.find((z) => z.k === d[0]);
      return { metin: `${q.ad}. Tutun, kesmeden gidiyoruz.`, eylem: { tur: 'git', hat: q.i, f: q.f } };
    }
    if (gitmek && hp[hi])
      return {
        metin: `${HATLAR[hi].ad}. Tutun, kesmeden gidiyoruz.`,
        eylem: { tur: 'git', hat: hi, f: 0.15 },
      };

    let en = { p: 0 };
    for (const k of SOHBET) {
      const p = enIyi(w, k.k);
      if (p > en.p) {
        en = { p, k };
      }
    }
    for (const k of BILGI) {
      const t = enIyi(w, k.k);
      const p = t && t + (t >= 5 ? 4 : 0.5) + (k.d === b.hat ? 2 : 0);
      if (p > en.p) {
        en = { p, k };
      }
    }

    if (en.k) {
      const k = en.k;
      const o = { metin: this.sec(k.y) };
      if (k.e) {
        o.eylem = { tur: k.e };
      }

      if (k.d != null && k.d !== b.hat) {
        o.oneriler = [
          `${HATLAR[k.d].kod} hattına gidelim`.replace(
            /^(Otobüs|Metrobüs|Marmaray|Vapur) hattına/,
            (_, h) =>
              ({ Otobüs: 'Otobüse', Metrobüs: 'Metrobüse', Marmaray: 'Marmaray’a', Vapur: 'Vapura' })[h],
          ),
          ...this.oneriler(b.hat).slice(0, 2),
        ];
      }

      return o;
    }

    if (d.length === 1)
      return {
        metin: `${adi(d[0])} haritamızda var. Götüreyim mi, yolunu mu tarif edeyim?`,
        oneriler: [`${adi(d[0])} durağına götür`, `${adi(d[0])} durağına nasıl giderim?`],
      };

    const kisa = (l) => bk(w, l);
    if (kisa(['evet', 'tamam', 'olur', 'ok', 'aynen'])) return { metin: 'Tamam.' };
    if (kisa(['hayir', 'yok', 'yo'])) return { metin: 'Peki.' };

    const soru =
      /\?|\bm[iıuü]\b/.test(ham.toLocaleLowerCase('tr')) ||
      ['ne', 'neden', 'nasil', 'kim', 'kac', 'nerede', 'hangi'].some((q) => w.includes(q));
    return { metin: this.sec(soru ? BILMEM : ANLA) };
  }
}

const bk = (w, l) => w.length === 1 && l.includes(w[0]);
