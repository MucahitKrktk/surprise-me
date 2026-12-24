// Bütün sözler ve ölçüler. u: o dünyada kaçıncı ekrandayken görünür
export const KAPI = [
  // gerçek kapı ölçüleri (m): çizgideki siluetler aynı ölçekte
  { ad: 'petra', isim: 'Petra', w: 4.1, h: 9.1, bicim: 'duz', kapi: 'Hazne’nin kapısı' },
  { ad: 'kolezyum', isim: 'Kolezyum', w: 4.2, h: 7.05, bicim: 'kemer', kapi: 'zemin kat kemeri' },
  { ad: 'cin', isim: 'Çin Seddi', w: 1.8, h: 2.75, bicim: 'kemer', kapi: 'gözcü kulesi' },
  { ad: 'machu', isim: 'Machu Picchu', w: 1.1, h: 2.1, bicim: 'yamuk', kapi: 'taş kulübe' },
  { ad: 'chichen', isim: 'Chichén Itzá', w: 1.34, h: 2.52, bicim: 'duz', kapi: 'merdiven dibi' },
  { ad: 'taj', isim: 'Tac Mahal', w: 2.7, h: 5.4, bicim: 'sivri', kapi: 'taç kapı' },
  { ad: 'rio', isim: 'Kurtarıcı İsa', w: 1.7, h: 2.75, bicim: 'duz', kapi: 'kaidedeki şapel' },
  { ad: 'hepsi', isim: 'Yan yana', w: 0, h: 0 },
];

export const YAZI = {
  petra: [
    {
      u: [0.8, 1.6],
      bas: 'Siq',
      yer: 'Petra, Ürdün',
      y: 'Kayanın içinden geçen 1,2 kilometrelik bir yarık. Burası çıkışı.',
    },
    { u: [1.8, 2.8], bas: 'Hazne', y: 'Bu cephe örülmedi. Nebatiler onu yamaçtan oyup çıkardı.' },
    {
      u: [3.0, 4.2],
      y: 'Tepedeki küpte kurşun izleri var. İçinde hazine saklı sanıp ateş ettiler. Küp som kaya.',
    },
  ],
  kolezyum: [
    {
      u: [1.75, 2.95],
      bas: 'Kolezyum',
      yer: 'Roma, İtalya',
      y: 'Arenadayız. Zemin çoktan gitmiş, altındaki koridorlar açıkta.',
    },
    { u: [3.7, 4.7], y: 'Dış duvarda 80 kemer vardı. Ayakta kalan 31.' },
    {
      u: [5.3, 6.6],
      y: 'Kemerlerin üstünde sıra numaraları duruyor. Biletinde kapın yazıyordu. Bizimki 51.',
    },
  ],
  cin: [
    {
      u: [1.0, 2.25],
      bas: 'Çin Seddi',
      yer: 'Mutianyu, Pekin',
      y: 'Duvar burada 7–8 metre yüksek, üstü 4–5 metre geniş.',
    },
    {
      u: [2.6, 4.1],
      y: 'Kuleler birbirini görecek aralıkta. Haber, tepeden tepeye dumanla giderdi. Duman çoksa düşman kalabalıktı.',
    },
    { u: [4.4, 5.6], y: 'Mazgallar iki yanda da var. Mutianyu iki yöne birden savunma yapıyordu.' },
  ],
  machu: [
    {
      u: [1.0, 2.5],
      bas: 'Machu Picchu',
      yer: 'Peru, 2.430 metre',
      y: 'Arkadaki sivri tepe Huayna Picchu, 2.693 metre.',
    },
    { u: [2.9, 4.2], y: 'Teraslar hem tarla hem istinat. Şehri yamaçta onlar tutuyor.' },
    { u: [5.2, 6.7], y: 'Duvarlarda harç yok. Taşlar birbirine alıştırılarak yontulmuş.' },
  ],
  chichen: [
    {
      u: [1.0, 2.2],
      bas: 'El Castillo',
      yer: 'Chichén Itzá, Meksika',
      y: 'Her yüzde 91 basamak, tepede bir tane daha: 365.',
    },
    { u: [2.9, 4.1], y: 'Dokuz kat, yüz başına 52 pano. Taşla yapılmış bir takvim.' },
    {
      u: [4.35, 5.75],
      y: 'Ekinoks ikindisinde köşelerin gölgesi merdivenin yanından yılan gibi iner. El çırparsan yankı kuş sesi gibi döner.',
    },
  ],
  taj: [
    {
      u: [1.45, 2.8],
      bas: 'Tac Mahal',
      yer: 'Agra, Hindistan',
      y: 'Kapının altından geçene kadar yalnız ortasını görüyorsun.',
    },
    { u: [3.2, 4.5], y: 'Türbe 57 metre geniş, 73 metre yüksek. Minareler kırk metreyi aşıyor.' },
    {
      u: [6.0, 7.1],
      y: 'Kapıyı çevreleyen yazı Yâsîn suresi. Harfler yükseldikçe büyüyor, aşağıdan hepsi aynı boyda okunuyor.',
    },
  ],
  rio: [
    {
      u: [1.35, 2.6],
      bas: 'Kurtarıcı İsa',
      yer: 'Rio de Janeiro, Brezilya',
      y: 'Heykelin kaidesindeki şapelden çıktık. Deniz 700 metre aşağıda.',
    },
    { u: [3.5, 4.7], y: 'Aşağıda Guanabara Körfezi. Ortadaki kaya Şeker Somunu.' },
    { u: [5.4, 6.7], y: 'Üstü sabun taşından küçük üçgenlerle kaplı. Beton gövdenin içinde merdiven var.' },
  ],
  hepsi: [
    {
      u: [0.35, 1.5],
      bas: 'Yan yana',
      y: 'Yedisi de aynı zeminde, gerçek boylarıyla. Yerdeki çizgiler on metrede bir.',
    },
    { u: [3.0, 9], y: 'Yedi kapıdan geçtin. İlki hâlâ açık.', son: true },
  ],
};

// Ölçü çizgileri: gerçek uzunluk, iki ucu dünyada sabit
export const OLCU = {
  petra: [
    { u: [2.2, 3.4], a: [13.8, 0, 1], b: [13.8, 38.77, 1], y: '38,77 m' },
    { u: [2.2, 3.4], a: [-12.45, 1.0, 3.4], b: [12.45, 1.0, 3.4], y: '24,9 m' },
  ],
  kolezyum: [{ u: [4.6, 5.9], a: [0, 0, -80], b: [0, 48.5, -80], y: '48,5 m' }],
  cin: [],
  machu: [],
  chichen: [
    { u: [2.7, 3.8], a: [-27.6, 0.2, 28], b: [27.6, 0.2, 28], y: '55 m' },
    { u: [2.7, 3.8], a: [-29, 0, 0], b: [-29, 30, 0], y: '30 m' },
  ],
  taj: [
    { u: [3.3, 4.8], a: [-28.5, 7.5, 29], b: [28.5, 7.5, 29], y: '57 m' },
    { u: [3.3, 4.8], a: [38, 0, 0], b: [38, 73, 0], y: '73 m' },
  ],
  rio: [
    { u: [5.5, 6.6], a: [-14, 34.4, 1], b: [14, 34.4, 1], y: '28 m' },
    { u: [6.3, 7.5], a: [15.5, 8, 0], b: [15.5, 38, 0], y: '30 m' },
  ],
};

// Son sahnedeki adlar: [ad, boy yazısı, x, y, z]
export const BOY = [
  ['Kurtarıcı İsa', '38 m', -52, 40, -8],
  ['Hazne', '39 m', 50, 41, -8],
  ['El Castillo', '30 m', 118, 33, -44],
  ['Tac Mahal', '73 m', 226, 75, -54],
  ['Çin Seddi', '8 m', 345, 34, -14],
  ['Kolezyum', '48 m', 566, 52, -86],
  ['Machu Picchu', '', 806, 62, -170],
];

export const OYUN = {
  petra: { u: [1.9, 4.5], ac: 'Mumları yak', kapa: 'Gündüze dön' },
  kolezyum: { u: [1.9, 7.0], ac: 'Eksikleri tamamla', kapa: 'Bugüne dön' },
  cin: { u: [1.5, 5.6], ac: 'Dumanı yak', kapa: 'Ateşi söndür' },
  machu: { u: [1.2, 7.0], ac: 'Sisi çağır', kapa: 'Sisi dağıt' },
  chichen: { u: [2.7, 5.9], ac: 'Ekinoksu başlat', kapa: 'Saati geri al', iki: 'El çırp' },
  taj: { u: [1.9, 6.9], ac: 'Dolunayı çıkar', kapa: 'Sabaha dön' },
  rio: { u: [1.8, 8.0], ac: 'Projektörleri yak', kapa: 'Projektörleri söndür' },
};
