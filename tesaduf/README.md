# Tesadüf Apartmanı

Kesiti açık bir apartman. İçindeki 11 kişi ve bir kedi, ziyaretçinin gerçek saatine göre yaşıyor.
Kaydırınca sayfa değil gün ilerliyor.

```bash
npm install
npm run dev -- --open
```

`npm test` programı ve yolları sınar, `npm run build` canlıya konacak dosyaları `dist/` içine yazar. Sunucu tarafı yok.

## Dosyalar

- `src/sakinler.js`: kim, nerede oturur, 24 saatte ne yapar, zile ne der. Hikâye değişecekse yalnızca burası değişir.
- `src/yer.js`: bina ölçüleri, eşya noktaları, merdivenden geçen yürüyüş yolları.
- `src/hayat.js`: "saat kaçta kim nerede" hesabı. Aynı saat her zaman aynı sonucu verir.
- `src/roman.js`: 7 numaradaki kâğıt. Ziyaretçinin o oturumda yaptıklarından yazılır.
- `src/bina.js`, `yapi.js`, `malzeme.js`: daireler, eşyalar ve oda oda ışık.
- `src/bebek.js`: insanların ve kedinin bedeni, duruşları.
- `src/gok.js`, `ses.js`, `main.js`: gökyüzü, sesler, arayüz ve olaylar.

Ziyaretçinin adı, kediye verdiği ad ve hediyeler yalnızca kendi tarayıcısında (`localStorage`, `tesaduf-apartmani`) durur, hiçbir yere gönderilmez.
