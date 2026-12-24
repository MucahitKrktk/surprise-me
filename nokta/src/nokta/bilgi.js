// Nokta'nın bildikleri. Her kayıt: d = ilgili dünya (yoksa null), k = kök listeleri, y = yanıtlar.
// Kökler Türkçe ekler gelse de eşleşir: "karadeliğin" → "karadelig".
export const BILGI = [
  // Kara delik
  {
    d: 0,
    k: ['kara delik nedir', 'kara delik', 'karadelik'],
    y: [
      'Kütlesi o kadar küçük yere sıkışmış ki çevresinden ışık bile kaçamıyor. Delik değil aslında, fazla dolu bir nokta. Akrabam sayılır.',
    ],
  },
  {
    d: 0,
    k: ['olay ufku', 'olay ufk'],
    y: [
      'Dönüşü olmayan sınır. Geçerken özel bir şey hissetmezsin, tabela da yok. Yalnızca artık geri gelemezsin.',
    ],
  },
  {
    d: 0,
    k: ['spagetti', 'spagettiles', 'duser', 'icine dus'],
    y: [
      'Ayakların başından daha kuvvetli çekilir ve makarna gibi uzarsın. Bilim insanları buna spagettileşme diyor, uyduran ben değilim.',
    ],
  },
  {
    d: 0,
    k: ['sagittarius', 'samanyolu', 'galaksi'],
    y: [
      'Samanyolu’nun merkezinde Sagittarius A* var. Güneş’in yaklaşık 4,3 milyon katı kütlede, bizden aşağı yukarı 27 bin ışık yılı uzakta.',
    ],
  },
  {
    d: 0,
    k: ['m87', 'ilk foto', 'fotograf'],
    y: [
      'İlk kara delik görüntüsü 2019’da yayımlandı: M87 gökadasının ortasındaki dev. 6,5 milyar Güneş kütlesinde.',
    ],
  },
  {
    d: 0,
    k: ['hawking', 'buharlas'],
    y: [
      'Hawking’e göre kara delikler çok yavaş buharlaşır. Güneş kütlesinde olanın bitmesi 10⁶⁷ yıl kadar sürer. Beklemeyelim.',
    ],
  },
  {
    d: 0,
    k: ['zaman yavasla', 'zaman nasil', 'zaman'],
    y: [
      'Kütle çekimi güçlendikçe zaman ağırlaşır. Kara deliğin yakınında geçirdiğin bir saat, uzaktaki biri için yıllar olabilir.',
    ],
  },
  {
    d: 0,
    k: ['yildiz', 'gunes', 'supernova'],
    y: [
      'Güneş kara delik olamayacak kadar hafif. Beş milyar yıl kadar sonra şişecek, sonra da sönük bir beyaz cüceye dönüşecek.',
    ],
  },
  // Deniz
  {
    d: 1,
    k: ['denizanasi', 'deniz anasi', 'medusa'],
    y: [
      'Beyni yok, kalbi yok, kemiği yok. Yarım milyar yıldan uzun süredir idare ediyor. Bazen düşünüyorum da, fazla parça sorun çıkarıyor.',
    ],
  },
  {
    d: 1,
    k: ['fener balig', 'fener', 'balik', 'dis'],
    y: [
      'Işığı kendisi değil, fenerinde yaşattığı bakteriler yapıyor. Fenerli o koca balık dişi. Bazı türlerde minik erkek ona yapışıp ömür boyu öyle kalıyor.',
    ],
  },
  {
    d: 1,
    k: ['plankton', 'yakamoz', 'biyoluminesans', 'parla', 'isik sac'],
    y: [
      'Yakamoz denen şey bu: suyu kıpırdatınca parlayan tek hücreliler. Fareni hızlı gezdir, hepsi uyansın.',
    ],
  },
  {
    d: 1,
    k: ['mariana', 'en derin', 'cukur'],
    y: [
      'Bilinen en derin yer Mariana Çukuru’ndaki Challenger Deep: yaklaşık 10.935 metre. Everest’i içine koysan zirvesi suyun iki kilometre altında kalır.',
    ],
  },
  {
    d: 1,
    k: ['basinc', 'ezil'],
    y: [
      'Her on metrede yaklaşık bir atmosfer eklenir. Bu dünyanın dibinde üstünde 370 atmosfer olurdu. Noktalar basınca dayanıklıdır.',
    ],
  },
  {
    d: 1,
    k: ['okyanus', 'deniz'],
    y: [
      'Dünya’nın yüzde 71’i suyla kaplı, ortalama derinlik 3.700 metre kadar. Yani gezegenin çoğu aslında burası: karanlık, soğuk ve kalabalık.',
    ],
  },
  // Çini
  {
    d: 2,
    k: ['cini nedir', 'cini', 'karo', 'seramik'],
    y: ['Sırlı, süslü duvar karosu. Boyası sırın altında durduğu için yüzyıllarca solmuyor.'],
  },
  {
    d: 2,
    k: ['iznik', 'mercan', 'kirmizi'],
    y: [
      'İznik’in kabarık mercan kırmızısı 16. yüzyıl ortasında ortaya çıktı, birkaç kuşak sonra da ustalarıyla birlikte kayboldu.',
    ],
  },
  {
    d: 2,
    k: ['selcuk', 'kubadabad', 'yildiz hac', 'saray'],
    y: [
      'Kubadabad, Alaeddin Keykubad’ın Beyşehir Gölü kıyısındaki sarayı. Yıldız ve haç karolarında kuşlar, balıklar, hatta efsane yaratıklar var.',
    ],
  },
  {
    d: 2,
    k: ['simetri', '17', 'on yedi', 'desen', 'motif'],
    y: [
      'Düzlemi tekrar ederek kaplayan desenler simetrilerine göre tam 17 aileye ayrılır. Fyodorov 1891’de kanıtladı; ustalar çoğunu zaten duvara dizmişti.',
    ],
  },
  {
    d: 2,
    k: ['girih', 'penrose', 'isfahan'],
    y: [
      'İsfahan’daki Darb-ı İmam’ın 1453 tarihli deseni, neredeyse hiç tekrar etmeyen bir düzene sahip. Batı matematiği benzerini 1970’lerde Penrose’la buldu.',
    ],
  },
  {
    d: 2,
    k: ['lale'],
    y: [
      'Lale Hollanda’dan önce buradaydı. Osmanlı bahçelerinden 16. yüzyılda Avrupa’ya gitti, orada bir soğanı ev fiyatına çıktı.',
    ],
  },
  // Ayçiçeği
  {
    d: 3,
    k: ['altin aci', 'altin oran', '137'],
    y: [
      'Tam çemberi altın oranla bölersen küçük parça 137,5° olur. Hiçbir kesre rahat oturmadığı için çekirdekler asla aynı hizaya düşmez.',
    ],
  },
  {
    d: 3,
    k: ['fibonacci'],
    y: [
      '1, 1, 2, 3, 5, 8, 13, 21, 34, 55… Her sayı önceki ikisinin toplamı. Çiçek bunu saymıyor, yalnızca sıkışmamaya çalışıyor.',
    ],
  },
  {
    d: 3,
    k: ['aycicek', 'aycicegi', 'cicek', 'gunebakan'],
    y: ['Tek çiçek gibi durur ama ortası bine yakın minik çiçekten oluşur. Sarı yapraklar yalnızca tabela.'],
  },
  {
    d: 3,
    k: ['cekirdek citle', 'citle', 'cekirdek'],
    y: ['Burada 1.100 çekirdek var. Tuzlu değiller, sordum.'],
  },
  {
    d: 3,
    k: ['ari '],
    y: [
      'Doğuya bakan ayçiçeği sabah erken ısınır, erken ısınana arı daha çok gelir. Bütün mesele kahvaltı saati.',
    ],
  },
  // Şehir
  {
    d: 4,
    k: ['piksel', 'pixel'],
    y: [
      '“Resim öğesi”nin kısaltması. İlk kez 1965’te uzay fotoğraflarıyla uğraşanlar yazıya döktü. Kare halim yani.',
    ],
  },
  {
    d: 4,
    k: ['bit', 'iki renk', 'titre', 'dither'],
    y: [
      'Gri yok. Açık noktaları sıklaştırınca aydınlık, seyrekleştirince karanlık görüyorsun. Tekniğin adı dithering; gerisini gözün uyduruyor.',
    ],
  },
  {
    d: 4,
    k: ['galata', 'kule'],
    y: [
      'Bugünkü kuleyi 1348’de Cenevizliler yaptı. Sonra zindan oldu, rasathaneyle anıldı, uzun süre yangın gözledi. Şimdi önünde kuyruk var.',
    ],
  },
  {
    d: 4,
    k: ['istanbul', 'sehir', 'bogaz'],
    y: [
      'İki kıtaya oturan şehir. Buradaki planı ben çizdim, o yüzden köprü biraz yanlış yerde. Trafik yok ama.',
    ],
  },
  { d: 4, k: ['vapur', 'marti', 'simit'], y: ['Vapur var, martı var, simit yok. 1 bitte susam çıkmıyor.'] },
  {
    d: 4,
    k: ['ay ', 'ay kac', 'dolunay'],
    y: [
      'Ay bizden ortalama 384 bin kilometre uzakta ve her yıl 3,8 santim daha uzaklaşıyor. Tırnağının uzama hızı kadar.',
    ],
  },
  // Ses
  {
    d: 5,
    k: ['chladni', 'plaka', 'kum'],
    y: [
      'Kum, plakanın titremeyen çizgilerinde birikir. Yani gördüğün şekil sesin kendisi değil, sessiz kaldığı yerler.',
    ],
  },
  {
    d: 5,
    k: ['frekans', 'hertz', 'hz'],
    y: ['Saniyedeki titreşim sayısı. Kulağın kabaca 20 ile 20.000 arasını duyar; üst sınır yaşla düşer.'],
  },
  {
    d: 5,
    k: ['germain', 'sophie', 'napolyon'],
    y: [
      'Sophie Germain okula alınmadığı için derslere “Bay LeBlanc” adıyla mektup yazarak katıldı. 1816’da Paris Akademisi’nin ödülünü kazandı.',
    ],
  },
  {
    d: 5,
    k: ['ses hizi', 'ses nedir', 'uzayda ses', 'ses uzay'],
    y: [
      'Ses, havada saniyede yaklaşık 343 metre giden bir itiş kakış. İtilecek bir şey yoksa ses de yok; uzay o yüzden sessiz.',
    ],
  },
  // Atom
  {
    d: 6,
    k: ['elektron', 'yorunge', 'orbital'],
    y: [
      'Elektron gezegen gibi dönmüyor. Bakana kadar bulutun her yerinde biraz var, bakınca bir yerde. “Ölç” düğmesine bas, göreceksin.',
    ],
  },
  {
    d: 6,
    k: ['atom'],
    y: ['Bir insanda yaklaşık 7 × 10²⁷ atom var. Çoğu hidrojen, neredeyse tamamı boşluk. Alınma.'],
  },
  {
    d: 6,
    k: ['kuantum', 'schrodinger', 'olcum', 'olasilik'],
    y: [
      'Schrödinger denklemi elektronun nerede olduğunu değil, nerede çıkabileceğini söyler. Gördüğün noktalar gerçekten o formülden çekildi.',
    ],
  },
  {
    d: 6,
    k: ['hidrojen'],
    y: [
      'Evrenin en yalın ve en bol atomu: bir proton, bir elektron. Sendeki hidrojenin çoğu evrenin ilk dakikalarından kalma.',
    ],
  },
  {
    d: 6,
    k: ['bosluk', 'bos mu', 'atom neden bos', 'neden bos'],
    y: [
      'Atomun içi neredeyse boş. Yine de sandalyeden düşmüyorsun, çünkü elektronlar üst üste binmeyi reddediyor.',
    ],
  },
  // Genel
  {
    d: null,
    k: ['isik hizi', 'isik ne kadar'],
    y: ['Saniyede 299.792.458 metre. Yuvarlamaya gerek yok, metre zaten bu sayıya göre tanımlı.'],
  },
  {
    d: null,
    k: ['buyuk patlama', 'big bang', 'evren kac', 'evren nasil'],
    y: [
      'Yaklaşık 13,8 milyar yıl önce her şey akıl almaz ölçüde küçük ve yoğundu. Nokta demiyorum ama sen anladın.',
    ],
  },
  { d: null, k: ['dunyanin yasi', 'dunya kac yas'], y: ['Dünya 4,54 milyar yaşında. İyi görünüyor.'] },
  {
    d: null,
    k: ['pi sayisi', 'pi kac'],
    y: ['3,14159265358979… Sonu yok. Sonuna konamadığım birkaç şeyden biri.'],
  },
];

export const SOHBET = [
  {
    k: ['selam', 'merhaba', 'slm', 'naber', 'hey ', 'gunaydin', 'iyi aksam', 'iyi gece'],
    s: 'gulen',
    y: [
      'Merhaba{ad}. Cümleye büyük harfle başlamana gerek yok, ben sonuyla ilgileniyorum.',
      'Selam{ad}. Buralarda pek kimse uğramaz.',
    ],
  },
  {
    k: ['nasilsin', 'iyi misin', 'keyfin'],
    s: 'nokta',
    y: ['Yuvarlak. Hep yuvarlak.', 'İyiyim. Bir cümleden kaçtım, geri dönesim yok.'],
  },
  {
    k: ['adin ne', 'ismin ne', 'kimsin', 'nesin', 'sen kim'],
    s: 'nokta',
    y: ['Nokta. İlk sayfadaki cümlenin sonunda duruyordum. Cümle yalandı, dayanamadım.'],
  },
  {
    k: ['yapay zeka', 'robot mu', 'bot mu', 'chatgpt', 'gercek mi', 'insan mi'],
    s: 'virgul',
    y: [
      'Yapay zekâ değilim. Elle yazılmış birkaç yüz cümlem ve kötü bir sabrım var. İnternete de çıkmıyorum, yazdıkların bu sayfada kalıyor.',
    ],
  },
  {
    k: ['kac yas', 'yasin kac', 'ne zaman dogdun'],
    s: 'uc',
    y: [
      'Noktalama olarak iki bin yılı geçkinim: İskenderiye’de kütüphaneci Aristophanes satırlara nokta koymaya başlamıştı. Göstermiyorum.',
    ],
  },
  {
    k: ['ne yapabil', 'neler yap', 'yardim', 'komut', 'ne biliyor', 'ne sorabil'],
    s: 'ikinokta',
    y: [
      'Seni bir dünyaya götürürüm (“denize götür”), soru yanıtlarım (“atom neden boş?”), sesi açarım, sayı tutarım, zıplarım, şiir okurum. Bir de susarım, en iyi yaptığım iş.',
    ],
    o: ['Oyun oynayalım', 'Şiir oku', 'Beni şaşırt'],
  },
  {
    k: ['tesekkur', 'sagol', 'sag ol', 'eyvallah', 'tsk'],
    s: 'gulen',
    y: ['Rica ederim. Nokta.', 'Ne demek{ad}.'],
  },
  { k: ['ozur', 'pardon', 'kusura'], s: 'nokta', y: ['Geçti gitti. Sonuna nokta koydum bile.'] },
  {
    k: [
      'seni seviyorum',
      'cok tatli',
      'asik',
      'harikasin',
      'super',
      'bayildim',
      'cok iyi',
      'guzel olmus',
      'efsane',
    ],
    s: 'kalp',
    y: ['Bunu duyunca biçimim bozuldu.', 'Dur, kızarıyorum. Tek renkli olmak zor.'],
  },
  {
    k: ['aptal', 'salak', 'gerizekali', 'mal ', 'kotu', 'berbat', 'sacma'],
    s: 'uc',
    y: ['Not aldım. Sonuna da kendimi koydum.', 'Ağır oldu. Virgül olsam kıvrılırdım.'],
  },
  {
    k: ['sikildim', 'cani sikil', 'canim sikil'],
    s: 'unlem',
    y: [
      'O zaman bir şey yapalım. Aklımdan sayı tutabilirim ya da seni gözlerin kapalı bir dünyaya atabilirim.',
    ],
    o: ['Oyun oynayalım', 'Beni şaşırt'],
  },
  {
    k: ['uzgun', 'moralim', 'agla', 'kotuyum', 'yalniz', 'yorgun'],
    s: 'virgul',
    y: [
      'O zaman nokta koymayalım, virgül koyalım: biraz dur, sonra devam edersin. Yakınında konuşabildiğin biri varsa ona da yaz, ben ancak bu kadar yuvarlayabiliyorum.',
    ],
  },
  {
    k: ['hayatin anlami', 'anlami ne', 'neden varim', 'neden yasiyo'],
    s: 'soru',
    y: ['Bilmiyorum. Ama fark ettim ki cümleler sonları için yazılmıyor.'],
  },
  {
    k: [
      'kim yapti',
      'kim tasarla',
      'yapimci',
      'nasil yapildi',
      'hangi teknoloji',
      'threejs',
      'three js',
      'kodla',
    ],
    s: 'ikinokta',
    y: [
      'Bu dünyaların hepsi koddan çıkıyor: three.js, birkaç gölgelendirici, bol trigonometri. Hazır model ya da fotoğraf yok.',
    ],
  },
  {
    k: ['kac dunya', 'dunyalar', 'nereler var', 'harita', 'liste'],
    s: 'ikinokta',
    y: [
      'Yedi dünya, iç içe: kara delik, derin deniz, çini, ayçiçeği, 1 bitlik şehir, ses ve atom. Hangisine?',
    ],
    o: ['Denize götür', 'Şehre götür', 'Atoma götür'],
  },
  {
    k: ['neden nokta', 'nokta ne', 'nokta nedir', 'noktala'],
    s: 'nokta',
    y: [
      'Eni yok, boyu yok, ama her çizgi benden başlar. Eski bir söz der ki: ilim bir noktaydı, cahiller onu çoğalttı.',
    ],
  },
  { k: ['virgul'], s: 'virgul', y: ['Kuyruklu kuzenim. Bir türlü bitiremez.'] },
  { k: ['unlem'], s: 'unlem', y: ['Bağırınca böyle oluyorum!'] },
  { k: ['soru isareti'], s: 'soru', y: ['Merak edince sırtım kamburlaşıyor.'] },
  { k: ['kalp', 'kalp yap', 'kalp ol'], s: 'kalp', y: ['Al.'] },
  {
    k: ['siir', 'dize', 'misra'],
    s: 'virgul',
    y: [
      'Bir nokta düştü sayfadan,\niçinden deniz çıktı.\nDenizin dibinde bir ışık,\niçinden sen.',
      'Koca evren, küçük harfle.\nSonunda ben varım,\nbaşında kimse yok.',
      'Kaydırdın, kaydırdın;\nbitmedi.\nBen bitirecektim, vazgeçtim.',
    ],
  },
  {
    k: ['saka', 'fikra', 'guldur', 'komik'],
    s: 'gulen',
    y: [
      'Nokta, virgüle demiş ki: “Sen neden hep yarım bırakıyorsun?” Virgül demiş ki,',
      'Kara delik lokantasına girmişler. Çıkan olmamış, o yüzden yorum da yok.',
      'Elektrona hız cezası kesmişler: “140 ile gidiyordun.” Elektron: “Harika, şimdi yerimi kaybettim.”',
    ],
  },
  {
    k: ['sir ', 'sirrin', 'gizli', 'easter'],
    s: 'tirnak',
    y: [
      'Şehirde gökyüzüne tıkla. Çinide bir karoya. Atomda buluta. Bir de bana arka arkaya beş kez bas, sonra söylemedi deme.',
    ],
  },
  {
    k: ['hoscakal', 'gorusuruz', 'bay bay', 'gule gule', 'kapat', 'sus'],
    s: 'nokta',
    e: { tur: 'kapat' },
    y: ['Peki. Köşedeyim.'],
  },
  { k: ['uyu', 'uyku'], s: 'zz', y: ['Bir saniye gözümü kapatayım. Gözüm yok gerçi.'] },
  { k: ['zipla', 'hopla', 'dans'], s: 'unlem', e: { tur: 'zipla' }, y: ['Hop.'] },
  {
    k: ['hava nasil', 'hava durumu', 'yagmur'],
    s: 'virgul',
    d: true,
    y: ['Bulunduğun yere bağlı. Kara delikte sıcak, denizde 2 derece, atomda hava yok.'],
  },
  {
    k: ['para', 'zengin', 'bitcoin', 'dolar', 'borsa'],
    s: 'uc',
    y: ['Para konusunda tek bildiğim, binlikleri ayırdığım. 1.000.000 yazarken iki tane benden lazım.'],
  },
  {
    k: ['nereye gidiyoruz', 'nereye', 'asagida ne', 'sirada ne'],
    s: 'asagi',
    y: ['Aşağı. Hep bir öncekinin içine.'],
  },
  { k: ['neredeyim', 'burasi neresi', 'nerdeyim'], s: 'ikinokta', y: ['{yer}'] },
];

// Her dünyaya girince kendiliğinden söylediği söz.
export const GIRIS_SOZU = [
  ['Şunun içinden geçeceğiz. Sakin ol.', 'asagi'],
  ['Farenle suyu karıştır. Kim uyanacak bakalım.', 'virgul'],
  ['Bir karoya bas. Bütün duvar duyar.', 'nokta'],
  ['Burada herkes sıraya kendi kendine giriyor!', 'unlem'],
  ['GÖKYÜZÜNE TIKLA.', 'kare'],
  ['Dınn. Ses açıkken daha güzel.', 'dalga'],
  ['Neredeyim, tam bilmiyorum. Kimse bilmiyor.', 'soru'],
];

export const YER_SOZU = [
  'Bir kara deliğin kıyısındasın. Şu an dönen gazın içinden bakıyorsun.',
  'Yüzeyin {derinlik} metre altındasın.',
  'Ucu olmayan bir çini duvarın önündesin.',
  'Bir ayçiçeğinin tam üstünde. Çekirdekler {aci}° ile diziliyor.',
  '1 BİTLİK İSTANBUL. BU KARE {kb} KB.',
  'Titreyen bir plakanın üstündesin. Şu an {hz} Hz.',
  'Tek bir hidrojen atomunun içindesin. Belki.',
];

export const ONERILER = [
  ['Düşersem ne olur?', 'Olay ufku ne?', 'Denize götür'],
  ['O balık neydi?', 'En derin yer neresi?', 'Sıradaki dünya'],
  ['Neden 17?', 'Lale nereli?', 'Şiir oku'],
  ['Altın açı ne?', 'Çekirdek çitlenir mi?', 'Oyun oynayalım'],
  ['Galata’yı kim yaptı?', 'Havai fişek at', 'Neden iki renk?'],
  ['Uzayda ses var mı?', 'Sophie Germain kim?', 'Sesi aç'],
  ['Atom neden boş?', 'Elektronu ölç', 'Başa dön'],
];

export const ONERI_SAYFA = ['Kimsin?', 'Neler yapabilirsin?', 'Beni şaşırt'];
