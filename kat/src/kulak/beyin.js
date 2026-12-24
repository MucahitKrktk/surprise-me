// Kulak'ın bildikleri: soruyu okur, kat hesabı yapar, gerekirse seni bir dünyaya götürür
import { kacKat, katYaz, metre, uzunluk } from '../olcu.js';

const IY = 9.4607e15;

// [metre, ayrılma hâli, sorudaki kökler]
export const BOYLAR = [
  [0.0086, 'kurşun kalemin eninden', ['kurşun kalem', 'kalem']],
  [0.18, 'kediden', ['kedi']],
  [1.64, 'ortalama bir insandan', ['insan', 'boyum', 'adam', 'kadın']],
  [3.2, 'filden', ['fil']],
  [5.5, 'zürafadan', ['zürafa']],
  [12, 'dört katlı apartmandan', ['apartman', 'bina']],
  [62.6, 'Galata Kulesi’nden', ['galata']],
  [146, 'Keops Piramidi’nden', ['piramit', 'piramid', 'keops']],
  [330, 'Eyfel Kulesi’nden', ['eyfel', 'eiffel']],
  [828, 'Burj Halife’den', ['burj', 'halife']],
  [5137, 'Ağrı Dağı’ndan', ['ağrı dağ', 'ağrı']],
  [8849, 'Everest’ten', ['everest', 'dağ']],
  [100e3, 'uzayın sınırından', ['uzayın sınır', 'karman', 'kármán', 'uzay']],
  [408e3, 'Uzay İstasyonu’nun yüksekliğinden', ['istasyon', 'iss']],
  [12742e3, 'Dünya’nın çapından', ['dünya']],
  [384400e3, 'Ay’ın uzaklığından', ['ay', 'aya']],
  [149.6e9, 'Güneş’in uzaklığından', ['güneş']],
  [4.5e12, 'Neptün’ün uzaklığından', ['neptün']],
  [4.24 * IY, 'en yakın yıldızın uzaklığından', ['yıldız', 'proxima']],
  [100e3 * IY, 'Samanyolu’nun çapından', ['samanyolu', 'galaksi', 'gökada']],
  [2.5e6 * IY, 'Andromeda’nın uzaklığından', ['andromeda']],
  [93e9 * IY, 'gözlenebilir evrenin çapından', ['evren']],
];

const DUNYA = [
  [['başa', 'baştan', 'ilk sayfa'], 0],
  [['origami', 'hayvan', 'zürafa'], 1],
  [['şehir', 'kitap', 'burj'], 2],
  [['dağ', 'everest'], 3],
  [['ışık kutusu', 'yıldız', 'kutup', 'orman'], 4],
  [['gazete', 'ay'], 5],
  [['ateş', 'güneş'], 6],
  [['galaksi', 'gökada', 'samanyolu', 'kıvrım'], 7],
  [['son', 'evren'], 8],
];

const BIRIM = [
  ['milyar ışık yılı', 1e9 * IY],
  ['milyon ışık yılı', 1e6 * IY],
  ['bin ışık yılı', 1e3 * IY],
  ['ışık yılı', IY],
  ['milyar km', 1e12],
  ['milyon km', 1e9],
  ['bin km', 1e6],
  ['kilometre', 1e3],
  ['km', 1e3],
  ['santimetre', 1e-2],
  ['santim', 1e-2],
  ['cm', 1e-2],
  ['milimetre', 1e-3],
  ['mm', 1e-3],
  ['metre', 1],
  ['m', 1],
];

const HAZIR = [
  [
    /^(selam|merhaba|sa|hey|naber|slm|mrb)\b/,
    'Selam. Ben sayfanın kıvrılan köşesiyim. Herkes “sonra devam ederim” der, beni katlar, gider.',
  ],
  [/ad[ıi]n|kimsin|sen ne/, 'Kulak. Kitaplarda köşesi katlanan sayfaya kulak yapmak derler, oradan.'],
  [
    /(neden|niye|niçin).*(7|yedi|sekiz|8)/,
    'Her katta hem kalınlık ikiye katlanır hem kâğıt küçülür. Yedinci katta 128 yaprağı birden büküyorsun, kıvrımın kendisi kâğıttan uzun geliyor.',
  ],
  [
    /rekor|britney|gallivan|12 kat/,
    'On iki. Britney Gallivan, 2002, 1.200 metrelik tuvalet kâğıdı. Hep aynı yöne katladı, formülünü de kendisi buldu.',
  ],
  [/ac[ıi]|can[ıi]n yan/, 'Kat izi biraz gerer. Asıl dert, fotokopi makinesinde ters yüz olmak.'],
  [
    /miura|uydu|güneş panel/,
    'Koryo Miura’nın katlaması iki ucundan çekince tek harekette açılır. 1995’te bir Japon uydusunun güneş panelinde kullanıldı.',
  ],
  [/origami/, 'Japoncada ori katlamak, kami kâğıt demek. Kesmek yok, yapıştırmak yok.'],
  [/şaka|espri|güldür/, 'Bir kâğıda sormuşlar: “Nasılsın?” “İdare ediyorum, üstüme geliyorlar.”'],
  [/teşekkür|sağ ?ol|eyvallah/, 'Rica ederim. Çıkarken köşemi düzeltirsen sevinirim.'],
  [
    /ne (yapabil|bil)|yardım|nasıl/,
    'Bana bir şey söyle, kaç kat ettiğini hesaplayayım: “Eyfel”, “3 km”, “42 kat”. “Ay’a götür” dersen götürürüm de.',
  ],
  [/güle güle|hoşça ?kal|bay bay|görüşürüz/, 'Git. Kaldığın yeri ben tutarım, işim bu.'],
  [/seviyorum|güzel|harika|şaşırdım/, 'Kızaran kâğıt gördün mü? Göremezsin, ben kremim.'],
];

const kucuk = (s) => s.toLocaleLowerCase('tr-TR').replace(/[’'`]/g, ' ').replace(/\s+/g, ' ').trim();
const EK =
  '(a|e|ı|i|u|ü|ya|ye|yı|yi|yu|yü|na|ne|nın|nin|ın|in|un|ün|nun|nün|dan|den|tan|ten|ndan|nden|da|de|si|sı|sine|sına|sinden|sından|lar|ler|dağı|kulesi|kulesine)?';
const gecer = (s, kok) => new RegExp(`(^|[^a-zçğıöşü])${kok}${EK}(?![a-zçğıöşü])`).test(s);

export function kiyas(m) {
  const alt = BOYLAR.filter(([b]) => b < m).at(-1);
  return alt ? `${alt[1]} uzun` : 'henüz bir kalemden ince';
}

const buyuk = (s) => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);
let sira = 0;
const BILMEM = [
  'Bunu bilmiyorum, ben altı üstü bir köşeyim. Bir uzunluk söyle, kat hesabını yapayım.',
  'Anlamadım. “Everest kaç kat” gibi sorarsan işime gelir.',
  'Bu, kâğıdın arka yüzünde de yazmıyor. Bir sayı ver bana.',
];

export function cevap(soru) {
  const s = kucuk(soru);
  if (!s) {
    return { yazi: 'Boş kâğıt vermişsin. Onu da severim.' };
  }
  if (/götür|git|ışınla|dön/.test(s) && !/güle güle/.test(s)) {
    const d = DUNYA.find(([kok]) => kok.some((k) => gecer(s, k)));
    if (d) {
      return { yazi: 'Tutun, katlıyorum.', git: d[1] };
    }
  }
  for (const [re, yazi] of HAZIR.slice(2, 4)) {
    if (re.test(s)) {
      return { yazi };
    }
  }
  const kat = s.match(/(\d+)\s*\.?\s*(kat|defa|kere|kez)/) ?? s.match(/^(\d+)$/);
  if (kat) {
    const n = +kat[1];
    if (n > 200) {
      return { yazi: `${n} kat mı? Evren 103’te bitti. Gerisini koyacak yer yok.` };
    }
    return { yazi: `${n} kat, ${katYaz(n)} eder. ${buyuk(kiyas(metre(n)))}.` };
  }
  const sayi = s.match(/(\d[\d.]*(?:,\d+)?)\s*([a-zçğıöşü ]+)?/);
  if (sayi) {
    const x = parseFloat(sayi[1].replace(/\./g, '').replace(',', '.'));
    const b = BIRIM.find(([ad]) => (sayi[2] ?? '').startsWith(ad));
    if (b && x > 0) {
      const n = kacKat(x * b[1]);
      return { yazi: `${uzunluk(x * b[1])} için ${n} kat yeter. O katta kalınlık ${katYaz(n)} olur.` };
    }
  }
  const adaylar = BOYLAR.flatMap((q) => q[2].filter((k) => gecer(s, k)).map((k) => [k.length, q]));
  if (adaylar.length) {
    const [, [m, ad]] = adaylar.sort((a, b) => b[0] - a[0])[0];
    const n = kacKat(m);
    return { yazi: `${buyuk(ad)} uzun olmak için ${n} kat gerek. ${n} kat, ${katYaz(n)} eder.` };
  }
  const h = HAZIR.find(([re]) => re.test(s));
  return { yazi: h ? h[1] : BILMEM[sira++ % BILMEM.length] };
}

// Dünyaya girince köşeden söylenenler
export const LAF = [
  null,
  'Hayvanları katlayan kişi beni de katlasa keşke.',
  'Bu kitabın sayfa köşeleri tertemiz. Kıskandım.',
  'Buruşturulmak. En büyük korkum buydu, manzaralıymış.',
  'Sessiz ol, geyikler kâğıttan. Rüzgâr yapma.',
  'Dünün gazetesiyle bugün balık sarılır. Ay bile olsan.',
  'Ben burada durmayayım. Ciddiyim.',
  'Beni sakın şerit yapma.',
  'Buraya kadar katladın, ben hâlâ köşedeyim.',
];
