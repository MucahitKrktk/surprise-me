// Bekçi: yedi anahtarın sahibi. Kurallı, yerel, bilmediğini söyler
import { BILGI, SOHBET, VERI, ISIM, ONERI } from './bilgi.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e', á: 'a' };

export const sade = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîûéá]/g, (h) => HARF[h])
    .replace(/['’`]/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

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

// Kalıp: boşlukla ayrılmış kökler sırayla geçmeli. Sonu "." olan kök tam kelimedir
function puan(w, kalip) {
  let p = 0;
  let son = -1;
  const l = kalip.split(' ');

  for (const k0 of l) {
    const tam = k0.endsWith('.');
    const k = tam ? k0.slice(0, -1) : k0;
    let b = -1;
    let c = 0;

    for (let i = son + 1; i < w.length; i++) {
      if (tam || k.length <= 2 ? w[i] === k : w[i].startsWith(k)) {
        b = i;
        c = 0;
        break;
      }
      if (b < 0 && !tam && k.length >= 5 && yakin(w[i].slice(0, k.length), k)) {
        b = i;
        c = 1.5;
      }
    }

    if (b < 0) return 0;
    p += k.length - c;
    son = b;
  }

  return p + (l.length - 1) * 2;
}

const enIyi = (w, l) => Math.max(0, ...l.map((k) => puan(w, k)));

const YER = {
  petra: ['petra', 'hazne', 'siq.', 'nebati', 'urdun'],
  kolezyum: ['kolezyum', 'colosseum', 'koloseum', 'roma', 'gladyator', 'arena'],
  cin: ['cin.', 'seddi', 'sedd', 'duvar', 'mutianyu', 'pekin'],
  machu: ['machu', 'macu', 'picchu', 'picu', 'inka', 'peru'],
  chichen: ['chichen', 'cicen', 'itza', 'castillo', 'kukulkan', 'maya', 'piramit', 'meksika'],
  taj: ['tac.', 'taj', 'mahal', 'agra', 'hindistan'],
  rio: ['rio', 'isa', 'kurtarici', 'heykel', 'corcovado', 'brezilya'],
  hepsi: ['yan yana', 'hepsi', 'son sahne', 'finale'],
};

export function yerBul(w) {
  let en = null;
  for (const [ad, l] of Object.entries(YER)) {
    const p = enIyi(w, l);
    if (p > (en?.p ?? 2)) {
      en = { ad, p };
    }
  }
  return en?.ad ?? null;
}

const yerler = (w) =>
  Object.entries(YER)
    .filter(([a, l]) => a !== 'hepsi' && enIyi(w, l) > 2)
    .map(([a]) => a);

const say = (n) => String(n).replace('.', ',');

const OZ = [
  ['yuksek', ['yuksek', 'uzun', 'boy', 'kac metre', 'buyuk'], 'h'],
  ['eski', ['eski', 'yasli', 'yil', 'kac yas', 'ne zaman', 'genc', 'yeni', 'tarih'], 'yil'],
  ['rakim', ['rakim', 'deniz seviye', 'irtifa'], 'rakim'],
];

const yilYaz = (y) => (y < 0 ? `MÖ ${-y}` : `MS ${y}`);

export class Zihin {
  constructor(r = Math.random) {
    this.r = r;
    this.son = new Map();
    this.konu = null;
  }

  sec(l) {
    if (!Array.isArray(l)) return l;
    if (l.length === 1) return l[0];
    let i;
    do {
      i = Math.floor(this.r() * l.length);
    } while (i === this.son.get(l));
    this.son.set(l, i);
    return l[i];
  }

  oneriler(ad) {
    return ONERI[ad] ?? ONERI.petra;
  }

  yanitla(ham, b = { ad: 'petra' }) {
    const y = this.dusun(ham, b);
    return {
      eylem: null,
      oneriler: this.oneriler(y.eylem?.git && y.eylem.git !== 'son' ? y.eylem.git : b.ad),
      ...y,
    };
  }

  dusun(ham, b) {
    const w = sade(ham).split(' ').filter(Boolean);
    if (!w.length) return { metin: 'Kapıyı çaldın ama bir şey demedin.' };

    const yer = yerBul(w);
    const ls = yerler(w);
    if (yer && yer !== 'hepsi') {
      this.konu = yer;
    }
    const kim = yer ?? (enIyi(w, ['bura', 'bunu', 'su an']) ? b.ad : null) ?? this.konu ?? b.ad;

    if (enIyi(w, ['gotur', 'gidelim', 'git', 'gecelim', 'gec.', 'ac.', 'gitmek', 'atla', 'isinla'])) {
      if (yer === 'hepsi')
        return {
          metin: 'Yedisini yan yana diziyorum. Yerdeki çizgiler on metrede bir.',
          eylem: { git: 'son' },
        };
      if (yer)
        return {
          metin: `${this.sec(['Anahtar döndü.', 'Kapı açık.', 'Bu taraftan.'])} ${ISIM[yer]}.`,
          eylem: { git: yer },
        };
    }

    const OYN = [
      ['petra', ['mum', 'gece petra']],
      ['kolezyum', ['tamamla', 'eksik', 'eski hali', 'ilk hali', 'onar']],
      ['cin', ['duman', 'ates yak', 'isaret']],
      ['machu', ['sis']],
      ['chichen', ['ekinoks', 'yilan', 'golge']],
      ['taj', ['dolunay', 'ay isig', 'gece tac']],
      ['rio', ['projektor', 'isik yak', 'isiklar']],
    ];

    const emir = enIyi(w, [
      'yak',
      'goster',
      'baslat',
      'cagir',
      'cikar',
      'tamamla',
      'yap',
      'ac.',
      'onar',
      'getir',
    ]);

    if (emir) {
      for (const [ad, l] of OYN) {
        if (enIyi(w, l))
          return {
            metin: {
              petra: 'Mumları yakıyorum. Güneş biraz beklesin.',
              kolezyum: 'Eksik duvarları yerine koyuyorum. Yıl 80, imparator Titus.',
              cin: 'İlk kule yaktı. Sıradakileri izle.',
              machu: 'Sis geliyor. Bu tepede sık olan şey.',
              chichen: 'Mart ekinoksuna alıyorum. Merdivenin yan duvarına bak.',
              taj: 'Güneş batıyor, ay çıkıyor. Mermerin rengini izle.',
              rio: 'Projektörler yandı.',
            }[ad],
            eylem: { oyna: ad, ...(ad === 'chichen' ? { u: 4.4 } : {}) },
          };
      }
    }

    if (enIyi(w, ['alkis', 'el cirp', 'cirp', 'yanki']))
      return {
        metin:
          'Çırptım. 91 basamağın her biri sesi biraz sonra geri yolluyor, aralık açıldıkça ses pesleşiyor. Kuş sesine benzetirler; bunun bilerek yapılıp yapılmadığı tartışmalı.',
        eylem: { alkis: true },
      };
    if (enIyi(w, ['su anki gunes', 'gercek gunes', 'gercek saat', 'canli gunes', 'simdiki gunes']))
      return {
        metin: b.simdi
          ? 'Güneş zaten şu anki yerinde.'
          : 'Güneşi şu anki yerine alıyorum. Gece olan yerde gece olacak.',
        eylem: { simdi: true },
      };
    if (enIyi(w, ['yuru.', 'devam et', 'ilerle', 'baslayalim', 'basla.']))
      return { metin: 'Yürüyoruz. Kaydırırsan dururum.', eylem: { yuru: true } };
    if (enIyi(w, ['dur.', 'bekle.', 'yavasla']))
      return { metin: 'Durdum. Rahat rahat bak.', eylem: { yuru: false } };
    const oz = OZ.map((o) => [enIyi(w, o[1]), o]).sort((a, c) => c[0] - a[0])[0];

    if (oz[0]) {
      const k = oz[1][2];
      const ters = enIyi(w, ['genc', 'yeni', 'kisa', 'kucuk', 'alcak']) > 0;
      const g = (a) =>
        k === 'h' ? `${say(VERI[a].h)} metre` : k === 'yil' ? VERI[a].yazYil : `${VERI[a].rakim} metre`;
      const deg = (a) => (k === 'yil' ? -VERI[a].yil : VERI[a][k]);

      if (enIyi(w, ['en.', 'hangisi'])) {
        const L = Object.keys(VERI)
          .filter((a) => VERI[a][k] !== undefined && (ls.length < 2 || ls.includes(a)))
          .sort((a, c) => (ters ? -1 : 1) * (deg(c) - deg(a)));
        const a = L[0];
        const c = L[1];
        if (a)
          return {
            metin:
              k === 'yil'
                ? `${ters ? 'En genci' : 'En eskisi'} ${ISIM[a]}: ${g(a)}. Arkasından ${ISIM[c]} geliyor: ${g(c)}.`
                : `${ISIM[a]}: ${g(a)}. Sonra ${ISIM[c]}, ${g(c)}.`,
          };
      }

      if (ls.length === 2 && VERI[ls[0]][k] !== undefined && VERI[ls[1]][k] !== undefined)
        return { metin: `${ISIM[ls[0]]} ${g(ls[0])}, ${ISIM[ls[1]]} ${g(ls[1])}.` };
    }

    let en = null;

    for (const q of BILGI) {
      let p = enIyi(w, q.k);
      if (!p) continue;
      if (q.ad) {
        if (yer && yer !== q.ad) continue;
        if (!yer && q.ad !== kim) {
          p *= 0.55;
        } else {
          p += 3;
        }
      }
      if (p > (en?.p ?? 2.5)) {
        en = { p, q };
      }
    }

    let sh = null;
    for (const q of SOHBET) {
      const p = enIyi(w, q.k);
      if (p > (sh?.p ?? 2)) {
        sh = { p, q };
      }
    }

    if (sh && sh.p >= (en?.p ?? 0))
      return { metin: this.sec(sh.q.y), ...(sh.q.o ? { oneriler: sh.q.o } : {}) };
    if (en)
      return {
        metin: this.sec(en.q.y),
        ...(en.q.git && b.ad !== en.q.git
          ? { oneriler: [`${ISIM[en.q.git]} götür`, ...this.oneriler(b.ad).slice(0, 2)] }
          : {}),
      };
    if (oz[0] && VERI[kim]) {
      const v = VERI[kim];
      const k = oz[1][2];
      if (k === 'h' && v.h) return { metin: `${ISIM[kim]} ${say(v.h)} metre.` };
      if (k === 'yil') return { metin: `${ISIM[kim]}: ${v.yazYil}.` };
      if (k === 'rakim' && v.rakim)
        return { metin: `${ISIM[kim]} deniz seviyesinden ${v.rakim} metre yukarıda.` };
    }
    if (yer && VERI[yer])
      return { metin: VERI[yer].ozet, oneriler: [`${ISIM[yer]} götür`, 'Hangisi en yüksek?'] };
    return {
      metin: this.sec([
        'Onu bilmiyorum. Bende yedi anahtar var, sekizincisi yok.',
        'Bu benim kapılarımın dışında. Uydurmak istemem.',
        'Bilmiyorum. Taşları sorarsan daha iyiyim.',
      ]),
    };
  }
}

export { yilYaz };
