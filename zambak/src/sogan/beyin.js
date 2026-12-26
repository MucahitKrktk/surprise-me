// Soğan'ın bildikleri: hangi çiçek zambak, hangisi değil; bakım, kedi uyarısı, yol tarifi

// [ad, sorudaki kökler, zambak mı, açıklama]
export const CICEKLER = [
  [
    'Nilüfer',
    ['nilüfer', 'su zambağı', 'lotus'],
    false,
    'Suda durur, zambak suda durursa çürür. Lotus da ayrı bir çiçek, ikisi bile akraba sayılmaz.',
  ],
  [
    'Müge',
    ['müge', 'inci çiçeği', 'vadi zambağı', 'vadideki zambak'],
    false,
    'Kuşkonmazın akrabası. Çanları sevimli, kendisi zehirli.',
  ],
  ['Süsen', ['süsen', 'iris'], false, 'Arma işinde de adımızı kullandılar.'],
  [
    'Kala',
    ['kala', 'gala', 'calla', 'gelin çiçeği'],
    false,
    'O beyaz külah çiçek bile değil, kıvrılmış bir yaprak. Asıl çiçekler ortadaki sarı çubukta.',
  ],
  [
    'Barış çiçeği',
    ['barış çiçeği', 'spatifilyum', 'yelken çiçeği'],
    false,
    'İngilizcesi barış zambağı. Barış tamam, zambak değil.',
  ],
  [
    'Gün güzeli',
    ['gün güzeli', 'güngüzeli', 'hemerocallis'],
    false,
    'Her çiçeği bir gün durur, bir de soğanı yok. Ama kediye o da en az benim kadar tehlikeli.',
  ],
  [
    'Amarilis',
    ['amarilis', 'güzelhatun', 'hippeastrum'],
    false,
    'Soğanı var, borazanı var, yine de nergisin akrabası.',
  ],
  [
    'Alstromerya',
    ['alstromerya', 'peru zambağı', 'inka zambağı'],
    false,
    'Peru zambağı derler. Peru’da hiç zambak bitmez.',
  ],
  ['Nergis', ['nergis', 'fulya'], false, 'Soğanlı diye herkesi bizden sanmayın.'],
  ['Sümbül', ['sümbül'], false, 'Güzel kokar, zambak değildir.'],
  ['Orkide', ['orkide'], false, 'O kendini ayrı bir şey sanıyor. Haklı, ayrı bir şey.'],
  ['Gül', ['gül'], false, 'Dikeni var. Benim dikenim yok, dilim var.'],
  ['Lale', ['lale'], false, 'Zambak değil ama aynı aileden. Bayramdan bayrama görüşürüz.'],
  [
    'Ters lale',
    ['ters lale', 'ağlayan gelin'],
    false,
    'Lale de değil, zambak da. İkisinin arasında bir kuzen, zambakgillerden.',
  ],
  [
    'Sarımsak',
    ['sarımsak', 'soğanım', 'kuru soğan', 'yemeklik soğan', 'mutfak soğanı', 'pırasa'],
    false,
    'O salataya gider, ben bahçeye.',
  ],
  [
    'Stargazer',
    ['stargazer', 'yıldız seyreden', 'pembe zambak'],
    true,
    'Hem de en havalımız. Burnu hep havada.',
  ],
  [
    'Ak zambak',
    ['ak zambak', 'akzambak', 'beyaz zambak', 'candidum', 'meryem ana'],
    true,
    'Ege’nin yamaçlarında kendi başına biter. Yabanisini sökmek yasak, ona göre.',
  ],
  [
    'Kaplan zambağı',
    ['kaplan zambağı', 'kaplan', 'tigrinum'],
    true,
    'Turuncu, benekli, sapında minik soğancıklar taşır.',
  ],
  [
    'Kral zambağı',
    ['kral zambağı', 'regale'],
    true,
    'Çin’in batısından. DNA’sı 36 milyar harf, okuyacak vakti olan buyursun.',
  ],
  [
    'Sivri zambak',
    ['türk külahı', 'martagon', 'sivri zambak'],
    true,
    'Yaprakları arkaya kıvrılınca sarığa benzetmişler, adı Türk külahı kalmış.',
  ],
];

const DUNYA = [
  [['başa', 'baştan', 'nilüfer', 'gölet'], 0],
  [['müge', 'inci', 'gravür', 'vadi'], 1],
  [['arma', 'süsen', 'kral', 'dikiş', 'nakış'], 2],
  [['toprak', 'soğan', 'kök', 'ev'], 3],
  [['açılış', 'çiçek', 'stargazer', 'bahçe'], 4],
  [['polen', 'toz', 'mikroskop'], 5],
  [['gece', 'güve', 'karanlık'], 6],
  [['dna', 'harf', 'yazı'], 7],
  [['süt', 'hera', 'samanyolu', 'yıldız'], 8],
  [['son', 'su'], 9],
];

const KEDI =
  'Ciddi söylüyorum: zambağın her yeri kediyi öldürebilir. Yaprağı, tozu, vazo suyu. Böbrekleri bir ila üç gün içinde iflas eder. Yaladıysa ya da kemirdiyse belirti bekleme, hemen veterinere götür.';

const HAZIR = [
  [/kedi|zehir|veteriner/, KEDI],
  [/köpek/, 'Köpekte genelde mide bozar, böbreğe vurmaz. Yine de yedirme, yediyse veterinere sor.'],
  [/^(selam|merhaba|sa|hey|naber|slm|mrb)(?![a-zçğıöşü])/, 'Selam. Baştan söyleyeyim, yemeklik değilim.'],
  [
    /ad[ıi]n|kimsin|sen ne/,
    'Soğan. Ama zambak soğanı. Çiçeğe herkes bayılıyor, altında kim var diye soran yok.',
  ],
  [
    /yen(ir|iyor)|yemek|menemen|kavur|doğra|pişir|tad[ıi]/,
    'Yemeklik değilim dedim. Çin’de bazı türlerimizi yiyorlar, adresimi vermeyin.',
  ],
  [/ağla/, 'Seni ben ağlatmam, o öbür soğan.'],
  [/leke|bant|bulaş|çıkar/, 'Ovma, ıslatma. Bant yapıştır, kaldır. Kalanı soğuk suyla yıka.'],
  [
    /(ne zaman|hangi ay|nasıl).*(dik|ek)|dikim|kaç santim|derinlik/,
    'Güzün dik, toprak donmadan. Boyumun üç katı derine koy, sivri yanım yukarı baksın. Dibinde su birikmesin.',
  ],
  [
    /ne zaman aç|kaç gün|kaç günde/,
    'Türüne göre haziranla ağustos arası. Vazoda bir haftadan fazla durur, açılanların tozlu başlarını koparırsan daha uzun.',
  ],
  [
    /sula|(?:^| )su ver|güneş|gölge|bakım/,
    'Başı güneşte, ayağı serinde olacak. Toprak kurudukça sula, bataklık yapma.',
  ],
  [/vazo|uzun dur|solma/, 'Sapını eğik kes, suyunu iki günde bir değiştir. Evde kedi varsa hiç alma.'],
  [/koku|kok(ar|uyor)/, 'Doğu melezleri odayı doldurur. Asya melezleri hiç kokmaz, boşuna eğilme.'],
  [/kaç tür|çeşit/, 'Yüze yakın türümüz var, melezleri sayan yok.'],
  [/anlam|sembol|simge/, 'Beyazımıza saflık derler, cenazeye de götürürler, düğüne de. Biz karışmıyoruz.'],
  [/şaka|espri|güldür/, 'Soğana sormuşlar: “Neden katmanlısın?” “Anlatsam ağlarsın.”'],
  [/teşekkür|sağ ?ol|eyvallah/, 'Rica ederim. Bir avuç kompost bırakırsan darılmam.'],
  [/güzel|harika|seviyorum|şaşır/, 'Çiçeğe söylüyorsun, biliyorum. Ben iletirim.'],
  [
    /ne (yapabil|bil)|yardım/,
    'Bana bir çiçek adı söyle, zambak mı değil mi söyleyeyim. “Geceye götür” dersen götürürüm.',
  ],
  [/güle güle|hoşça ?kal|görüşürüz/, 'Üstümü ört de öyle git.'],
];

const BILMEM = [
  'Bunu bilmiyorum, ömrüm toprağın altında geçti. Bir çiçek adı söyle, zambak mı ona bakayım.',
  'Anlamadım. “Lale zambak mı?” gibi sor.',
  'Köklerime danıştım, onlar da bilmiyor.',
];

export const kucuk = (s) =>
  s
    .toLocaleLowerCase('tr-TR')
    .replace(/[’'`?!.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const EK =
  '(a|e|ı|i|u|ü|ya|ye|yı|yi|na|ne|nın|nin|ın|in|un|ün|da|de|ta|te|dan|den|lar|ler|m|sı|si|sına|sine|ına|ine|una|üne)?';
const gecer = (s, kok) => new RegExp(`(^|[^a-zçğıöşü])${kok}${EK}(?![a-zçğıöşü])`).test(s);
// Yumuşayan son harf: müge'ye, toprağa, gölete
const kokler = (k) => [k, k.replace(/k$/, 'ğ'), k.replace(/t$/, 'd')];

let sira = 0;

export function cevap(soru) {
  const s = kucuk(soru);
  if (!s) {
    return { yazi: 'Bir şey yaz. Topraktan duyulmuyor.' };
  }
  if (/götür|git|ışınla|dön/.test(s)) {
    const d = DUNYA.find(([kok]) => kok.some((k) => kokler(k).some((q) => gecer(s, q))));
    if (d) {
      return { yazi: 'Sapıma tutun.', git: d[1] };
    }
  }
  // Can güvenliği her şeyden önce gelir
  if (HAZIR[0][0].test(s)) {
    return { yazi: KEDI };
  }
  const aday = CICEKLER.flatMap((c) => c[1].filter((k) => gecer(s, k)).map((k) => [k.length, c])).sort(
    (a, b) => b[0] - a[0],
  )[0];
  if (aday) {
    const [ad, , evet, ek] = aday[1];
    return { yazi: `${ad} ${evet ? 'zambak, evet' : 'zambak değil'}. ${ek}`, evet };
  }
  const h = HAZIR.find(([re]) => re.test(s));
  if (h) {
    return { yazi: h[1] };
  }
  if (/zambak m[ıi]/.test(s)) {
    return { yazi: 'Onu tanımıyorum. Soğanı pul pulsa, altı yaprağı ve altı tozlu başı varsa bizdendir.' };
  }
  return { yazi: BILMEM[sira++ % BILMEM.length] };
}

// Dünyaya girince söylenenler
export const LAF = [
  null,
  'Gördün mü, adımızı herkes kullanıyor.',
  'Bayrağa da koymuşlar. Telif istesem?',
  'Aa, benim. Bu açıdan kilolu çıkmışım.',
  'Bütün övgüyü bu alacak. Ben alttaydım, haberin olsun.',
  'Kendi tozumuz diye söylemiyorum, çok fotojenik.',
  'Burada fısılda. Güve ürker.',
  '36 milyar harf. Çoğu tekrar, itiraf edeyim.',
  'Aile büyükleri böyle anlatır.',
  'Başladığımız yer. Hâlâ zambak değil.',
];

// Diktiğin soğanın durumu
export function bahceYaz({ gun, ad }) {
  return {
    soğan: 'Soğanın toprakta. Yarın gel, uç vermiş olur.',
    filiz: `${gun} gündür toprakta. Filiz verdi.`,
    tomurcuk: `${gun}. gün. Tomurcuğu şişti, bir iki güne açar.`,
    çiçek: `${gun}. gün. Açtı.`,
    uyku: 'Çiçeği döktü, uykuya çekildi. Yeniden dikebilirsin.',
  }[ad];
}
